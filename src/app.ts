// app.ts - Main application component
import { Toast } from './components/Toast';
import { api, type Todo } from './services/api';
import { storeApi } from './services/store';
import { Component, render } from './utils/dom';

interface AppState {
  count: number;
  name: string;
  todos: Todo[];
  isModalOpen: boolean;
  theme: 'dark' | 'light';
  [key: string]: unknown;
}

export function createApp() {
  const app = new AppComponent();
  app.initialize();
  render(app, document.getElementById('app')!);
}

class AppComponent extends Component<Record<string, unknown>, AppState> {
  state: AppState = {
    count: 0,
    name: '',
    todos: [],
    isModalOpen: false,
    theme: 'dark',
  };

  // Toast system
  private toasts: Toast[] = [];

  init() {
    // Load persisted state
    const saved = storeApi.get('app-state');
    console.log('[AppComponent] init - saved state:', saved);
    if (saved) {
      this.state = { ...this.state, ...saved };
    }
    console.log('[AppComponent] init - final state:', this.state);

    // Apply theme - ensure it's always set on documentElement
    const theme = this.state.theme || 'dark';
    document.documentElement.setAttribute('data-theme', theme);

    // Load todos from API
    this.loadTodos();

    // Add global keydown listener for Escape to close modal
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && this.state.isModalOpen) {
        this.closeModal();
      }
    });

    // Add global click listener for debugging
    document.addEventListener(
      'click',
      e => {
        const target = e.target as HTMLElement;
        console.log(
          '[AppComponent] Global click:',
          target.tagName,
          target.className,
          target.getAttribute?.('data-action')
        );
      },
      true
    );
  }

  async loadTodos() {
    try {
      const todos = await api.getTodos();
      this.setState({ todos });
    } catch (_) {
      this.showToast('Failed to load todos', 'error');
    }
  }

  increment = () => {
    console.log('[AppComponent] increment called, current count:', this.state.count);
    this.setState({ count: this.state.count + 1 });
    this.persistState();
    console.log('[AppComponent] increment done, new count:', this.state.count);
  };

  decrement = () => {
    console.log('[AppComponent] decrement called, current count:', this.state.count);
    this.setState({ count: this.state.count - 1 });
    this.persistState();
    console.log('[AppComponent] decrement done, new count:', this.state.count);
  };

  handleNameChange = (e: Event) => {
    const target = e.target as HTMLInputElement;
    console.log('[AppComponent] handleNameChange called, value:', target.value);
    this.setState({ name: target.value });
    console.log('[AppComponent] handleNameChange done, new name:', this.state.name);
  };

  toggleTheme = () => {
    const newTheme = this.state.theme === 'dark' ? 'light' : 'dark';
    console.log(
      '[AppComponent] toggleTheme called, current theme:',
      this.state.theme,
      'new theme:',
      newTheme
    );
    this.setState({ theme: newTheme });
    document.documentElement.setAttribute('data-theme', newTheme);
    storeApi.set('app-state', { ...this.state, theme: newTheme });
    console.log('[AppComponent] toggleTheme done');
  };

  openModal = () => {
    this.setState({ isModalOpen: true });
    // Focus the input after modal is rendered
    setTimeout(() => {
      const input = document.querySelector(
        'input[placeholder="What needs to be done?"]'
      ) as HTMLInputElement;
      if (input) {
        input.focus();
      }
    }, 0);
  };

  closeModal = () => {
    console.log('[AppComponent] closeModal called');
    this.setState({ isModalOpen: false });
    console.log('[AppComponent] closeModal done');
  };

  handleTodoSubmit = (e: SubmitEvent) => {
    e.preventDefault();
    e.stopPropagation(); // Prevent event from bubbling to modal overlay
    const form = e.target as HTMLFormElement;
    const input = form.querySelector('input') as HTMLInputElement;
    if (input.value.trim()) {
      this.addTodo(input.value.trim());
      input.value = '';
    }
  };

  addTodo = async (text: string) => {
    if (!text.trim()) {
      return;
    }

    try {
      const newTodo = await api.createTodo(text);
      this.setState({ todos: [...this.state.todos, newTodo] });
      this.closeModal();
      this.showToast('Todo added!', 'success');
      this.persistState();
    } catch (_error) {
      this.showToast('Failed to add todo', 'error');
    }
  };

  toggleTodo = async (e: Event) => {
    const target = e.target as HTMLInputElement;
    const id = target.getAttribute('data-todo-id');
    if (!id) {
      return;
    }

    const todo = this.state.todos.find(t => t.id === id);
    if (!todo) {
      return;
    }

    try {
      const updated = await api.updateTodo(id, { completed: !todo.completed });
      this.setState({
        todos: this.state.todos.map(t => (t.id === id ? updated : t)),
      });
      this.persistState();
    } catch (_error) {
      this.showToast('Failed to update todo', 'error');
    }
  };

  deleteTodo = async (e: Event) => {
    const target = e.target as HTMLElement;
    const button = target.closest('button[data-todo-id]') as HTMLButtonElement;
    if (!button) {
      return;
    }
    const id = button.getAttribute('data-todo-id');
    if (!id) {
      return;
    }

    try {
      await api.deleteTodo(id);
      this.setState({
        todos: this.state.todos.filter(t => t.id !== id),
      });
      this.showToast('Todo deleted', 'success');
      this.persistState();
    } catch (_) {
      this.showToast('Failed to delete todo', 'error');
    }
  };

  persistState() {
    console.log('[AppComponent] persistState called, state:', this.state);
    storeApi.set('app-state', this.state);
    console.log('[AppComponent] persistState done');
  }

  showToast(message: string, type: 'success' | 'error' | 'info' = 'info') {
    const toast = new Toast({ message, type, duration: 3000 });
    this.toasts.push(toast);
    render(toast, document.body);

    setTimeout(() => {
      toast.destroy();
      this.toasts = this.toasts.filter(t => t !== toast);
    }, 3000);
  }

  render() {
    console.log('[AppComponent] render called, state.count:', this.state.count);
    return `
      <div class="app min-h-screen flex flex-col">
        <!-- Header -->
        <header class="flex items-center justify-between p-md border-b" style="border-color: var(--color-border);">
          <h1 class="text-xl font-bold">CYBERIA App</h1>
          <div class="flex items-center gap-sm">
            <button
              class="btn btn--ghost btn--sm"
              data-action="toggleTheme"
              aria-label="Toggle theme"
            >
              ${this.state.theme === 'dark' ? '☀️' : '🌙'}
            </button>
            <button
              class="btn btn--primary"
              data-action="openModal"
            >
              + Add Todo
            </button>
          </div>
        </header>

        <!-- Main Content -->
        <main class="flex-1 p-lg" style="max-width: 800px; margin: 0 auto; width: 100%;">
          <!-- Counter Section -->
          <section class="mb-xl">
            <div class="card p-lg text-center" style="background: var(--color-bg-elevated); border-radius: var(--radius-lg); border: 1px solid var(--color-border);">
              <h2 class="text-lg font-semibold mb-md">Counter Demo</h2>
              <div class="flex items-center justify-center gap-md mb-md">
                <button class="btn btn--secondary" data-action="decrement" aria-label="Decrement">−</button>
                <span class="text-3xl font-mono tabular-nums" style="min-width: 80px;">${this.state.count}</span>
                <button class="btn btn--secondary" data-action="increment" aria-label="Increment">+</button>
              </div>
              <p class="text-muted text-sm">State persists across reloads</p>
            </div>
          </section>

          <!-- Name Input Section -->
          <section class="mb-xl">
            <div class="card p-lg" style="background: var(--color-bg-elevated); border-radius: var(--radius-lg); border: 1px solid var(--color-border);">
              <h2 class="text-lg font-semibold mb-md">Personalized Greeting</h2>
              <input
                type="text"
                class="input"
                placeholder="Enter your name"
                value="${this.escapeHtml(this.state.name)}"
                data-input="handleNameChange"
                aria-label="Your name"
              />
              ${
                this.state.name
                  ? `
                <p class="mt-md text-center" style="color: var(--color-primary);">
                  Hello, <strong>${this.escapeHtml(this.state.name)}</strong>! 👋
                </p>
              `
                  : ''
              }
            </div>
          </section>

          <!-- Todos Section -->
          <section>
            <div class="flex items-center justify-between mb-md">
              <h2 class="text-lg font-semibold">Todos (${this.state.todos.filter(t => !t.completed).length} pending)</h2>
            </div>

            ${
              this.state.todos.length === 0
                ? `
              <div class="card p-xl text-center text-muted" style="background: var(--color-bg-elevated); border-radius: var(--radius-lg); border: 1px solid var(--color-border);">
                No todos yet. Click "Add Todo" to create one!
              </div>
            `
                : `
              <ul class="space-sm" role="list">
                ${this.state.todos
                  .map(
                    todo => `
                  <li class="card flex items-center justify-between gap-md p-md transition-fast"
                      style="background: var(--color-bg-elevated); border-radius: var(--radius-md); border: 1px solid var(--color-border);"
                      data-testid="todo-${todo.id}">
                    <div class="flex items-center gap-md flex-1">
                      <input
                        type="checkbox"
                        ${todo.completed ? 'checked' : ''}
                        data-change="toggleTodo"
                        data-todo-id="${todo.id}"
                        aria-label="${todo.completed ? 'Mark incomplete' : 'Mark complete'}: ${this.escapeHtml(todo.text)}"
                      />
                      <span class="${todo.completed ? 'line-through text-muted' : ''} flex-1">${this.escapeHtml(todo.text)}</span>
                      <span class="text-xs text-muted">${new Date(todo.createdAt).toLocaleDateString()}</span>
                    </div>
                    <button
                      class="btn btn--ghost btn--sm"
                      data-action="deleteTodo"
                      data-todo-id="${todo.id}"
                      aria-label="Delete todo"
                    >
                      🗑️
                    </button>
                  </li>
                `
                  )
                  .join('')}
              </ul>
            `
            }
          </section>
        </main>

        <!-- Modal -->
        ${
          this.state.isModalOpen
            ? `
          <div class="modal-overlay" data-action="closeModal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
            <div class="modal-content">
              <div class="modal-header">
                <h2 id="modal-title" class="modal-title">Add New Todo</h2>
                <button class="modal-close" data-action="closeModal" aria-label="Close modal">✕</button>
              </div>
              <div class="modal-body">
                <form data-submit="handleTodoSubmit" class="flex flex-col gap-md">
                  <input
                    type="text"
                    class="input"
                    placeholder="What needs to be done?"
                    value=""
                    autofocus
                    aria-label="Todo text"
                  />
                  <div class="flex justify-end gap-sm mt-md">
                    <button class="btn btn--secondary" type="button" data-action="closeModal">Cancel</button>
                    <button class="btn btn--primary" type="submit" data-event="click.stop">Add Todo</button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        `
            : ''
        }

        <!-- Footer -->
        <footer class="p-md text-center text-muted text-sm border-t" style="border-color: var(--color-border);">
          <p>CYBERIA Autonomous Development Template</p>
          <p class="mt-xs">
            <a href="#" class="text-primary hover:underline" data-action="showToast" data-toast-message="Link clicked!" data-toast-type="info">
              View Source
            </a>
          </p>
        </footer>
      </div>
    `;
  }

  private escapeHtml(text: string): string {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}

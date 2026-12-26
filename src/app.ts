// app.ts - Main application component
import { Toast } from './components/Toast';
import { api } from './services/api';
import { storeApi } from './services/store';
import { Component, render } from './utils/dom';

import type { Priority, Project, Todo, TodoFilter } from '@/types';
import { DEFAULT_FILTER, PRIORITY_COLORS, PRIORITY_LABELS } from '@/types';

interface AppState {
  count: number;
  name: string;
  todos: Todo[];
  projects: Project[];
  isModalOpen: boolean;
  isProjectModalOpen: boolean;
  theme: 'dark' | 'light';
  filter: TodoFilter;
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
    projects: [],
    isModalOpen: false,
    isProjectModalOpen: false,
    theme: 'dark',
    filter: { ...DEFAULT_FILTER },
  };

  // Toast system
  private toasts: Toast[] = [];

  init() {
    // Load persisted state
    const saved = storeApi.get('app-state');
    if (saved) {
      this.state = { ...this.state, ...saved };
    }

    // Apply theme - ensure it's always set on documentElement
    const theme = this.state.theme || 'dark';
    document.documentElement.setAttribute('data-theme', theme);

    // Load data from API
    this.loadData();

    // Add global keydown listener for Escape to close modal
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && this.state.isModalOpen) {
        this.closeModal();
      }
    });
  }

  async loadData() {
    try {
      const [todos, projects, filter] = await Promise.all([
        api.getTodos(),
        api.getProjects(),
        api.getFilter(),
      ]);
      this.state.todos = todos;
      this.state.projects = projects;
      this.state.filter = filter;
    } catch (_) {
      this.showToast('Failed to load data', 'error');
    }
  }

  // ---- Filter ----

  setSearch = (e: Event) => {
    const target = e.target as HTMLInputElement;
    this.setState({
      filter: { ...this.state.filter, search: target.value },
    });
  };

  setProjectFilter = (projectId: string | null) => {
    this.setState({
      filter: { ...this.state.filter, projectId },
    });
  };

  setPriorityFilter = (priority: Priority | null) => {
    this.setState({
      filter: { ...this.state.filter, priority },
    });
  };

  setCompletedFilter = (completed: 'all' | 'active' | 'completed') => {
    this.setState({
      filter: { ...this.state.filter, completed },
    });
  };

  async saveFilter() {
    try {
      await api.saveFilter(this.state.filter);
    } catch (_) {
      this.showToast('Failed to save filter', 'error');
    }
  }

  get filteredTodos(): Todo[] {
    const { todos, filter } = this.state;
    const { search, projectId, priority, completed } = filter;

    return todos.filter(todo => {
      if (search) {
        const q = search.toLowerCase();
        if (!todo.text.toLowerCase().includes(q)) {
          return false;
        }
      }
      if (projectId !== null && todo.projectId !== projectId) {
        return false;
      }
      if (priority && todo.priority !== priority) {
        return false;
      }
      if (completed === 'active' && todo.completed) {
        return false;
      }
      if (completed === 'completed' && !todo.completed) {
        return false;
      }
      return true;
    });
  }

  // ---- Counter ----

  increment = () => {
    this.setState({ count: this.state.count + 1 });
    this.persistState();
  };

  decrement = () => {
    this.setState({ count: this.state.count - 1 });
    this.persistState();
  };

  // ---- Name ----

  handleNameChange = (e: Event) => {
    const target = e.target as HTMLInputElement;
    this.setState({ name: target.value });
  };

  // ---- Theme ----

  toggleTheme = () => {
    const newTheme = this.state.theme === 'dark' ? 'light' : 'dark';
    this.setState({ theme: newTheme });
    document.documentElement.setAttribute('data-theme', newTheme);
    storeApi.set('app-state', { ...this.state, theme: newTheme });
  };

  // ---- Modal ----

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
    this.setState({ isModalOpen: false });
  };

  // ---- Todos ----

  handleTodoSubmit = async (e: SubmitEvent) => {
    e.preventDefault();
    e.stopPropagation(); // Prevent event from bubbling to modal overlay
    const form = e.target as HTMLFormElement;
    const input = form.querySelector('input') as HTMLInputElement;
    if (input.value.trim()) {
      const priority = (form.querySelector('select') as HTMLSelectElement).value as Priority;
      const projectId = (form.querySelectorAll('select')[1] as HTMLSelectElement).value;
      const dueDate = (form.querySelector('input[type="date"]') as HTMLInputElement).value || null;

      await this.addTodo(input.value.trim(), {
        priority,
        projectId: projectId || null,
        dueDate,
      });
      input.value = '';
    }
  };

  addTodo = async (
    text: string,
    options?: {
      priority?: Todo['priority'];
      projectId?: Todo['projectId'];
      dueDate?: Todo['dueDate'];
    }
  ): Promise<void> => {
    if (!text.trim()) {
      return;
    }

    try {
      const newTodo = await api.createTodo(text, options);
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

  async clearCompleted() {
    try {
      const removed = await api.clearCompleted();
      this.setState({
        todos: this.state.todos.filter(t => !t.completed),
      });
      this.persistState();
      if (removed > 0) {
        this.showToast(`Cleared ${removed} completed todo(s)`, 'success');
      }
    } catch (_) {
      this.showToast('Failed to clear completed todos', 'error');
    }
  }

  // ---- Project modal ----

  openProjectModal = () => {
    this.setState({ isProjectModalOpen: true });
  };

  closeProjectModal = () => {
    this.setState({ isProjectModalOpen: false });
  };

  async createProject() {
    const name = (document.getElementById('project-name-input') as HTMLInputElement).value.trim();
    const color = (document.getElementById('project-color-input') as HTMLInputElement).value;

    if (!name) {
      this.showToast('Project name is required', 'error');
      return;
    }

    try {
      const project = await api.createProject(name, color);
      this.setState({ projects: [...this.state.projects, project] });
      this.closeProjectModal();
      this.showToast(`Project "${project.name}" created!`, 'success');
    } catch (_) {
      this.showToast('Failed to create project', 'error');
    }
  }

  handleProjectNameChange = (e: Event) => {
    const target = e.target as HTMLInputElement;
    // This is just for controlled input; we read value on submit
    void target;
  };

  persistState() {
    storeApi.set('app-state', this.state);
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

  private escapeHtml(text: string): string {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  render() {
    const { theme, filter, projects, todos } = this.state;
    const pendingCount = todos.filter(t => !t.completed).length;
    const filtered = this.filteredTodos;

    return `
      <div class="app min-h-screen flex flex-col" data-theme="${theme}">
        <!-- Header -->
        <header class="flex items-center justify-between p-md border-b" style="border-color: var(--color-border);">
          <div class="flex items-center gap-sm">
            <h1 class="text-xl font-bold">CYBERIA Pro</h1>
            <span class="text-xs text-muted">Tasks</span>
          </div>
          <div class="flex items-center gap-sm">
            <button
              class="btn btn--ghost btn--sm"
              data-action="toggleTheme"
              aria-label="Toggle theme"
            >
              ${theme === 'dark' ? '☀️' : '🌙'}
            </button>
            <button
              class="btn btn--primary"
              data-action="openModal"
            >
              + Add Task
            </button>
          </div>
        </header>

        <!-- Main Content -->
        <main class="flex-1 p-lg" style="max-width: 1000px; margin: 0 auto; width: 100%;">
          <!-- Filter Bar -->
          <section class="mb-lg">
            <div class="card p-lg" style="background: var(--color-bg-elevated); border-radius: var(--radius-lg); border: 1px solid var(--color-border);">
              <div class="flex flex-col gap-md">
                <!-- Search -->
                <div class="flex items-center gap-sm">
                  <label class="text-sm text-muted" for="search-input">Search</label>
                  <input
                    type="text"
                    id="search-input"
                    class="input flex-1"
                    placeholder="Search tasks..."
                    value="${this.escapeHtml(filter.search)}"
                    data-input="setSearch"
                    aria-label="Search tasks"
                  />
                </div>

                <!-- Quick filters -->
                <div class="flex flex-wrap gap-sm items-center">
                  <label class="text-sm text-muted" for="project-filter">Project</label>
                  <select
                    id="project-filter"
                    class="input"
                    aria-label="Project filter"
                  >
                    <option value="">All projects</option>
                    ${projects
                      .map(
                        p =>
                          `<option value="${p.id}" ${
                            filter.projectId === p.id ? 'selected' : ''
                          }>${this.escapeHtml(p.name)}</option>`
                      )
                      .join('')}
                  </select>
                  <label class="text-sm text-muted" for="priority-filter">Priority</label>
                  <select
                    id="priority-filter"
                    class="input"
                    aria-label="Priority filter"
                  >
                    <option value="">All priorities</option>
                    ${['low', 'medium', 'high']
                      .map(
                        p =>
                          `<option value="${p}" ${
                            filter.priority === p ? 'selected' : ''
                          }>${PRIORITY_LABELS[p as Priority]}</option>`
                      )
                      .join('')}
                  </select>
                  <label class="text-sm text-muted" for="completed-filter">Status</label>
                  <select
                    id="completed-filter"
                    class="input"
                    aria-label="Completion filter"
                  >
                    <option value="all" ${filter.completed === 'all' ? 'selected' : ''}>All</option>
                    <option value="active" ${
                      filter.completed === 'active' ? 'selected' : ''
                    }>Active</option>
                    <option value="completed" ${
                      filter.completed === 'completed' ? 'selected' : ''
                    }>Completed</option>
                  </select>
                </div>
              </div>
            </div>
          </section>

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

          <!-- Tasks Section -->
          <section>
            <div class="flex items-center justify-between mb-md">
              <div>
                <h2 class="text-lg font-semibold">Tasks (${pendingCount} pending)</h2>
                <p class="text-sm text-muted">${filtered.length} task(s) matching filter</p>
              </div>
              ${
                pendingCount > 0
                  ? `
                <button
                  class="btn btn--ghost btn--sm"
                  data-action="clearCompleted"
                  aria-label="Clear completed tasks"
                >
                  Clear completed
                </button>
              `
                  : ''
              }
            </div>

            ${
              filtered.length === 0
                ? `
              <div class="card p-xl text-center text-muted" style="background: var(--color-bg-elevated); border-radius: var(--radius-lg); border: 1px solid var(--color-border);">
                <p class="text-lg">No tasks found</p>
                <p class="text-sm">Try adjusting your filters or add a new task!</p>
              </div>
            `
                : `
              <ul class="space-sm" role="list">
                ${filtered
                  .map(todo => {
                    const project = projects.find(p => p.id === todo.projectId);
                    const priorityColor = PRIORITY_COLORS[todo.priority as Priority];
                    return `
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
                        <div class="flex flex-col flex-1 gap-xs">
                          <span class="${todo.completed ? 'line-through text-muted' : ''}">${this.escapeHtml(todo.text)}</span>
                          <div class="flex items-center gap-sm">
                            ${
                              project
                                ? `
                              <span class="text-xs" style="color: ${project.color}; background: ${project.color}22; padding: 1px 6px; border-radius: var(--radius-sm);">
                                ${this.escapeHtml(project.name)}
                              </span>
                            `
                                : ''
                            }
                            <span class="text-xs" style="color: ${priorityColor}; font-weight: 600;">
                              ${PRIORITY_LABELS[todo.priority as Priority]}
                            </span>
                            ${
                              todo.dueDate
                                ? `
                              <span class="text-xs text-muted">${new Date(todo.dueDate).toLocaleDateString()}</span>
                            `
                                : ''
                            }
                          </div>
                        </div>
                      </div>
                      <button
                        class="btn btn--ghost btn--sm"
                        data-action="deleteTodo"
                        data-todo-id="${todo.id}"
                        aria-label="Delete task"
                      >
                        🗑️
                      </button>
                    </li>
                  `;
                  })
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
                <h2 id="modal-title" class="modal-title">Add New Task</h2>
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
                    aria-label="Task text"
                  />
                  <div class="flex flex-col gap-sm">
                    <label class="text-sm text-muted" for="modal-priority">Priority</label>
                    <select id="modal-priority" class="input" aria-label="Task priority">
                      ${['low', 'medium', 'high']
                        .map(p => `<option value="${p}">${PRIORITY_LABELS[p as Priority]}</option>`)
                        .join('')}
                    </select>
                  </div>
                  <div class="flex flex-col gap-sm">
                    <label class="text-sm text-muted" for="modal-project">Project</label>
                    <select id="modal-project" class="input" aria-label="Task project">
                      <option value="">No project</option>
                      ${projects
                        .map(p => `<option value="${p.id}">${this.escapeHtml(p.name)}</option>`)
                        .join('')}
                    </select>
                  </div>
                  <div class="flex flex-col gap-sm">
                    <label class="text-sm text-muted" for="modal-due-date">Due date</label>
                    <input type="date" id="modal-due-date" class="input" aria-label="Due date" />
                  </div>
                  <div class="flex justify-end gap-sm mt-md">
                    <button class="btn btn--secondary" type="button" data-action="closeModal">Cancel</button>
                    <button class="btn btn--primary" type="submit" data-event="click.stop">Add Task</button>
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
          <p>CYBERIA Pro Task Manager</p>
          <p class="mt-xs">
            <button class="btn btn--ghost btn--sm" data-action="openProjectModal">+ New Project</button>
          </p>
        </footer>

        <!-- Project modal -->
        ${
          this.state.isProjectModalOpen
            ? `
          <div class="modal-overlay" data-action="closeProjectModal" role="dialog" aria-modal="true" aria-labelledby="project-modal-title">
            <div class="modal-content">
              <div class="modal-header">
                <h2 id="project-modal-title" class="modal-title">New Project</h2>
                <button class="modal-close" data-action="closeProjectModal" aria-label="Close modal">✕</button>
              </div>
              <div class="modal-body">
                <form data-submit="createProject" class="flex flex-col gap-md">
                  <div class="flex flex-col gap-sm">
                    <label class="text-sm text-muted" for="project-name-input">Project name</label>
                    <input
                      type="text"
                      id="project-name-input"
                      class="input"
                      placeholder="e.g. Work, Personal, Study"
                      aria-label="Project name"
                    />
                  </div>
                  <div class="flex flex-col gap-sm">
                    <label class="text-sm text-muted" for="project-color-input">Color</label>
                    <input type="color" id="project-color-input" class="input" value="#4ecdc4" />
                  </div>
                  <div class="flex justify-end gap-sm mt-md">
                    <button class="btn btn--secondary" type="button" data-action="closeProjectModal">Cancel</button>
                    <button class="btn btn--primary" type="submit" data-event="click.stop">Create Project</button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        `
            : ''
        }
      </div>
    `;
  }
}

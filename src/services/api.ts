// services/api.ts - API service with mock implementation
import { storeApi } from './store';

import type { Project, Todo, TodoFilter } from '@/types';
import { DEFAULT_FILTER } from '@/types';

// Mock delay for realistic simulation
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Generate unique ID
const generateId = () => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

// Storage keys
const TODOS_KEY = 'todos';
const PROJECTS_KEY = 'projects';
const FILTER_KEY = 'todo-filter';

let initialized = false;

function initializeTodos() {
  if (initialized) {
    return;
  }
  initialized = true;

  const existing = storeApi.get<Todo[]>(TODOS_KEY);
  if (!existing || existing.length === 0) {
    const sampleTodos: Todo[] = [
      {
        id: generateId(),
        text: 'Learn CYBERIA autonomous development',
        completed: true,
        priority: 'high',
        projectId: 'work',
        dueDate: null,
        createdAt: Date.now() - 86400000,
        updatedAt: Date.now() - 86400000,
      },
      {
        id: generateId(),
        text: 'Build a complete app with tests',
        completed: false,
        priority: 'medium',
        projectId: 'work',
        dueDate: null,
        createdAt: Date.now() - 43200000,
        updatedAt: Date.now() - 43200000,
      },
      {
        id: generateId(),
        text: 'Deploy to production',
        completed: false,
        priority: 'high',
        projectId: null,
        dueDate: null,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      },
    ];
    storeApi.set(TODOS_KEY, sampleTodos);
  }

  // Initialize default projects if empty
  const existingProjects = storeApi.get<Project[]>(PROJECTS_KEY);
  if (!existingProjects || existingProjects.length === 0) {
    storeApi.set(PROJECTS_KEY, [
      { id: 'personal', name: 'Личное', color: '#4ecdc4', createdAt: Date.now() },
      { id: 'work', name: 'Работа', color: '#ff6b8a', createdAt: Date.now() },
      { id: 'study', name: 'Обучение', color: '#a29bfe', createdAt: Date.now() },
    ]);
  }

  // Initialize default filter if empty
  const existingFilter = storeApi.get<TodoFilter>(FILTER_KEY);
  if (!existingFilter) {
    storeApi.set(FILTER_KEY, DEFAULT_FILTER);
  }
}

export const api = {
  // Get all todos with optional filtering
  async getTodos(filter?: Partial<TodoFilter>): Promise<Todo[]> {
    initializeTodos();
    await delay(100); // Simulate network
    const todos = storeApi.get<Todo[]>(TODOS_KEY) || [];

    if (!filter) {
      return todos;
    }

    return todos.filter(todo => {
      if (filter.search) {
        const q = filter.search.toLowerCase();
        if (!todo.text.toLowerCase().includes(q)) {
          return false;
        }
      }
      if (filter.projectId !== undefined && filter.projectId !== null) {
        if (todo.projectId !== filter.projectId) {
          return false;
        }
      }
      if (filter.priority) {
        if (todo.priority !== filter.priority) {
          return false;
        }
      }
      if (filter.completed === 'active' && todo.completed) {
        return false;
      }
      if (filter.completed === 'completed' && !todo.completed) {
        return false;
      }
      return true;
    });
  },

  // Get all projects
  async getProjects(): Promise<Project[]> {
    initializeTodos();
    await delay(50);
    return storeApi.get<Project[]>(PROJECTS_KEY) || [];
  },

  // Create a new project
  async createProject(name: string, color: string): Promise<Project> {
    initializeTodos();
    await delay(100);
    const projects = storeApi.get<Project[]>(PROJECTS_KEY) || [];
    const newProject: Project = {
      id: generateId(),
      name,
      color,
      createdAt: Date.now(),
    };
    storeApi.set(PROJECTS_KEY, [...projects, newProject]);
    return newProject;
  },

  // Create a new todo
  async createTodo(
    text: string,
    options?: {
      priority?: Todo['priority'];
      projectId?: Todo['projectId'];
      dueDate?: Todo['dueDate'];
    }
  ): Promise<Todo> {
    initializeTodos();
    await delay(200); // Simulate network

    const todos = storeApi.get<Todo[]>(TODOS_KEY) || [];
    const newTodo: Todo = {
      id: generateId(),
      text,
      completed: false,
      priority: options?.priority ?? 'medium',
      projectId: options?.projectId ?? null,
      dueDate: options?.dueDate ?? null,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    storeApi.set(TODOS_KEY, [...todos, newTodo]);
    return newTodo;
  },

  // Update a todo
  async updateTodo(
    id: string,
    updates: Partial<Pick<Todo, 'text' | 'completed' | 'priority' | 'projectId' | 'dueDate'>>
  ): Promise<Todo> {
    initializeTodos();
    await delay(150); // Simulate network

    const todos = storeApi.get<Todo[]>(TODOS_KEY) || [];
    const index = todos.findIndex(t => t.id === id);

    if (index === -1) {
      throw new Error('Todo not found');
    }

    const updated: Todo = {
      ...todos[index],
      ...updates,
      updatedAt: Date.now(),
    };

    const newTodos = [...todos];
    newTodos[index] = updated;
    storeApi.set(TODOS_KEY, newTodos);

    return updated;
  },

  // Delete a todo
  async deleteTodo(id: string): Promise<void> {
    initializeTodos();
    await delay(100); // Simulate network

    const todos = storeApi.get<Todo[]>(TODOS_KEY) || [];
    const filtered = todos.filter(t => t.id !== id);
    storeApi.set(TODOS_KEY, filtered);
  },

  // Clear completed todos
  async clearCompleted(): Promise<number> {
    initializeTodos();
    await delay(100);

    const todos = storeApi.get<Todo[]>(TODOS_KEY) || [];
    const initialLength = todos.length;
    const filtered = todos.filter(t => !t.completed);
    storeApi.set(TODOS_KEY, filtered);

    return initialLength - filtered.length;
  },

  // Save filter preferences
  async saveFilter(filter: TodoFilter): Promise<void> {
    initializeTodos();
    await delay(50);
    storeApi.set(FILTER_KEY, filter);
  },

  // Get saved filter
  async getFilter(): Promise<TodoFilter> {
    initializeTodos();
    await delay(50);
    return storeApi.get<TodoFilter>(FILTER_KEY) || DEFAULT_FILTER;
  },

  // Health check
  async health(): Promise<{ status: string; timestamp: number }> {
    await delay(50);
    return { status: 'ok', timestamp: Date.now() };
  },
};

// Export for testing - allows swapping with real API
export const createApiClient = (baseUrl: string = '') => {
  const request = async <T>(endpoint: string, options: RequestInit = {}): Promise<T> => {
    const url = `${baseUrl}${endpoint}`;
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }

    return response.json();
  };

  return {
    getTodos: () => request<Todo[]>('/todos'),
    createTodo: (text: string) =>
      request<Todo>('/todos', {
        method: 'POST',
        body: JSON.stringify({ text }),
      }),
    updateTodo: (id: string, updates: Partial<Todo>) =>
      request<Todo>(`/todos/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(updates),
      }),
    deleteTodo: (id: string) => request<void>(`/todos/${id}`, { method: 'DELETE' }),
    health: () => request<{ status: string }>('/health'),
  };
};

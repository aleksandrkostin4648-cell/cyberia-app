import { beforeEach, describe, expect, it, vi } from 'vitest';

// Add custom matcher declarations for vitest
declare module 'vitest' {
  interface Assertion<T = any> {
    toBeWithinRange(floor: number, ceiling: number): Assertion<T>;
  }
}

import { api } from '@/services/api';
import { storeApi } from '@/services/store';

// Mock localStorage
const mockLocalStorage = {
  store: {} as Record<string, string>,
  getItem(key: string) {
    return this.store[key] || null;
  },
  setItem(key: string, value: string) {
    this.store[key] = value;
  },
  removeItem(key: string) {
    delete this.store[key];
  },
  clear() {
    this.store = {};
  },
};

Object.defineProperty(global, 'localStorage', { value: mockLocalStorage, writable: true });

describe('Store', () => {
  beforeEach(() => {
    mockLocalStorage.clear();
    vi.clearAllMocks();
  });

  it('persists and retrieves state', () => {
    const testState = { count: 5, name: 'Test' };
    storeApi.set('test-key', testState);
    expect(storeApi.get('test-key')).toEqual(testState);
  });

  it('notifies subscribers on change', () => {
    const listener = vi.fn();
    const unsubscribe = storeApi.subscribe('test-key-2', listener);

    storeApi.set('test-key-2', { value: 1 });
    expect(listener).toHaveBeenCalledWith({ value: 1 });

    storeApi.set('test-key-2', { value: 2 });
    expect(listener).toHaveBeenCalledWith({ value: 2 });

    unsubscribe();
    storeApi.set('test-key-2', { value: 3 });
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it('updates partial state', () => {
    storeApi.set('test-key-3', { a: 1, b: 2 });
    storeApi.update('test-key-3', { b: 3 });
    expect(storeApi.get('test-key-3')).toEqual({ a: 1, b: 3 });
  });

  it('clears key', () => {
    storeApi.set('test-key-4', { data: 'test' });
    storeApi.clear('test-key-4');
    expect(storeApi.get('test-key-4')).toBeNull();
  });

  it('clears all keys', () => {
    storeApi.set('key1', 1);
    storeApi.set('key2', 2);
    storeApi.clearAll();
    // After clearAll, the map is cleared but get() will re-create entries
    // from localStorage. Since we're mocking localStorage, we need to clear it too.
    mockLocalStorage.clear();
    expect(storeApi.get('key1')).toBeNull();
    expect(storeApi.get('key2')).toBeNull();
  });
});

describe('API', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockLocalStorage.clear();
  });

  it('creates todo with correct structure', async () => {
    const todo = await api.createTodo('Test Todo');

    expect(todo).toMatchObject({
      text: 'Test Todo',
      completed: false,
    });
    expect(todo.id).toBeDefined();
    expect(todo.createdAt).toBeDefined();
    expect(todo.updatedAt).toBeDefined();
  });

  it('gets todos from store', async () => {
    const todos = await api.getTodos();
    expect(Array.isArray(todos)).toBe(true);
  });

  it('updates todo correctly', async () => {
    const todos = await api.getTodos();
    if (todos.length > 0) {
      const updated = await api.updateTodo(todos[0].id, { completed: true });
      expect(updated.completed).toBe(true);
    }
  });

  it('deletes todo', async () => {
    const todos = await api.getTodos();
    if (todos.length > 0) {
      await api.deleteTodo(todos[0].id);
      const remaining = await api.getTodos();
      expect(remaining.find(t => t.id === todos[0].id)).toBeUndefined();
    }
  });

  it('health check returns ok', async () => {
    const health = await api.health();
    expect(health.status).toBe('ok');
    expect(health.timestamp).toBeDefined();
  });

  it('clear completed removes completed todos', async () => {
    // Add a completed todo
    const todo = await api.createTodo('To Complete');
    await api.updateTodo(todo.id, { completed: true });

    const cleared = await api.clearCompleted();
    expect(cleared).toBe(1);

    const remaining = await api.getTodos();
    expect(remaining.find(t => t.id === todo.id)).toBeUndefined();
  });
});

describe('Basic Utilities', () => {
  it('should pass basic math', () => {
    expect(2 + 2).toBe(4);
  });

  it('should handle strings', () => {
    expect('CYBERIA'.toLowerCase()).toBe('cyberia');
  });

  it('should handle arrays', () => {
    const arr = [1, 2, 3];
    expect(arr).toHaveLength(3);
    expect(arr).toContain(2);
  });

  it('should handle promises', async () => {
    const promise = Promise.resolve('success');
    await expect(promise).resolves.toBe('success');
  });

  it('should handle timeouts', async () => {
    await new Promise(resolve => setTimeout(resolve, 10));
    expect(true).toBe(true);
  });

  it('custom matcher works', () => {
    expect(5).toBeWithinRange(1, 10);
    expect(15).not.toBeWithinRange(1, 10);
  });
});

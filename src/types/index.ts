// types/index.ts - Shared type definitions for CYBERIA app

export type Priority = 'low' | 'medium' | 'high';

export interface Todo {
  id: string;
  text: string;
  completed: boolean;
  priority: Priority;
  projectId: string | null;
  dueDate: string | null;
  createdAt: number;
  updatedAt: number;
}

export interface Project {
  id: string;
  name: string;
  color: string;
  createdAt: number;
}

export interface TodoFilter {
  search: string;
  projectId: string | null;
  priority: Priority | null;
  completed: 'all' | 'active' | 'completed';
}

export const DEFAULT_FILTER: TodoFilter = {
  search: '',
  projectId: null,
  priority: null,
  completed: 'all',
};

export const PRIORITIES: Priority[] = ['low', 'medium', 'high'];

export const PRIORITY_LABELS: Record<Priority, string> = {
  low: 'Низкий',
  medium: 'Средний',
  high: 'Высокий',
};

export const PRIORITY_COLORS: Record<Priority, string> = {
  low: 'var(--color-success)',
  medium: 'var(--color-warning)',
  high: 'var(--color-error)',
};

export const DEFAULT_PROJECTS: Project[] = [
  {
    id: 'personal',
    name: 'Личное',
    color: '#4ecdc4',
    createdAt: Date.now(),
  },
  {
    id: 'work',
    name: 'Работа',
    color: '#ff6b8a',
    createdAt: Date.now(),
  },
  {
    id: 'study',
    name: 'Обучение',
    color: '#a29bfe',
    createdAt: Date.now(),
  },
];

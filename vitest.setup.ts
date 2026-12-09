// vitest.setup.ts - Global test setup
import { vi } from 'vitest';
import '@testing-library/jest-dom';

// Mock console methods to reduce noise in tests
global.console = {
  ...console,
  log: vi.fn(),
  warn: vi.fn(),
  error: vi.fn(),
  info: vi.fn(),
  debug: vi.fn(),
};

// Global test timeout
vi.setConfig({ testTimeout: 10000 });

// Cleanup after each test
afterEach(() => {
  vi.clearAllMocks();
  document.body.innerHTML = '';
});

// Custom matchers
expect.extend({
  toBeWithinRange(received: number, floor: number, ceiling: number) {
    const pass = received >= floor && received <= ceiling;
    return {
      message: () =>
        `expected ${received} ${pass ? 'not ' : ''}to be within range ${floor} - ${ceiling}`,
      pass,
    };
  },
});

declare global {
  namespace Vi {
    interface JestMatchers<T> {
      toBeWithinRange(floor: number, ceiling: number): Vi.JestCustomMatcherResult;
    }
  }
}
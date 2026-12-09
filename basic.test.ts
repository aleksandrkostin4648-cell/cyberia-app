import { describe, expect, it } from 'vitest';

describe('CYBERIA Basic Tests', () => {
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
});

describe('Async Tests', () => {
  it('should handle promises', async () => {
    const promise = Promise.resolve('success');
    await expect(promise).resolves.toBe('success');
  });

  it('should handle timeouts', async () => {
    await new Promise(resolve => setTimeout(resolve, 10));
    expect(true).toBe(true);
  });
});

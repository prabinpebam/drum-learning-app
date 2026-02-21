const backingStore: Record<string, unknown> = {};

class MockStore {
  constructor(options?: { defaults?: Record<string, unknown> }) {
    if (options?.defaults) {
      for (const [key, value] of Object.entries(options.defaults)) {
        if (!(key in backingStore)) {
          backingStore[key] = value;
        }
      }
    }
  }

  get(key: string, defaultValue?: unknown): unknown {
    return key in backingStore ? backingStore[key] : defaultValue;
  }

  set(key: string, value: unknown): void {
    backingStore[key] = value;
  }

  delete(key: string): void {
    delete backingStore[key];
  }

  clear(): void {
    for (const k of Object.keys(backingStore)) {
      delete backingStore[k];
    }
  }

  has(key: string): boolean {
    return key in backingStore;
  }
}

// Expose for test inspection
(MockStore as any).__backingStore = backingStore;

export default MockStore;

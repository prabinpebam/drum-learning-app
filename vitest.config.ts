import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['tests/unit/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov'],
      include: ['electron/**/*.ts', 'src/**/*.ts'],
      exclude: ['**/*.d.ts', '**/types/**'],
    },
    alias: {
      '@electron': path.resolve(__dirname, 'electron'),
      '@src': path.resolve(__dirname, 'src'),
      '@shared': path.resolve(__dirname, 'src/types'),
    },
  },
});

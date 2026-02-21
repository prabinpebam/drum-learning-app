import { defineConfig, externalizeDepsPlugin } from 'electron-vite';
import path from 'path';

export default defineConfig({
  main: {
    plugins: [externalizeDepsPlugin({ exclude: ['electron-store'] })],
    build: {
      outDir: 'dist-electron/main',
      rollupOptions: {
        input: path.resolve(__dirname, 'electron/main.ts'),
      },
    },
    resolve: {
      alias: {
        '@electron': path.resolve(__dirname, 'electron'),
        '@shared': path.resolve(__dirname, 'src/types'),
      },
    },
  },
  preload: {
    plugins: [externalizeDepsPlugin()],
    build: {
      outDir: 'dist-electron/preload',
      rollupOptions: {
        input: path.resolve(__dirname, 'electron/preload.ts'),
      },
    },
  },
  renderer: {
    root: 'src',
    build: {
      outDir: path.resolve(__dirname, 'dist-electron/renderer'),
      rollupOptions: {
        input: path.resolve(__dirname, 'src/index.html'),
      },
    },
    resolve: {
      alias: {
        '@src': path.resolve(__dirname, 'src'),
        '@shared': path.resolve(__dirname, 'src/types'),
      },
    },
  },
});

import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { pythonRunnerPlugin } from './server/pythonMiddleware.ts';

export default defineConfig({
  plugins: [react(), pythonRunnerPlugin()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.ts'],
  },
});

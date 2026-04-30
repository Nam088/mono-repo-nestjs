import { defineConfig } from 'vitest/config';
import swc from 'unplugin-swc';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  oxc: false,
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./apps/api/src', import.meta.url)),
      '@api': fileURLToPath(new URL('./apps/api/src', import.meta.url)),
      '@auth': fileURLToPath(new URL('./apps/auth/src', import.meta.url)),
      '@nam088/shared': fileURLToPath(new URL('./packages/shared/src', import.meta.url)),
    },
  },
  plugins: [
    swc.vite({
      jsc: {
        target: 'es2024',
        transform: {   
          legacyDecorator: true,
          decoratorMetadata: true,
        },
      },
      sourceMaps: true,
    }),
  ],
  test: {
    environment: 'node',
    include: ['apps/**/*.spec.ts', 'packages/**/*.spec.ts'],
    globals: true,
    coverage: {
      reporter: ['clover', 'json', 'lcov', 'text'],
      include: ['apps/**/*.ts', 'packages/**/*.ts'],
      exclude: [
        '**/*.spec.ts',
        '**/*.module.ts',
        '**/*.controller.ts',
        '**/main.ts',
        '**/config/**/*.ts',
        '**/dto/**/*.ts',
        '**/migrations/**/*.ts',
        '**/*.interface.ts',
        '**/*.query.ts',
        '**/*.command.ts',
        '**/*.event.ts',
        '**/index.ts',
        '**/.gitkeep',
      ],
    },
    disableConsoleIntercept: true,
    clearMocks: true,
    setupFiles: ['reflect-metadata'],
    fileParallelism: false,
    testTimeout: 60_000,
  },
});

import { defineConfig } from 'vitest/config'
import tsconfigPaths from 'vite-tsconfig-paths'

export default defineConfig({
  plugins: [tsconfigPaths()],
  test: {
    environment: 'node',
    setupFiles: ['./vitest.setup.ts'],
    include: ['tests/unit/**/*.spec.ts', 'tests/int/**/*.int.spec.ts'],
    testTimeout: 30000,
    hookTimeout: 60000,
    // Integration suites share one Payload/PostgreSQL schema push on init;
    // parallel inits race on enum creation. Few files — run them serially.
    fileParallelism: false,
  },
})

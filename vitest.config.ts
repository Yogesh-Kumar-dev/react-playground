import { defineConfig } from 'vitest/config'

// Separate from vite.config.ts, because these tests don't need its browser and Tailwind plugins.
export default defineConfig({
  test: {
    include: ['src/**/*.test.{ts,tsx}'],
  },
})

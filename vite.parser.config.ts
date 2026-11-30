import { defineConfig } from 'vite'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(fileURLToPath(import.meta.url), '..')

/** Bundles the report parser for the Node SQLite API (`/api/extract`). */
export default defineConfig({
  build: {
    lib: {
      entry: resolve(root, 'src/parse/reportParser.ts'),
      name: 'reportParser',
      formats: ['esm'],
      fileName: () => 'reportParser.js',
    },
    outDir: 'server/gen',
    emptyOutDir: true,
    rollupOptions: {
      output: { inlineDynamicImports: true },
    },
  },
})
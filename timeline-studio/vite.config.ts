import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Builds one self-contained dist/index.html (scripts and styles inlined).
export default defineConfig({
  plugins: [viteSingleFile()],
  build: { target: 'es2020', modulePreload: false },
  test: { environment: 'node' },
} as any);

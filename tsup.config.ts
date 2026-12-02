import { defineConfig } from 'tsup';

export default defineConfig([
  // Library builds (ESM + CJS + .d.ts)
  {
    entry: {
      index: 'src/index.ts',
      auto: 'src/auto.ts',
    },
    format: ['esm', 'cjs'],
    dts: true,
    sourcemap: true,
    clean: true,
    treeshake: true,
    minify: false,
    target: 'es2022',
  },
  // CDN IIFE global bundle (auto-initializes when loaded via <script> with data-* attrs)
  {
    entry: {
      snowies: 'src/cdn.ts',
    },
    format: ['iife'],
    globalName: 'Snowies',
    sourcemap: true,
    clean: false,
    treeshake: true,
    minify: true,
    target: 'es2020',
    outExtension() {
      return { js: '.global.js' };
    },
  },
]);

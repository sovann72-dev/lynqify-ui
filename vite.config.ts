/// <reference types="vitest" />
import { resolve } from 'path';
import react from '@vitejs/plugin-react';
import dts from 'vite-plugin-dts';
import tsconfigPaths from 'vite-tsconfig-paths';
import { defineConfig } from 'vitest/config';

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tsconfigPaths(),
    dts({
      tsconfigPath: './tsconfig.app.json',
      insertTypesEntry: true,
      bundleTypes: false,
    }),
  ] as any,
  build: {
    lib: {
      entry: {
        index: resolve(__dirname, 'src/index.ts'),
        'tiptap/react': resolve(__dirname, 'src/tiptap/react.ts'),
        'tiptap/core': resolve(__dirname, 'src/tiptap/core.ts'),
      },
      name: 'LynqifyUI',
      fileName: (format, entryName) =>
        `${entryName === 'index' ? 'lynqify-ui' : entryName}.${format === 'es' ? 'js' : 'umd.cjs'}`,
      formats: ['es'],
    },
    rollupOptions: {
      external: ['react', 'react-dom'],
      output: {
        globals: {
          react: 'React',
          'react-dom': 'ReactDOM',
          '@tiptap/core': 'TipTapCore',
          '@tiptap/react': 'TipTapReact',
        },
      },
    },
  },
  test: {
    globals: true,
    environment: 'node',
    include: ['tests/arch/**/*.{spec,test}.ts'],
  },
});

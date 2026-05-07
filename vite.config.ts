import { resolve } from 'path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import dts from 'vite-plugin-dts';
import tsconfigPaths from 'vite-tsconfig-paths';

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tsconfigPaths(),
    dts({
      tsconfigPath: './tsconfig.app.json',
      insertTypesEntry: true,
      bundleTypes: true,
    }),
  ],
  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      name: 'LynqifyUI',
      fileName: 'lynqify-ui',
      formats: ['es', 'umd'],
    },
    rollupOptions: {
      external: [
        'react',
        'react-dom',
        '@tiptap/core',
        '@tiptap/extension-bold',
        '@tiptap/extension-color',
        '@tiptap/extension-document',
        '@tiptap/extension-file-handler',
        '@tiptap/extension-hard-break',
        '@tiptap/extension-heading',
        '@tiptap/extension-highlight',
        '@tiptap/extension-image',
        '@tiptap/extension-italic',
        '@tiptap/extension-link',
        '@tiptap/extension-list',
        '@tiptap/extension-mention',
        '@tiptap/extension-paragraph',
        '@tiptap/extension-table',
        '@tiptap/extension-text',
        '@tiptap/extension-text-align',
        '@tiptap/extension-text-style',
        '@tiptap/extension-underline',
        '@tiptap/extensions',
        '@tiptap/pm',
        '@tiptap/react',
        '@tiptap/starter-kit',
        '@tiptap/suggestion',
      ],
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
});

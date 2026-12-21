import { defineConfig, transformWithEsbuild } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [
    {
      name: 'legacy-jsx',
      enforce: 'pre',
      async transform(code, id) {
        if (!/\/src\/.*\.js$/.test(id)) return null;
        return transformWithEsbuild(code, id, { loader: 'jsx', jsx: 'automatic' });
      }
    },
    react()
  ],
  optimizeDeps: { esbuildOptions: { loader: { '.js': 'jsx' } } },
  build: { outDir: 'build' },
  test: { environment: 'jsdom', globals: true },
  server: { proxy: Object.fromEntries(['/auth', '/users', '/profile', '/posts'].map(path => [path, {
    target: 'http://localhost:5000',
    bypass: req => req.headers.accept?.includes('text/html') ? '/index.html' : undefined
  }])) },
});

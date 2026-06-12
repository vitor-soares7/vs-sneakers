import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// O frontend roda em http://localhost:5173 e tudo que comeca com /api
// e' redirecionado para o backend Express em http://localhost:3001.
export default defineConfig({
  root: 'web',
  plugins: [react()],
  server: {
    // Bind explicito em IPv4 para evitar o mismatch localhost->::1 (IPv6) no Windows.
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
    proxy: {
      '/api': 'http://127.0.0.1:3001',
    },
  },
  build: {
    outDir: '../dist',
    emptyOutDir: true,
  },
});

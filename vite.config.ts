import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // This repository is published at https://asadmmn.github.io/FlowForge-AI/
  // Keep asset URLs correct for GitHub Pages project hosting.
  base: '/FlowForge-AI/',
  plugins: [react()],
  server: {
    proxy: {
      '/api': { target: 'http://127.0.0.1:8000', changeOrigin: true },
    },
  },
});

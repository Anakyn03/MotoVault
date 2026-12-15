import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base: the repository name, so GitHub Pages serves the site at /MotoVault/.
export default defineConfig({
  plugins: [react()],
  base: '/MotoVault/',
  publicDir: 'static',
});

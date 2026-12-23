import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // GitHub Pages serves the site from a subfolder; a custom domain does not need this.
  base: process.env.BASE_PATH ?? '/',
  plugins: [react()],
});

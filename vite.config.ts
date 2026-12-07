import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true,
    // Where `npm run dev` sends API calls. Override with API_PROXY_TARGET.
    proxy: { "/api": process.env.API_PROXY_TARGET || "http://localhost:8081" },
    host: true,
  }
});

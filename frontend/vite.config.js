const { defineConfig } = require('vite');
const react = require('@vitejs/plugin-react');

// For ES Modules support in Vite config
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        secure: false,
      }
    }
  }
});

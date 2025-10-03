import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    base: '/', // Генерировать абсолютные пути, что необходимо для Vercel
    plugins: [react()],
    server: {
      proxy: {
        // Прокси для Moodle API
        '/api/moodle': {
          target: 'https://moodlenew.magboot.ru', // Ваш реальный URL Moodle
          changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/moodle/, ''),
        },
        '/api/gemini': {
          target: 'https://generativelanguage.googleapis.com',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api\/gemini/, '')
        }
      }
    },
    optimizeDeps: {
      exclude: ['lucide-react'],
    },
  };
});
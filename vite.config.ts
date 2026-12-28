import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'mimi-ji-web-entry',
      // The on-disk HTML uses a classic script that works without a server.
      // Let Vite handle TSX, HMR and hashed assets on the web.
      transformIndexHtml: {
        order: 'pre',
        handler(html, { filename }) {
          if (!filename.endsWith('/mimi-ji/index.html')) return
          return html
            .replace('href="data:,"', 'href="/mimi-ji/home.jpg"')
            .replace('<script src="./preview.js" defer></script>', '<script type="module" src="/src/mimi-ji.tsx"></script>')
        },
      },
    },
  ],
  build: {
    rolldownOptions: {
      input: ['index.html', 'mimi-ji/index.html'],
    },
  },
})

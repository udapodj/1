import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { qadaApiPlugin } from './dev/qadaApiPlugin.js'

export default defineConfig({
  plugins: [react(), tailwindcss(), qadaApiPlugin()],
  server: {
    port: 5173,
  },
})

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // Permite abrir el frontend desde los túneles de VS Code
    allowedHosts: ['.devtunnels.ms'],
  },
})

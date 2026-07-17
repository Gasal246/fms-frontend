import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vitejs.dev/config/
export default defineConfig({
  define: {
    // eslint-disable-next-line no-undef
    'process.env': process.env
  },
  plugins: [react(), tailwindcss()],
  build: {
    commonjsOptions: {
      transformMixedEsModules: true,
    }
  }
})

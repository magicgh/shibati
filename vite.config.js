import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 850,
    rollupOptions: {
      output: {
        manualChunks(module) {
          if (module.includes('/node_modules/three/')) return 'three'
        },
      },
    },
  },
})

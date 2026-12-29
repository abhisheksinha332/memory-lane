import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'three', test: /node_modules[\\/]three[\\/]/, priority: 10 },
            { name: 'r3f', test: /node_modules[\\/]@react-three[\\/]/, priority: 8 },
            { name: 'motion', test: /node_modules[\\/]framer-motion[\\/]/, priority: 6 },
          ],
        },
      },
    },
  },
})

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'
import { viteStaticCopy } from 'vite-plugin-static-copy'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    viteStaticCopy({
      targets: [
        {
          src: 'manifest.json',
          dest: '.'
        }
      ]
    })
  ],
  resolve: {
    alias: {
      '@': resolve(__dirname, './src')
    }
  },
  build: {
    outDir: 'dist',
    sourcemap: process.env.NODE_ENV === 'development',
    rollupOptions: {
      input: {
        // Side Panel
        sidepanel: resolve(__dirname, 'sidepanel.html'),
        // Options Page
        options: resolve(__dirname, 'options.html'),
        // Background Service Worker
        background: resolve(__dirname, 'src/background/index.ts'),
        // Content Script
        content: resolve(__dirname, 'src/content/index.ts')
      },
      output: {
        entryFileNames: (chunkInfo) => {
          // Background and content scripts need specific paths
          if (chunkInfo.name === 'background') {
            return 'src/background/index.js'
          }
          if (chunkInfo.name === 'content') {
            return 'src/content/index.js'
          }
          return 'assets/[name]-[hash].js'
        },
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: (assetInfo) => {
          // Content CSS needs specific path
          if (assetInfo.name === 'content.css') {
            return 'src/content/index.css'
          }
          return 'assets/[name]-[hash][extname]'
        }
      }
    }
  }
})

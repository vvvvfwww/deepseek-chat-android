import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: './',
  plugins: [react()],
  server: { port: 5173, host: true },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    rollupOptions: {
      output: {
        // 仅拆出 react；markdown/katex/highlight 随 Markdown 组件的动态
        // import 自然形成懒加载 chunk（首屏不加载）
        manualChunks: {
          react: ['react', 'react-dom'],
        },
      },
    },
  },
})

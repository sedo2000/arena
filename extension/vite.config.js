import { defineConfig } from 'vite';
import { resolve } from 'node:path';
export default defineConfig({
  root: resolve(import.meta.dirname),
  publicDir: 'public',
  build: {
    outDir: resolve(import.meta.dirname, '../extension-dist'),
    emptyOutDir: true,
    rollupOptions: {
      input: {
        popup: resolve(import.meta.dirname,'popup.html'),
        camera: resolve(import.meta.dirname,'camera.html'),
        preview: resolve(import.meta.dirname,'preview.html'),
        background: resolve(import.meta.dirname,'src/background.js'),
        content: resolve(import.meta.dirname,'src/content.js')
      },
      output: { entryFileNames: '[name].js', chunkFileNames:'assets/[name]-[hash].js', assetFileNames:'assets/[name]-[hash][extname]' }
    }
  }
});

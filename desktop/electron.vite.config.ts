import { resolve } from 'path'
import { defineConfig, externalizeDepsPlugin } from 'electron-vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Cross-src aliases: the desktop app (archived in desktop/) shares pure modules
// with the CLI engine, which live in ../src/{shared,utils,engine}.
const SHARED_ALIAS = {
  '@shared': resolve(__dirname, '../src/shared'),
  '@utils': resolve(__dirname, '../src/utils'),
  '@engine': resolve(__dirname, '../src/engine')
}

export default defineConfig({
  main: {
    plugins: [externalizeDepsPlugin()],
    resolve: { alias: SHARED_ALIAS },
    build: {
      outDir: resolve(__dirname, 'out/main'),
      rollupOptions: {
        input: {
          index: resolve(__dirname, 'main/index.ts')
        }
      }
    }
  },
  preload: {
    plugins: [externalizeDepsPlugin()],
    resolve: { alias: SHARED_ALIAS },
    build: {
      outDir: resolve(__dirname, 'out/preload'),
      rollupOptions: {
        input: {
          index: resolve(__dirname, 'preload/index.ts')
        }
      }
    }
  },
  renderer: {
    root: resolve(__dirname, 'renderer'),
    resolve: { alias: SHARED_ALIAS },
    build: {
      outDir: resolve(__dirname, 'out/renderer'),
      rollupOptions: {
        input: {
          index: resolve(__dirname, 'renderer/index.html')
        }
      }
    },
    plugins: [react(), tailwindcss()]
  }
})

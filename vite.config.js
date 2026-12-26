import vue from '@vitejs/plugin-vue'
import frappeui from 'frappe-ui/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  // Relative paths let any static host serve the build from any folder.
  base: './',
  plugins: [
    // There is no Frappe server, so the server-side plugins stay off.
    frappeui({ frappeProxy: false, jinjaBootData: false, buildConfig: false }),
    vue(),
  ],
})

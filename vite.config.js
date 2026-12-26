import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import tailwindcss from '@tailwindcss/vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Everything but the media goes into one index.html, so dist/index.html also opens with a double click.
export default defineConfig({
  base: './',
  plugins: [tailwindcss(), svelte(), viteSingleFile()],
  build: { chunkSizeWarningLimit: 2000 }
});

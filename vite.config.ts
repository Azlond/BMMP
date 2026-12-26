import { defineConfig } from 'vite';

export default defineConfig({
    // relative asset URLs, so the build also works from a subfolder (e.g. GitHub Pages)
    base: './',
    build: {
        outDir: 'dist'
    }
});

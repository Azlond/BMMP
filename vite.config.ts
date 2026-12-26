import { defineConfig } from 'vite';

export default defineConfig({
    // relative asset URLs, so the build also works from a subfolder (e.g. GitHub Pages)
    base: './',
    build: {
        outDir: 'dist',
        // Phaser alone is ~1.5 MB minified, the game code itself is small
        chunkSizeWarningLimit: 1600,
        rolldownOptions: {
            output: {
                codeSplitting: {
                    // Phaser in its own chunk: it changes far less often than the game code, so browsers can keep it cached
                    groups: [{ name: 'phaser', test: /node_modules[\\/]phaser[\\/]/ }]
                }
            }
        }
    }
});

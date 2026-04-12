import { defineConfig } from 'vite'
import { viteStaticCopy } from 'vite-plugin-static-copy'

export default defineConfig({
    build: {
        outDir: 'dist'
    },
    plugins: [
        // phaser-ce is a legacy UMD global loaded via <script> tag in index.html.
        // This copies it into dist so the relative path resolves after the build.
        viteStaticCopy({
            targets: [
                {
                    src: 'node_modules/phaser-ce/build/phaser.js',
                    dest: 'node_modules/phaser-ce/build'
                }
            ]
        })
    ]
})

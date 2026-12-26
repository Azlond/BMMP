import { defineConfig } from 'oxlint';

export default defineConfig({
    plugins: ['typescript'],
    env: {
        browser: true
    },
    rules: {
        'no-bitwise': 'off',
        'no-console': 'off',
        'no-plusplus': 'off',
        'no-unused-vars': 'warn',
        'typescript/no-unused-vars': 'warn'
    },
    ignorePatterns: ['dist/**', 'node_modules/**']
});

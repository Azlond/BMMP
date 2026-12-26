import { defineConfig } from 'oxfmt';

export default defineConfig({
    tabWidth: 4,
    singleQuote: true,
    trailingComma: 'none',
    printWidth: 120,
    ignorePatterns: ['public/**', 'presentation.txt']
});

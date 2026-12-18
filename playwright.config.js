// Run from this folder: npm i -D @playwright/test && npx playwright install chromium && npx playwright test
module.exports = { testDir: './tests', reporter: [['list']], workers: 1, use: { viewport: { width: 1280, height: 800 } } };

const { defineConfig } = require('@playwright/test');
require('dotenv').config();

module.exports = defineConfig({
    workers: 1,
    fullyParallel: false,
    testDir: './tests/e2e',

    use: {
        baseURL: 'http://localhost:3000',
        browserName: 'chromium',
        headless: true
    },

    webServer: {
        command: 'npm start',
        url: 'http://localhost:3000/frontend/login.html',
        reuseExistingServer: !process.env.CI
    }
});
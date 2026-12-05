const { defineConfig } = require("@playwright/test");

module.exports = defineConfig({
  testDir: "./tests",
  workers: 1,
  use: {
    baseURL: "http://127.0.0.1:4175",
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    launchOptions: { executablePath: process.env.CHROMIUM_PATH }
  },
  webServer: {
    command: "python3 -m http.server 4175 --bind 127.0.0.1 --directory dist",
    url: "http://127.0.0.1:4175",
    reuseExistingServer: false
  }
});

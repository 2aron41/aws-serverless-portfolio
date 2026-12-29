import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  timeout: 30000,

  expect: {
    timeout: 7000,
  },

  fullyParallel: false,
  workers: 2,
  retries: 0,

  reporter: [
    ["list"],
    ["html", { open: "never" }],
  ],

  use: {
    baseURL: "http://127.0.0.1:43921",
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
    video: "retain-on-failure",
    serviceWorkers: "block",
  },

  projects: [
    {
      name: "Chromium",
      use: {
        browserName: "chromium",
        viewport: { width: 1440, height: 900 },
      },
    },
    {
      name: "WebKit",
      use: {
        browserName: "webkit",
        viewport: { width: 1440, height: 900 },
      },
    },
  ],

  webServer: {
    command: "python3 -m http.server 43921 --bind 127.0.0.1 --directory out",
    url: "http://127.0.0.1:43921",
    reuseExistingServer: false,
    timeout: 15000,
  },
});

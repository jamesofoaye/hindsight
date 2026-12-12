import { defineConfig } from "@playwright/test";

// Point BASE_URL at the live site to run the same checks there.
const BASE = process.env.BASE_URL ?? "http://localhost:3210";

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 60_000,
  fullyParallel: true,
  workers: 1,
  retries: 1,
  use: { baseURL: BASE },
  projects: [
    {
      name: "mobile-375",
      use: { viewport: { width: 375, height: 812 } },
    },
    {
      name: "tablet-768",
      use: { viewport: { width: 768, height: 1024 } },
    },
    {
      name: "desk-1280",
      use: { viewport: { width: 1280, height: 800 } },
    },
    {
      name: "desktop-1440",
      use: { viewport: { width: 1440, height: 900 } },
    },
  ],
});

import { defineConfig } from "@playwright/test"

// The matching check opens the real pages and compares them with the design sheet.
//   npm run check:design                      builds nothing: run "npm run build" first
//   BASE_URL=https://... npm run check:design checks a preview site
const baseURL = process.env.BASE_URL || "http://localhost:3000"

export default defineConfig({
    testDir: "./test/design",
    timeout: 90_000,
    fullyParallel: true,
    workers: 4,
    retries: process.env.CI ? 2 : 0,
    forbidOnly: !!process.env.CI,
    reporter: [["list"]],
    outputDir: "./test-results",
    use: { baseURL },
    projects: [
        { name: "matching", testMatch: "matching.spec.ts" },
        { name: "screenshots", testMatch: "screenshots.spec.ts", retries: 0 },
    ],
    webServer: process.env.BASE_URL
        ? undefined
        : { command: "npm run start", url: baseURL, reuseExistingServer: true, timeout: 60_000 },
})

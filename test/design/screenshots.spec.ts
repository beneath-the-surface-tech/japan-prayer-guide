import { test } from "@playwright/test"
import expectedPages from "./expected-pages.json"

// Full-page pictures of every page, for the visual review:
//   SHOTS=before npm run screenshots    saves to design-screenshots/before
const folder = `design-screenshots/${process.env.SHOTS || "after"}`
const sizes = { mobile: 390, tablet: 820, desktop: 1440 }

for (const { name, path } of expectedPages.pages) {
    for (const language of ["en", "ja"]) {
        for (const [size, width] of Object.entries(sizes)) {
            test(`${name} (${language}, ${size})`, async ({ page }) => {
                await page.setViewportSize({ width, height: 900 })
                await page.goto(language === "ja" ? `/ja${path}` : path, { waitUntil: "load" })
                await page.evaluate(() => document.fonts.ready)
                // Photos load as they come into view, so scroll through the page first
                await page.evaluate(async () => {
                    for (let y = 0; y < document.body.scrollHeight; y += 600) {
                        window.scrollTo(0, y)
                        await new Promise((done) => setTimeout(done, 80))
                    }
                    window.scrollTo(0, 0)
                    const waiting = [...document.images].filter((image) => !image.complete)
                    const loaded = waiting.map((image) => new Promise((done) => (image.onload = image.onerror = done)))
                    await Promise.race([Promise.all(loaded), new Promise((done) => setTimeout(done, 5_000))])
                })
                await page.waitForTimeout(500)
                const file = `${name.toLowerCase().replace(/ /g, "-")}-${language}-${size}.png`
                await page.screenshot({ path: `${folder}/${file}`, fullPage: true })
            })
        }
    }
}

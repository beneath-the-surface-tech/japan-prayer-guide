import { expect, test, type Page } from "@playwright/test"
import { differences } from "./compare"
import { measure, type Item, type Look } from "./measure"
import expectedButtons from "./expected-buttons.json"
import expectedPages from "./expected-pages.json"
import expectedRoles from "./expected-roles.json"
import exceptions from "../../design-exceptions.json"

// Common phones, tablets and laptops, and both sides of each width where text or layout changes
const { tablet, desktop } = expectedRoles.startsAt
const LAYOUT_CHANGES = [768, 1280]
const widths = [
    ...new Set([360, 375, 390, 1024, 1440, ...[tablet, desktop, ...LAYOUT_CHANGES].flatMap((w) => [w - 1, w])]),
]
widths.sort((a, b) => a - b)

// DESIGN_CHECK_ALL=1 reports every mismatch, including on pages that have not moved yet
const checkAll = !!process.env.DESIGN_CHECK_ALL
const pending = new Set((exceptions.pages as { path: string }[]).map((page) => page.path))
const exempt = exceptions.elements.map((element) => element.selector)

// Collects problems, and says each one once with the widths where it happens
class Report {
    private found = new Map<string, Set<number>>()
    // Elements the check could not find. These mean the list is out of date, so they fail on every page.
    readonly missing = new Set<string>()
    add(problem: string, width: number) {
        this.found.set(problem, (this.found.get(problem) || new Set()).add(width))
    }
    lines() {
        return [...this.found].map(([problem, at]) => `${problem}  [${[...at].join(", ")}px]`)
    }
}

async function openPage(page: Page, path: string) {
    await page.goto(path, { waitUntil: "load" })
    await page.addStyleTag({
        content: "*, *::before, *::after { transition: none !important; animation: none !important }",
    })
    await page.evaluate(() => document.fonts.ready)
}

async function check(page: Page, items: Item[], language: string, at: number[], report: Report, looseText: boolean) {
    // Items waiting for an answer from Sarah are not judged
    const decided = items.filter((item) => !item.question && (!item.language || item.language === language))
    for (const width of at) {
        await page.setViewportSize({ width, height: 900 })
        await page.waitForTimeout(150)
        const { results, unknown, loose } = await measure(page, decided, exempt)
        // Topic text from Retool may be left out, such as a topic with no quote. Other wording must exist.
        unknown
            .filter((key) => !key.startsWith("topic:"))
            .forEach((key) => report.missing.add(`The wording "${key}" does not exist`))
        results.forEach((matches, i) => {
            const item = decided[i]
            matches.forEach(({ wanted, looks }) => {
                if (!looks.length) report.missing.add(`"${wanted}" was not found at ${width}px`)
                looks.forEach((look: Look) =>
                    differences(item, look, language, width).forEach((problem) =>
                        report.add(`"${look.label}": ${problem}`, width),
                    ),
                )
            })
        })
        if (looseText)
            loose.forEach(({ text, tag }) =>
                report.add(
                    `"${text}" (${tag}) has no text role. Add a type- class, and list it in expected-pages.json`,
                    width,
                ),
            )
    }
}

// Opens the parts of a page that only appear after a click
const open: Record<string, (page: Page) => Promise<void>> = {
    gallery: async (page) => {
        await page.locator(".galleryMoreOverlay").first().click()
        await page.locator(".gallery-header").waitFor()
    },
    caption: async (page) => {
        await page.locator(".gallerySpreadImage").first().click()
        await page.locator(".lightbox").waitFor()
    },
    references: async (page) => {
        await page.reload()
        await page
            .locator("a:has(+ *), a")
            .filter({ hasText: /View all references|参考/ })
            .first()
            .click()
        await page.locator(".references-modal").waitFor()
    },
}
const chooseBooklet = (language: string) => async (page: Page) => {
    await page.getByRole("combobox").click()
    await page.locator(`li[data-value=${language}]`).click()
}
;["en", "ja", "ch", "ga", "no"].forEach((language) => (open[`order-${language}`] = chooseBooklet(language)))

test("text roles in the stylesheet match the sheet", async ({ page }) => {
    for (const [language, prefix] of [
        ["en", ""],
        ["ja", "/ja"],
    ]) {
        await openPage(page, `${prefix}/about`)
        const report = new Report()
        const names = Object.keys(expectedRoles.roles)
        await page.evaluate((names) => {
            const box = document.createElement("div")
            box.innerHTML = names
                .map((name) => `<p id="role-${name}" class="type-${name} text-primary-blue">type-${name}</p>`)
                .join("")
            document.body.append(box)
        }, names)
        const items = names.map((name) => ({ selector: `#role-${name}`, role: name, colour: "primary-blue" }))
        await check(page, items, language, widths, report, false)
        expect(report.lines()).toEqual([])
    }
})

for (const { name, path, items, states } of expectedPages.pages as {
    name: string
    path: string
    items: Item[]
    states?: { open: string; items: Item[] }[]
}[]) {
    for (const language of ["en", "ja"]) {
        test(`${name} (${language})`, async ({ page }) => {
            await openPage(page, language === "ja" ? `/ja${path}` : path)
            const report = new Report()
            await check(page, items, language, widths, report, true)

            await page.setViewportSize({ width: 1440, height: 900 })
            for (const [kind, button] of Object.entries(expectedButtons.buttons) as [string, any][]) {
                const target = page.locator(`main .btn-${kind}:not(.disabled):visible`).first()
                if (!button.hover || !(await target.count())) continue
                await target.hover()
                const hovered = await measure(page, [{ selector: `.btn-${kind}:hover` }], exempt)
                const look = hovered.results[0][0]?.looks[0]?.button
                const colours = expectedRoles.colours as Record<string, string>
                if (
                    look?.background !== colours[button.hover.background] ||
                    look?.colour !== colours[button.hover.colour]
                )
                    report.add(`${kind} button does not change to the sheet's hover colours`, 1440)
                await page.mouse.move(0, 0)
            }

            for (const [colour, hoverColour] of Object.entries(expectedRoles.linkHover)) {
                const link = page.locator(`main [class*="type-link"].text-${colour}:visible`).first()
                if (!(await link.count())) continue
                await link.hover()
                const found = await link.evaluate((el) => getComputedStyle(el).color)
                const wanted = (expectedRoles.colours as Record<string, string>)[hoverColour]
                const rgb = `rgb(${[1, 3, 5].map((at) => parseInt(wanted.slice(at, at + 2), 16)).join(", ")})`
                if (found !== rgb) report.add(`${colour} link is ${found} on hover, should be ${hoverColour}`, 1440)
                await page.mouse.move(0, 0)
            }

            for (const state of states || []) {
                await open[state.open](page)
                // Away from anything that changes on hover
                await page.mouse.move(0, 0)
                await check(page, state.items, language, [1440, 800, 375].reverse(), report, true)
                await page.setViewportSize({ width: 1440, height: 900 })
            }

            expect([...report.missing], "Update expected-pages.json: some text has moved or changed").toEqual([])
            if (pending.has(path) && !checkAll) {
                // Not moved yet, so mismatches are expected. This only makes sure the entry goes once it matches.
                const done = `${path} matches the sheet. Remove it from "pages" in design-exceptions.json`
                expect(report.lines().length, done).toBeGreaterThan(0)
                return
            }
            expect(report.lines(), `${name} (${language}) does not match the design sheet`).toEqual([])
        })
    }
}

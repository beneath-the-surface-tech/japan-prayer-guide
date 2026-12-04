import { getPublicPages, isPagePublished, toPlaceholderPage } from "../../app/utils/publishing"
import { findTopicPage } from "../../app/utils/topics"

const makePage = (overrides: any = {}): any => ({
    id: 1,
    path: "/topics/draft",
    category: "culture",
    topicNumber: "3",
    heroPhoto: "hero.jpg",
    heroFocus: "center",
    blurDataUrl: "data:blur",
    galleryType: "gallery",
    blockOrder: ["a"],
    thumbnail: "thumb.jpg",
    isLive: false,
    isDevLive: false,
    topics: [{ id: 10, locale: "en", title: "Draft", textBody: "secret", prayerSummary: "secret", quote: "secret" }],
    photos: [{ id: 1, photo: { image_name: "x.jpg" } }],
    relatedPages: [{ id: 5, relatedPageId: 2 }],
    timelineEras: [{ id: 1, events: [] }],
    ...overrides,
})

describe("isPagePublished", () => {
    it("uses isLive outside the dev environment", () => {
        expect(isPagePublished(makePage({ isLive: true, isDevLive: false }), false)).toBe(true)
        expect(isPagePublished(makePage({ isLive: false, isDevLive: true }), false)).toBe(false)
    })

    it("uses isDevLive in the dev environment", () => {
        expect(isPagePublished(makePage({ isLive: false, isDevLive: true }), true)).toBe(true)
        expect(isPagePublished(makePage({ isLive: true, isDevLive: false }), true)).toBe(false)
    })

    it("falls back to isLive in the dev environment when isDevLive is not a boolean", () => {
        expect(isPagePublished(makePage({ isLive: true, isDevLive: null }), true)).toBe(true)
        expect(isPagePublished(makePage({ isLive: false, isDevLive: undefined }), true)).toBe(false)
    })
})

describe("toPlaceholderPage", () => {
    it("keeps only the card fields and per-locale titles", () => {
        const result: any = toPlaceholderPage(makePage())

        expect(result).toEqual({
            id: 1,
            path: "/topics/draft",
            category: "culture",
            topicNumber: "3",
            heroPhoto: "hero.jpg",
            blurDataUrl: "data:blur",
            isLive: false,
            isDevLive: false,
            blockOrder: [],
            topics: [{ id: 10, locale: "en", title: "Draft" }],
            photos: [],
            relatedPages: [],
            timelineEras: [],
        })
        expect(JSON.stringify(result)).not.toContain("secret")
    })
})

describe("getPublicPages", () => {
    it("returns published pages untouched and strips unpublished pages", () => {
        const live = makePage({ id: 2, path: "/topics/live", isLive: true })
        const draft = makePage()

        const result: any[] = getPublicPages([live, draft], false)

        expect(result[0]).toBe(live)
        expect(result[1].topics).toEqual([{ id: 10, locale: "en", title: "Draft" }])
        expect(result[1].photos).toEqual([])
    })

    it("treats isDevLive pages as published in the dev environment", () => {
        const devLive = makePage({ isDevLive: true })

        expect(getPublicPages([devLive], true)[0]).toBe(devLive)
        expect(getPublicPages([devLive], false)[0]).not.toBe(devLive)
    })
})

describe("findTopicPage", () => {
    it("finds the page for a locale path", () => {
        const draft = makePage()

        expect(findTopicPage([draft], "en/topics/draft.json")).toBe(draft)
        expect(findTopicPage([draft], "en/topics/other.json")).toBeUndefined()
    })
})

import type { PageEntity } from "../entities"

export const isDevEnvironment = () => process.env.IS_DEV_ENV === "true" || process.env.NODE_ENV === "development"

/**
 * A page is published when it is live in the current environment. The dev environment (used by editors to preview
 * pages before going live) uses `isDevLive`, falling back to `isLive` when `isDevLive` is not set.
 */
export const isPagePublished = (
    page: Pick<PageEntity, "isLive" | "isDevLive">,
    isDevEnv: boolean = isDevEnvironment(),
) => {
    if (!isDevEnv) {
        return page.isLive
    }

    return typeof page.isDevLive === "boolean" ? page.isDevLive : page.isLive
}

/**
 * Reduces an unpublished page to the fields needed by the topic overview cards and the related topic cards:
 * label (per-locale title), link, image, blur placeholder, category, order and the live flags.
 * No topic content, photos, related pages or timeline are included.
 */
export const toPlaceholderPage = (page: PageEntity): PageEntity =>
    ({
        id: page.id,
        path: page.path,
        category: page.category,
        topicNumber: page.topicNumber,
        heroPhoto: page.heroPhoto,
        blurDataUrl: page.blurDataUrl,
        isLive: page.isLive,
        isDevLive: page.isDevLive,
        blockOrder: [],
        topics: (page.topics ?? []).map((topic) => ({ id: topic.id, locale: topic.locale, title: topic.title })),
        photos: [],
        relatedPages: [],
        timelineEras: [],
    }) as unknown as PageEntity

/** Returns all pages, with the content of unpublished pages removed. */
export const getPublicPages = (pages: PageEntity[], isDevEnv?: boolean): PageEntity[] =>
    pages.map((page) => (isPagePublished(page, isDevEnv) ? page : toPlaceholderPage(page)))

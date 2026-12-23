import type { Page } from "@playwright/test"

export interface Item {
    // How to find the element: wording key, pattern, selector, or the field a placeholder is in
    text?: string
    match?: string
    selector?: string
    placeholder?: string
    within?: string
    not?: string
    // What it should look like
    role?: string
    japaneseRole?: string
    button?: string
    colour?: string
    italic?: "en"
    // Only on pages in this language
    language?: string
    question?: number
}

export interface Look {
    label: string
    font: string
    size: number
    weight: number
    italic: boolean
    underline: boolean
    lineHeight: number
    colour: string
    // Text roles found on the element, e.g. ["section-title"]
    roles: string[]
    button?: {
        colour: string
        background: string
        border: string
        paddingTop: number
        paddingLeft: number
        corners: number
        disabled: boolean
    }
}

export interface Loose {
    text: string
    tag: string
}

// Runs inside the page. Finds each item and reads how the browser really shows it.
export const measure = (page: Page, items: Item[], exempt: string[]) =>
    page.evaluate(
        ([items, exempt]) => {
            const lang = document.documentElement.lang
            const store = (window as any).__NEXT_DATA__.props.pageProps._nextI18Next.initialI18nStore[lang]
            const topic = Object.keys(store).find((name) => name.startsWith("topics/")) || ""

            const clean = (text: string) => text.replace(/\s+/g, " ").trim()
            const visible = (el: Element) => {
                const box = el.getBoundingClientRect()
                return box.width > 0 && box.height > 0 && (el as any).checkVisibility({ visibilityProperty: true })
            }

            const unknown = new Set<string>()
            // "home:heroHeading", "topic:title" for the topic on this page, "x.*.label" for every entry
            const wording = (key: string): string[] => {
                const [name, path] = [key.slice(0, key.indexOf(":")), key.slice(key.indexOf(":") + 1)]
                let values: any[] = [store[name === "topic" ? topic : name]]
                path.split(".").forEach((part) => {
                    values = values.flatMap((value) =>
                        value == null ? [] : part === "*" ? Object.values(value) : [value[part]],
                    )
                })
                if (values.every((value) => value === undefined)) unknown.add(key)
                // Wording can be empty on purpose: Japanese has no small line above the main titles
                return values
                    .filter((value) => typeof value === "string" && value)
                    .map((value) => {
                        // Topic text is HTML with several paragraphs, so look for the first one
                        const box = document.createElement("div")
                        box.innerHTML = value.replace(/<\/?\d+>/g, "")
                        return clean((box.querySelector("p, li") || box).textContent || "")
                    })
            }

            // The text of an element, or only its own words when it also holds other pieces of text
            const says = (el: Element, test: (text: string) => boolean) => {
                if (test(clean(el.textContent || ""))) return true
                const own = [...el.childNodes].filter((node) => node.nodeType === Node.TEXT_NODE)
                return test(clean(own.map((node) => node.textContent).join(" ")))
            }

            // The innermost elements that say it. In <h1><i>Title</i></h1> the heading carries the style, but the same
            // words in italics inside a longer paragraph are not a title, so those are left out.
            const deepest = (found: Element[], test: (text: string) => boolean) => {
                const inner = found.filter((el) => !found.some((other) => other !== el && el.contains(other)))
                const carriers = inner.map((el) => {
                    let at = el
                    while (["B", "EM", "I", "STRONG"].includes(at.tagName) && at.parentElement) at = at.parentElement
                    return at
                })
                return [...new Set(carriers)].filter((el) => says(el, test))
            }

            const find = (item: any): { wanted: string; elements: Element[] }[] => {
                const inScope = (el: Element) =>
                    visible(el) &&
                    (!item.within || !!el.closest(item.within)) &&
                    (!item.not || !el.closest(item.not)) &&
                    !el.closest("nav.navbar, [data-testid^=footer], script, style")
                if (item.placeholder || item.selector) {
                    const selector = item.placeholder || item.selector
                    return [{ wanted: selector, elements: [...document.querySelectorAll(selector)].filter(inScope) }]
                }
                const all = [...document.body.querySelectorAll("*")].filter(visible)
                const search = (wanted: string, test: (text: string) => boolean) => ({
                    wanted,
                    elements: deepest(
                        all.filter((el) => says(el, test)),
                        test,
                    ).filter(inScope),
                })
                if (item.match) return [search(item.match, (text) => new RegExp(item.match).test(text))]
                return wording(item.text).map((wanted) => {
                    if (wanted.includes("##")) {
                        const [before, after] = wanted.split("##")
                        return search(
                            wanted,
                            (text) =>
                                text.startsWith(before) &&
                                text.endsWith(after) &&
                                /^\d+$/.test(text.slice(before.length, text.length - after.length)),
                        )
                    }
                    // Long text may be followed by more in the same paragraph
                    const long = wanted.length > 25
                    return search(wanted, (text) => (long ? text.startsWith(wanted) : text === wanted))
                })
            }

            const hex = (colour: string) => {
                const [r, g, b, a] = (colour.match(/[\d.]+/g) || []).map(Number)
                if (a === 0) return "none"
                return "#" + [r, g, b].map((n) => n.toString(16).padStart(2, "0")).join("") + (a ? "@" + a : "")
            }

            const look = (el: Element, pseudo?: string) => {
                const style = getComputedStyle(el, pseudo)
                // Words made italic by hand sit in an <i> inside the element
                const words = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
                let first = words.nextNode()
                while (first && !clean(first.textContent || "")) first = words.nextNode()
                const firstStyle = first && !pseudo ? getComputedStyle(first.parentElement!) : style
                // An underline carries down from parents, but not into inline blocks such as buttons
                let underline = false
                for (let at: Element | null = el; at && at !== document.body; at = at.parentElement) {
                    const { display, float, position, textDecorationLine } = getComputedStyle(at)
                    underline ||= textDecorationLine.includes("underline")
                    if (/^inline-/.test(display) || float !== "none" || /absolute|fixed/.test(position)) break
                }
                const roles: string[] = []
                const holder = el.closest("[class*='type-']")
                holder?.classList.forEach((name) => name.startsWith("type-") && roles.push(name.slice(5)))
                const button = el.closest(".btn, button, .resource-card, a.region, a.japan-order")
                const shape = button && getComputedStyle(button)
                return {
                    label: clean(el.textContent || el.getAttribute("placeholder") || "").slice(0, 40),
                    font: style.fontFamily.split(",")[0].replace(/["']/g, ""),
                    size: parseFloat(style.fontSize),
                    weight: Number(style.fontWeight),
                    italic: firstStyle.fontStyle === "italic",
                    underline,
                    lineHeight: parseFloat(style.lineHeight) || 0,
                    colour: hex(style.color),
                    roles,
                    button: shape
                        ? {
                              colour: hex(style.color),
                              background: hex(shape.backgroundColor),
                              border: parseFloat(shape.borderTopWidth) ? hex(shape.borderTopColor) : "none",
                              paddingTop: parseFloat(shape.paddingTop),
                              paddingLeft: parseFloat(shape.paddingLeft),
                              corners: parseFloat(shape.borderTopLeftRadius),
                              disabled: !!el.closest(".disabled, [disabled]"),
                          }
                        : undefined,
                }
            }

            const results = items.map((item: any) =>
                find(item).map(({ wanted, elements }) => ({
                    wanted: wanted.slice(0, 40),
                    looks: elements.map((el) => look(el, item.placeholder ? "::placeholder" : undefined)),
                })),
            )

            // Text that has no role, is not in a button, and is not on the exceptions list
            const loose = new Map<string, { text: string; tag: string }>()
            const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
            for (let node = texts.nextNode(); node; node = texts.nextNode()) {
                const text = clean(node.textContent || "")
                const el = node.parentElement!
                if (!text || el.closest("script, style, noscript, next-route-announcer") || !visible(el)) continue
                if (el.closest("[class*='type-'], .btn") || exempt.some((selector: string) => el.closest(selector)))
                    continue
                loose.set(text, { text: text.slice(0, 40), tag: el.tagName.toLowerCase() })
            }
            return { results, unknown: [...unknown], loose: [...loose.values()] }
        },
        [items, exempt] as const,
    )

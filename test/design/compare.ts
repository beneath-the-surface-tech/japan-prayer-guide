import type { Item, Look } from "./measure"
import expectedRoles from "./expected-roles.json"
import expectedButtons from "./expected-buttons.json"

const { roles, colours, startsAt, lineHeight, japaneseFont } = expectedRoles as any
const buttons = (expectedButtons as any).buttons

export const screenAt = (width: number) =>
    width >= startsAt.desktop ? "desktop" : width >= startsAt.tablet ? "tablet" : "mobile"

// Lists what is wrong with one element, in words. An empty list means it matches the sheet.
export function differences(item: Item, look: Look, language: string, width: number): string[] {
    const problems: string[] = []
    const check = (what: string, found: unknown, wanted: unknown) => {
        const same = typeof wanted === "number" ? Math.abs((found as number) - wanted) <= 0.6 : found === wanted
        const show = (value: unknown) => (typeof value === "number" ? Math.round(value * 10) / 10 : value)
        if (!same) problems.push(`${what} is ${show(found)}, should be ${show(wanted)}`)
    }
    const colourName = (code: string) => {
        const name = Object.keys(colours).find((key) => colours[key] === code)
        return name ? `${name} (${code})` : code
    }
    const checkColour = (what: string, found: string, wanted: string) =>
        check(what, colourName(found), colourName(colours[wanted]))

    const screen = screenAt(width)
    const japanese = language === "ja"
    const button = item.button && buttons[item.button]
    const roleName = button ? button.role : (japanese && item.japaneseRole) || item.role
    const role = roles[roleName]

    check("font", look.font, japanese ? japaneseFont : role.font)
    check("size", look.size, role.sizes[screen])
    check("weight", look.weight, role.weight)
    check("italic", look.italic, !japanese && (!!role.italic || item.italic === "en"))
    check("underline", look.underline, !!role.underline)
    const height = role.lineHeights
        ? role.lineHeights[screen]
        : role.sizes[screen] * (lineHeight[roleName] ?? lineHeight[role.font])
    // Browsers choose the line height of the hint in a one-line field themselves
    if (!item.placeholder) check("line height", look.lineHeight, height)

    if (!button) {
        checkColour("colour", look.colour, item.colour!)
        // The right look with the wrong role would change together with something unrelated
        if (look.roles.length && !look.roles.includes(roleName) && !look.roles.includes("prose"))
            problems.push(`role is type-${look.roles.join(" type-")}, should be type-${roleName}`)
        return problems
    }

    if (!look.button) return [...problems, `is not a button, should be a ${item.button} button`]
    const wanted = look.button.disabled ? { ...button, ...button.disabled } : button
    checkColour("text colour", look.button.colour, wanted.colour)
    if (wanted.background) checkColour("background", look.button.background, wanted.background)
    if (wanted.border) checkColour("border", look.button.border, wanted.border)
    check("corners", look.button.corners, wanted.corners)
    if (wanted.paddingTop) check("padding above", look.button.paddingTop, wanted.paddingTop[screen])
    if (wanted.padding) {
        check("padding above", look.button.paddingTop, wanted.padding[0])
        check("padding beside", look.button.paddingLeft, wanted.padding[1])
    }
    return problems
}

/* eslint-disable @typescript-eslint/no-var-requires */
// Lint rules that keep page code on the design system.
// The guide is docs/designs/design-system-consolidation.md.
const fs = require("fs")
const path = require("path")

const root = path.resolve(__dirname, "../..")

// Files that may still break the rules. lint/check-design.js looks at every file, so set
// DESIGN_LINT_ALL to ignore the list.
const exceptions = new Set(
    process.env.DESIGN_LINT_ALL
        ? []
        : JSON.parse(fs.readFileSync(path.join(root, "design-exceptions.json"), "utf8")).files.map((f) => f.path),
)
const isException = (context) => exceptions.has(path.relative(root, context.getFilename()).split(path.sep).join("/"))

// The role names come from the stylesheet that defines them, so the two cannot disagree.
const rolesSource = fs.readFileSync(path.join(root, "styles/type-roles.scss"), "utf8")
const rolesMap = rolesSource.slice(rolesSource.indexOf("$type-roles: ("), rolesSource.indexOf("\n);"))
const roles = [...rolesMap.matchAll(/^ {4}"([a-z-]+)": \($/gm)].map((match) => match[1]).concat("prose")

const COLOUR_CODE = /^\s*(#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})|(rgb|hsl)a?\(.*\))\s*$/i
const SHARED_VALUE = /^(var\(--color-[a-z0-9-]+\)|inherit|transparent|currentcolor|unset|none)$/i
const TEXT_STYLES = new Set([
    "font",
    "fontFamily",
    "fontSize",
    "fontStyle",
    "fontWeight",
    "letterSpacing",
    "lineHeight",
])
const COLOUR_STYLES = new Set(["background", "backgroundColor", "borderColor", "color", "fill", "stroke"])
const SIZE_CLASS = /^((fs|display)-[0-9]|fw-[a-z]+|fst-[a-z]+|lh-[a-z0-9]+|h[1-6]|lead)$/
const BUTTON_STYLE_CLASS =
    /^((text|bg|border)-(primary|secondary|tertiary|grey|white|black|dark|light|body|muted|success|danger|warning|info)(-[a-z0-9]+)*|border(-[0-9])?|rounded(-[a-z0-9]+)*|p[xytbse]?-([a-z]+-)?[0-9])$/

// Every piece of text in the code, except import paths.
const onText = (check) => ({
    Literal(node) {
        if (typeof node.value !== "string") return
        if (/^(Import|Export)/.test(node.parent.type)) return
        check(node, node.value)
    },
    TemplateElement(node) {
        check(node, node.value.cooked || "")
    },
})

const words = (text) => text.split(/\s+/).filter(Boolean)

const attributeOf = (node) => {
    for (let n = node; n; n = n.parent) if (n.type === "JSXAttribute") return n
    return null
}

const rule = (message, create) => ({
    meta: { type: "problem", messages: { found: message }, schema: [] },
    create: (context) => (isException(context) ? {} : create(context)),
})

module.exports = {
    roles,
    rules: {
        "no-hard-coded-colours": rule(
            'Hard-coded colour "{{value}}". Use a colour class such as text-primary-blue, or var(--color-...) from styles/tokens/_colors.scss.',
            (context) =>
                onText((node, text) => {
                    const attribute = attributeOf(node)
                    // "#abc" in a link is a place on the page, not a colour
                    if (attribute && ["href", "id", "to"].includes(attribute.name.name)) return
                    if (COLOUR_CODE.test(text)) context.report({ node, messageId: "found", data: { value: text } })
                }),
        ),

        "no-inline-text-styles": rule(
            '"{{value}}" is set by hand. Use a type- class for text, or a shared colour.',
            (context) => ({
                Property(node) {
                    const attribute = attributeOf(node)
                    if (!attribute || !["style", "sx"].includes(attribute.name.name)) return
                    const name = node.key.name || node.key.value
                    const { value } = node
                    const isSet = value.type === "Literal" && !SHARED_VALUE.test(String(value.value))
                    // Colour codes are reported by no-hard-coded-colours
                    const isColourName = isSet && COLOUR_STYLES.has(name) && !COLOUR_CODE.test(String(value.value))
                    if (TEXT_STYLES.has(name) || isColourName)
                        context.report({ node, messageId: "found", data: { value: name } })
                },
            }),
        ),

        "no-size-classes": rule('"{{value}}" sets text size or weight by hand. Use a type- class instead.', (context) =>
            onText((node, text) => {
                const attribute = attributeOf(node)
                // h1-h6 and "lead" are ordinary words outside a class list
                const inClassList = attribute && /class/i.test(attribute.name.name)
                words(text)
                    .filter((word) => SIZE_CLASS.test(word) && (inClassList || word.includes("-")))
                    .forEach((value) => context.report({ node, messageId: "found", data: { value } }))
            }),
        ),

        "known-text-role": rule(
            '"{{value}}" is not a text role. Use one of: ' + roles.map((role) => "type-" + role).join(", ") + ".",
            (context) =>
                onText((node, text) =>
                    words(text)
                        .filter((word) => /^type-/.test(word) && !roles.includes(word.slice(5)))
                        .forEach((value) => context.report({ node, messageId: "found", data: { value } })),
                ),
        ),

        "no-button-overrides": rule(
            '"{{value}}" restyles a button. Use btn-primary, btn-secondary or btn-resource as it is.',
            (context) => {
                const source = context.getSourceCode()
                return {
                    JSXAttribute(node) {
                        if (node.name.name !== "className" || !node.value) return
                        const all = source.getText(node.value).match(/[\w-]+/g) || []
                        if (node.parent.name.name !== "Button" && !all.includes("btn")) return
                        all.filter((word) => BUTTON_STYLE_CLASS.test(word)).forEach((value) =>
                            context.report({ node, messageId: "found", data: { value } }),
                        )
                    },
                }
            },
        ),
    },
}

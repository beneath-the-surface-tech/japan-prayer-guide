/* eslint-disable @typescript-eslint/no-var-requires */
// Keeps stylesheets on the design system. Colours and text styles come from styles/tokens/.
const exceptions = require("./design-exceptions.json").files.map((file) => file.path)

const COLOUR = [
    /^\$/, // a shared name, e.g. $secondary-5
    /^design-color\(/,
    /^var\(--(color|bs)-/,
    /^rgba\(\$/, // a shared colour made see-through
    // Colour codes and names are reported by color-no-hex and color-named
    /^(#|[a-z]+$)/i,
]
const byHand = (what) => `${what} is set by hand. Use a text role: @include type-role("..."), or a type- class`

module.exports = {
    customSyntax: "postcss-scss",
    // "stylelint-disable" comments do not switch these rules off
    ignoreDisables: true,
    ignoreFiles: [
        // Where the definitions live
        "styles/tokens/**",
        "styles/type-roles.scss",
        "styles/buttons.scss",
        ...(process.env.DESIGN_LINT_ALL ? [] : exceptions),
    ],
    rules: {
        "color-no-hex": [true, { message: "Hard-coded colour. Use design-color(...) from styles/tokens/_colors.scss" }],
        "color-named": [
            "never",
            { message: "Hard-coded colour. Use design-color(...) from styles/tokens/_colors.scss" },
        ],
        "declaration-property-value-allowed-list": [
            { "/^(color|fill|stroke|background-color|border(-[a-z]+)*-color)$/": COLOUR },
            { message: (property, value) => `"${property}: ${value}" is not a shared colour. Use design-color(...)` },
        ],
        "property-disallowed-list": [
            ["font", "font-family", "font-size", "font-style", "font-weight", "letter-spacing", "line-height"],
            { message: byHand },
        ],
    },
}

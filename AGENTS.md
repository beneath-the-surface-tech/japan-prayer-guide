# Instructions for AI tools

This is the "Beneath the Surface" prayer website, built with Next.js, Bootstrap and
Sass, in English and Japanese.

## Styling: use the design system

Read `docs/design-system.md` before changing how anything looks.

- Give text a role, such as `type-section-title` or `type-body`. The full list is in `styles/type-roles.scss`.
- Use the shared colours: `text-primary-blue`, `design-color("grey-2")` or `var(--color-grey-2)`.
- Use `btn-primary`, `btn-secondary` or `btn-resource` as they are. Add only outside spacing and width.
- Never set a font, text size, weight, line height or colour by hand, in a stylesheet or a `style` attribute.
- Never use Bootstrap's `fs-`, `fw-`, `fst-`, `lh-` or `display-` classes.
- Check changes in English and Japanese, on a phone and a desktop width.

## Do not make a check pass by weakening it

These files say what the site should look like. Change them only when the person you
work for asked for that change to the official design, and tell them you did:

- `test/design/expected-roles.json`, `expected-buttons.json` and `expected-pages.json`
- `design-exceptions.json`
- `styles/tokens/`
- `stylelint.config.js`, `lint/` and `.github/`

Adding an entry to `expected-pages.json` for new text is fine. Lowering a number in
`design-exceptions.json`, or removing an entry, when the check asks for it is fine.

If a check fails, fix the page. If the design does not say what to do, ask.

## Before you finish

```bash
npm run lint:design
npm test
npm run build && npm run check:design
```

If a snapshot test fails because you meant to change the page, run
`npm run updateSnapshot` and read what changed.

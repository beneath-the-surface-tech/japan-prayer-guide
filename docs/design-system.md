# Design system guide

How the website's text, colours and buttons work, and how to change them. The
official styles come from the "BTS Website Refactoring" design sheet.

**The one rule:** pages choose a named style. They never set their own font, size,
weight, line height or colour. Automatic checks block anything else.

## Text

Give each piece of text one role. A role covers phone, tablet and desktop, and
switches to the Japanese font by itself.

```tsx
<h2 className="type-section-title text-primary-blue">How to download</h2>
```

| Class | Desktop / Tablet / Mobile | Used for |
|---|---|---|
| `type-hero-eyebrow` | Header 6 / Header 8 / Subheader 1 | "30 ways to", "About the" |
| `type-hero-title` | Header 2 / 3 / 5 | "pray for Japan", topic titles |
| `type-page-title` | Header 4 / 5 / 7 | Topics, Booklet and Resources titles, "+27" on photos |
| `type-section-title` | Header 5 / 7 / 8 | "Featured topic", "Related topics" |
| `type-subsection-title` | Header 8 / Subheader 1 / 2 | "Photo gallery", "Download by topic" |
| `type-minor-title` | Subheader 1 / 2 / 3 | "30 ways to pray for Japan", reference headings |
| `type-card-label` | Subheader 2 / 2 / 3 | "Pray" |
| `type-gallery-title` | Subheader 3 | Photo viewer title |
| `type-lead-quote` | Quote Body Regular 3 / 4 / 6 | Home introduction, topic quotes |
| `type-verse` | Quote Body Italic 4 / 5 / 6 | Bible verses |
| `type-verse-source` | Quote Source 2 / 3 / 4 | "Ezekiel 40:4" |
| `type-body` | Body 1 / 2 / 3 | Paragraphs, prayer points, inactive tabs |
| `type-body-strong` | Body Bold 1 / 2 / 3 | Active tabs |
| `type-label` | Body Bold 3 | "Select language" |
| `type-field` | Body 3 | Form fields |
| `type-small` | Body 4 | Footnotes, quote attribution |
| `type-caption` | Caption 1 | Photo captions |
| `type-link-body` | Link 1 / 2 / 3 | Links within Resources text |
| `type-link` | Link 3 | "Order the e-book" |
| `type-link-small` | Link 4 | "View all topics" on Home |

*   A role changes how text looks, not what it is. Keep using `h1`, `h2` and `p` for
    the structure of the page.
*   Margins, width and alignment are not part of a role. Set those as usual.
*   Use `<b>` and `<i>` in the wording for bold or italic words in a sentence.
*   For HTML that comes from Retool, put `type-prose` on the element around it.
*   In a stylesheet, use `@include type-role("body")`.

## Colours

| In the sheet | In class names | Example |
|---|---|---|
| Text | nothing needed, it is the default | `text-body` brings it back inside a link |
| Primary Blue | `primary-blue` | `text-primary-blue` |
| Secondary - Blue 1 to 5 | `secondary-1` to `secondary-5` | `text-secondary-5` |
| Tertiary - Red | `tertiary` | `text-tertiary` |
| Grayscale - 1 to 9 | `grey-1` to `grey-9` | `bg-grey-2` |
| White, Black | `white`, `black` | `text-white` |

In a stylesheet, use `design-color("grey-2")`. In TypeScript, use
`var(--color-grey-2)`.

## Buttons

| In the sheet | Use |
|---|---|
| Primary Medium | `<Button>` or `<Link className="btn btn-primary">` |
| Secondary (Navy) Medium | `<Button variant="secondary">` or `btn btn-secondary` |
| Secondary (White) Medium | `<Button variant="secondary-white">` or `btn btn-secondary-white`, on dark backgrounds |
| Resource Large, Medium and Small | `btn btn-resource`, which picks the size for the screen |
| Tertiary | A text link: `type-link`, `type-link-body` or `type-link-small`, with `text-secondary-5` or `text-white`. The hover colour comes with it |

Add classes for the space around a button or its width, but not for its colour,
border, padding or text. The sheet's other sizes are not used on any page, so they
are not built.

## Where things are

| What | Where |
|---|---|
| Colours, fonts, text sizes, and the widths where text changes size | `styles/tokens/` |
| Text roles | `styles/type-roles.scss` |
| Buttons | `styles/buttons.scss` |
| What the site is checked against | `test/design/expected-*.json` |
| What is allowed to differ, and why | `design-exceptions.json` |

## How to change an official style

For example, to make section titles 36px on desktop:

1.  Change it in `styles/`. Section titles use Header 5 on desktop. If only this role
    should change, point the role at another step. If Header 5 itself is changing,
    change its size, which changes everything that uses it.
2.  Change the same value in `test/design/expected-roles.json`. The two are separate
    on purpose: a mistake in one is caught by the other.
3.  Run the checks below.

The pull request gets a comment asking whether Sarah wanted the change.

## How to add new text or a section

1.  Choose a role and a colour for each piece of text, the way similar sections do.
2.  Add each piece to its page in `test/design/expected-pages.json`, using its wording
    key, such as `home:heroHeading`.
3.  Run the checks below.

If no role fits, ask Sarah instead of making one up.

## The checks

| Command | What it does |
|---|---|
| `npm run lint:design` | Finds hard-coded styles, unknown roles and restyled buttons. Takes a few seconds |
| `npm run check:design` | Opens the real pages and compares them with the expected values. Run `npm run build` first |
| `SHOTS=after npm run screenshots` | Saves pictures of every page in `design-screenshots/after` |

The first time, `check:design` and `screenshots` need a browser:
`npx playwright install chromium --only-shell`.

All pull requests run the first two. A failure names the text, what it looks like and
what it should look like. Fix the page, not the expected value, unless the official
style is meant to change.

## What the checks do not see

*   Spacing, images and layout. Look at the preview site for those.
*   Formatting typed into Retool. Some references have their own text colours there.
    Keep topic content to bold, italics, links, headings and lists.
*   Whether a new section is well designed, only that it uses the official styles.

## Screen sizes

| | Text changes at | Page layout changes at |
|---|---|---|
| Phone to tablet | 431px | 768px |
| Tablet to desktop | 769px | 1280px |

The text widths come from the sheet. Layout still uses the site's earlier widths.

## Decided, but not in the sheet

*   Line heights are 1.2 for headings and 1.5 for body text.
*   Bible references are always in capitals.
*   Navigation, footer, timeline and the other parts named in `design-exceptions.json`
    keep their own look.

## Still open

See the [specification](./designs/design-system-consolidation.md#open-questions).

*   Photo captions keep their current look.
*   Disabled Resource buttons use a Grayscale 1 background, not the sheet's Grayscale 4,
    because the label could hardly be read.
*   Spacing, cards and form fields are being worked out by the design team.

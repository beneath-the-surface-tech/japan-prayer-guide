# Design System Consolidation

*   **Author:** Tommy Jung
*   **Status:** Proposed. Becomes Approved when questions 1, 2, 4 and 5 are answered
*   **Date:** 2026-12-22

--------------------------------------------------------------------------------

## Overview

Sarah Chang has written down how the website should look in the "BTS Website
Refactoring" sheet: which font style, colour and button each piece of text uses
at each screen size. This project makes the site match that sheet, and moves all
of those styles into one place in the code so that pages choose a named style
instead of setting their own.

It ships as one pull request, built on one branch in separate steps. Sarah's UX
team reviews the finished site once, on that pull request's preview link, before
it goes to `main`.

## The Problem

The site was built by many contributors, several of them new to web development.
A design system existed, but nothing in the code required anyone to use it, so
each page set its own sizes, weights and colours.

What that has led to, measured on 108 text elements that have a style in the
sheet:

*   8 match the sheet fully at desktop, tablet and mobile sizes.
*   60 are the wrong size on mobile, 48 on tablet and 36 on desktop.
*   22 headings are too light, and 37 elements use one of three wrong shades for
    dark text.
*   Blue buttons come in two corner shapes and four heights.
*   The code asks for Proxima Nova, a font the sheet rules out and the site never
    loads. Visitors who have it installed see a different site from everyone
    else.

The cause is in the code: 173 separate font-size settings, 80 inline style
attributes, 34 `!important` overrides, and no shared text styles or site button.
Correcting the pages without changing that would fix the site for now, and the
same differences would return with the next few features.

The full list is in
[design-spec-comparison.md](../design-spec-comparison.md).

## Goals

1.  **The site matches the sheet.** Every element the sheet covers has the
    sheet's font, size, weight, colour and button style at every screen size, in
    English and Japanese, including Sarah's comments. Measured by the
    matching check, which covers every styled row of Sheet1, apart from exceptions
    Sarah has approved in writing.
2.  **Each style is defined once.** Colours, text styles, button styles and
    screen sizes each have one definition, under the same name as in the sheet.
    Changing a definition changes every place that uses it.
3.  **New one-off styles are blocked.** A pull request that adds a hard-coded
    colour, font or font size outside the shared definitions fails an automated
    check.
4.  **One visual review.** Sarah's team reviews the whole site once, on a preview
    link, with before and after screenshots.

### Limits of goal 3

An automated check cannot guarantee there will never be an odd-looking element:

*   It sees styles written in this repository. It does not see formatting typed
    into topic content in Retool, which some topic sections display as raw HTML.
*   It can tell that a page used a shared style. It cannot tell that the page
    used the *right* one, such as Header 7 where the sheet says Header 5.

Repeating the measured comparison catches the second case. The first needs a
decision about how much formatting Retool content may carry.

## Non-Goals

*   Redesigning pages, or changing layout, images or wording.
*   Changing topic content in Retool, or how it is fetched.
*   Replacing Bootstrap or Material UI.
*   Restyling elements the sheet does not cover, unless Sarah's answers to
    questions 6 to 8 bring them in.
*   Changing the live site in stages. Nothing reaches `main` before the review.

## Open Questions

None of these are assumed in this document. Questions 1, 2, 4 and 5 block building
the parts they name.

**For Sarah: needed before building**

1.  **Screen sizes.** The sheet's mobile size ends at 375px, but most current
    phones are 390 to 430px wide and would get the tablet styles. Should mobile
    run to 767px, as it does now? Should desktop styles start at 769px, as in the
    sheet, or at 1280px, as they mostly do now? *Blocks all text styles.*
2.  **"Learn more about the prayer initiative" button (Home).** The sheet's blue
    text on the dark grey band has a contrast of 1.04 to 1, close to invisible.
    Should the current white version become a named style? *Blocks that button.*
3.  **Disabled buttons.** Small and Extra small Primary have the same colour for
    text and background. Should the background be Grayscale 4, like Large and
    Medium? Does the same apply to the Secondary border? *Blocks nothing in this
    project, because the sheet uses neither size on any page.*
4.  **"prayer initiative" in Japanese (row 133).** Does Header 4 / 5 / 7 mean
    desktop / tablet / mobile? *Blocks that heading.*
5.  **Line heights.** Only quote styles have them. What should headings and body
    text use? Most of the site has 1.2 and 1.5 today. *Blocks header and body
    styles.*

**For Sarah: scope and confirmations**

6.  **Spacing, cards and form fields.** Should these be standardised too, and if
    so, who approves the values?
7.  **Elements with no style in the sheet.** Navigation, footer, language
    dropdown options, the timeline, the photo viewer, "Video coming soon!" and
    the 404 page: assign styles, or leave as they are?
8.  **Hover, focus and pressed states.** The sheet has hover for Primary and
    Secondary only. What should text links and Resource buttons do, and can the
    current focus ring stay?
9.  **Bible references.** Keep the capitals and wide letter spacing?
10. **Button text.** Is Grayscale 1 intended instead of the current pure white?
11. **Quote Body Italic.** Is the sheet correct where it differs from the site?
12. **Low-contrast greys.** Are Grayscale 6 placeholders (4.17 to 1) and
    Grayscale 5 disabled Resource buttons (2.39 to 1) acceptable?

**For the project**

13. **After launch, which one wins: the sheet or the code?** To be asked of Sarah.
    Either she edits the sheet and the code is updated to match, or the sheet is
    retired and the site gets a style page: one page, drawn from the live styles,
    that shows every text style, button and colour. Launch does not depend on the
    answer, and the style page can be added later.
14. **Retool formatting.** Should topic content be limited to basic formatting
    such as bold, italics and links?
15. **Photo captions (for Sarah).** The sheet gives them the dark Text colour, but
    they appear on the photo viewer's black background, where that is nearly
    invisible. Should they be White? *Blocks captions.*

## Critical User Journeys (CUJs)

### CUJ 1: Sarah changes a style

*   **Given**: the project has launched, and section titles are 40px on desktop.
*   **When**: Sarah asks her AI tool to make section titles 36px.
*   **Then**: the tool changes one value in the shared definitions and the
    matching expected value. The pull request shows both, with a warning that the
    official styles are changing. Sarah confirms that she asked for it and merges,
    and every section title on the site changes.

### CUJ 2: An AI tool picks the wrong style

*   **Given**: a pull request adds a section to the About page.
*   **When**: its heading uses the page title style instead of the section title.
*   **Then**: the matching check reports the page, the text, the size found and
    the size expected. The tool can correct it without Sarah reading code.

### CUJ 3: Someone types in their own style

*   **Given**: a contributor edits a page.
*   **When**: they add `fontSize: 19` or a colour code.
*   **Then**: the lint check fails within about a minute and names the shared
    style list.

### CUJ 4: The UX team reviews the refactor

*   **Given**: every page is finished on the branch and the matching check
    passes.
*   **When**: Sarah's team opens the preview link and the before and after
    screenshots.
*   **Then**: they approve, or list changes. Changes are made on the shared
    branch, and `main` is untouched until they approve.

## Technical Plan (Architecture)

### How the pieces fit

```text
  Sarah's sheet
       |  copied by hand, twice, on purpose
       +-----------------------------+
       v                             v
  styles/tokens/                test/design/
  colours, fonts, text          expected values
  steps, screen sizes           per role and per page
       |                             |
       v                             |
  text roles + Bootstrap buttons     |
       |                             |
       v                             v
  pages and components ------> matching check
       ^                       (real browser, on the preview site)
       |
  lint check: blocks styles that skip the shared definitions
```

### 1. Shared definitions

A new folder, `styles/tokens/`, holds the only definitions of:

*   **Colours**, with the sheet's names and values. This adds the missing Text,
    Grayscale 3 and Grayscale 5, and gives Grayscale 8 a class.
*   **Text steps**: Header 1 to 8, Subheader 1 to 5, and the other rows of the
    Font styles tab, each with font, weight, size and line height.
*   **Text screen sizes**: where mobile, tablet and desktop styles begin.
    *Values depend on question 1.*

They are Sass maps, because Bootstrap needs the values when it is compiled. The
same maps also produce CSS variables, so the few components that set colours in
TypeScript can read them instead of keeping their own copy.

**Fonts.** Proxima Nova is removed. Heading and body fonts become two CSS
variables, which switch to Noto Sans JP on Japanese pages. This replaces the
current site-wide `!important` rule.

**Text screen sizes are separate from Bootstrap's layout sizes.** Bootstrap's
sizes also control columns and spacing, so changing them would move page layouts,
which is a non-goal. The cost is that text and layout can switch at different
widths. The matching check includes widths on each side of both switches.

### 2. Text roles

Pages apply one class per piece of text. Each role covers all three screen sizes.
These 20 roles cover every text style that Sheet1 assigns:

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

*   **Prefix.** The classes start with `type-` because Bootstrap already uses
    `text-` for colours and alignment. A separate prefix lets the lint check
    recognise a misspelled role.
*   **Colour is separate.** The same role appears in different colours: section
    titles are Text on Home, Primary Blue on About and White on Resources.
    Pages add one of the existing colour classes, such as `text-primary-blue`.
    Text becomes the default colour, so most elements need none.
*   **Tertiary buttons are links.** The sheet defines them only by link style and
    colour, so they use the link roles.
*   **Japanese.** Roles keep the same sizes. Verses are not italic. "prayer
    initiative" uses the page title role in Japanese, if question 4 is confirmed.
*   **Raw HTML from Retool** cannot carry our classes. A `type-prose` wrapper
    applies the body, minor title and link roles to the paragraphs, lists,
    headings and links inside it.
*   **HTML tags do not change.** Roles set how text looks, not whether it is an
    `h1` or `h2`, so screen readers get the same structure as today.

### 3. Buttons

Bootstrap's button settings are given the sheet's values:

| Sheet | In code | Notes |
|---|---|---|
| Primary Medium | `btn btn-primary` | Hover turns Primary Blue |
| Secondary Medium | `btn btn-secondary` | Redefined as outlined. Bootstrap's own is solid |
| Resource Large / Medium / Small | `btn btn-resource` | One class that changes with screen size, as Sheet1 uses it |

*   Links that act as buttons use the same classes, including the order module.
    Its outlined buttons become solid.
*   Bootstrap's focus ring and disabled behaviour stay.
*   **Only sizes the site uses are built.** Sheet1 never uses Primary or Secondary
    in Large, Small or Extra small, so those are left out until needed.

### 4. Lint check

Runs on every pull request in about a minute. It fails on:

*   colour codes, fonts, font sizes, weights and line heights outside
    `styles/tokens/`, in stylesheets or in `style` attributes;
*   Bootstrap's size and weight classes (`fs-4`, `fw-bold`, `display-1`);
*   letter spacing set by hand;
*   a `type-` class that does not exist;
*   colour, font or padding classes on a button.

Bold and italic words inside a sentence stay allowed, since Sarah's comments ask
for them.

**Exceptions.** Elements the sheet does not cover, such as the navigation, footer
and timeline, are in one list, `design-exceptions.json`, with a reason for each
file and the number of times it may break the rules. A listed file that gets worse
fails, so an exception does not allow new one-off styles. A file that no longer
needs its entry also fails until the entry is removed, so the list cannot go
stale. During the refactor, files not yet moved are on the list too, and each step
removes its own. At launch only the uncovered elements remain.

"Ignore this rule" comments in the code do not switch the check off.

**A limit.** The check reads code as written. A class name assembled while the
page runs can escape it. The matching check sees the result in the browser.

### 5. Matching check

A Playwright script opens the preview site and visits seven pages: Home, Topics,
Booklet, Resources, About, one topic page ("Harmony", which has a gallery, a
footnote and an infographic) and the topic with the timeline ("Prayer for
spiritual breakthrough"). The 404 page has no styles in the sheet, so it is not
visited. Each page is checked in English and Japanese at nine widths, on both
sides of every width where text or layout changes. The order module's five
languages, the photo gallery and the references panel are opened and checked too.
It fails when:

1.  a role's font, size, weight, line height or colour, or a button's padding,
    corners, background or hover colours, differs from the expected value;
2.  an element listed in the sheet looks different from the role and colour
    assigned to it;
3.  visible text has no role and is not on the exceptions list. This is how new
    sections get noticed;
4.  text it was told to check is no longer on the page.

Elements are found by their wording key, not their styling, so the list works in
both languages and survives changes to the design.

Pages not moved yet are listed under `pages` in `design-exceptions.json`. They are
expected to mismatch, but still fail for reason 4, and fail once they match until
their entry is removed. Elements waiting for an answer from Sarah are marked with
the question number and are not judged.

**The expected values are a second copy, on purpose.** If the script read them
from `styles/tokens/`, a wrong value there would be compared with itself and
pass. Changing a style therefore means editing two files.

**When it runs.** On pull requests that change code or styles, against that pull
request's Vercel preview. Wording-only changes skip it. Failures are retried
twice. It starts as a warning and becomes required after 20 runs in a row without
a false alarm. The check itself takes about 25 seconds on a laptop; with setup and
waiting for the preview, 3 to 6 minutes is still an estimate until it has run on
GitHub.

**Protecting it.** An AI tool could make the check pass by editing the expected
values instead of fixing the page. When a pull request changes the expected
values, the exceptions list or the check setup, a comment is added to it: "This
changes the official styles or the checks. Did Sarah ask for it?", with the values
before and after. The comment does not block merging.

The same script takes the before and after screenshots.

### 6. Making the checks count

`main` is currently protected only against deletion and force-pushes. Pull
requests can be merged with failing checks, so the checks above would only advise.
The repository settings for `main` need two additions:

1.  the lint check must pass, from launch;
2.  the matching check must pass, once it is reliable.

This also changes how wording edits are merged, because required checks apply to
every pull request. Both checks must report a pass, rather than not run, when
there is nothing to check. No approval is required, as today.

### 7. Instructions for AI tools

An `AGENTS.md` file at the top of the project lists the roles and buttons, links
each to its name in the sheet, and says to use them, to add new text to the
matching list, and never to change expected values unless asked. A short
`CLAUDE.md` points to it. This reduces mistakes; the checks catch the rest.

### 8. Delivery

```text
main ─────────────────────────────────────────────────────► main
  \                                                        ▲
   design-system ─► definitions ─► checks ─► fonts, colour, │
                    buttons ─► pages, one at a time ─► UX review
```

*   There is one branch, `design-system`, and one pull request. It is opened early
    as a draft, so the preview link and the checks run as the work goes on.
*   Each step is its own commit, or a few. A step is built and tested before the
    next one starts, so a problem can be traced to a step and undone alone.
*   The definitions, text roles and checks come first and do not change how any
    page looks. The font, default text colour and button changes follow, each as
    its own step, because each affects every page at once.
*   Each page's step adds the roles and **deletes that page's old rules**. Many
    old rules are tied to a page ID and would override the new classes, so adding
    roles alone would have no effect.
*   `main` is merged into the branch weekly.
*   The pull request is merged with a merge commit, not squashed into one commit,
    so the steps stay separate. To undo the launch, revert that merge.
*   No second developer reviews the code. The checks, the tests and the UX team's
    visual review are what catch mistakes.

### Changes that reach beyond the sheet

Two changes affect every page, including elements the sheet does not cover:
Proxima Nova goes away, and the default dark text colour becomes Text.

### Main risks

| Risk | Effect | Response |
|---|---|---|
| Question 1 is answered late, or changes | Every role changes size at the wrong width | The widths are set in one place. Pages can be built with today's widths, but not approved |
| The matching check gives false alarms | People ignore it | Starts as a warning; does not become required until it is reliable |
| The branch drifts from `main` | Conflicts at the end | Weekly merges, and no other style changes on `main` meanwhile |
| The UX team finds many problems at once | Launch slips | Screenshots for each page are available as it is finished |
| Someone merges a wrong expected value without reading the warning | The check passes while the site is wrong | The warning shows the old and new values. Required approval can be switched on later |
| Bootstrap changes in an upgrade | Buttons shift | The matching check covers button text and shape |

## Alternatives Considered

The author chose between these while this document was drafted. Where the author
gave no reason, the entry gives the trade-off that was on the table.

### Text styles: a `Text` component

*   **Pros**: The editor flags a misspelled style as it is typed.
*   **Cons**: Topic content from Retool arrives as finished HTML and cannot be
    wrapped piece by piece, so CSS roles are needed anyway. More page code
    changes.
*   **Reason for Rejection**: Rejected by author in favour of CSS roles. It would
    have left two ways to style text. The lint check covers misspelled names.

### Text styles: the sheet's names for each screen size

Each page would list Header 5, Header 7 and Header 8 itself.

*   **Pros**: Reads exactly like the sheet, with no role names to look up.
*   **Cons**: Changing a combination means editing every place that repeats it,
    about 20 for section titles.
*   **Reason for Rejection**: Rejected by author in favour of CSS roles. It
    conflicts with goal 2, that each style is defined once.

### Buttons: our own component

*   **Pros**: One building block for buttons, links and icons. The editor flags
    anything not in the sheet.
*   **Cons**: The most code to write and maintain, for about 25 buttons. It only
    helps if Bootstrap's own `Button` is also banned.
*   **Reason for Rejection**: Rejected by author: more upkeep than the number of
    buttons justifies. A component can wrap the chosen styles later.

### Buttons: our own classes, separate from Bootstrap

*   **Pros**: Nothing is inherited from Bootstrap, so its upgrades cannot shift
    our buttons.
*   **Cons**: Focus, disabled and pressed behaviour must be rebuilt.
*   **Reason for Rejection**: Rejected by author: a mistake in that behaviour
    would affect keyboard users and is easy to miss in a visual review.

### Protecting the expected values: required approval

*   **Pros**: GitHub blocks the change until a named person approves it.
*   **Cons**: Changes wait when that person is away. People cannot approve their
    own pull requests, so at least two names are needed. The shared admin account
    could switch the rule off.
*   **Reason for Rejection**: Rejected by author in favour of a warning: the team
    is small and has not required approvals before. It can be added later if wrong
    values get through. Until then, a merged mistake depends on someone reading
    the warning.

### After launch: generate the code from the sheet

*   **Pros**: Sarah keeps editing the sheet, and nobody copies values by hand.
*   **Cons**: The most work to build. It breaks if the sheet's layout changes, and
    a typo in the sheet would go into a pull request.
*   **Reason for Rejection**: Rejected by author before the question went to
    Sarah. No reason was recorded; the cons above are the trade-off discussed.

### Matching check: run once, or run by hand

*   **Pros**: No added wait on pull requests and no false alarms. Running it once
    also leaves nothing to maintain.
*   **Cons**: Later mistakes are caught only by eye, or only if someone remembers
    to run it.
*   **Reason for Rejection**: Rejected by author: Sarah will maintain the site
    mainly with AI tools, so there may be no developer to remember to run it or
    to spot a wrong style in the code.

### Matching check: compare screenshots instead of measurements

*   **Pros**: Sees everything, including spacing and images.
*   **Cons**: Fails whenever wording, photos or the featured topic change, which
    is most of the edits this site gets. It also shows only that something
    changed, not whether it matches the sheet.
*   **Reason for Rejection**: Rejected during drafting because of those false
    alarms. Screenshots are still taken for the UX team to look at.

### Screen sizes: change Bootstrap's layout sizes to match the sheet

*   **Pros**: Text and layout always switch at the same width, with one set of
    sizes.
*   **Cons**: Columns, spacing and image heights on every page would move too.
*   **Reason for Rejection**: Rejected during drafting because changing layouts is
    a non-goal. Reconsider it if Sarah's answers to questions 1 and 6 bring
    layout into scope.

### Delivery: small pull requests into a shared branch

*   **Pros**: Another developer could review each part, and the UX team would
    still have one review.
*   **Cons**: About 15 pull requests to open and merge.
*   **Reason for Rejection**: Rejected by author: nobody else will review the
    code, only the final visuals, so the extra pull requests add work without
    adding a check.

### Delivery: everything changed in one pass

*   **Pros**: Nothing to keep in order.
*   **Cons**: Nearly every page changes, so the cause of a problem is hard to
    find and one part cannot be undone alone.
*   **Reason for Rejection**: Rejected by author in favour of one pull request
    built in separate steps.

### Delivery: release page by page to the live site

*   **Pros**: Each change is small, and problems appear early.
*   **Cons**: Visitors would see new and old styles side by side for weeks, and
    the UX team would review several times.
*   **Reason for Rejection**: Rejected by author: the UX team reviews visually,
    and one review is easier for them.

## Non-Functional Requirements

*   **Accessibility.** ADR-0005 asks for high contrast and keyboard navigation.
    The current focus ring stays on every button. Question 2 is a contrast
    failure and must be settled before launch.
*   **Page speed.** No new code is sent to visitors. Playwright and the lint tools
    are used only during development.
*   **Undoing the launch.** Revert the final merge commit. No data, content or web
    addresses change.
*   **Privacy.** The matching check reads the public preview site and needs no
    passwords or keys.

## Detailed Implementation Plan

### Order of work

Each row is one step on the `design-system` branch, which starts from `main`.

| # | Step | Visible change | Waits for |
|---|---|---|---|
| 1 | Remove unused components and rules | None | – |
| 2 | Shared definitions and text roles | None | – |
| 3 | Lint check, with every current file on the exceptions list | None | 2 |
| 4 | Matching check, and "before" screenshots of `main` | None | 2 |
| 5 | Fonts and default text colour | Every page | 2 |
| 6 | Buttons | Every page | 2; question 2 for one button |
| 7 | Shared parts: order module, prayer points, resource cards, links | Several pages | 5, 6 |
| 8 | Home | Home | 7 |
| 9 | Topics | Topics | 7 |
| 10 | Booklet | Booklet | 7 |
| 11 | Resources | Resources | 7 |
| 12 | About | About | 7; question 4 for its title |
| 13 | Topic page | All topic pages | 7 |
| 14 | Documentation, AI instructions, "after" screenshots | None | 8 to 13 |
| 15 | Merge the pull request into `main` | Live site | Sarah's approval |

**Progress.** Steps 1 to 14 are built, using the provisional values below. Every
row of Sheet1 that has a style is checked and matches, except the two waiting for
questions 2 and 15. Step 15 waits for the answers and the visual review.

**While questions 1 and 5 are open**, steps 2 to 13 use today's values:
text changes at 768px and 1280px, headings have a line height of 1.2 and body text
1.5. They sit in one file, marked as provisional. The UX review cannot start until
Sarah has answered and those values are final.

Steps 8 to 13 mostly touch separate files. Shared stylesheets are the exception,
noted below.

### Files: definitions and roles (steps 1, 2, 5, 6)

| File | Action | What and why |
|---|---|---|
| `styles/tokens/_colors.scss` | Create | The 19 sheet colours as one map. Replaces the values in `variables.scss` |
| `styles/tokens/_fonts.scss` | Create | Heading and body fonts, English and Japanese |
| `styles/tokens/_type-scale.scss` | Create | Every row of the Font styles tab: font, weight, italic, size, line height |
| `styles/tokens/_type-screens.scss` | Create | Where tablet and desktop text begins. Holds the provisional values |
| `styles/tokens/_index.scss` | Create | Loads the four files. Outputs no CSS, so any stylesheet can load it |
| `styles/type-roles.scss` | Create | The 20 roles, `type-prose` and the CSS variables, built from the definitions. Bible references keep their capitals and wide spacing until question 9 is answered |
| `styles/buttons.scss` | Create | Primary, Secondary and Resource values, set through Bootstrap's button settings |
| `styles/variables.scss` | Modify | Takes colours and fonts from the tokens. Drops Proxima Nova and the paragraph sizes. Sets the default text colour. Bootstrap's layout sizes stay as they are. `$font-sizes` stays only while excepted files use it |
| `styles/main.scss` | Modify | Loads the new files. Replaces the Japanese `!important` font rule. Removes `.subheading` once Resources has moved to roles (step 11) |
| `pages/_document.js` | Modify | Requests only the weights the site uses |

### Files: unused code (step 1)

No page or component imports these, so they are deleted instead of restyled:

| File | Action |
|---|---|
| `components/About/BibleVerse.tsx`, its test `test/components/About/BibleVerse.test.tsx` and `test/components/About/__snapshots__/BibleVerse.test.tsx.snap` | Delete |
| `components/landing/DownloadLinkCard.tsx`, `components/landing/PrayForJapan.tsx` | Delete |
| `components/resources/ImageWithContentFlexCol/ImageWithContentFlexCol.tsx` | Delete |
| `components/topic/ImageGroup.tsx`, `components/topic/Timeline/TimelineBar.tsx` | Delete |
| `components/common/OrderBook.tsx` | Modify: remove the old `OrderBook` function; pages use only `OrderBookV2` |

Rules that match nothing in the code or in the built pages, including topic content
from Retool, are removed in the same step from `about.scss`, `booklet.scss`,
`footer.scss`, `home.scss`, `main.scss`, `topicNav.scss`, `galleryStyles.scss`,
`PrayerPoints.scss`, `PrayerResponse.scss` and `References.scss`. The `slick-`
rules in `home.scss` look unused but style the related topics carousel, so they
stay.

### Files: checks (steps 3, 4)

| File | Action | What and why |
|---|---|---|
| `package.json`, `package-lock.json` | Modify | Adds Playwright and `postcss-scss` (lets the lint tool read Sass) for development, and the commands `lint:design`, `check:design` and `screenshots` |
| `stylelint.config.js` | Create | Blocks hard-coded colours, fonts, sizes, weights and line heights outside `styles/tokens/`, `type-roles.scss` and `buttons.scss` |
| `lint/check-design.js` | Create | Runs both lint tools on every file and compares the result with the exceptions list. This is `npm run lint:design` |
| `lint/eslint-plugin-design-system/package.json`, `index.js` | Create | Rules for page code: no inline text styles or colour codes, no `fs-`/`fw-`/`display-` classes, no unknown `type-` class, no styling classes on buttons |
| `test/lint/designSystemRules.test.ts` | Create | Shows that each rule catches a bad example and allows a good one |
| `.eslintrc.json` | Modify | Turns the new rules on. The Vercel build already runs this lint, so a violation also stops the preview |
| `design-exceptions.json` | Create | One list, with a reason for each entry, used by both lint tools and the matching check |
| `playwright.config.ts` | Create | Preview address, retries and screen widths |
| `test/design/expected-roles.json` | Create | Expected values for each role, typed in from the sheet, not from the tokens |
| `test/design/expected-buttons.json` | Create | Expected button values, including hover |
| `test/design/expected-pages.json` | Create | For each Sheet1 row: page, wording key, role and colour |
| `test/design/measure.ts` | Create | Finds each element on the real page and reads how the browser shows it |
| `test/design/compare.ts` | Create | Lists the differences from the expected values in plain words |
| `test/design/matching.spec.ts` | Create | The four checks from section 5 of the plan |
| `test/design/screenshots.spec.ts` | Create | Takes full-page images for the UX review |
| `jest.setup.js` | Modify | Lets the lint rule tests run without a browser window |
| `jest.config.ts` | Modify | Tells the existing test tool to skip `test/design/`, which it cannot run, and other copies of the project in `.claude/` |
| `.gitignore` | Modify | Ignores Playwright reports and screenshots |
| `.github/workflows/design-checks.yaml` | Create | Three jobs: lint, matching, and the warning comment on official style changes. Finds the pull request's preview address through GitHub, waits for it, and reports a pass when only wording changed |

**Repository settings**, changed by the repository's admin account: require the
lint check on `main` at launch, and the matching check once it is reliable.

### Files: shared parts (step 7)

| File | Action | What and why |
|---|---|---|
| `components/common/OrderBook.tsx` | Modify | Title, prompts, buttons, links and notes use roles and button classes. Outlined buttons become Primary |
| `components/common/PrayerPoints/PrayerPoints.tsx`, `PrayerPoints.scss` | Modify | Title, "Pray" label, list and buttons use roles. List HTML gets `type-prose` |
| `components/common/DownloadablesGrid/DownloadablesGrid.tsx` | Modify | Cards use `btn-resource`, including the disabled state |
| `components/common/LinkFromJson.tsx` | Modify | Uses a link role |
| `styles/home.scss` | Modify | Removes the text and button rules of `.home-order-section` |
| `styles/booklet.scss` | Modify | `.choose-language` and `.menu-items` keep their size and colour, excepted under question 7 |

### Files: pages (steps 8 to 13)

In each stylesheet, text rules are deleted and layout rules stay.

| Step | File | What and why |
|---|---|---|
| 8 | `pages/index.tsx` | Roles for every heading, paragraph, verse and link. Buttons lose their extra classes |
| 8 | `styles/home.scss` | Removes text rules, `.home-common-h1`, `.common-p` and the `$home-paragraph-text` sizes. **Remove the shared ones last of 8 to 13**, because About, Booklet, Topics and Resources use them until moved |
| 9 | `pages/topics/all/index.tsx`, `components/topic-overview/TopicOverviewSection.tsx` | Title, introduction, section titles and topic names |
| 9 | `components/topic/StickyNav/StickyNav.tsx`, `StickyNav.scss` | Active and inactive tabs. Also used on topic pages |
| 9 | `styles/topicNav.scss` | Removes text rules and the unlisted colour `#49474e` |
| 10 | `pages/booklet.tsx`, `styles/booklet.scss` | Title, subtitle, introduction and "Prayer topics". Removes the fixed line heights |
| 10 | `components/image-pagination/ImagePagination.tsx` | Colour code replaced with the shared colour |
| 11 | `pages/resources.tsx`, `styles/resources.scss` | All text, both link styles and both buttons |
| 11 | `components/resources/DownloadTypeFlexCol/DownloadTypeFlexCol.tsx`, `components/resources/TutorialFlexCol/TutorialFlexCol.tsx` | Subsection titles and paragraphs |
| 12 | `pages/about.tsx`, `styles/about.scss` | All text. The title's Japanese role follows question 4. Verse italics move into the role |
| 13 | `pages/topics/[topicPage].tsx`, `styles/topicPage.scss` | Title, quote, source, article, footnote, previous and next links |
| 13 | `components/topic/CollapseBlock.tsx` | "Photo gallery" and "More facts" titles |
| 13 | `components/topic/PrayerResponse/PrayerResponse.tsx`, `PrayerResponse.scss` | Titles, paragraphs, form text and Submit |
| 13 | `components/topic/TopicDownloadables/TopicDownloadables.tsx`, `TopicDownloadables.scss` | Title, paragraph and "Download all" |
| 13 | `components/topic/RelatedContent/RelatedContent.tsx`, `RelatedContentStyles.scss` | Title, link and topic names |
| 13 | `components/topic/References/References.tsx`, `References.scss` | Title, plus `type-prose` around the Retool HTML |
| 13 | `components/GalleryComponents/NestedModal/NestedModal.tsx`, `components/GalleryComponents/Gallery/Gallery.tsx`, `components/GalleryComponents/Gallery/galleryStyles.scss` | Photo count, gallery title, image count and captions. Also corrects the "med" screen size, which does not exist |
| 13 | `components/topic/Timeline/Timeline.tsx` | Only the heading and two paragraphs above the timeline, because they use topic-page rules that are being removed |

### Files: left as they are, on the exceptions list

These have styles the sheet does not cover. They change only if Sarah's answer to
question 7 brings them in:

*   `components/Footer.tsx`, `styles/footer.scss`
*   `components/ToggleHeader.tsx`, `styles/navbar.scss`
*   `components/LanguageSwitcher.tsx`. Nothing on `main` uses it, but the unmerged
    branch `copilot/restore-language-toggles` does, so it is kept
*   `components/topic/Timeline/Timeline.module.scss`, `Timeline.tsx` (era colours),
    `EraEvents.tsx`, `EventContent.tsx`, `StickyEraDescription.tsx`
*   `components/GalleryComponents/LightBox/LightBox.tsx`,
    `Carousel/carouselStyles.scss`, `Mosaic/mosaicStyles.scss`. The line above the
    photos in `Carousel.tsx`, `Mosaic.tsx` and `SinglePhoto.tsx` does use a role
*   `components/icons/index.tsx` (icon colours)
*   `app/not-found.js`, `pages/404.tsx`, `pages/not-found.tsx`
*   `components/dev/ClearCacheButton.tsx` (developers only)

### Files: tests and documentation (with the step that affects them, and step 14)

| File | Action | What and why |
|---|---|---|
| `test/components/Common/PrayerPoints/__snapshots__/PrayerPoints.test.tsx.snap` | Modify | Class names change in step 7 |
| `test/components/Topic/TopicDownloadables/__snapshots__/TopicDownloadables.test.tsx.snap` | Modify | Steps 7 and 13 |
| `test/components/Topic/StickyNav/__snapshots__/StickyNav.test.tsx.snap` | Modify | Step 9 |
| `test/components/Topic/PrayerResponse/__snapshots__/PrayerResponse.test.tsx.snap` | Modify | Steps 7 and 13 |
| `test/components/Topic/__snapshots__/RelatedContent.test.tsx.snap` | Modify | Step 13 |
| `test/components/Topic/StickyNav/StickyNav.test.tsx`, `test/components/Topic/TopicDownloadables/TopicDownloadables.test.tsx` | Modify | Both check for `fw-bold` and similar classes, which are removed in steps 9 and 13. They check for the role class instead |
| `docs/design-system.md` | Create | Every role, button and colour with its name in the sheet, how to change one, and how to add a new section |
| `docs/decisions/adr-0007-design-system.md` | Create | Records these decisions in the project's usual format |
| `docs/design-spec-comparison.md`, `docs/design-labels.xlsx` | Add | The starting measurements this project is judged against |
| `AGENTS.md`, `CLAUDE.md` | Create | Instructions for AI tools, pointing to `docs/design-system.md` |
| `README.md` | Modify | Links to the design system guide and lists the new commands |

### Verification Plan

*   **Build**: `npm run build` passes at the end of every step.
*   **Existing tests**: `npm test` passes. Snapshot changes are read, and only class
    names may differ.
*   **No visible change in steps 1 to 4**: screenshots of every page, before and
    after, are identical apart from the featured topic.
*   **The checks work**: for each one, add a mistake on purpose, such as
    `fontSize: 19` or a page title where a section title belongs, and confirm that
    it fails with a clear message.
*   **Each page**: the matching check passes in English and Japanese at 360, 375,
    390, 1024 and 1440px, and on both sides of each width where text or layout
    switches.
*   **By hand**: move through every button and form with the keyboard, and open one
    topic page on a real phone.
*   **Before merging**: no page from steps 7 to 13 is left on the
    exceptions list; questions 1, 2, 4 and 5 are answered; Sarah has approved the
    preview; and every element on the matching list matches, or has an exception she approved in
    writing.

--------------------------------------------------------------------------------

*Drafted with EGM*

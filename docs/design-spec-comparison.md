# Design spec vs. current site

Compared 22 December 2026: the "BTS Website Refactoring" sheet (all five tabs and its comments) against `main` at b56690b.
Current values are browser measurements from `docs/design-labels.xlsx`. Only wording has changed in the code since they were taken.
Nothing on the site has been changed.

## Result

108 measured text elements have a style in the sheet. **8 already match it fully** at desktop (1440px), tablet (768px) and mobile (375px).

| What is off | Extent |
|---|---|
| Font size | 36 elements on desktop, 48 on tablet, 60 on mobile |
| Headings too light (500 or 400, should be bold 700) | 22 elements |
| Dark text in the wrong colour (three different shades, should be Text `#2B2F37`) | 37 elements |
| Font | Proxima Nova is listed first site-wide. The sheet rules it out. It is never loaded, so visitors who have it installed see a different site from everyone else, who gets Open Sans |

## What visitors will notice

1. **Headings get bolder** on nearly every page.
2. **Body text gets smaller on mobile** (18 to 16px) and larger on topic pages on desktop (18 to 20px).
3. **Page titles get bigger**: Topics, Booklet and Resources go from 40 to 48px on desktop, topic titles from 52 to 60px.
4. **Bible verses get bigger and heavier** on desktop: 20 to 24px, light to regular.
5. **Order module buttons** go from 14 to 16px, and the outlined ones (Japanese, Chinese, German, Norwegian) become solid blue.
6. **Buttons get one shape**: corners are 6px on some and 4px on others, with four different heights. The sheet has one: 4px corners, 8px/24px padding.
7. **Hover appears on blue buttons.** The sheet has them turn dark blue; today nothing happens.
8. **Topic-page References panel**: headings switch to Aleo, and its text follows the normal body sizes.

## How the code is set up today

- 173 separate font-size settings, 80 inline style attributes and 34 `!important` overrides.
- Colours typed in by hand instead of using the shared names, including some that are not in the sheet (`#78abf8`, `#eaf4ff`, `#4592cf`, `#49474e` and others).
- No shared text styles or site button component. Each page styles its own.
- Missing shared colours: Text (stored as "primary-dark"), Grayscale 3 and 5, and a theme name for 8.
- Screen sizes switch at 768 and 1280px in most places, plus one-off values such as 700, 952 and 1428px. The sheet uses 375, 768 and 1440px.
- Leftovers: the old `OrderBook` component is unused, and one rule in `galleryStyles.scss` line 4 refers to a screen size that does not exist ("med").
- No automated style check: `stylelint` is installed but has no configuration.

## Questions for Sarah

**Needed before building**

1. **Screen sizes.** The sheet defines mobile as 375px and below. Most current phones are 390 to 430px wide, so they would get the tablet styles. Should mobile go up to 767px, as on the site now? And should desktop styles start at 769px, or at 1280px as they mostly do now?
2. **"Learn more about the prayer initiative" button (Home).** The sheet makes it Secondary Medium: blue text on the dark grey band, which is close to invisible (contrast 1.04 to 1; 4.5 is the usual minimum). Keep the current white version and add it to the sheet as a "Secondary on dark" style?
3. **Disabled Primary buttons, Small and Extra small.** Text and background are both Grayscale 1, so the label would disappear. Should the background be Grayscale 4, like Large and Medium? Disabled Secondary has the same Grayscale 1 / 4 split on its border.
4. **"prayer initiative" in Japanese (row 133).** Yes, it can differ from English. Is Header 4 / 5 / 7 meant as desktop / tablet / mobile?
5. **Line heights.** Only the quote styles have them. Can we use one value for headings (1.2) and one for body text (1.5)? That is what most of the site uses now.

**Not covered by the sheet**

6. **Spacing, cards and form fields.** Should these be standardised too? If so, we will propose values from what is most common today for you to approve.
7. **Elements with no style assigned:** top navigation, footer, language dropdown options, the timeline on the Christianity topic, the photo viewer, "Video coming soon!" and the 404 page. Which styles should they use, or should they stay as they are?
8. **Hover, keyboard focus and pressed states.** The sheet has hover for Primary and Secondary only. What should text links and Resource buttons do? Can we keep the current focus ring on all buttons?

**Quick confirmations**

9. **Bible references** ("Ezekiel 40:4") are in capitals with wide letter spacing now. Keep that?
10. **Button text** is pure white now; the sheet says Grayscale 1, a very slightly grey white. Intended?
11. **Quote Body Italic (Font styles A15):** "These numbers are different than on the website". Is the sheet the correct one?
12. **Low-contrast greys:** form placeholder text (Grayscale 6 on white, 4.17 to 1) and disabled Resource buttons (Grayscale 5 on Grayscale 1, 2.39 to 1). Placeholders fall just under the 4.5 guideline; disabled buttons are exempt. Happy with both?

## Every element

Each cell shows the sheet's style, then current value → sheet value. The font (Proxima Nova) and button shape apply across the board and are not repeated here. English only: Japanese currently uses the same sizes, weights and colours.
Timeline intro and heading were compared with the matching topic-page styles, since the sheet does not name them.

| Page | Text | Desktop | Tablet | Mobile | Code |
|---|---|---|---|---|---|
| About | "And this is the confidence t" | **Quote Body Italic 4**: 20 → 24px, weight 300 → 400, line height 30 → 34 | **Quote Body Italic 5**: 19 → 20px, weight 300 → 400 | **Quote Body Italic 6**: weight 300 → 400, line height 27 → 26 | `pages/about.tsx:118` |
| About | "After nearly three decades o" | **Body 1**: #212529 → #2b2f37 | **Body 2**: 19 → 18px, #212529 → #2b2f37 | **Body 3**: 18 → 16px, #212529 → #2b2f37 | `pages/about.tsx:37` |
| About | "Together with many people, c" | **Body 1**: #212529 → #2b2f37 | **Body 2**: 19 → 18px, #212529 → #2b2f37 | **Body 3**: 18 → 16px, #212529 → #2b2f37 | `pages/about.tsx:134` |
| About | "About the" | **Header 6**: weight 500 → 700 | **Header 8**: 32 → 24px, weight 500 → 700 | **Subheader 1**: 24 → 22px, weight 500 → 700 | `pages/about.tsx:36` |
| About | "prayer initiative" | **Header 2**: weight 500 → 700 | **Header 3**: weight 500 → 700 | **Header 5**: weight 500 → 700 | `pages/about.tsx:68` |
| About | "A growing interest" | **Header 5**: weight 500 → 700 | **Header 7**: weight 500 → 700 | **Header 8**: weight 500 → 700 | `pages/about.tsx:75` |
| About | "Beneath the Surface" | **Header 5**: weight 500 → 700 | **Header 7**: weight 500 → 700 | **Header 8**: weight 500 → 700 | `pages/about.tsx:93` |
| About | "Invitation to prayer" | **Header 5**: weight 500 → 700, #000000 → #002266 | **Header 7**: weight 500 → 700, #000000 → #002266 | **Header 8**: weight 500 → 700, #000000 → #002266 | `pages/about.tsx:130` |
| About | "1 JOHN 5:14-15" | **Quote Source 2**: weight 500 → 600 | **Quote Source 3**: weight 500 → 600 | **Quote Source 4**: weight 500 → 600 | `pages/about.tsx:121` |
| Booklet | "View all topics" | **Body Bold 3**: #ffffff → #f5f7fb | **Body Bold 3**: #ffffff → #f5f7fb | **Body Bold 3**: #ffffff → #f5f7fb | `pages/booklet.tsx:184` |
| Booklet | "Japan", "International" | **Body Bold 3**: 14 → 16px, #ffffff → #f5f7fb | **Body Bold 3**: 14 → 16px, #ffffff → #f5f7fb | **Body Bold 3**: 14 → 16px, #ffffff → #f5f7fb | `components/common/OrderBook.tsx:15` |
| Booklet | "North America" | **Body Bold 3**: 14 → 16px, #ffffff → #f5f7fb | **Body Bold 3**: 14 → 16px, #ffffff → #f5f7fb | **Body Bold 3**: 14 → 16px, #ffffff → #f5f7fb | `components/common/OrderBook.tsx:15` |
| Booklet | "Select language" | **Body Bold 3**: matches | **Body Bold 3**: matches | **Body Bold 3**: matches | `components/common/OrderBook.tsx:292` |
| Booklet | "Select shipping destination" | **Body Bold 3**: matches | **Body Bold 3**: matches | **Body Bold 3**: matches | `components/common/OrderBook.tsx:33` |
| Booklet | "The prayer guide was produce" | **Body 1**: 19 → 20px | **Body 2**: matches | **Body 3**: 17 → 16px | `pages/booklet.tsx:155` |
| Booklet | "Order the prayer booklet" | **Header 8**: matches | **Subheader 1**: 20 → 22px | **Subheader 2**: 18 → 20px | `components/common/OrderBook.tsx:287` |
| Booklet | "30 ways to pray for Japan" | **Subheader 1**: matches | **Subheader 2**: 21 → 20px | **Subheader 3**: 20 → 18px | `pages/booklet.tsx:152` |
| Booklet | "Beneath the Surface" | **Header 4**: 40 → 48px | **Header 5**: 32 → 40px | **Header 7**: 24 → 32px | `pages/booklet.tsx:149` |
| Booklet | "Prayer topics" | **Header 5**: weight 500 → 700, #212529 → #2b2f37 | **Header 7**: 40 → 32px, weight 500 → 700, #212529 → #2b2f37 | **Header 8**: 40 → 24px, weight 500 → 700, #212529 → #2b2f37 | `pages/booklet.tsx:180` |
| Booklet | "Order the e-book" | **Link 3**: weight 700 → 600 | **Link 3**: weight 700 → 600 | **Link 3**: weight 700 → 600 | `components/common/OrderBook.tsx:56` |
| Home | "Look with your eyes, and hea" | **Quote Body Italic 4**: 20 → 24px, weight 300 → 400, line height 24 → 34 | **Quote Body Italic 5**: 19 → 20px, weight 300 → 400, line height 22.8 → 28 | **Quote Body Italic 6**: weight 300 → 400, line height 21.6 → 26 | `pages/index.tsx:105` |
| Home | "In 2018, OMF Japan and Pione" | **Body 1**: matches | **Body 2**: 19 → 18px | **Body 3**: 18 → 16px | `pages/index.tsx:217` |
| Home | "The design, text, and media " | **Body 1**: #212529 → #2b2f37 | **Body 2**: 19 → 18px, #212529 → #2b2f37 | **Body 3**: 18 → 16px, #212529 → #2b2f37 | `pages/index.tsx:182` |
| Home | "The prayer guide was produce" | **Body 1**: #212529 → #2b2f37 | **Body 2**: 19 → 18px, #212529 → #2b2f37 | **Body 3**: 18 → 16px, #212529 → #2b2f37 | `pages/index.tsx:152` |
| Home | "We pray that there is someth" | **Body 1**: #212529 → #2b2f37 | **Body 2**: 19 → 18px, #212529 → #2b2f37 | **Body 3**: 18 → 16px, #212529 → #2b2f37 | `pages/index.tsx:124` |
| Home | "We've created this website b" | **Body 1**: #212529 → #2b2f37 | **Body 2**: 19 → 18px, #212529 → #2b2f37 | **Body 3**: 18 → 16px, #212529 → #2b2f37 | `pages/index.tsx:121` |
| Home | "View all resources" | **Body Bold 3**: #ffffff → #f5f7fb | **Body Bold 3**: #ffffff → #f5f7fb | **Body Bold 3**: #ffffff → #f5f7fb | `pages/index.tsx:199` |
| Home | "View all topics" | **Body Bold 3**: #ffffff → #f5f7fb | **Body Bold 3**: #ffffff → #f5f7fb | **Body Bold 3**: #ffffff → #f5f7fb | `pages/index.tsx:87` |
| Home | "Japan", "International" | **Body Bold 3**: 14 → 16px, #ffffff → #f5f7fb | **Body Bold 3**: 14 → 16px, #ffffff → #f5f7fb | **Body Bold 3**: 14 → 16px, #ffffff → #f5f7fb | `components/common/OrderBook.tsx:15` |
| Home | "North America" | **Body Bold 3**: 14 → 16px, #ffffff → #f5f7fb | **Body Bold 3**: 14 → 16px, #ffffff → #f5f7fb | **Body Bold 3**: 14 → 16px, #ffffff → #f5f7fb | `components/common/OrderBook.tsx:15` |
| Home | "Learn more about the prayer " | **Body Bold 3**: #ffffff → #285abd | **Body Bold 3**: #ffffff → #285abd | **Body Bold 3**: #ffffff → #285abd | `pages/index.tsx:221` |
| Home | "Learn more" | **Body Bold 3**: matches | **Body Bold 3**: matches | **Body Bold 3**: matches | `pages/index.tsx:221` |
| Home | "Pray" | **Subheader 2**: matches | **Subheader 2**: matches | **Subheader 3**: 20 → 18px | `pages/booklet.tsx:180` |
| Home | "Missionary life" | **Header 8**: #212529 → #2b2f37 | **Subheader 1**: 22.7 → 22px, #212529 → #2b2f37 | **Subheader 2**: 21.5 → 20px, #212529 → #2b2f37 | `pages/topics/all/index.tsx:31` |
| Home | "Select language" | **Body Bold 3**: matches | **Body Bold 3**: matches | **Body Bold 3**: matches | `components/common/OrderBook.tsx:292` |
| Home | "Select shipping destination" | **Body Bold 3**: matches | **Body Bold 3**: matches | **Body Bold 3**: matches | `components/common/OrderBook.tsx:33` |
| Home | "30 ways to" | **Header 6**: weight 500 → 700 | **Header 8**: 32 → 24px, weight 500 → 700 | **Subheader 1**: 24 → 22px, weight 500 → 700 | `pages/index.tsx:59` |
| Home | "pray for Japan" | **Header 2**: weight 500 → 700 | **Header 3**: weight 500 → 700 | **Header 5**: weight 500 → 700 | `pages/index.tsx:83` |
| Home | "Pray that missionaries would" | **Body 1**: #212529 → #2b2f37 | **Body 2**: 19 → 18px, #212529 → #2b2f37 | **Body 3**: 18 → 16px, #212529 → #2b2f37 | `components/common/PrayerPoints/PrayerPoints.tsx:87 (HTML fro` |
| Home | "Order the prayer booklet" | **Header 8**: matches | **Subheader 1**: 20 → 22px | **Subheader 2**: 18 → 20px | `components/common/OrderBook.tsx:287` |
| Home | "since the name of Jesus was " | **Quote Body Regular 3**: matches | **Quote Body Regular 4**: line height 36 → 34 | **Quote Body Regular 6**: line height 27 → 26 | `pages/index.tsx:97` |
| Home | "Featured topic" | **Header 5**: weight 500 → 700, #212529 → #2b2f37 | **Header 7**: weight 500 → 700, #212529 → #2b2f37 | **Header 8**: weight 500 → 700, #212529 → #2b2f37 | `pages/index.tsx:135` |
| Home | "Get the prayer booklet" | **Header 5**: weight 500 → 700, #212529 → #2b2f37 | **Header 7**: weight 500 → 700, #212529 → #2b2f37 | **Header 8**: weight 500 → 700, #212529 → #2b2f37 | `pages/index.tsx:150` |
| Home | "Invitation to prayer" | **Header 5**: weight 500 → 700, #212529 → #2b2f37 | **Header 7**: weight 500 → 700, #212529 → #2b2f37 | **Header 8**: weight 500 → 700, #212529 → #2b2f37 | `pages/index.tsx:118` |
| Home | "Resources to download" | **Header 5**: weight 500 → 700, #212529 → #2b2f37 | **Header 7**: weight 500 → 700, #212529 → #2b2f37 | **Header 8**: weight 500 → 700, #212529 → #2b2f37 | `pages/index.tsx:179` |
| Home | "Order the e-book" | **Link 3**: weight 700 → 600 | **Link 3**: weight 700 → 600 | **Link 3**: weight 700 → 600 | `components/common/OrderBook.tsx:56` |
| Home | "Preview the booklet" | **Link 3**: weight 700 → 600 | **Link 3**: weight 700 → 600 | **Link 3**: weight 700 → 600 | `pages/index.tsx:160` |
| Home | "View all topics" | **Link 4**: 16 → 14px, weight 700 → 600 | **Link 4**: 16 → 14px, weight 700 → 600 | **Link 4**: 16 → 14px, weight 700 → 600 | `pages/index.tsx:87` |
| Home | "Ezekiel 40:4" | **Quote Source 2**: weight 500 → 600 | **Quote Source 3**: weight 500 → 600 | **Quote Source 4**: weight 500 → 600 | `pages/index.tsx:108` |
| Resources | "Follow the instructions belo" | **Body 1**: #212529 → #2b2f37 | **Body 2**: #212529 → #2b2f37 | **Body 3**: 18 → 16px, #212529 → #2b2f37 | `pages/resources.tsx:158` |
| Resources | "Hover over each file you wan" | **Body 1**: #212529 → #2b2f37 | **Body 2**: 16 → 18px, #212529 → #2b2f37 | **Body 3**: 18 → 16px, #212529 → #2b2f37 | `components/resources/TutorialFlexCol/TutorialFlexCol.tsx:47` |
| Resources | "References and credits for t" | **Body 1**: #212529 → #2b2f37 | **Body 2**: #212529 → #2b2f37 | **Body 3**: 18 → 16px, #212529 → #2b2f37 | `pages/resources.tsx:165` |
| Resources | "The following resources are " | **Body 1**: #212529 → #2b2f37 | **Body 2**: #212529 → #2b2f37 | **Body 3**: 18 → 16px, #212529 → #2b2f37 | `pages/resources.tsx:216` |
| Resources | "The resources are also avail" | **Body 1**: #212529 → #2b2f37 | **Body 2**: #212529 → #2b2f37 | **Body 3**: 18 → 16px, #212529 → #2b2f37 | `pages/resources.tsx:244` |
| Resources | "We have applied a to our dow" | **Body 1**: #212529 → #2b2f37 | **Body 2**: #212529 → #2b2f37 | **Body 3**: 18 → 16px, #212529 → #2b2f37 | `pages/resources.tsx:198` |
| Resources | "Your files can be found wher" | **Body 1**: #212529 → #2b2f37 | **Body 2**: 16 → 18px, #212529 → #2b2f37 | **Body 3**: 18 → 16px, #212529 → #2b2f37 | `components/resources/TutorialFlexCol/TutorialFlexCol.tsx:47` |
| Resources | "Download by topic" | **Body Bold 3**: #ffffff → #f5f7fb | **Body Bold 3**: #ffffff → #f5f7fb | **Body Bold 3**: #ffffff → #f5f7fb | `pages/resources.tsx:243` |
| Resources | "Order here" | **Body Bold 3**: #ffffff → #f5f7fb | **Body Bold 3**: #ffffff → #f5f7fb | **Body Bold 3**: 14 → 16px, #ffffff → #f5f7fb | `pages/resources.tsx:162` |
| Resources | "The design, text, and media " | **Body 1**: 19 → 20px | **Body 2**: matches | **Body 3**: 17 → 16px | `pages/resources.tsx:145` |
| Resources | "Creative Commons BY-NC-ND 4." | **Link 1**: weight 400 → 600 | **Link 2**: weight 400 → 600 | **Link 3**: 18 → 16px, weight 400 → 600 | `pages/resources.tsx:146` |
| Resources | "Prayer recordings are availa" | **Link 1**: weight 400 → 600 | **Link 2**: weight 400 → 600 | **Link 3**: 18 → 16px, weight 400 → 600 | `pages/resources.tsx:150` |
| Resources | "Resources" | **Header 4**: 40 → 48px, weight 500 → 700 | **Header 5**: 32 → 40px, weight 500 → 700 | **Header 7**: weight 500 → 700 | `pages/resources.tsx:119` |
| Resources | "Infographics", "PDF files", "Ph | **Body Bold 1**: 16 → 20px | **Body Bold 2**: 16 → 18px | **Body Bold 3**: matches | `components/common/DownloadablesGrid/DownloadablesGrid.tsx:71` |
| Resources | "Presentation slides" | **Body Bold 1**: 16 → 20px | **Body Bold 2**: 16 → 18px | **Body Bold 3**: matches | `components/common/DownloadablesGrid/DownloadablesGrid.tsx:74` |
| Resources | "Get the prayer booklet" | **Header 5**: weight 500 → 700 | **Header 7**: 33.5 → 32px, weight 500 → 700 | **Header 8**: 27.6 → 24px, weight 500 → 700 | `pages/resources.tsx:161` |
| Resources | "How to download" | **Header 5**: 32 → 40px, weight 500 → 700 | **Header 7**: weight 500 → 700 | **Header 8**: weight 500 → 700 | `pages/resources.tsx:157` |
| Resources | "View the references" | **Header 5**: 32 → 40px, weight 500 → 700 | **Header 7**: weight 500 → 700 | **Header 8**: weight 500 → 700 | `pages/resources.tsx:164` |
| Resources | "Download by media type", "Downl | – | **Subheader 1**: 24 → 22px, weight 500 → 700 | **Subheader 2**: weight 500 → 700 | `pages/resources.tsx:215` |
| Resources | "Download by media type", "Downl | **Header 8**: matches | – | – | `pages/resources.tsx:215` |
| Resources | "Select and download", "Access f | **Header 8**: matches | **Subheader 1**: 25.4 → 22px, weight 500 → 700 | **Subheader 2**: weight 500 → 700 | `components/resources/TutorialFlexCol/TutorialFlexCol.tsx:42` |
| Topic page | "Celeste saw an elderly Japanes" | **Body 1**: 18 → 20px, #212529 → #2b2f37 | **Body 2**: #212529 → #2b2f37 | **Body 3**: 18 → 16px, #212529 → #2b2f37 | `pages/topics/[topicPage].tsx:97` |
| Topic page | "Click photos to enlarge and vi" | **Body 1**: 18 → 20px, #212529 → #2b2f37 | **Body 2**: #212529 → #2b2f37 | **Body 3**: 18 → 16px, #212529 → #2b2f37 | `pages/topics/[topicPage].tsx:106` |
| Topic page | "The following resources for th" | **Body 1**: 18 → 20px, #212529 → #2b2f37 | **Body 2**: #212529 → #2b2f37 | **Body 3**: 18 → 16px, #212529 → #2b2f37 | `components/topic/TopicDownloadables/TopicDownloadables.tsx:3` |
| Topic page | "This timeline gives an overvie" | **Body 1**: 18 → 20px, #212529 → #2b2f37 | **Body 2**: #212529 → #2b2f37 | **Body 3**: 18 → 16px, #212529 → #2b2f37 | `pages/resources.tsx:198` |
| Topic page | "We also invite you to share th" | **Body 1**: #212529 → #2b2f37 | **Body 2**: 20 → 18px, #212529 → #2b2f37 | **Body 3**: 18 → 16px, #212529 → #2b2f37 | `components/topic/PrayerResponse/PrayerResponse.tsx:26` |
| Topic page | "We invite you to listen to a l" | **Body 1**: #212529 → #2b2f37 | **Body 2**: 20 → 18px, #212529 → #2b2f37 | **Body 3**: 18 → 16px, #212529 → #2b2f37 | `components/topic/PrayerResponse/PrayerResponse.tsx:23` |
| Topic page | "Download all" | **Body Bold 3**: #ffffff → #f5f7fb | **Body Bold 3**: #ffffff → #f5f7fb | **Body Bold 3**: #ffffff → #f5f7fb | `components/topic/TopicDownloadables/TopicDownloadables.tsx:6` |
| Topic page | "Submit" | **Body Bold 3**: #002266 → #285abd | **Body Bold 3**: #002266 → #285abd | **Body Bold 3**: #002266 → #285abd | `components/topic/PrayerResponse/PrayerResponse.tsx:74` |
| Topic page | "is a Japanese festival to cele" | **Body 4**: #212529 → #2b2f37 | **Body 4**: #212529 → #2b2f37 | **Body 4**: #212529 → #2b2f37 | `pages/topics/[topicPage].tsx:199 (textBodyAsterisk footnote)` |
| Topic page | "Pray" | **Subheader 2**: matches | **Subheader 2**: matches | **Subheader 3**: 20 → 18px | `pages/topics/[topicPage].tsx:101` |
| Topic page | "Aging society" (varies per topi | **Header 8**: #212529 → #2b2f37 | **Subheader 1**: 22.7 → 22px, #212529 → #2b2f37 | **Subheader 2**: 21.5 → 20px, #212529 → #2b2f37 | `pages/topics/all/index.tsx:30` |
| Topic page | "More facts about this topic" | **Header 8**: matches | **Subheader 1**: 22.7 → 22px | **Subheader 2**: 21.5 → 20px | `pages/topics/[topicPage].tsx:105` |
| Topic page | "Photo gallery" | **Header 8**: matches | **Subheader 1**: 22.7 → 22px | **Subheader 2**: 21.5 → 20px | `pages/topics/[topicPage].tsx:104` |
| Topic page | "+27" (varies per topic) | **Header 4**: 40 → 48px, weight 400 → 700 | **Header 5**: 52 → 40px, weight 400 → 700 | **Header 7**: weight 400 → 700 | `components/GalleryComponents/NestedModal/NestedModal.tsx:77` |
| Topic page | "Aging society" (varies per topi | **Header 2**: 52 → 60px, weight 500 → 700 | **Header 3**: weight 500 → 700 | **Header 5**: 32 → 40px, weight 500 → 700 | `pages/topics/all/index.tsx:30` |
| Topic page | "Give thanks for faithful eld" ( | **Body 1**: 18 → 20px, #212529 → #2b2f37 | **Body 2**: #212529 → #2b2f37 | **Body 3**: 18 → 16px, #212529 → #2b2f37 | `components/common/PrayerPoints/PrayerPoints.tsx:87 (HTML fro` |
| Topic page | "Christianity in Japan: Four Er" | **Quote Body Regular 3**: matches | **Quote Body Regular 4**: 28 → 24px, line height 42 → 34 | **Quote Body Regular 6**: 24 → 18px, line height 36 → 26 | `components/topic/Timeline/Timeline.tsx:164` |
| Topic page | "In the future, 70% of all ho" ( | **Quote Body Regular 3**: matches | **Quote Body Regular 4**: 28 → 24px, line height 42 → 34 | **Quote Body Regular 6**: 24 → 18px, line height 36 → 26 | `pages/topics/[topicPage].tsx:184` |
| Topic page | "JEA Mission Committee: Missi" ( | **Body 4**: matches | **Body 4**: matches | **Body 4**: matches | `pages/topics/[topicPage].tsx:187` |
| Topic page | "Infographics" | **Body Bold 1**: 16 → 20px | **Body Bold 2**: 16 → 18px | **Body Bold 3**: matches | `components/common/DownloadablesGrid/DownloadablesGrid.tsx:71` |
| Topic page | "Infographics" | **Body Bold 1**: 16 → 20px, #f5f7fb → #9ba2b0 | **Body Bold 2**: 16 → 18px, #f5f7fb → #9ba2b0 | **Body Bold 3**: #f5f7fb → #9ba2b0 | `components/common/DownloadablesGrid/DownloadablesGrid.tsx:71` |
| Topic page | "Related topics" | **Header 5**: 32 → 40px | **Header 7**: 28.1 → 32px | **Header 8**: 24.6 → 24px | `components/topic/RelatedContent/RelatedContent.tsx:63` |
| Topic page | "Resources" | **Header 5**: 32 → 40px | **Header 7**: 28.1 → 32px | **Header 8**: 24.6 → 24px | `pages/topics/[topicPage].tsx:101` |
| Topic page | "Responding in prayer" | **Header 5**: 32 → 40px | **Header 7**: 28.1 → 32px | **Header 8**: 24.6 → 24px | `components/topic/PrayerResponse/PrayerResponse.tsx:20` |
| Topic page | "Prayer recording" | **Header 8**: #212529 → #2b2f37 | **Subheader 1**: 24 → 22px, #212529 → #2b2f37 | **Subheader 2**: #212529 → #2b2f37 | `components/topic/PrayerResponse/PrayerResponse.tsx:30` |
| Topic page | "Share your reflections with us" | **Header 8**: #212529 → #2b2f37 | **Subheader 1**: 24 → 22px, #212529 → #2b2f37 | **Subheader 2**: 22 → 20px, #212529 → #2b2f37 | `components/topic/PrayerResponse/PrayerResponse.tsx:59` |
| Topic page | "Pray" (varies per topic) | **Body 1**: 18 → 20px, #000000 → #2b2f37 | **Body 2**: #000000 → #2b2f37 | **Body 3**: 18 → 16px, #000000 → #2b2f37 | `pages/topics/[topicPage].tsx:101` |
| Topic page | "About" | **Body Bold 1**: 18 → 20px | **Body Bold 2**: matches | **Body Bold 3**: 18 → 16px | `pages/topics/[topicPage].tsx:101` |
| Topic page | "Previous topic" (varies per top | **Link 3**: weight 700 → 600 | **Link 3**: weight 700 → 600 | **Link 3**: weight 700 → 600 | `pages/topics/[topicPage].tsx:125` |
| Topic page | "View all references for this t" | **Link 3**: weight 700 → 600 | **Link 3**: weight 700 → 600 | **Link 3**: weight 700 → 600 | `components/topic/References/References.tsx:23` |
| Topic page | "View all topics" | **Link 3**: matches | **Link 3**: matches | **Link 3**: matches | `pages/booklet.tsx:184` |
| Topic page | "Technology and media" | **Body 1**: 16 → 20px, #000000 → #2b2f37 | **Body 2**: 16 → 18px, #000000 → #2b2f37 | **Body 3**: #000000 → #2b2f37 | `pages/topics/all/index.tsx:30` |
| Topics overview | "After surveying missionaries" | **Body 1**: 19 → 20px, #000000 → #2b2f37 | **Body 2**: #000000 → #2b2f37 | **Body 3**: 17 → 16px, #000000 → #2b2f37 | `pages/topics/all/index.tsx:44` |
| Topics overview | "Prayer topics" | **Header 4**: 40 → 48px, weight 500 → 700, #000000 → #2b2f37 | **Header 5**: weight 500 → 700, #000000 → #2b2f37 | **Header 7**: 24 → 32px, weight 500 → 700, #000000 → #2b2f37 | `pages/topics/all/index.tsx:36` |
| Topics overview | "Culture and society", "Church a | **Header 5**: 32 → 40px, weight 500 → 700 | **Header 7**: weight 500 → 700 | **Header 8**: 18 → 24px, weight 500 → 700 | `pages/topics/all/index.tsx:37` |
| Topics overview | "Church and mission" | **Body 1**: 18 → 20px, #000000 → #2b2f37 | **Body 2**: #000000 → #2b2f37 | **Body 3**: 18 → 16px, #000000 → #2b2f37 | `pages/topics/all/index.tsx:38` |
| Topics overview | "Culture and society" | **Body Bold 1**: 18 → 20px | **Body Bold 2**: matches | **Body Bold 3**: 18 → 16px | `pages/topics/all/index.tsx:37` |
| Topics overview | "Popular religious practices", " | **Body 1**: 19 → 20px, #49474e → #2b2f37 | **Body 2**: 19 → 18px, #49474e → #2b2f37 | **Body 3**: #49474e → #2b2f37 | `pages/topics/all/index.tsx:30` |

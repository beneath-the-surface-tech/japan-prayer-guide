## ADR-0007 - Use one shared set of styles for text, colours and buttons

### Context

A design system existed, but nothing in the code required it. Each page set its own
sizes and colours, and only 8 of 108 text elements matched the design. The site is
now maintained mainly with AI tools, so mistakes need to be caught without someone
reading the code.

### Decision

- Text uses named CSS roles, such as `type-section-title`, that cover every screen size
- Buttons use Bootstrap's own button classes, corrected to match the design sheet
- A lint check blocks colours, fonts and sizes set by hand
- A browser check compares the real pages with values copied from the design sheet
- Changing an official style posts a comment on the pull request. It does not need approval

### Status

Proposed. To be confirmed when the refactor is merged.

### Consequences

- A style is changed in one place and applies everywhere
- Official values are kept twice, in `styles/` and in `test/design/`, so that a mistake in one is caught
- New sections have to be added to the list that is checked
- Checks take a few minutes longer on pull requests that change code or styles
- Text and page layout can change at different screen widths, because they are set separately

### Additional Information

- Guide: [design-system.md](../design-system.md)
- Specification, with the options that were turned down: [design-system-consolidation.md](../designs/design-system-consolidation.md)

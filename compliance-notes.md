# Compliance notes

## 1. Project, files, date

- Project: Marketing Studio, Phase 1 (application shell, agency Overview, business workspaces)
- Files covered: index.html (version 0.2.0, brand profiles added)
- Date: December 4, 2026

## 2. WCAG version and level achieved

Target: WCAG 2.2 AA minimum, AAA where achievable.

| Criterion | Level | Result | How |
|---|---|---|---|
| 1.1.1 Non-text content | A | Pass | Icons are aria-hidden; icon-only buttons have aria-label; monograms are aria-hidden beside visible names |
| 1.3.1 Info and relationships | A | Pass | Landmarks (aside, nav, header, main), h1 to h3 hierarchy, table captions and scope, dl for records, label for+id on every field |
| 1.3.2 Meaningful sequence | A | Pass | DOM order matches visual order |
| 1.4.1 Use of color | A | Pass | Status dots always paired with text; priority also announced as text |
| 1.4.3 Contrast (minimum) | AA | Pass | See section 3 |
| 1.4.6 Contrast (enhanced) | AAA | Partial | Primary and secondary text pass 7:1; muted labels pass 4.5:1 only, kept for hierarchy |
| 1.4.10 Reflow | AA | Pass | No page-level horizontal scroll at 390px; wide tables scroll inside their own panel (allowed exception for data tables) |
| 1.4.11 Non-text contrast | AA | Pass | Form field outlines 3.25:1 or better; focus ring 7:1 or better; status dots 6:1 or better |
| 1.4.12 Text spacing | AA | Pass | No fixed-height text containers except single-line controls |
| 1.4.13 Content on hover or focus | AA | Pass | Popovers open on click only, dismiss with Escape |
| 2.1.1 Keyboard | A | Pass | Every control is a native button, link, input or select |
| 2.1.2 No keyboard trap | A | Pass | Dialogs use native dialog element; Escape closes |
| 2.1.4 Character key shortcuts | A | Pass | "/" shortcut works only when focus is not in a text field |
| 2.4.1 Bypass blocks | A | Pass | Skip link to main content |
| 2.4.2 Page titled | A | Pass | Document title updates per view |
| 2.4.3 Focus order | A | Pass | Focus moves to main on navigation, returns to trigger after menus, dialogs, edits and sorts |
| 2.4.6 Headings and labels | AA | Pass | Every section has a heading; every field has a visible label |
| 2.4.7 / 2.4.11 Focus visible, not obscured | AA | Pass | 2px focus ring on every control; sticky table header does not cover focused rows |
| 2.5.3 Label in name | A | Pass | Accessible names start with the visible label |
| 2.5.7 Dragging movements | AA | N/A | No drag interactions in Phase 1 (planned drag features will need button alternatives) |
| 2.5.8 Target size (minimum) | AA | Pass | Smallest targets 28px; 24px minimum met |
| 3.2.2 On input | A | Pass | Business selector navigates on change, which is its stated purpose; no other context changes |
| 3.3.1 / 3.3.2 Errors, labels | A | Pass | Required name field in Add business; import errors reported in text |
| 4.1.2 Name, role, value | A | Pass | aria-expanded on sidebar, menus, notifications; aria-selected tabs; aria-sort; aria-pressed density toggle |
| 4.1.3 Status messages | AA | Pass | Toasts, sort changes, import results and notes saves use aria-live polite regions |

Motion: all transitions are disabled under prefers-reduced-motion.

## 3. Color contrast audit

Computed with the WCAG relative luminance formula.

### Light theme

| Foreground | Background | Ratio | Result |
|---|---|---|---|
| Primary text #1D1D1B | bg #FAF9F6 | 16.04:1 | AAA |
| Primary text #1D1D1B | panel #FFFFFF | 16.88:1 | AAA |
| Primary text #1D1D1B | sunken #F3F1EC | 14.96:1 | AAA |
| Primary text #1D1D1B | hover #EEEBE4 | 14.18:1 | AAA |
| Secondary text #45433F | bg #FAF9F6 | 9.37:1 | AAA |
| Secondary text #45433F | panel #FFFFFF | 9.87:1 | AAA |
| Secondary text #45433F | sunken #F3F1EC | 8.74:1 | AAA |
| Secondary text #45433F | hover #EEEBE4 | 8.29:1 | AAA |
| Muted text #66635D | bg #FAF9F6 | 5.69:1 | AA |
| Muted text #66635D | panel #FFFFFF | 5.99:1 | AA |
| Muted text #66635D | sunken #F3F1EC | 5.30:1 | AA |
| Muted text #66635D | hover #EEEBE4 | 5.03:1 | AA |
| Primary button text #FFFFFF | accent #2F3A47 | 11.56:1 | AAA |
| Status dot ok #2F6B47 | panel | 6.33:1 | Pass (3:1 non-text) |
| Status dot warn #86540E | panel | 6.39:1 | Pass (3:1 non-text) |
| Status dot risk #A3321F | panel | 6.92:1 | Pass (3:1 non-text) |
| Status dot info #2F5878 | panel | 7.53:1 | Pass (3:1 non-text) |
| Field outline #8A857B | panel, sunken, bg (lowest) | 3.25:1 | Pass (3:1 non-text) |
| Focus ring #2F5878 | bg | 7.15:1 | Pass |

### Dark theme

| Foreground | Background | Ratio | Result |
|---|---|---|---|
| Primary text #ECEAE4 | bg #151514 | 15.19:1 | AAA |
| Primary text #ECEAE4 | panel #1C1C1A | 14.19:1 | AAA |
| Primary text #ECEAE4 | sunken #111110 | 15.70:1 | AAA |
| Primary text #ECEAE4 | hover #262624 | 12.60:1 | AAA |
| Secondary text #C4C1B9 | bg #151514 | 10.16:1 | AAA |
| Secondary text #C4C1B9 | panel #1C1C1A | 9.49:1 | AAA |
| Secondary text #C4C1B9 | sunken #111110 | 10.50:1 | AAA |
| Secondary text #C4C1B9 | hover #262624 | 8.43:1 | AAA |
| Muted text #9A978F | bg #151514 | 6.26:1 | AA |
| Muted text #9A978F | panel #1C1C1A | 5.85:1 | AA |
| Muted text #9A978F | sunken #111110 | 6.48:1 | AA |
| Muted text #9A978F | hover #262624 | 5.20:1 | AA |
| Primary button text #151514 | accent #D9DDE2 | 13.39:1 | AAA |
| Status dot ok #7FBF97 | panel | 7.97:1 | Pass (3:1 non-text) |
| Status dot warn #E0B26A | panel | 8.73:1 | Pass (3:1 non-text) |
| Status dot risk #EE8E7C | panel | 7.15:1 | Pass (3:1 non-text) |
| Status dot info #8DB6D6 | panel | 7.96:1 | Pass (3:1 non-text) |
| Field outline #75716A | panel, sunken, bg (lowest) | 3.52:1 | Pass (3:1 non-text) |
| Focus ring #8DB6D6 | bg | 8.52:1 | Pass |

## 4. Keyboard navigation flow verified

Skip link, then sidebar collapse control and navigation (Tab), top bar (menu on small screens, business selector, search, notifications, theme, Create), then main content. In content: page actions, Needs attention Open buttons, portfolio filter bar, sortable headers, row actions. Workspace tabs use Left and Right arrows, Home and End, with one tab stop. Edit opens a form with focus on the first field; Save or Cancel returns focus to Edit. Search: "/" focuses, Up and Down move through results, Enter opens, Escape closes. Menus: arrow keys move, Escape closes and returns focus. Dialogs: native focus containment, Escape cancels. Verified with automated keyboard runs in headless Chrome.

## 5. Screen reader testing

Not yet performed with a live screen reader. Verified structurally: landmarks, heading outline, table captions and header scope, aria-sort, tab roles, live region output. Scheduled: VoiceOver with Safari on macOS, NVDA with Firefox on Windows, before Phase 1 sign-off.

## 6. Known limitations and remediation plan

| Limitation | Plan |
|---|---|
| Muted text meets AA (5.0 to 6.5:1), not AAA | Kept for hierarchy; can darken --ink-3 to reach 7:1 if preferred |
| Live screen reader pass not done | VoiceOver and NVDA pass before sign-off |
| Icons load from unpkg CDN; if blocked, icon-only buttons are blank visually (names still announced) | Phase 4: bundle the used Lucide icons locally |
| Internal navigation uses buttons and in-page hash routes, not links, so the target="_top" rule has no internal links to apply to. External links use target="_blank" rel="noopener" with "opens in a new tab" text | If the app is embedded, add target="_top" to any future same-domain links |
| Sticky table headers can hide content at 400% zoom | Re-test at 400% and switch to non-sticky below a height threshold if needed |

## 6a. Brand profile additions (0.2.0)

- Every palette cell input, color picker, file type and source select has a label (visually hidden where the column header shows it).
- File inputs are hidden and opened by visible, named buttons, so they are reachable by keyboard.
- Remove actions (logo, color, persona, file) name the item in their accessible name and ask for confirmation in a dialog.
- Logo and reference image previews have alt text from the business or file name.
- Status of genuine vs AI-generated files is shown as text, not color alone.
- Editing a HEX value updates the row in place, so keyboard focus is not reset.
- Palette contrast grades (AAA, AA, large text only, fails) are shown to help keep client creatives accessible.

## 6b. Console Overview and theme (0.5.0)

- Console theme contrast (on page, panel, sunken, hover): primary text 13.66 to 16.59:1, secondary 9.09 to 11.04:1, muted 5.90 to 7.17:1, status colors 7.41:1 or more, field outline 3.38:1 or more, primary button text 11.73:1.
- Status tile states are words, not color alone. Production meters have a text value and an aria-label ("Refinery Aesthetics: 0 of 8 campaigns").
- Activity filters are toggle buttons with aria-pressed. Alerts and activity use the existing aria-live announcements.
- The theme button names the theme it will switch to.

## 6c. Console color layer (0.6.0)

All added hues measured on the Console panel (#121815): gold 10.72:1, blue 8.68:1, violet 7.89:1, teal 10.02:1, pink 8.15:1, orange 8.93:1, green 10.93:1, coral 7.86:1. Business colors from brand palettes are used only if they reach 4:1 on black; initials text switches between black and white for the better ratio. Color is never the only signal: every tile, meter and alert keeps its text.

## 6d. Live ticker, charts and data feeds (0.8.0)

- Ticker: a labeled region ("Live numbers") with a visible Pause / Play button (WCAG 2.2.2), pauses on hover and on keyboard focus, and remembers the choice. The moving copy is hidden from screen readers; a visually hidden sentence lists the same numbers once. With reduced motion on, it does not move and can be scrolled instead.
- Up and down are shown with a triangle and a word-free percent, never color alone.
- Charts are SVG with role="img" and a summary label (range, total, highest day). Every chart value is also shown as text in the cards, bars or tables beside it. Sparklines are decorative (aria-hidden) because the card states the number.
- Chart metric pickers are toggle buttons with aria-pressed; focus returns to the pressed button after the chart redraws.
- Refresh button has the accessible name "Refresh data" (visible text "Refresh"), shows aria-busy while loading, and the result is announced through the existing live region.
- Explainer text ("What it is / Why it matters / How to grow it") uses Inter 300 at 1.6 line height in secondary ink, per Dr. Rennie's request for lighter, easier-to-read text.
- Contrast, new pairs: Light: pressed chip 9.14:1, up 6.33:1, down 6.92:1, chart line 9.63:1, gold bars 5.05:1, explainer text 9.87:1. Dark: pressed chip 7.0:1, up 7.97:1, down 7.15:1, gold 8.83:1, explainer 9.49:1. Console: pressed chip 8.82:1, up 10.93:1, down 8.29:1, gold 10.48:1, explainer 10.17:1.
- Live business cards on the Overview are single buttons containing only phrasing content; their accessible name ends with "Open analytics".
- Data feeds hold totals only. No client names, health details or messages are in data/*.json.

## 7. Reviewer

Built and audited by Claude (automated checks and code review), December 4, 2026. Awaiting review by Dr. Sharilyn Rennie.

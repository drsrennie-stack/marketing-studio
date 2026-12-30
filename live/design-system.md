# Marketing Studio design system (proposal, v0.1)

Applies to the Marketing Studio application chrome only. Client brand colors and fonts appear inside client creative assets and workspaces, never in the app shell. This system does not use the teaching PRIMARY palette; it follows the Marketing Studio brief.

## Principles

1. Work first. Every element must help someone decide or act. No decoration.
2. Dense, not cramped. 13px data text, 44px table rows (34px compact), 16px section gaps.
3. Quiet chrome, loud data. Neutral surfaces; color only carries status.
4. Honest states. Unknown data reads "Not entered", "Not connected" or "No data", never a fake zero or sample number.
5. One pattern per job. A table for portfolios, a queue for attention, a key-value list for records, a form for editing.

## Color tokens

| Token | Light | Dark | Use |
|-------|-------|------|-----|
| --bg | #FAF9F6 | #151514 | Page background (warm white) |
| --panel | #FFFFFF | #1C1C1A | Sections, tables, dialogs |
| --sunken | #F3F1EC | #111110 | Soft ivory: sidebar, table headers, search |
| --hover | #EEEBE4 | #262624 | Hover fill |
| --line | #E4E0D8 | #2C2B28 | 1px dividers and section borders |
| --line-2 | #D3CEC3 | #3D3B37 | Button outlines, stronger dividers |
| --field | #8A857B | #75716A | Form field outlines (3:1 or better) |
| --ink | #1D1D1B | #ECEAE4 | Charcoal primary text |
| --ink-2 | #45433F | #C4C1B9 | Secondary text |
| --ink-3 | #66635D | #9A978F | Muted labels, notes, placeholders |
| --accent | #2F3A47 | #D9DDE2 | Primary button, slate |
| --ok | #2F6B47 | #7FBF97 | Status: active, live |
| --warn | #86540E | #E0B26A | Status: needs attention |
| --risk | #A3321F | #EE8E7C | Status: ended, high priority |
| --info | #2F5878 | #8DB6D6 | Status: in progress; focus ring |

Status color always appears as a 6px dot beside a text label, never as a filled pill or colored block.

## Type

Inter, falling back to Helvetica Neue, Helvetica, Arial. Tabular numerals in every number.

| Role | Size / weight |
|------|---------------|
| Page title (h1) | 20 / 600 |
| Section title (h2) | 14 / 600 |
| Body | 14 / 400 |
| Tables, forms, lists | 13 / 400 |
| Labels, notes, table headers | 12 / 400 to 500 |
| KPI values | 18 / 600 (deliberately small) |

## Shape and depth

- Radius: 4px (controls), 6px (sections, dialogs).
- Borders: 1px only.
- Shadow: only on menus, popovers, dialogs. Sections are flat.
- Icons: Lucide, 16px, 1.75 stroke, always paired with a text label or an accessible name.

## Layout

- Sidebar 232px, collapses to 56px icon rail. Below 860px it becomes a drawer.
- Top bar 48px: business selector, search, notifications, theme, Create.
- Content max width 1440px, 24px side padding.
- Page header is one compact row (title, one-line context, actions). No banners.

## Components (all live in index.html, see the Design system page in the app)

| Component | Notes |
|-----------|-------|
| Button | primary, secondary, ghost, small, icon-only (needs aria-label) |
| Input, select, textarea | 32px, label above, for/id pairing |
| Section | bordered panel with 44px header row and optional count |
| KPI strip | one bordered grid, 5 columns, label, value, one-line source note |
| Attention queue | dot, sentence, source line, one action |
| Data table | sticky header, sortable header buttons with aria-sort, filter bar, footer note |
| Status | dot plus label: ok, info, warn, risk, neutral |
| Progress | 64px bar plus "3 / 8" numeric text |
| Key-value list | record view; empty values read "Not entered" in italics |
| Editable field group | one definition drives view mode, edit form, completeness and AI context |
| Tabs | WAI-ARIA tabs with arrow keys, Home, End |
| Phase tag | small outlined label: "Phase 2", "Placeholder" |
| Empty state | bold one-line title plus one sentence on what will fill it |
| Popover and menu | Escape closes, focus returns to the trigger |
| Dialog | native dialog element, focus trapped by the browser |
| Toast | short confirmation, aria-live polite |

## Rules carried forward

- No gradients, large color fields, oversized stats, cartoon art, or repetitive card grids.
- No badges unless they carry state the user acts on.
- Client branding stays inside creative assets and workspaces.
- Every non-working control is labeled as a placeholder.

## Glow theme (0.9.0, default)

Black #0B0907 page, cards #211A13 to #120E0B, orange #F79F4B, text #FBF5EC. Source Serif 4 for page titles and large numbers, Inter for everything else. Raised cards (20px corners, top highlight, deep shadow) and round buttons. This replaces the earlier "no gradients, minimal shadows" rule for this theme only.

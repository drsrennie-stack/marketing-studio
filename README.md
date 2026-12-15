# Marketing Studio, Phase 1

Multi-brand marketing production and business management platform. This folder holds the Phase 1 deliverable: design system, application shell, agency Overview, and individual business workspaces, for approval before any further modules are built.

## Files

| File | What it is |
|------|-----------|
| index.html | The complete Phase 1 app. One self-contained file: HTML, CSS, JavaScript. Opens directly in a browser or deploys as-is to Cloudflare Pages or GitHub Pages. |
| design-system.md | Proposed design system: tokens, type, components, patterns, rules. |
| compliance-notes.md | WCAG 2.2 accessibility compliance notes. |
| CHANGELOG.md | Development changelog. |
| IMPLEMENTATION-CHECKLIST.md | Spec section by section, with phase and status. |
| TESTING-CHECKLIST.md | Manual and automated test steps, with Phase 1 results. |
| data-model.md | Phase 1 data shape and the planned Supabase entities. |

## Prototype review (development rule 23, step 1)

The existing prototype was not located. Searched: all repositories under drsrennie-stack on GitHub (111 repos, by name and code search for Marketing Studio terms), and the top-level folders of the connected Mac. Nothing matched. Phase 1 was built as a new dashboard, as requested ("This should be a whole new dash"). When the prototype is shared, reusable logic will be reviewed and merged module by module, and no existing business information will be overwritten.

## What works today

- Persistent, collapsible sidebar with all 14 main navigation items. Collapse state is remembered.
- Global business selector (All businesses or one business), global search (press /), notifications panel, Create menu.
- Light and dark themes, with a Match system option in Settings.
- Agency Overview: 10 summary metrics computed only from recorded data, a Needs attention queue generated from real gaps in each record, upcoming renewals, website development status, and an inquiries panel that stays empty until analytics are connected.
- Business portfolio table: sort by column, filter by text, contract status and industry, compact row density, sticky header. Built to stay usable at 50+ businesses.
- Business workspaces with all 11 tabs. Working tabs: Overview (full editable business profile), Brand (brand direction plus a copyable AI brand context document), Website (project record), Contract (feeds MRR and renewals), Notes (autosaves).
- Add business (onboarding starts with name only).
- Settings: campaigns-per-month default, editable package prices, JSON export, non-destructive JSON import, reset.

## What is a placeholder

Every placeholder is labeled on screen.

- Sidebar modules marked P2 to P7 open a page listing planned capabilities. They contain no working controls.
- Workspace tabs Strategy, Campaigns, Calendar, Assets, SEO, Analytics show the phase they arrive in.
- Create menu: New campaign, Upload asset, New creative are labeled "Placeholder" with their phase.
- Publishing failures and Inquiries and conversions show "Not connected" and "No data" rather than zeros.

## Data honesty

Preloaded businesses contain only facts from the project brief: names, industries, website, marketing objectives, MedMasters product categories, brand direction, and the Refinery address from workspace notes. The landscaping client has no name, branding, service area or other details. No analytics, testimonials, reviews, photos, or contract values were invented.

## Storage

Phase 1 stores data in the browser (localStorage) under the key marketingStudio.v1. It is per browser and per device. Use Settings, Copy JSON export to back up. Supabase replaces this in Phase 4.

## Daily data feed

`data/launch-studio.json` is loaded automatically when the board is opened from GitHub Pages. It carries Launch Studio's campaigns, latest numbers, gaps to close and moves to improve reach, and is refreshed by a daily update run. Feed-owned fields (campaigns, metrics, gaps, moves) are replaced on each load; every other field only fills blanks, so your own edits stay. Notes are never touched. No client, prospect or buyer personal data goes in the feed.

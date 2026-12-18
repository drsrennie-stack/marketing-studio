# Changelog

## 0.9.0, December 17, 2026 (overall analysis)

Added
- Overall analysis on the Overview (all businesses added together) and at the top of each business's Analytics tab: Today, This week, This month, This year, All time. Totals with a comparison to the same days before, and a chart (daily line, or monthly bars for Year and All time).
- Comparisons stop at the last day each measure has data, and are skipped when the earlier window has no data, so a late Meta update never shows as a fake drop.
- MedMasters numbers (Facebook Page and Kajabi website, Nov 4 to Dec 1) now load from data/medmasters.json.

## 0.8.0, December 16, 2026 (one combined dashboard)

Combines the three marketing dashboards into this one: Marketing Studio v0.7 (this repo), the daily data feed from the marketing-studio repo, and the ticker and charts from the Compass boards.

Added
- Live ticker under the top bar: the latest numbers for every business (social media, ad spend, your daily results) with up and down arrows. Pause and Play button; it also pauses on hover.
- Refresh button in the top bar: reloads the data files and redraws everything, with the time of the last check.
- Data feeds: data/refinery.json (weekly Facebook and Instagram numbers, from the Compass board) and data/launch-studio.json (from the daily update run). Feed numbers replace old feed numbers; your own edits are never overwritten.
- Analytics tab, Social media: number cards with sparklines and "What does this mean?" explainers, a day-by-day trend chart with a metric picker, path to booking, period history, best days to post, who follows you, and top posts.
- Analytics tab: a 30-day chart of the results you enter, with a metric picker.
- Overview: Live numbers cards, one per business, each with a small chart. Click a card to open that business's analytics.
- Campaigns tab shows campaigns from the data feed.

Changed
- Explainer text is lighter (Inter 300) and easier to read.

## 0.7.0, December 16, 2026 (daily results)

Added
- Enter today's results: a button on the Overview and in every business header. Pick the business and date, type what you have (visitors, clicks, reach, impressions, engagement, followers, calls, estimate requests, bookings, sales, new customers, revenue), mark it Verified, Estimate or Unattributed, and add a note. Empty boxes stay empty, never zero.
- Gray hints in each box show the last day you entered. Opening a date you already saved lets you edit it.
- Analytics tab is now live: last 7 days vs the 7 before, today vs recent average, and a daily log with edit and delete.
- Alerts for quick decisions: a drop of 30% or more in visitors, clicks, calls, estimates, bookings, engagement or reach (compared with up to 7 earlier entries, when the average is at least 3), and a reminder when today's results are not in yet.
- Overview: inquiries today, and an inquiries chart for the last 14 days. Striped bars include estimates; empty slots mean nothing was entered.

Fixed
- Up and down colors in side panels now show correctly.

## 0.6.0, December 15, 2026 (color in the Console theme)

Added (Console theme only; Light and Dark unchanged)
- Each status tile has its own color: revenue gold, production blue, approvals violet, publishing teal. Colored icon chip, colored value, colored top edge.
- Health tile is tinted green, amber or red to match its state.
- Sidebar icons each carry a module color.
- Every business gets its own color, taken from its brand palette when a color reads well on black (MedMasters gold, Launch Studio champagne), otherwise a distinct hue. Used for its initials badge, its business tile edge and its production meter.
- Alerts are tinted by priority; the trend grid and section headings pick up a soft blue.

## 0.5.2, December 14, 2026

Added
- Relationship field on every business: Client, Own business or Family business (Identity section, Overview tab).
- MedMasters Collaborative and Launch Studio set to Own business; Refinery Aesthetics and To Have and Hold set to Family business.
- Own and family businesses need no contract: no contract, renewal or balance alerts, the Contract tab says so, and they show their relationship in place of a contract status. They stay out of recurring revenue.
- Portfolio filter includes Own business and Family business.
- Data upgrade to schema 7 sets the relationship only where it is empty.

## 0.5.1, December 14, 2026

Removed
- Landscaping client (not moving forward). Data upgrade to schema 6 removes it from saved data and notes it in the activity log.

Added
- Remove business button (trash icon) in each dashboard header, with a confirmation step. The removal is logged.

## 0.5.0, December 14, 2026 (console-style Overview)

Based on the SignalWatch reference screenshots.

Added
- Overview rebuilt as an operations console: status tiles across the top (agency health, recurring revenue, production, approvals, publishing) with plain-word states such as HEALTHY, ATTENTION, ACTION NEEDED.
- Alerts rail on the right, built from the real gaps in each record, with View all.
- Business status tiles: one per business, opens its dashboard.
- Production meters: a segmented meter per business showing campaigns made out of the monthly target.
- Inquiries trend panel, clearly marked Not connected until analytics arrive.
- Activity log that records real changes (edits, uploads, colors, personas, new businesses, imports, resets) with All, Changes and System filters. Keeps the newest 300.
- Console theme (dark green-black) alongside Light and Dark. The theme button now cycles Light, Dark, Console.
- Data upgrade to schema 5 adds the activity log; nothing you entered changes.

Changed
- The 10 summary counts from Phase 1 now sit in the status tiles plus one compact line underneath.

## 0.4.0, December 14, 2026 (Launch Studio)

Added
- "Your marketing business" is now Launch Studio, with branding taken from the live Launch Studio site: logo, 10-color palette with HEX values, Plus Jakarta Sans and Cormorant Garamond, tagline, description and website. Source noted on the Brand tab.
- Data upgrade to schema 4 fills only empty Launch Studio fields; anything you typed is kept.

Fixed
- Logo previews no longer crop.

## 0.3.0, December 14, 2026 (multiple business dashboards)

Added
- "Business dashboards" list in the sidebar. One click opens any business; the current one is highlighted. Shows initials when the sidebar is collapsed.
- Previous and next buttons in each workspace header ("2 of 5"), plus [ and ] keyboard shortcuts to step through businesses.
- Switching businesses from the sidebar, selector or arrows keeps the tab you are on (for example, Brand to Brand).
- New workspaces: To Have and Hold (Megan Rennie, event decor; brand flagged as an existing system not to change without Megan) and Your marketing business (name pending).
- Data upgrade to schema 3 adds the new workspaces only if missing. Nothing you entered changes.

## 0.2.0, December 4, 2026 (Phase 2, module 1: brand profiles)

Added
- Brand tab is now a full brand profile: primary and secondary logo uploads, color palette with HEX values and live contrast grades, fonts, photography style, brand voice, approved and prohibited terms, claims needing approval, approved calls to action, customer personas, successful campaigns, preferred and rejected ad examples.
- Brand guidelines and reference file uploads. Every file needs a source (genuine, AI-generated, stock or licensed, unknown) before upload, and AI-generated files are labeled in the list.
- Brand profile completeness meter, and a Needs attention item when a named business's brand profile is under 50%.
- AI brand context document now includes the whole brand kit, with prohibited terms and approval-required claims called out.
- Brand values from your notes: MedMasters navy, brushed gold and terra cotta plus Plus Jakarta Sans and Lora (flagged as under reconciliation); Refinery fonts Cormorant Garamond and Jost (palette HEX values not on file).
- Safe data upgrade from version 1: fills only empty fields, never replaces anything you entered.
- Storage-full warning: if the browser runs out of space, the change is rolled back and you are told.

Changed
- Workspace side column stays in view while scrolling on wide screens.

## 0.1.0, December 4, 2026 (Phase 1 for approval)

Added
- New application shell: collapsible sidebar with 14 modules, top bar with business selector, search, notifications, theme toggle, Create menu.
- Design system v0.1 with light and dark themes (design-system.md and the in-app Design system page).
- Agency Overview: 10 computed summary metrics, Needs attention queue, upcoming renewals, website development table, inquiries panel.
- Business portfolio table with sort, filter, search and compact density.
- Business workspace with 11 tabs. Working: Overview, Brand, Website, Contract, Notes.
- Reusable editable field groups that drive view, edit, completeness and AI brand context.
- AI brand context document with Copy.
- Add business dialog.
- Settings: campaigns-per-month default, editable package prices, JSON export, non-destructive JSON import, reset with confirmation.
- Preloaded workspaces: Refinery Aesthetics, MedMasters Collaborative, Landscaping client (name pending onboarding).
- Iframe height sender script.
- Accessibility: skip link, landmarks, ARIA tabs, sortable headers with aria-sort, live regions, visible focus, reduced motion.

Not yet done
- Existing prototype not located; its reusable parts will be merged once shared.

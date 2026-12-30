# Changelog

## 0.9.0, December 29, 2026 (Glow look)

Added
- Glow theme, now the default: black with warm orange light, raised cards and buttons, large serif numbers. Light, Dark and Console are still in Settings and on the theme button.
- A 3D night street on the Overview. Each business has a building and a label with its last 7 days. A label opens that business. Businesses without a building appear as a button under the picture.
- Views gauge (this week as a share of the best 7 days in the last 30), engagement and followers cards with week-on-week change, top post, and daily analysis cards. All use stored numbers only.

Changed
- The sidebar is now a menu opened from the top left. Overview, Analysis and Businesses sit in the top bar.
- The daily chart highlights the best day. Business status tiles were replaced by the street labels.

## 0.8.4, December 25, 2026 (useful parts of the older dashboard)

Added
- Profile facts from the older dashboard (its data/profiles.json, Dec 16) fill blank fields only (schema 11): Refinery's email, phone, booking link, registrar, hosting, social accounts, service areas, audience, follower demographics, services, pricing policy, selling points, seasonal ideas and brand palette; MedMasters' website, hosting, social accounts and audience. Anything you already typed stays.
- Number history before automatic pulls began: Refinery daily views, engagement, Instagram reach and link clicks, Nov 4 to Dec 17 (Meta Business Suite), and MedMasters daily website visits, Nov 4 to Dec 1 (Kajabi). Marked with their source.
- Sidebar links to the Review inbox and the Client build playbook (both on the GitHub Pages site).

Fixed
- To Have and Hold no longer lists Megan Rennie as its contact. Megan is with Refinery.

## 0.8.3, December 24, 2026 (post numbers)

Added
- "Posts, last 21 days" on each business's Overview tab: every Facebook post with views, video plays, average watch time, reactions, shares and clicks (link clicks shown under clicks). Each row links to the post on Facebook.
- A post that names another of your businesses shows under both. Example: the Refinery reel posted on The Radical Table appears under The Radical Table and under Refinery, with the page name shown.
- Pulled automatically three times a day with the other numbers. Comment counts need one more Meta permission and are not included yet.

## 0.8.2, December 23, 2026 (numbers first)

Fixed
- The Overview looked empty even though numbers were arriving. It only showed inquiries, which were all zero. A "Your numbers, last 7 days" table is now first: views, engagement, reach, followers, link clicks, requests, sales and revenue for every business, with today's number and the last update time.
- The same numbers appear at the top of each business's Overview tab.
- If the numbers cannot load, the page now says so.

Changed
- The 14-day chart shows views, with buttons for engagement and inquiries.
- Analysis includes impressions, engagement and reach, and opens on impressions.
- Reminders to type in today's results are gone. An alert appears only if automatic numbers stop for a business.

## 0.8.1, December 22, 2026 (The Radical Table)

Added
- The Radical Table (Kajabi community site, theradicaltable.com) as a business workspace, marked Own business (schema 10). Kajabi numbers pull automatically: sales, revenue, new customers, form submissions.
- Facebook numbers for it are waiting on a new Meta token that includes its page.

Removed
- Be Radical, which an earlier build that night added by mistake. It is removed only if nothing was entered for it.

## 0.8.0, December 19, 2026 (inactive businesses)

Added
- Make inactive / Reactivate button in each business header. Inactive businesses are hidden from the sidebar, Overview, alerts, reminders, the [ ] shortcuts and the results form. All their data is kept.
- Businesses page: "Show inactive" toggle; inactive rows are tagged. An inactive dashboard shows a note with the date it was set inactive.
- To Have and Hold set to inactive (schema 8). Nothing deleted.
- Analysis page lists only active businesses (an inactive one stays selectable while it is open).
- Built on top of the live preview version that added the Analysis page and daily reports, so both changes are kept.

## 0.8.0, December 17, 2026 (automatic results)

Added
- Automatic results. Scheduled runs can now send numbers pulled from connected sources (analytics, social, booking or sales platforms) straight into the dashboard. They appear in the daily log marked "Verified (pulled automatically from the source)", with the source name and time.
- Analytics tab shows when the last automatic update happened and where it came from.

Rules
- A pulled number fills an empty box, or replaces an earlier pulled number for the same day as the day goes on.
- A number you typed yourself is never replaced. If you edit a pulled number, your edit wins from then on.
- Nothing is estimated. If a source can't be reached, that box stays empty.
- Works in the Claude preview (it receives the numbers). A copy opened from the zip file on your computer still works, but only with numbers you enter by hand.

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

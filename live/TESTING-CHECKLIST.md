# Testing checklist

Automated run: December 4, 2026, headless Chrome (Playwright), 1440x900 and 390x844. Icons and web font were blocked in that environment, so icon rendering is verified separately in the published preview.

## Shell
- [x] Sidebar shows all 14 modules plus Settings and Design system
- [x] Collapse and expand sidebar; state persists on reload
- [x] Below 860px, sidebar becomes a drawer opened from the menu button
- [x] Business selector switches between All businesses and each workspace
- [x] Search (press /) finds businesses and pages; arrow keys and Enter work
- [x] Notifications and Create menus open, close on Escape and outside click
- [x] Placeholder items in Create show a "later phase" message
- [x] Theme toggle switches light and dark; Settings offers Match system

## Overview
- [x] Metrics compute from records (MRR updated from $0 to $399 after recording an Active Ongoing Marketing contract)
- [x] Needs attention queue updates when a gap is filled
- [x] Portfolio sorts by each sortable column; aria-sort updates
- [x] Text filter, contract status filter, industry filter
- [x] Compact rows toggle persists
- [x] No horizontal page overflow at 390px (wide tables scroll inside their own panel)

## Workspace
- [x] Each section edits and saves; Cancel restores without saving
- [x] List fields split one item per line
- [x] Contract package fills monthly value when blank
- [x] Notes autosave with timestamp
- [x] AI brand context reflects current profile and marks missing fields "Not provided"
- [x] Tabs work with arrow keys, Home, End
- [x] External website link opens in a new tab

## Data
- [x] JSON export
- [x] Import fills empty fields only, keeps existing values, adds new businesses, reports counts
- [x] Invalid JSON shows an error and changes nothing
- [x] Reset requires confirmation
- [x] No console errors

## Brand profile (0.2.0)
- [x] Version 1 data upgrades without losing notes, contracts or website status
- [x] Seeded brand values fill only empty fields
- [x] Invalid HEX rejected with a message; valid HEX saved uppercase
- [x] Editing a HEX updates swatch and contrast grades in place; Tab moves on normally
- [x] Logo upload previews; type and 300 KB limits enforced
- [x] Personas add, edit, remove (remove asks first)
- [x] Reference upload blocked until a source is chosen
- [x] Small images stored with preview; documents keep details only
- [x] AI context lists palette, fonts, prohibited terms, personas, files
- [x] No page overflow at 390px

## Business switching (0.3.0)
- [x] Sidebar lists every business; current one marked aria-current
- [x] [ and ] step through businesses and wrap around; ignored while typing or in a dialog
- [x] Previous and next buttons show position ("3 of 3")
- [x] Tab is kept when switching businesses
- [x] Schema 2 data upgrades: new workspaces added, existing notes and statuses unchanged

## Console Overview (0.5.0)
- [x] Health tile reads ACTION NEEDED when a high-priority alert exists
- [x] Editing a record adds an activity log entry; filters work
- [x] Alerts rail shows 6, View all shows every alert
- [x] Theme button cycles Light, Dark, Console
- [x] Console theme text contrast: primary 13.7:1 or more, muted 5.9:1 or more, field outline 3.4:1 or more
- [x] No page overflow at 390px or 1024px

## Remove business (0.5.1)
- [x] Schema 5 data with the landscaping client upgrades without it; other businesses unchanged
- [x] Remove business asks first; Cancel keeps it; Confirm removes it and returns to Overview

## Relationship (0.5.2)
- [x] Own and family businesses raise no contract alerts; a new Client still does
- [x] Contract tab shows "No contract needed" for own and family businesses
- [x] Portfolio filter by Own business and Family business

## Daily results (0.7.0)
- [x] Six days entered from the Overview dialog; chart shows each day, estimates striped
- [x] Visitors drop (9 vs 21 average) raises "down 57%" alert and turns health to ATTENTION
- [x] Small averages (under 3) do not raise alerts
- [x] Re-opening a saved date pre-fills its numbers; future dates refused; empty save refused
- [x] Analytics tab: weekly comparison, recent-average panel, daily log with edit and delete

## Inactive businesses (0.8.0)
- [x] Schema 7 data: To Have and Hold becomes inactive, notes and results kept
- [x] Hidden from sidebar, Overview tiles and alerts; visible with Show inactive
- [x] Reactivate brings it back; Make inactive asks first

## Still to test by hand
- [ ] VoiceOver on macOS Safari, full pass
- [ ] NVDA on Windows Firefox
- [ ] 200% and 400% zoom
- [ ] Lucide icons render in the published preview, both themes

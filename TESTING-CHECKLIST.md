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

## Still to test by hand
- [ ] VoiceOver on macOS Safari, full pass
- [ ] NVDA on Windows Firefox
- [ ] 200% and 400% zoom
- [ ] Lucide icons render in the published preview, both themes

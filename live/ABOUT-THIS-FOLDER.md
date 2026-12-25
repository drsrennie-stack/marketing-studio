# live/ : the Claude preview version of Marketing Studio

This folder is the version of the dashboard that runs inside Claude (the private Marketing Studio artifact). It receives numbers automatically three times a day (Facebook, Instagram, Kajabi, per-post stats) through the Claude database, so it only shows live numbers when opened from Claude. Opened from GitHub Pages it still works, but only with numbers you type in.

It is a separate line from the root index.html (the combined dashboard with the ticker, data feeds, review pages and playbook). The two have not been merged yet. Nothing outside this folder was changed.

- index.html: the dashboard, v0.8.3 (Dec 24, 2026)
- supabase/meta-pull/index.ts: the free Meta Graph API pull (Supabase edge function). Secrets live in Supabase, never in this repo.
- CHANGELOG.md and the other .md files: docs for this version

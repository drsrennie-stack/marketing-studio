# Compliance notes: Client build walkthrough

1. Project: Launch Studio client build walkthrough. File: playbook/index.html. Date: December 19, 2026.
2. WCAG 2.2 AA target. Skip link, one h1, h2 per step, labeled fields, real checkboxes inside labels, 44px buttons, visible focus, aria-live toast, step progress bars carry an aria-label ("2 of 5 done"), reduced motion respected, light and dark themes.
3. Contrast (Marketing Studio tokens): ink #1D1D1B on #FFFFFF 16.7:1; secondary #45433F 10.1:1; muted #66635D 6.0:1; button text white on #2F3A47 11.6:1. Dark theme mirrors these.
4. Keyboard: skip link, client fields, buttons, then each step's checkboxes and Copy buttons in reading order; copy blocks are focusable for screen reader reading.
5. Screen reader: structure checked in headless Chrome. Not yet tested with VoiceOver or NVDA.
6. Known limits: client details and ticks save in one browser only (no account). Download PDF uses the browser's print dialog (choose Save as PDF).
7. Reviewer: Claude (draft). Dr. Rennie to confirm.

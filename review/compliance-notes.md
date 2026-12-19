# Compliance notes: Review pages and Review Inbox

1. Project: Review pages + inbox (all businesses). Files: review/review.js, review.css, config.js, _template/index.html, refinery-january-2027/, inbox/index.html, apps-script/Code.gs. Date: December 19, 2026.
2. Target WCAG 2.2 AA. Skip links, one h1, h2/h3 in order, real radio buttons inside fieldsets with legends, labels tied to every field (for + id), 44px targets, visible focus rings, aria-live status messages, prefers-reduced-motion turns off hover lift and the progress animation. Inbox: native details/summary for each review, chart bars carry a text label and an aria-label with the numbers.
3. Contrast. Refinery (on #1A1A1A / cards #242424): body #F4EFE6 15.2:1; soft text #D0CDC8 9.8:1; muted #B3AFA8 7.1:1; gold #D9BB7C 8.4 to 9.4:1; button text #1A1A1A on gold 9.4:1; chip outlines #8C8272 4.1:1 (non-text, needs 3:1). MedMasters (PRIMARY palette): navy #1E3D4C on white passes AAA; muted #4A6270 6.4:1; terra-dark #A0522D 5.4:1 (large headings). Inbox (Marketing Studio system): muted #66635D 6.0:1; green #2F6B47 6.3:1; red #A3321F 6.9:1; decisions always written as words beside the color dot.
4. Keyboard: tab through each card's video controls, Approve/Changes (arrow keys move between them), notes, then name, notes, Send, Copy. Inbox: Refresh, filters, each review opens with Enter or Space.
5. Screen reader: checked by structure in headless Chrome. Not yet tested with VoiceOver or NVDA.
6. Known limits: videos have no captions track (text is burned into the video). Draft answers are saved in the reviewer's own browser until sent. Privacy: review pages are public links; never put student or client health information on them.
7. Reviewer: Claude (draft). Dr. Rennie to confirm.

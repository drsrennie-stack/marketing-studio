# Accessibility compliance notes: AutoMedia

1. **Files covered:** autopost/index.html. Date: December 31, 2026.
2. **Target:** WCAG 2.2 AA. Automated check (axe-core, WCAG 2.0 to 2.2 A and AA rules): no violations on Plan, Write, History and Connections in the sample version. The sign-in screen has not been checked yet.
3. **Contrast**

| Pair | Ratio | AA | AAA |
|---|---|---|---|
| Navy text on off-white | 11.01 | Pass | Pass |
| White on navy buttons | 11.49 | Pass | Pass |
| Muted text on white | 6.63 | Pass | No |
| Muted text on navy tint | 5.84 | Pass | No |
| Terra-dark on off-white | 5.38 | Pass | No (passes for large headings) |
| Error text on white | 7.58 | Pass | Pass |
| Field borders on white | 4.18 | Pass (3:1) | n/a |

Gold is 2.90 on white, so it is decoration only. The current tab is also bold and marked with aria-current.

4. **Keyboard:** all controls are native buttons, links and fields, with a skip link and a visible focus ring. A full keyboard walkthrough by a person has not been done.
5. **Screen reader:** not tested with a real screen reader yet. Built in: landmarks, headings, labels, alt text prompts, live messages, and buttons that name their post.
6. **Known limits:** uploaded videos have no caption track, so burn captions into the video. Test with VoiceOver before sharing with others.
7. **Reviewer:** automated checks by Claude. Human review pending.

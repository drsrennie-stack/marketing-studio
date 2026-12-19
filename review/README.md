# Review pages and Review Inbox

Send people a page to approve or request changes on anything (videos, graphics, drafts).
Every answer is saved in the Google Sheet "Review Inbox (all businesses)" in the
Launch Studio Client Uploads folder of Google Drive, and the sheet emails you each time.

- Reviewer page: `review/<page-name>/` (example: `review/refinery-january-2027/`)
- Your inbox: `review/inbox/` (unlock once with the key on the sheet's Settings tab)
- Sheet script: `review/apps-script/Code.gs` (paste into the sheet, see the steps at the top)

## Add a new review page

1. Copy `_template/index.html` into a new folder, for example `review/medmasters-workshop-drafts/`.
2. Add a `review.json` beside it (copy the Refinery one and edit it):
   - `slug` = the folder name, `business`, `title`, `intro`, `logo` (optional)
   - `brand` = `refinery`, `medmasters` or `neutral` (sets colors and fonts)
   - `choices` = the buttons, for example `["Approve", "Changes"]`
   - `ratio` = picture shape, `9/16` for reels, `4/5` for feed posts, `16/9` for wide
   - `items` = one entry per thing to review: `id`, `group`, `date`, `title`, `description`,
     `more` (optional extra text), and `media` (images and videos in the folder's `media/`)
3. Add a line for it to `pages.json` so it shows in your inbox with a Copy link button.

Nothing private lives in this repo. The inbox key stays in the Google Sheet.
Review pages are hidden from search engines (noindex), but anyone with the link can open them,
so do not put student names, grades or client health details on a review page.

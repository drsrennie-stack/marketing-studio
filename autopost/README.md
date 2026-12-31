# AutoMedia

Write a post once, pick the business and the networks, and it goes out at its time. Facebook and Instagram post by themselves. TikTok, LinkedIn, YouTube, Pinterest, Threads, X and Bluesky wait on the Plan screen with the words ready to copy.

| File | What it is |
|---|---|
| index.html | The app. Add `?demo=1` (or open the file from your computer) for a sample version that is not connected to anything. |
| supabase/schema.sql | Tables, rules and functions (Sandbox-Developer project) |
| supabase/autopost/ | The publisher: index.ts (server) and engine.ts (posting steps) |
| supabase/engine.test.ts | Tests with a stand-in for Facebook: `node --experimental-strip-types --test engine.test.ts` |

## How it works

- A check runs every minute. It calls the publisher only when a post is due and autoposting is on.
- It shares the Page connections in `mkt_pages` with Marketing Studio. Tokens never reach the browser.
- Autoposting starts off. Posts more than 2 hours late are held, not sent in a burst.
- If the connection drops at the moment of publishing, the post is marked "Check the page". It is never sent again without a person saying so.

## Adding drafts from a Claude project

With the Supabase connector, project gdklvwbbjfwwjeicfzcf. This always creates a new draft. Only the signed-in owner can schedule.

```sql
select public.ap_claude_draft(jsonb_build_object(
  'page_id', (select page_id from public.mkt_pages where biz_id = 'biz_refinery'),
  'caption', 'Words for the post',
  'networks', jsonb_build_array('facebook', 'instagram'),
  'scheduled_at', '2027-02-02T15:00:00Z',
  'media', jsonb_build_array(jsonb_build_object('url', 'https://.../photo.jpg', 'type', 'image', 'alt', 'What it shows'))));
```

Instagram photos must be JPEG. For a video, also give w, h and dur (seconds) so Facebook can treat it as a reel.

No secrets belong in this repository.

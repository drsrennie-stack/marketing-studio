// Marketing Studio: pulls daily Facebook Page and Instagram numbers from Meta's Graph API.
// Secrets (set in Supabase > Edge Functions > Secrets, never in code):
//   META_APP_ID, META_APP_SECRET, META_USER_TOKEN (a token from Graph API Explorer)
// Routes:
// Every call needs the x-mkt-secret header (value in public.mkt_config, key cron_secret).
//   POST ?setup=1  exchange the user token for a long-lived one and save each Page's token
//   POST           pull yesterday and today for every Page linked to a business, plus per-post numbers
//   POST ?posts=1  per-post numbers only (posts from the last 21 days)
// Nothing is estimated. A metric Meta refuses is recorded in errors and left out.
import { createClient } from "npm:@supabase/supabase-js@2";

const G = "https://graph.facebook.com/v24.0";
const TZ = "America/Los_Angeles";
const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

async function gget(path: string, params: Record<string, string>) {
  const u = new URL(G + path);
  for (const [k, v] of Object.entries(params)) u.searchParams.set(k, v);
  const r = await fetch(u);
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw new Error(j?.error?.message ?? `HTTP ${r.status}`);
  return j;
}

// Day boundaries in Pacific time, as unix seconds.
function dayISO(d: Date) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
}
function startOf(iso: string) {
  // find the UTC instant of local midnight by probing offsets
  for (const off of [7, 8]) {
    const t = new Date(`${iso}T00:00:00Z`).getTime() + off * 3600e3;
    if (dayISO(new Date(t)) === iso && dayISO(new Date(t - 1)) !== iso) return Math.floor(t / 1000);
  }
  return Math.floor(new Date(`${iso}T08:00:00Z`).getTime() / 1000);
}
function nextISO(iso: string) {
  const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + 1); return d.toISOString().slice(0, 10);
}

async function setup() {
  const appId = Deno.env.get("META_APP_ID"), secret = Deno.env.get("META_APP_SECRET"), tok = Deno.env.get("META_USER_TOKEN");
  if (!appId || !secret || !tok) throw new Error("Missing META_APP_ID, META_APP_SECRET or META_USER_TOKEN secret");
  const ex = await gget("/oauth/access_token", { grant_type: "fb_exchange_token", client_id: appId, client_secret: secret, fb_exchange_token: tok });
  const pages: any[] = [];
  let next: string | null = null;
  let j = await gget("/me/accounts", { fields: "id,name,access_token,instagram_business_account{id,username}", limit: "100", access_token: ex.access_token });
  for (;;) {
    pages.push(...(j.data ?? []));
    next = j.paging?.next ?? null; if (!next) break;
    j = await (await fetch(next)).json();
  }
  for (const p of pages) {
    const { data: old } = await sb.from("mkt_pages").select("biz_id").eq("page_id", p.id).maybeSingle();
    await sb.from("mkt_pages").upsert({
      page_id: p.id, page_name: p.name, page_token: p.access_token,
      ig_id: p.instagram_business_account?.id ?? null, ig_username: p.instagram_business_account?.username ?? null,
      biz_id: old?.biz_id ?? null, updated_at: new Date().toISOString(),
    });
  }
  return pages.map((p) => ({ page: p.name, instagram: p.instagram_business_account?.username ?? null }));
}

type Raw = Record<string, Record<string, number>>;

async function fbDay(p: any, iso: string, raw: Raw, errors: string[]) {
  const since = String(startOf(iso)), until = String(startOf(nextISO(iso)));
  const fb: Record<string, number> = {};
  for (const m of ["page_impressions_unique", "page_media_view", "page_post_engagements", "page_total_actions"]) {
    try {
      const j = await gget(`/${p.page_id}/insights`, { metric: m, period: "day", since, until, access_token: p.page_token });
      const v = j.data?.[0]?.values?.find((x: any) => dayISO(new Date(new Date(x.end_time).getTime() - 1)) === iso)?.value;
      if (typeof v === "number") fb[m] = v;
    } catch (e) { errors.push(`facebook ${m}: ${(e as Error).message}`); }
  }
  if (Object.keys(fb).length) raw.facebook = fb;
}

async function igDay(p: any, iso: string, raw: Raw, errors: string[]) {
  if (!p.ig_id) return;
  const since = startOf(iso), until = Math.min(startOf(nextISO(iso)), Math.floor(Date.now() / 1000));
  if (until <= since) return;
  const ig: Record<string, number> = {};
  for (const m of ["reach", "views", "total_interactions", "accounts_engaged", "profile_links_taps"]) {
    try {
      const j = await gget(`/${p.ig_id}/insights`, { metric: m, period: "day", metric_type: "total_value", since: String(since), until: String(until), access_token: p.page_token });
      const v = j.data?.[0]?.total_value?.value;
      if (typeof v === "number") ig[m] = v;
    } catch (e) { errors.push(`instagram ${m}: ${(e as Error).message}`); }
  }
  if (Object.keys(ig).length) raw.instagram = ig;
}

const sumOf = (...xs: (number | undefined)[]) => { const ok = xs.filter((x) => typeof x === "number") as number[]; return ok.length ? ok.reduce((a, b) => a + b, 0) : undefined; };

async function pull() {
  const { data: pages, error } = await sb.from("mkt_pages").select("*").not("biz_id", "is", null);
  if (error) throw error;
  const today = dayISO(new Date());
  const yesterday = dayISO(new Date(Date.now() - 86400e3));
  const byBiz: Record<string, any[]> = {};
  for (const p of pages ?? []) (byBiz[p.biz_id] ??= []).push(p);
  const out: any[] = [];
  for (const [biz, ps] of Object.entries(byBiz)) {
    for (const iso of [yesterday, today]) {
      const raw: Record<string, Raw> = {}; const errors: string[] = [];
      for (const p of ps) { const r: Raw = {}; await fbDay(p, iso, r, errors); await igDay(p, iso, r, errors); raw[p.page_name] = r; }
      const all = Object.values(raw);
      const fb = (k: string) => sumOf(...all.map((r) => r.facebook?.[k]));
      const ig = (k: string) => sumOf(...all.map((r) => r.instagram?.[k]));
      const vals: Record<string, number> = {};
      const set = (k: string, v: number | undefined) => { if (typeof v === "number") vals[k] = v; };
      set("reach", sumOf(fb("page_impressions_unique"), ig("reach")));
      set("impressions", sumOf(fb("page_media_view"), ig("views")));
      set("engagement", sumOf(fb("page_post_engagements"), ig("total_interactions")));
      set("clicks", sumOf(fb("page_total_actions"), ig("profile_links_taps")));
      if (iso === today) {
        // Followers is a running total, so only today's snapshot is recorded.
        let f: number | undefined;
        for (const p of ps) {
          try { const j = await gget(`/${p.page_id}`, { fields: "followers_count", access_token: p.page_token }); f = sumOf(f, j.followers_count); } catch (e) { errors.push(`facebook followers: ${(e as Error).message}`); }
          if (p.ig_id) { try { const j = await gget(`/${p.ig_id}`, { fields: "followers_count", access_token: p.page_token }); f = sumOf(f, j.followers_count); } catch (e) { errors.push(`instagram followers: ${(e as Error).message}`); } }
        }
        set("followers", f);
      }
      await sb.from("mkt_daily").upsert({ biz_id: biz, day: iso, vals, raw, errors, pulled_at: new Date().toISOString() });
      out.push({ biz, day: iso, vals, errors: errors.length });
    }
  }
  return out;
}

// Per-post numbers for each linked Page: posts from the last 21 days.
// Shares, reactions and comments come from the post itself; views and clicks from post insights.
// Checked Dec 24 2026 against a live post: these work; post_impressions_unique is no longer valid.
const POST_METRICS = ["post_media_view", "post_clicks", "post_clicks_by_type", "post_reactions_by_type_total", "post_video_views", "post_video_avg_time_watched"];
async function pullPosts() {
  const { data: pages, error } = await sb.from("mkt_pages").select("*").not("biz_id", "is", null);
  if (error) throw error;
  const since = String(Math.floor(Date.now() / 1000) - 21 * 86400);
  const out: any[] = [];
  for (const p of pages ?? []) {
    // Reaction and comment counts need an extra Meta permission (pages_read_user_content).
    // If the token doesn't have it, fall back to the fields that work without it.
    let j: any;
    const base = "id,created_time,message,permalink_url,shares";
    try {
      j = await gget(`/${p.page_id}/posts`, { fields: base + ",reactions.summary(true).limit(0),comments.summary(true).limit(0)", since, limit: "50", access_token: p.page_token });
    } catch (_e) {
      try { j = await gget(`/${p.page_id}/posts`, { fields: base, since, limit: "50", access_token: p.page_token }); }
      catch (e) { out.push({ page: p.page_name, error: (e as Error).message }); continue; }
    }
    for (const post of j.data ?? []) {
      const vals: Record<string, number> = {}; const errors: string[] = [];
      vals.shares = post.shares?.count ?? 0;
      if (typeof post.reactions?.summary?.total_count === "number") vals.reactions = post.reactions.summary.total_count;
      if (typeof post.comments?.summary?.total_count === "number") vals.comments = post.comments.summary.total_count;
      for (const m of POST_METRICS) {
        try {
          const r = await gget(`/${post.id}/insights`, { metric: m, access_token: p.page_token });
          const v = r.data?.[0]?.values?.[0]?.value;
          if (typeof v === "number") vals[m] = v;
          else if (v && typeof v === "object") for (const [k, n] of Object.entries(v)) if (typeof n === "number") vals[`${m}:${k}`] = n;
        } catch (e) { errors.push(`${m}: ${(e as Error).message}`); }
      }
      if (vals.reactions === undefined) {
        const r = Object.entries(vals).filter(([k]) => k.startsWith("post_reactions_by_type_total:")).reduce((a, [, n]) => a + n, 0);
        vals.reactions = r;
      }
      await sb.from("mkt_posts").upsert({
        post_id: post.id, page_id: p.page_id, biz_id: p.biz_id, created_time: post.created_time,
        excerpt: (post.message ?? "").replace(/\s+/g, " ").slice(0, 90), permalink: post.permalink_url ?? null,
        vals, errors, pulled_at: new Date().toISOString(),
      });
      out.push({ page: p.page_name, post: post.id, vals, errors: errors.length });
    }
  }
  return out;
}

Deno.serve(async (req) => {
  const url = new URL(req.url);
  // Only the scheduled job (or Claude, via SQL) knows this value.
  const { data: cfg } = await sb.from("mkt_config").select("value").eq("key", "cron_secret").maybeSingle();
  if (!cfg?.value || req.headers.get("x-mkt-secret") !== cfg.value) return Response.json({ ok: false, error: "not allowed" }, { status: 403 });
  try {
    let result: any, note: string;
    if (url.searchParams.get("setup")) { result = await setup(); note = "setup"; }
    else if (url.searchParams.get("posts")) { result = await pullPosts(); note = `posts ${result.length}`; }
    else {
      const days = await pull(); let posts: any[] = [];
      try { posts = await pullPosts(); } catch (e) { posts = [{ error: (e as Error).message }]; }
      result = { days, posts }; note = `pulled ${days.length} rows, ${posts.length} posts`;
    }
    await sb.from("mkt_runs").insert({ ok: true, note });
    return Response.json({ ok: true, result });
  } catch (e) {
    await sb.from("mkt_runs").insert({ ok: false, note: (e as Error).message.slice(0, 500) });
    return Response.json({ ok: false, error: (e as Error).message }, { status: 500 });
  }
});

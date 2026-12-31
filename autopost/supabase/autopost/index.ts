// AutoMedia publisher. Publishes due Facebook and Instagram posts from public.ap_jobs.
//   ?action=run        scheduled job only (x-ap-secret header)
//   ?action=setup      first visit only: one-time code creates the owner's sign-in
//   ?action=check      signed-in owner: what each Page connection is allowed to do (reads only)
//   ?action=reconnect  signed-in owner: swap in the new META_USER_TOKEN from Edge Function secrets
import { createClient } from "npm:@supabase/supabase-js@2";
import { GraphError, runJob } from "./engine.ts";

const V = "v24.0", G = `https://graph.facebook.com/${V}`;
const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const cors = { "Access-Control-Allow-Origin": "https://drsrennie-stack.github.io", "Access-Control-Allow-Headers": "authorization, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS", Vary: "Origin" };
const reply = (body: unknown, status = 200) => Response.json(body, { status, headers: cors });
const POSTING = ["pages_manage_posts", "instagram_content_publish"];

async function read(r: Response) {
  const j = await r.json().catch(() => null);
  if (j?.error) throw new GraphError(j.error.error_user_msg || j.error.message || "Unknown error", j.error.code ?? 0, r.status, true);
  if (!r.ok || !j) throw new GraphError(`HTTP ${r.status}`, 0, r.status, false);
  return j;
}
async function graph(method: "GET" | "POST", path: string, params: Record<string, string>, token: string) {
  const q = new URLSearchParams(params), headers = { Authorization: `Bearer ${token}` };
  return read(method === "GET" ? await fetch(`${G}${path}?${q}`, { headers, signal: AbortSignal.timeout(30000) })
    : await fetch(G + path, { method, headers, body: q, signal: AbortSignal.timeout(60000) }));
}
async function sendVideo(videoId: string, url: string, token: string) {
  const src = await fetch(url); const size = src.headers.get("content-length");
  if (!src.ok || !src.body || !size) throw new GraphError("the video file could not be read", 100, 400, true);
  await read(await fetch(`https://rupload.facebook.com/video-upload/${V}/${videoId}`, { method: "POST", headers: { Authorization: `OAuth ${token}`, offset: "0", file_size: size }, body: src.body, signal: AbortSignal.timeout(90000) }));
}
const secret = async (key: string) => (await sb.from("ap_secrets").select("value").eq("key", key).maybeSingle()).data?.value as string | undefined;
const sha = async (s: string) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, "0")).join("");

async function work(job: any, stop: number) {
  const put = async (v: Record<string, unknown>) => { const { error } = await sb.from("ap_jobs").update(v).eq("id", job.id); if (error) throw new Error(error.message); };
  const { data: post } = await sb.from("ap_posts").select("*").eq("id", job.post_id).single();
  const { data: page } = await sb.from("mkt_pages").select("page_id,ig_id,page_token").eq("page_id", post?.page_id).single();
  if (!post || !page) return put({ status: "failed", error: "The business for this post is no longer connected.", lease_until: null });
  const state = job.state ?? {};
  const r = await runJob(job.network, post, page, state, job.attempts, {
    call: (m, p, q = {}) => graph(m, p, q, page.page_token), sendVideo: (v, u) => sendVideo(v, u, page.page_token),
    save: (s) => put({ state: s }), sleep: (ms) => new Promise((ok) => setTimeout(ok, ms)), timeLeft: () => stop - Date.now(),
  });
  if (r.status === "waiting") return put({ status: "waiting", state, error: r.error ?? null, lease_until: null, next_try: new Date(Date.now() + r.delay * 1000).toISOString() });
  if (r.status === "published") return put({ status: "published", state, error: null, lease_until: null, external_id: r.external_id, permalink: r.permalink ?? null, finished_at: new Date().toISOString() });
  return put({ status: r.status, state, error: r.error, lease_until: null });
}

const scopesOf = async (token: string) => (await graph("GET", "/debug_token", { input_token: token }, `${Deno.env.get("META_APP_ID")}|${Deno.env.get("META_APP_SECRET")}`)).data ?? {};

async function check() {
  const { data } = await sb.from("mkt_pages").select("page_name,page_token,ig_username").order("page_name");
  return Promise.all((data ?? []).map(async (p) => {
    const base = { name: p.page_name.trim(), instagram: p.ig_username };
    try {
      const d = await scopesOf(p.page_token); const has = (s: string) => !!d.scopes?.includes(s);
      return { ...base, valid: !!d.is_valid, facebook: !!d.is_valid && has(POSTING[0]), instagramPost: !!d.is_valid && !!p.ig_username && has(POSTING[1]), appId: d.app_id ?? null };
    } catch (e) { return { ...base, valid: false, facebook: false, instagramPost: false, error: (e as Error).message }; }
  }));
}

async function reconnect() {
  const id = Deno.env.get("META_APP_ID"), sec = Deno.env.get("META_APP_SECRET"), tok = Deno.env.get("META_USER_TOKEN");
  if (!id || !sec || !tok) throw new Error("The Meta token is missing from Supabase secrets.");
  const fresh = await scopesOf(tok);
  if (!fresh.is_valid) throw new Error("The token saved in Supabase is not valid any more. Make a new one and save it again.");
  const lacks = POSTING.filter((s) => !fresh.scopes?.includes(s));
  if (lacks.length) throw new Error(`The new token is missing: ${lacks.join(", ")}. Nothing was changed.`);
  const { data: old } = await sb.from("mkt_pages").select("page_id,page_name,page_token");
  // Marketing Studio reads its numbers with these same tokens, so never trade down.
  const had = new Set<string>();
  for (const p of old ?? []) { try { const d = await scopesOf(p.page_token); if (d.is_valid) (d.scopes ?? []).forEach((s: string) => had.add(s)); } catch { /* an expired token has nothing to protect */ } }
  const lost = [...had].filter((s) => !fresh.scopes.includes(s));
  if (lost.length) throw new Error(`This token would break your Marketing Studio numbers. Also tick: ${lost.join(", ")}. Nothing was changed.`);
  const { access_token } = await read(await fetch(`${G}/oauth/access_token?${new URLSearchParams({ grant_type: "fb_exchange_token", client_id: id, client_secret: sec, fb_exchange_token: tok })}`));
  const pages = (await graph("GET", "/me/accounts", { fields: "id,name,access_token,instagram_business_account{id,username}", limit: "100" }, access_token)).data ?? [];
  const known = new Set((old ?? []).map((p) => p.page_id));
  for (const p of pages) {
    const row = { page_id: p.id, page_name: p.name, page_token: p.access_token, ig_id: p.instagram_business_account?.id ?? null, ig_username: p.instagram_business_account?.username ?? null, updated_at: new Date().toISOString() };
    const { error } = known.has(p.id) ? await sb.from("mkt_pages").update(row).eq("page_id", p.id) : await sb.from("mkt_pages").insert(row);
    if (error) throw new Error(error.message);
  }
  const got = new Set(pages.map((p: any) => p.id));
  return { updated: pages.length, notIncluded: (old ?? []).filter((p) => !got.has(p.page_id)).map((p) => p.page_name.trim()) };
}

async function setup(b: any) {
  const email = String(b.email ?? "").trim(), password = String(b.password ?? "");
  if (password.length < 10) throw new Error("Use a password with at least 10 characters.");
  // Deleting the code is what claims it, so it works once.
  const { data: used } = await sb.from("ap_secrets").delete().eq("key", "setup_hash").eq("value", await sha(String(b.code ?? "").trim())).select();
  if (!used?.length) throw new Error("That setup code is not right, or it was already used.");
  const { data, error } = await sb.auth.admin.createUser({ email, password, email_confirm: true });
  const fail = error ?? (await sb.from("ap_members").insert({ user_id: data.user!.id })).error;
  if (fail) { await sb.from("ap_secrets").insert(used[0]); throw new Error(fail.message); }
  return { ready: true };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  const action = new URL(req.url).searchParams.get("action");
  try {
    if (action === "run") {
      const s = await secret("cron_secret");
      if (!s || req.headers.get("x-ap-secret") !== s) return reply({ error: "not allowed" }, 403);
      const { data: jobs, error } = await sb.rpc("ap_claim", { p_limit: 3 });
      if (error) throw error;
      const stop = Date.now() + 125000;
      const all = Promise.allSettled((jobs ?? []).map((j: any) => work(j, stop)));
      // Answer at once; the publishing carries on.
      (globalThis as any).EdgeRuntime?.waitUntil ? (globalThis as any).EdgeRuntime.waitUntil(all) : await all;
      return reply({ started: jobs?.length ?? 0 });
    }
    if (action === "setup") return reply(await setup(await req.json()));
    const { data: u } = await sb.auth.getUser((req.headers.get("authorization") ?? "").replace(/^Bearer /i, ""));
    const { data: m } = u?.user ? await sb.from("ap_members").select("user_id").eq("user_id", u.user.id).maybeSingle() : { data: null };
    if (!m) return reply({ error: "Please sign in again." }, 401);
    if (action === "check") return reply({ pages: await check() });
    if (action === "reconnect") return reply(await reconnect());
    return reply({ error: "Unknown action" }, 404);
  } catch (e) { return reply({ error: (e as Error).message }, 400); }
});

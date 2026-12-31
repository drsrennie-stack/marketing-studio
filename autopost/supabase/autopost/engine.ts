// Publishing steps for one Facebook or Instagram job. No secrets, no database: everything comes in through io,
// so it can be tested without touching Meta.
export class GraphError extends Error {
  code: number; http: number; definite: boolean;
  constructor(message: string, code: number, http: number, definite: boolean) { super(message); this.code = code; this.http = http; this.definite = definite; }
}
export type Media = { url: string; type: "image" | "video"; w?: number; h?: number; dur?: number; alt?: string };
export type Post = { caption: string; ig_caption?: string | null; link?: string | null; media: Media[] };
export type Page = { page_id: string; ig_id?: string | null };
export type State = Record<string, any>;
export type IO = {
  call: (method: "GET" | "POST", path: string, params?: Record<string, string>) => Promise<any>;
  sendVideo: (videoId: string, url: string) => Promise<void>;
  save: (state: State) => Promise<void>;
  sleep: (ms: number) => Promise<void>;
  timeLeft: () => number;
};
export type Outcome =
  | { status: "published"; external_id: string; permalink?: string | null }
  | { status: "waiting"; delay: number; error?: string }
  | { status: "failed" | "check"; error: string };

const RATE = new Set([4, 17, 32, 613, 80001, 80002]);
const MAYBE_SENT = "It may have posted. Look at the page before sending it again.";

export function explain(e: GraphError): string {
  if (e.code === 190) return "The Facebook connection has expired. Reconnect it on the Connections screen.";
  if (e.code === 10 || (e.code >= 200 && e.code <= 299)) return "Facebook has not given this app permission to post. See the Connections screen.";
  if (RATE.has(e.code)) return "Facebook asked us to slow down.";
  return `Facebook said: ${e.message}`.slice(0, 300);
}
export const isReel = (m: Media) => !!(m.w && m.h && m.dur && m.w >= 540 && m.h >= 960 && Math.abs(m.h / m.w - 16 / 9) < 0.06 && m.dur >= 3 && m.dur <= 90);

class NotReady extends Error {}

export async function runJob(network: string, post: Post, page: Page, state: State, attempts: number, io: IO): Promise<Outcome> {
  // The one call that makes a post public. The flag is saved first, so a crash can never cause a second copy.
  const commit = async (path: string, params: Record<string, string>) => {
    state.commit = true; await io.save(state);
    const r = await io.call("POST", path, params);
    delete state.commit; state.sent = String(r.post_id ?? r.id ?? state.video ?? "yes"); await io.save(state);
    return r;
  };
  const until = async (check: () => Promise<boolean>) => {
    for (let wait = 3000; ; wait = Math.min(wait * 1.6, 15000)) {
      if (await check()) return;
      if (io.timeLeft() < wait + 15000) throw new NotReady();
      await io.sleep(wait);
    }
  };
  try {
    return network === "facebook" ? await facebook() : await instagram();
  } catch (e) {
    if (e instanceof NotReady) {
      // Every run waits about two minutes, so ten runs is roughly half an hour.
      return attempts >= 10 ? (state.sent ? { status: "check", error: "Facebook is still processing the video. Look at the page in a while." } : { status: "failed", error: "The video took too long to process. Try a smaller file." }) : { status: "waiting", delay: 45 };
    }
    const g = e instanceof GraphError ? e : new GraphError((e as Error).message, 0, 0, false);
    // Only a Facebook video gets here: it was accepted, and we could not read how processing went. Look again, never resend.
    if (state.sent) return attempts < 10 ? { status: "waiting", delay: 60 } : { status: "check", error: MAYBE_SENT };
    if (state.commit) {
      const refused = g.definite && g.http < 500 && g.code !== 1 && g.code !== 2;
      if (!refused) return { status: "check", error: MAYBE_SENT };
      delete state.commit;
    }
    const temporary = !g.definite || g.http >= 500 || g.code === 1 || g.code === 2 || RATE.has(g.code);
    if (temporary && attempts < 4) return { status: "waiting", delay: RATE.has(g.code) ? 900 : 60 * attempts, error: explain(g) };
    return { status: "failed", error: explain(g) };
  }

  async function facebook(): Promise<Outcome> {
    const id = page.page_id, media = post.media, text = post.caption;
    if (media[0]?.type === "video") {
      const reel = isReel(media[0]);
      if (!state.sent) {
        if (reel) {
          if (!state.video) { state.video = String((await io.call("POST", `/${id}/video_reels`, { upload_phase: "start" })).video_id); await io.save(state); }
          if (!state.uploaded) { await io.sendVideo(state.video, media[0].url); state.uploaded = true; await io.save(state); }
          await commit(`/${id}/video_reels`, { upload_phase: "finish", video_id: state.video, video_state: "PUBLISHED", description: text });
        } else await commit(`/${id}/videos`, { file_url: media[0].url, description: text });
      }
      const vid = state.video ?? state.sent; let link = "";
      await until(async () => {
        const v = await io.call("GET", `/${vid}`, { fields: "status,permalink_url" }); const s = v.status ?? {};
        const bad = s.video_status === "error" || ["uploading_phase", "processing_phase", "publishing_phase"].some((p) => s[p]?.status === "error");
        if (bad) { delete state.sent; throw new GraphError("the video could not be processed", 100, 400, true); }
        link = v.permalink_url ?? ""; return s.video_status === "ready" || s.publishing_phase?.status === "complete";
      });
      return { status: "published", external_id: vid, permalink: link ? new URL(link, "https://www.facebook.com").href : `https://www.facebook.com/${vid}` };
    }
    if (!state.sent) {
      if (media.length === 1) {
        // A link has no box on a photo post, so it goes at the end of the words.
        await commit(`/${id}/photos`, { url: media[0].url, message: withLink(text), ...(media[0].alt ? { alt_text_custom: media[0].alt } : {}) });
      } else {
        const p: Record<string, string> = {};
        if (media.length) {
          state.photos ??= [];
          for (let i = state.photos.length; i < media.length; i++) {
            state.photos.push(String((await io.call("POST", `/${id}/photos`, { url: media[i].url, published: "false", ...(media[i].alt ? { alt_text_custom: media[i].alt! } : {}) })).id));
            await io.save(state);
          }
          state.photos.forEach((f: string, i: number) => (p[`attached_media[${i}]`] = JSON.stringify({ media_fbid: f })));
          p.message = withLink(text);
        } else { p.message = text; if (post.link) p.link = post.link; }
        await commit(`/${id}/feed`, p);
      }
    }
    return { status: "published", external_id: state.sent, permalink: `https://www.facebook.com/${state.sent}` };
  }

  function withLink(t: string) { return post.link && !t.includes(post.link) ? `${t}\n\n${post.link}`.trim() : t; }

  async function instagram(): Promise<Outcome> {
    const id = page.ig_id!, media = post.media, caption = post.ig_caption || post.caption;
    const one = (m: Media, extra: Record<string, string>, inSet: boolean): Record<string, string> => m.type === "video"
      ? { media_type: inSet ? "VIDEO" : "REELS", video_url: m.url, ...extra }
      : { image_url: m.url, ...(m.alt ? { alt_text: m.alt } : {}), ...extra };
    const ready = (c: string) => until(async () => {
      const s = await io.call("GET", `/${c}`, { fields: "status_code,status" });
      if (s.status_code === "ERROR" || s.status_code === "EXPIRED") { for (const k of ["container", "children"]) delete state[k]; throw new GraphError(s.status ?? "Instagram could not use this file", 100, 400, true); }
      return s.status_code === "FINISHED" || s.status_code === "PUBLISHED";
    });
    if (!state.sent) {
      if (!state.container) {
        if (media.length === 1) state.container = String((await io.call("POST", `/${id}/media`, one(media[0], { caption }, false))).id);
        else {
          state.children ??= [];
          for (let i = state.children.length; i < media.length; i++) { state.children.push(String((await io.call("POST", `/${id}/media`, one(media[i], { is_carousel_item: "true" }, true))).id)); await io.save(state); }
          for (const c of state.children) await ready(c);
          state.container = String((await io.call("POST", `/${id}/media`, { media_type: "CAROUSEL", children: state.children.join(","), caption })).id);
        }
        await io.save(state);
      }
      await ready(state.container);
      await commit(`/${id}/media_publish`, { creation_id: state.container });
    }
    let permalink: string | null = null;
    try { permalink = (await io.call("GET", `/${state.sent}`, { fields: "permalink" })).permalink ?? null; } catch { /* It is live; only the link is missing. */ }
    return { status: "published", external_id: state.sent, permalink };
  }
}

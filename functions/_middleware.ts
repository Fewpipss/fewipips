/**
 * Promo banner middleware (Cloudflare Pages Function) - SELF-SCHEDULING.
 *
 * Injects the promo banner for TODAY below the hero on / and /futures/ only.
 * The schedule below drives the whole July campaign automatically - each banner
 * shows on its own date (US Eastern, EDT/UTC-4 in July). Days NOT in SCHEDULE are
 * true blank fillers (Jul 7, 8, 11, 18). FREESET is the baseline offer shown on
 * teaser/filler days (Jul 1, 2, 14, 16, 19) + the Free Reset launch. Win-back
 * (Jul 9) is email-only, so the site shows the FREESET baseline. Zero ongoing
 * management; it rotates itself.
 *
 * Page body is a React client component (SSR-injected HTML is wiped on hydration),
 * so we inject a small resilient script that inserts the banner after hydration
 * and re-inserts it if React removes it. Reuses the existing .promo-banner-section CSS.
 *
 * SINCE 2026-11-18 THE MONTHLY PROMO BANNERS NEED NO EDIT HERE: they come from the AIM CRM
 * marketing calendar through the BANNER FEED (see below). Hand-edit only for something the
 * calendar does not carry, e.g. a product launch banner in ANNOUNCEMENTS.
 *
 * TO EDIT: change SCHEDULE (add/remove a date) + drop images in /promo/. For a banner
 * that must start or end at a specific TIME rather than a whole day, add an entry to
 * ANNOUNCEMENTS instead - it wins over SCHEDULE while its window is open.
 * Preview any day: append ?_promoDate=YYYY-MM-DD to the URL (it drives both maps).
 */

interface Env {}

const HREF = "https://crm.fewpips.com/auth/signup";
const TARGET_PATHS = new Set(["/", "/futures", "/futures/"]);

const SCHEDULE: Record<string, { img: string; imgM: string; alt: string }> = {
  "2026-07-01": { img: "/promo/2026-07-01.png", imgM: "/promo/2026-07-01-m.png", alt: "Fewpips Free Reset promo" },
  "2026-07-02": { img: "/promo/2026-07-01.png", imgM: "/promo/2026-07-01-m.png", alt: "Fewpips Free Reset promo" },
  "2026-07-03": { img: "/promo/2026-07-03.png", imgM: "/promo/2026-07-03-m.png", alt: "Fewpips Independence Sale promo" },
  "2026-07-04": { img: "/promo/2026-07-04.png", imgM: "/promo/2026-07-04-m.png", alt: "Fewpips Independence Day promo" },
  "2026-07-05": { img: "/promo/2026-07-05.png", imgM: "/promo/2026-07-05-m.png", alt: "Fewpips Last Full Day promo" },
  "2026-07-06": { img: "/promo/2026-07-06.png", imgM: "/promo/2026-07-06-m.png", alt: "Fewpips Final Hours promo" },
  "2026-07-10": { img: "/promo/2026-07-10.png", imgM: "/promo/2026-07-10-m.png", alt: "Fewpips Flash Friday promo" },
  "2026-07-12": { img: "/promo/2026-07-12.png", imgM: "/promo/2026-07-12-m.png", alt: "Fewpips Power-Up Weekend promo" },
  "2026-07-13": { img: "/promo/2026-07-13.png", imgM: "/promo/2026-07-13-m.png", alt: "Fewpips Power-Up · Final Day promo" },
  "2026-07-15": { img: "/promo/2026-07-15.png", imgM: "/promo/2026-07-15-m.png", alt: "Fewpips Mid-Year Flash promo" },
  "2026-07-17": { img: "/promo/2026-07-17.png", imgM: "/promo/2026-07-17-m.png", alt: "Fewpips Flash Friday promo" },
  "2026-07-20": { img: "/promo/2026-07-20.png", imgM: "/promo/2026-07-20-m.png", alt: "Fewpips Whale Week promo" },
  "2026-07-21": { img: "/promo/2026-07-21.png", imgM: "/promo/2026-07-21-m.png", alt: "Fewpips Whale Week promo" },
  "2026-07-22": { img: "/promo/2026-07-22.png", imgM: "/promo/2026-07-22-m.png", alt: "Fewpips Whale Week · Halfway promo" },
  "2026-07-23": { img: "/promo/2026-07-23.png", imgM: "/promo/2026-07-23-m.png", alt: "Fewpips Whale Week promo" },
  "2026-07-24": { img: "/promo/2026-07-24.png", imgM: "/promo/2026-07-24-m.png", alt: "Fewpips Flash Friday × Whale Week promo" },
  "2026-07-25": { img: "/promo/2026-07-25.png", imgM: "/promo/2026-07-25-m.png", alt: "Fewpips Whale Week · 24 Hours Left promo" },
  "2026-07-26": { img: "/promo/2026-07-26.png", imgM: "/promo/2026-07-26-m.png", alt: "Fewpips Whale Week · Last Call promo" },
  "2026-07-27": { img: "/promo/2026-07-27.png", imgM: "/promo/2026-07-27-m.png", alt: "Fewpips Month-End Close promo" },
  "2026-07-28": { img: "/promo/2026-07-28.png", imgM: "/promo/2026-07-28-m.png", alt: "Fewpips Month-End Close promo" },
  "2026-07-29": { img: "/promo/2026-07-29.png", imgM: "/promo/2026-07-29-m.png", alt: "Fewpips Month-End · Last Full Day promo" },
  "2026-07-30": { img: "/promo/2026-07-30.png", imgM: "/promo/2026-07-30-m.png", alt: "Fewpips Day Of Friendship promo" },
  "2026-07-31": { img: "/promo/2026-07-31.png", imgM: "/promo/2026-07-31-m.png", alt: "Fewpips Last Call promo" },
  // Claim Week (Nick's creative, approved TG #12290): one $200+ order = a free
  // account, code CLAIM200, closes Fri Sep 4 23:59 ET. Self-expires after the 4th.
  "2026-09-01": { img: "/promo/2026-09-01.png", imgM: "/promo/2026-09-01-m.png", alt: "Fewpips Claim Week promo - code CLAIM200" },
  "2026-09-02": { img: "/promo/2026-09-01.png", imgM: "/promo/2026-09-01-m.png", alt: "Fewpips Claim Week promo - code CLAIM200" },
  "2026-09-03": { img: "/promo/2026-09-01.png", imgM: "/promo/2026-09-01-m.png", alt: "Fewpips Claim Week promo - code CLAIM200" },
  "2026-09-04": { img: "/promo/2026-09-01.png", imgM: "/promo/2026-09-01-m.png", alt: "Fewpips Claim Week promo - code CLAIM200" },
};

/**
 * ANNOUNCEMENTS - short campaign banners with an exact start/end TIMESTAMP.
 * SCHEDULE above is whole-day only (US Eastern), which cannot express "ends Friday
 * 18:00". An announcement whose window covers "now" WINS over SCHEDULE for that day;
 * outside its window the daily SCHEDULE takes over again with nothing else to change.
 * Timestamps carry their own offset (-04:00 = EDT), so no timezone maths here.
 */
const ANNOUNCEMENTS: { start: string; end: string; img: string; imgM: string; alt: string; paths?: string[] }[] = [
  {
    // $500K Instant launch (Nick TG #15843, live Oct 27; artwork Dusan #15909, banners
    // asked for on the site TG #15971). Same shape as the $200K launch below: CFD on the
    // homepage, Futures on /futures. Two-week default window - no end date was given.
    // US clocks change on Nov 1, so the end carries -05:00 (EST). A November promo
    // banner meant to override these must sit ABOVE them (first match wins).
    start: "2026-10-27T11:00:00-04:00",
    end: "2026-11-10T23:59:59-05:00",
    img: "/promo/cfd-instant-500k.png",
    imgM: "/promo/cfd-instant-500k-m.png",
    alt: "New Fewpips CFD Instant $500K account - $4,999, no consistency rule, no withdrawal limit",
    paths: ["/"],
  },
  {
    start: "2026-10-27T11:00:00-04:00",
    end: "2026-11-10T23:59:59-05:00",
    img: "/promo/futures-instant-500k.png",
    imgM: "/promo/futures-instant-500k-m.png",
    alt: "New Fewpips Futures Instant $500K account - $3,499, no consistency rule, no withdrawal limit",
    paths: ["/futures"],
  },
  {
    // Instant $100K launch. Live from deploy, auto-hides Fri 5 Sep 2026 18:00 US Eastern.
    // While it runs it supersedes the Claim Week banner on 3 and 4 Sep.
    start: "2026-09-03T00:00:00-04:00",
    end: "2026-09-05T18:00:00-04:00",
    img: "/promo/instant100k-banner-v2.png",
    imgM: "/promo/instant100k-banner-v2-m.png",
    alt: "Fewpips Instant $100K is live - funded from day one",
  },
  {
    // STRIKE Week extension (Nick, Sep 9 call): originally sealed Fri Sep 11 23:59 ET,
    // extended to Fri Sep 18 23:59 ET. Self-expires at the new seal.
    start: "2026-09-09T00:00:00-04:00",
    end: "2026-09-18T23:59:59-04:00",
    img: "/promo/strike-ext-2026.jpg",
    imgM: "/promo/strike-ext-2026-m.jpg",
    alt: "Fewpips STRIKE promo extended - buy one get one free, code STRIKE, ends Sep 18 23:59 ET",
  },
  {
    // The Last Strike - Gold Rush finale, 72 hours (Nick's marketing calendar, asked
    // for it on the site too, TG #14129). Pick any deal of the Rush (Claim, Strike or
    // Motherlode terms), every order counts 3x toward the $100K Grand Nugget draw.
    // Window is Nick's: opens Mon Sep 28 09:00 ET, hard close Wed Sep 30 23:59 ET.
    // Self-expires at the close, nothing to remove afterwards.
    start: "2026-09-28T09:00:00-04:00",
    end: "2026-09-30T23:59:59-04:00",
    img: "/promo/laststrike-2026.png",
    imgM: "/promo/laststrike-2026-m.png",
    alt: "Fewpips The Last Strike - pick any deal of the Gold Rush, code LASTSTRIKE, ends Sep 30 23:59 ET",
  },
  {
    // $200K Instant launch (Nick TG #14805-#14808, live Oct 8; artwork Dusan #14865).
    // One banner per product, each on its own page via `paths`: the CFD account on the
    // homepage, the Futures account on /futures. Two-week launch window - no end date was
    // given, so this is our default; move `end` if Nick wants it shorter or longer.
    start: "2026-10-08T11:00:00-04:00",
    end: "2026-10-22T23:59:59-04:00",
    img: "/promo/cfd-instant-200k.png",
    imgM: "/promo/cfd-instant-200k-m.png",
    alt: "New Fewpips CFD Instant $200K account - $2,599, no consistency rule, no withdrawal limit",
    paths: ["/"],
  },
  {
    start: "2026-10-08T11:00:00-04:00",
    end: "2026-10-22T23:59:59-04:00",
    img: "/promo/futures-instant-200k.png",
    imgM: "/promo/futures-instant-200k-m.png",
    alt: "New Fewpips Futures Instant $200K account - $1,299, no consistency rule, no withdrawal limit",
    paths: ["/futures"],
  },
];

function pickDate(reqUrl: string): string {
  const q = new URL(reqUrl).searchParams.get("_promoDate");
  if (q && /^\d{4}-\d{2}-\d{2}$/.test(q)) return q;
  return new Date(Date.now() - 14400000).toISOString().slice(0, 10);
}

// ?_promoDate=YYYY-MM-DD also drives the announcement windows (evaluated at noon ET
// of that day) so a scheduled banner can be previewed before and after it expires.
function pickNow(reqUrl: string): number {
  const q = new URL(reqUrl).searchParams.get("_promoDate");
  if (q && /^\d{4}-\d{2}-\d{2}$/.test(q)) return Date.parse(q + "T12:00:00-04:00");
  return Date.now();
}

/**
 * BANNER FEED - the banners follow the AIM CRM marketing calendar on their own (2026-11-18,
 * Nick TG #17904: no November banner had ever been added here by hand, so the site ran none).
 * A service on the AIM server (AIM team: ~/AIM/deploy-fewpips-banners.sh) reads the calendar's
 * website promo rows - the SAME windows as the LiveChat bot greeting, incl. weekday codes opening
 * at 09:00 ET - takes the month's CRM banner set, and publishes feed.json + 1500x250 / 960x540
 * webp+jpg with content-hashed names. It alerts Djordje on Telegram when a promo has no banner.
 *
 * Order: hand-made ANNOUNCEMENTS (product launches) win, then the feed, then SCHEDULE.
 * Images are served from THIS origin (/promo-live/<name>, edge-cached, immutable), so the page
 * opens no extra connection. Feed unreachable -> the last good copy (edge cache, 7 days);
 * nothing at all -> simply no banner. ?_promoDate previews feed windows too.
 */
const FEED = "https://agents.aimcompany.co/fewpips-banners";
const LIVE_IMG = "/promo-live/";
const LIVE_NAME = /^[a-z0-9-]{8,80}\.(webp|jpg)$/;
type Banner = { start: string; end: string; img: string; imgM: string; alt: string; code?: string; paths?: string[] };

async function loadFeed(ctx: { request: Request; waitUntil(p: Promise<unknown>): void }): Promise<Banner[]> {
  const last = new Request(new URL("/__banner-feed-last", ctx.request.url).toString());
  let d: any = null;
  try {
    const r = await fetch(FEED + "/feed.json", {
      cf: { cacheTtl: 60, cacheEverything: true },
      signal: AbortSignal.timeout(1500),
    } as any);
    if (r.ok) {
      d = await r.json();
      if (r.headers.get("cf-cache-status") !== "HIT") {
        ctx.waitUntil(caches.default.put(last, new Response(JSON.stringify(d), {
          headers: { "content-type": "application/json", "cache-control": "public, max-age=604800" },
        })).catch(() => {}));
      }
    }
  } catch (_e) { /* fall back to the last good copy below */ }
  if (!d) {
    try { const c = await caches.default.match(last); if (c) d = await c.json(); } catch (_e) { /* none */ }
  }
  const out: Banner[] = [];
  for (const b of d && Array.isArray(d.banners) ? d.banners : []) {
    if (!b || !LIVE_NAME.test(b.img) || !LIVE_NAME.test(b.imgM)) continue;
    if (isNaN(Date.parse(b.start)) || isNaN(Date.parse(b.end))) continue;
    out.push({
      start: b.start, end: b.end, img: LIVE_IMG + b.img, imgM: LIVE_IMG + b.imgM, code: String(b.code || ""),
      // goes into an attribute inside a JS string below: no quotes, brackets or backslashes
      alt: String(b.alt || "Fewpips promo").replace(/["'<>\\&`]/g, "").slice(0, 300),
    });
  }
  return out;
}

async function liveImage(name: string): Promise<Response> {
  if (!LIVE_NAME.test(name)) return new Response("Not found", { status: 404 });
  const r = await fetch(FEED + "/img/" + name, {
    cf: { cacheTtlByStatus: { "200-299": 31536000, "404": 60, "500-599": 0 }, cacheEverything: true },
  } as any);
  if (!r.ok) return new Response("Not found", { status: 404, headers: { "cache-control": "no-store" } });
  return new Response(r.body, {
    headers: {
      "content-type": name.endsWith(".webp") ? "image/webp" : "image/jpeg",
      "cache-control": "public, max-age=31536000, immutable", // names are content-hashed
    },
  });
}

function pickBanner(reqUrl: string, feed: Banner[]): { img: string; imgM: string; alt: string } | null {
  const now = pickNow(reqUrl);
  // an announcement with `paths` only shows on those pages ("/futures/" and "/futures" match)
  const path = new URL(reqUrl).pathname.replace(/\/+$/, "") || "/";
  for (const a of ANNOUNCEMENTS) {
    if (a.paths && !a.paths.includes(path)) continue;
    if (now >= Date.parse(a.start) && now < Date.parse(a.end)) return a;
  }
  for (const f of feed) {
    if (now >= Date.parse(f.start) && now < Date.parse(f.end)) return f;
  }
  return SCHEDULE[pickDate(reqUrl)] || null;
}

function bannerScript(b: { img: string; imgM: string; alt: string }): string {
  return (
    "<script>(function(){var S='.promo-banner-section';" +
    "function mk(){var d=document.createElement('div');d.innerHTML='" +
    '<section class="promo-banner-section" aria-label="Promo"><div class="c">' +
    '<a href="' + HREF + '" class="promo-banner" aria-label="' + b.alt + '">' +
    '<picture>' +
    '<source media="(max-width:640px)" type="image/webp" srcset="' + b.imgM.replace(/\.(png|jpg)$/, ".webp") + '">' +
    '<source media="(max-width:640px)" srcset="' + b.imgM + '">' +
    '<source type="image/webp" srcset="' + b.img.replace(/\.(png|jpg)$/, ".webp") + '">' +
    '<img src="' + b.img + '" alt="' + b.alt + '" loading="eager" decoding="async"></picture></a></div></section>' +
    "';return d.firstChild}" +
    "function place(){if(document.querySelector(S))return;var h=document.querySelector('.funded-hero');" +
    "if(h&&h.parentNode){h.parentNode.insertBefore(mk(),h.nextSibling)}}" +
    "var o=new MutationObserver(function(){if(!document.querySelector(S))place()});" +
    "if(document.body){o.observe(document.body,{childList:!0,subtree:!0})}" +
    "place();setTimeout(place,1200);document.addEventListener('DOMContentLoaded',place)})();</script>"
  );
}

/**
 * STRIKE WEEK top bar - SITE-WIDE, TEXT-ONLY, ZERO-CLS.
 *
 * Separate from the image promo banner above (which is hero-slot, / and /futures only).
 * This is a slim announcement bar pinned to the top of every page for the extended
 * STRIKE window. It self-expires at the `end` timestamp - nothing to remove afterwards.
 *
 * WHY A TOP BAR AND NOT A HERO IMAGE: the hero banner is injected into the document
 * flow AFTER hydration, so it pushes the page down and costs real CLS. This bar is
 * `position:fixed` (out of flow), and the space it occupies is reserved by CSS that
 * ships in the initial <head> - so the layout is correct from the FIRST paint and the
 * bar's later insertion moves nothing. CLS contribution is 0 by construction, and if
 * JS never runs the page still lays out correctly (just a dark strip, no jump).
 *
 * DISMISS: choice is stored in localStorage. A tiny SYNCHRONOUS head script re-applies
 * it before first paint (html.fp-sb-off), so a returning dismissed visitor never gets
 * the space reserved and then removed - which would itself have been a layout shift.
 *
 * Preview any date with ?_promoDate=YYYY-MM-DD (drives the same clock as the banners).
 */
const STRIKE_BAR = {
  // RETIRED Sep 9 (Veljko): replaced by the STRIKE hero-slot graphic banner in
  // ANNOUNCEMENTS above. Window closed so the bar never renders; code kept as the
  // reusable zero-CLS top-bar pattern.
  start: "2026-09-07T09:00:00-04:00",
  end: "2026-09-07T09:00:00-04:00",
  href: HREF,
  h: 44, // desktop bar height (px) - must match the CSS below
  hM: 48, // mobile bar height (px)
};

function strikeBarOn(reqUrl: string): boolean {
  const now = pickNow(reqUrl);
  return now >= Date.parse(STRIKE_BAR.start) && now < Date.parse(STRIKE_BAR.end);
}

// Reserved space + styling. Injected into <head> so it is applied at first paint.
// Everything is scoped to `html:not(.fp-sb-off)` so dismissing collapses the space.
function strikeBarStyle(): string {
  const { h, hM } = STRIKE_BAR;
  return (
    "<style>" +
    // --- reserved space (this is what makes CLS zero) ---
    "html:not(.fp-sb-off) body{padding-top:" + h + "px}" +
    "html:not(.fp-sb-off) .nav{top:" + h + "px}" +
    // --- the bar itself ---
    ".fp-sb{position:fixed;top:0;left:0;right:0;height:" + h + "px;z-index:1001;" +
    "background:#0a0a0a;border-bottom:1px solid rgba(66,255,0,.28);" +
    "box-shadow:0 2px 18px rgba(66,255,0,.10);" +
    "display:flex;align-items:center;justify-content:center;gap:14px;padding:0 44px 0 16px;" +
    "font-family:var(--font-b),system-ui,-apple-system,Segoe UI,Roboto,sans-serif;" +
    "-webkit-font-smoothing:antialiased}" +
    ".fp-sb-off .fp-sb{display:none}" +
    ".fp-sb a.fp-sb-l{display:flex;align-items:center;gap:12px;text-decoration:none;color:#e9ffe2;" +
    "font-size:13.5px;line-height:1.25;letter-spacing:.01em;min-width:0}" +
    ".fp-sb-tag{color:#0a0a0a;background:#42ff00;border-radius:4px;padding:3px 7px;" +
    "font-size:10.5px;font-weight:800;letter-spacing:.10em;text-transform:uppercase;white-space:nowrap;flex:none}" +
    ".fp-sb-msg{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
    ".fp-sb-msg b{color:#fff;font-weight:700}" +
    ".fp-sb-meta{color:#9bb694;font-size:12px;white-space:nowrap;flex:none}" +
    ".fp-sb-code{color:#FFC02E;font-weight:700;letter-spacing:.06em}" +
    ".fp-sb-dot{color:#3f5c3a;padding:0 2px}" +
    ".fp-sb-cta{color:#42ff00;font-weight:700;font-size:12.5px;white-space:nowrap;flex:none;" +
    "border:1px solid rgba(66,255,0,.45);border-radius:999px;padding:5px 12px;" +
    "transition:background .25s ease,color .25s ease}" +
    ".fp-sb a.fp-sb-l:hover .fp-sb-cta{background:#42ff00;color:#0a0a0a}" +
    ".fp-sb-x{position:absolute;top:50%;right:10px;transform:translateY(-50%);" +
    "background:none;border:0;cursor:pointer;color:#6d8567;font-size:19px;line-height:1;" +
    "padding:6px 8px;border-radius:6px;transition:color .2s ease}" +
    ".fp-sb-x:hover{color:#e9ffe2}" +
    ".fp-sb-m{display:none}" +
    ".fp-sb-tm{display:none}" +
    // --- mobile: two compact lines, keeps the deadline visible ---
    "@media(max-width:768px){" +
    "html:not(.fp-sb-off) body{padding-top:" + hM + "px}" +
    "html:not(.fp-sb-off) .nav{top:" + hM + "px}" +
    ".fp-sb{height:" + hM + "px;padding:0 34px 0 10px;gap:0;justify-content:flex-start}" +
    ".fp-sb a.fp-sb-l{gap:8px;width:100%;align-items:center}" +
    ".fp-sb-d{display:none}" +
    ".fp-sb-td{display:none}" +
    ".fp-sb-tm{display:inline}" +
    ".fp-sb-m{display:block;min-width:0;flex:1 1 auto}" +
    ".fp-sb-m1{display:block;font-size:11.5px;font-weight:600;color:#e9ffe2;" +
    "white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
    ".fp-sb-m2{display:block;font-size:10.5px;color:#9bb694;margin-top:2px;" +
    "white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
    ".fp-sb-tag{font-size:9.5px;padding:3px 6px;align-self:center}" +
    "}" +
    "@media(prefers-reduced-motion:reduce){.fp-sb-cta{transition:none}}" +
    "</style>"
  );
}

/**
 * Synchronous, inline, no network: re-applies a stored dismissal BEFORE first paint.
 * React owns <html>'s className and overwrites it during hydration, which silently wiped
 * the flag and brought a dismissed bar back (caught in preview testing). So the flag also
 * lives on window.__fpSbOff and an attribute observer re-asserts the class if React drops
 * it - the observer fires as a microtask, so the padding never repaints wrong.
 */
const strikeBarBoot =
  "<script>(function(){var d=false;" +
  "try{d=localStorage.getItem('fp_sb_strike')==='1'}catch(e){}" +
  "window.__fpSbOff=d;var H=document.documentElement;" +
  "function ap(){if(window.__fpSbOff&&H.className.indexOf('fp-sb-off')<0){H.className+=' fp-sb-off'}}" +
  "window.__fpSbApply=ap;ap();" +
  "try{new MutationObserver(ap).observe(H,{attributes:!0,attributeFilter:['class']})}catch(e){}" +
  "})();</script>";

function strikeBarScript(): string {
  const html =
    '<div class="fp-sb" role="region" aria-label="STRIKE promo">' +
    '<a class="fp-sb-l" href="' + STRIKE_BAR.href + '">' +
    '<span class="fp-sb-tag"><span class="fp-sb-td">Strike Week</span>' +
    '<span class="fp-sb-tm">Strike</span></span>' +
    // desktop copy
    '<span class="fp-sb-d fp-sb-msg">Buy one, <b>get one free</b> on every account size' +
    '<span class="fp-sb-dot">&middot;</span>two free at $50k and above</span>' +
    '<span class="fp-sb-d fp-sb-meta">Code <span class="fp-sb-code">STRIKE</span>' +
    '<span class="fp-sb-dot">&middot;</span>ends Sep 18, 23:59 ET</span>' +
    '<span class="fp-sb-d fp-sb-cta">Claim now</span>' +
    // mobile copy
    '<span class="fp-sb-m">' +
    '<span class="fp-sb-m1">Buy one, get one free' +
    '<span class="fp-sb-dot">&middot;</span>two free at $50k+</span>' +
    '<span class="fp-sb-m2">Code <span class="fp-sb-code">STRIKE</span>' +
    '<span class="fp-sb-dot">&middot;</span>ends Sep 18, 23:59 ET</span>' +
    '</span>' +
    '</a>' +
    '<button class="fp-sb-x" type="button" aria-label="Dismiss promo">&times;</button>' +
    '</div>';
  return (
    "<script>(function(){var S='.fp-sb';" +
    "function mk(){var d=document.createElement('div');d.innerHTML=" + JSON.stringify(html) + ";" +
    "var n=d.firstChild;" +
    "n.querySelector('.fp-sb-x').addEventListener('click',function(e){" +
    "e.preventDefault();e.stopPropagation();" +
    "window.__fpSbOff=!0;if(window.__fpSbApply){window.__fpSbApply()}" +
    "else{document.documentElement.className+=' fp-sb-off'}" +
    "try{localStorage.setItem('fp_sb_strike','1')}catch(_){}" +
    "});return n}" +
    "function place(){if(window.__fpSbOff)return;" +
    "if(document.querySelector(S))return;" +
    "if(document.body){document.body.appendChild(mk())}}" +
    "var o=new MutationObserver(function(){place()});" +
    "if(document.body){o.observe(document.body,{childList:!0})}" +
    "place();setTimeout(place,1200);document.addEventListener('DOMContentLoaded',place)})();</script>"
  );
}

// Official Fewpips Traders Community - added to the footer social row on every page.
// The footer is client-hydrated (its socials render from JS chunks), so we inject a
// resilient script that appends the Telegram icon to .ft-brand-soc after hydration.
const TELEGRAM = "https://t.me/fewpips_traders";

function footerScript(): string {
  const svg =
    "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' " +
    "stroke-linecap='round' stroke-linejoin='round'>" +
    "<line x1='22' y1='2' x2='11' y2='13'></line>" +
    "<polygon points='22 2 15 22 11 13 2 9 22 2'></polygon></svg>";
  return (
    "<script>(function(){var TG=" + JSON.stringify(TELEGRAM) + ";" +
    "function ic(){var a=document.createElement('a');a.href=TG;a.target='_blank';a.rel='noopener';" +
    "a.className='ft-tg';a.setAttribute('aria-label','Telegram');a.innerHTML=" + JSON.stringify(svg) + ";return a}" +
    "function add(){var r=document.querySelectorAll('.ft-brand-soc');" +
    "for(var i=0;i<r.length;i++){if(!r[i].querySelector('.ft-tg')){r[i].appendChild(ic())}}}" +
    "var o=new MutationObserver(function(){add()});" +
    "if(document.body){o.observe(document.body,{childList:!0,subtree:!0})}" +
    "add();setTimeout(add,1200);document.addEventListener('DOMContentLoaded',add)})();</script>"
  );
}

/**
 * XMAS THEME (Nick TG #18859, 2026-12-02: "Can we enable Xmas theme for website?").
 * Self-expiring: on from Dec 1 to the end of Jan 1 (US Eastern), nothing to remove afterwards.
 *  - snow: a light canvas on every page, started after load + idle, paused in hidden tabs,
 *    off for prefers-reduced-motion, pointer-events none.
 *  - lights: a string of twinkling bulbs along the bottom edge of the nav (.nav and the
 *    blog's .blog-nav), CSS only.
 *  - Santa hat on the hero mascot (/ and /futures): CSS ::after on .mt5-center, so the
 *    mascot image (the LCP element) is untouched and React never sees a DOM change.
 *    The hat is cut from a Higgsfield edit of the mascot; every other pixel stays original.
 * ?_xmas=1 forces it on, ?_xmas=0 off (A/B on one deploy); ?_promoDate also moves the window.
 */
const XMAS = { start: "2026-12-01T00:00:00-05:00", end: "2027-01-02T00:00:00-05:00" };
const XMAS_HAT = "/xmas/mascot-santa-hat-v1.webp"; // 640x216, x aligned to the 640px mascot, top 48px above it

function xmasOn(reqUrl: string): boolean {
  const q = new URL(reqUrl).searchParams.get("_xmas");
  if (q === "1") return true;
  if (q === "0") return false;
  const now = pickNow(reqUrl);
  return now >= Date.parse(XMAS.start) && now < Date.parse(XMAS.end);
}

function xmasStyle(): string {
  // Bulbs: four colours, two layers (::before red+green, ::after gold+white) that twinkle in turn.
  const bulb = (c: string, glow: string, x: number) =>
    "radial-gradient(circle at 50% 50%," + c + " 0 2.6px," + glow + " 3.2px,transparent 6.5px) " +
    x + "px 0/96px 14px repeat-x";
  return (
    "<style id=\"fp-xmas\">" +
    ".nav::before,.nav::after,.blog-nav::before,.blog-nav::after{content:\"\";position:absolute;left:0;right:0;" +
    "bottom:-7px;height:14px;pointer-events:none}" +
    ".nav::before,.blog-nav::before{background:" +
    bulb("#ff4141", "rgba(255,65,65,.38)", 0) + "," + bulb("#42ff00", "rgba(66,255,0,.34)", 48) +
    ";animation:fpxTw 2.6s ease-in-out infinite alternate}" +
    ".nav::after,.blog-nav::after{background:" +
    bulb("#ffc02e", "rgba(255,192,46,.38)", 24) + "," + bulb("#ffffff", "rgba(255,255,255,.32)", 72) +
    ";animation:fpxTw 2.6s ease-in-out -1.3s infinite alternate}" +
    "@keyframes fpxTw{0%{opacity:1}100%{opacity:.35}}" +
    ".mt5-center::after{content:\"\";position:absolute;left:0;top:0;width:100%;aspect-ratio:640/216;" +
    "transform:translateY(-22.2222%);background:url(" + XMAS_HAT + ") center/100% 100% no-repeat;" +
    "pointer-events:none;filter:drop-shadow(0 4px 10px rgba(0,0,0,.35))}" +
    ".fpx-snow{position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:999}" +
    "@media(prefers-reduced-motion:reduce){.nav::before,.nav::after,.blog-nav::before,.blog-nav::after{animation:none}}" +
    "</style>"
  );
}

// Snow. Starts after the load event + idle time, so it never competes with the first paint.
const xmasScript =
  "<script>(function(){if(window.__fpXmas)return;window.__fpXmas=1;" +
  "try{if(matchMedia('(prefers-reduced-motion: reduce)').matches)return}catch(e){}" +
  "function start(){var c=document.createElement('canvas');c.className='fpx-snow';c.setAttribute('aria-hidden','true');" +
  "document.body.appendChild(c);var x=c.getContext('2d');if(!x)return;" +
  "var d=Math.min(window.devicePixelRatio||1,1.5),W=0,H=0,f=[],run=1,last=0;" +
  "function mk(top){return{x:Math.random()*W,y:top?-6:Math.random()*H,r:.6+Math.random()*1.9,s:.25+Math.random()*.7," +
  "a:Math.random()*6.283,w:.004+Math.random()*.01,o:.3+Math.random()*.5}}" +
  "function rs(){W=innerWidth;H=innerHeight;c.width=Math.round(W*d);c.height=Math.round(H*d);x.setTransform(d,0,0,d,0,0);" +
  "var n=Math.round(Math.min(90,Math.max(26,W*H/16000)));while(f.length<n)f.push(mk(0));f.length=n}" +
  "rs();addEventListener('resize',rs);" +
  "function tick(t){if(!run)return;requestAnimationFrame(tick);var k=last?Math.min(3,(t-last)/16.7):1;last=t;" +
  "x.clearRect(0,0,W,H);x.fillStyle='#fff';" +
  "for(var i=0;i<f.length;i++){var p=f[i];p.a+=p.w*k;p.y+=p.s*k*(.6+p.r*.25);p.x+=Math.sin(p.a)*.35*k;" +
  "if(p.y>H+6){f[i]=mk(1);continue}if(p.x>W+6)p.x=-6;else if(p.x<-6)p.x=W+6;" +
  "x.globalAlpha=p.o;x.beginPath();x.arc(p.x,p.y,p.r,0,6.283);x.fill()}}" +
  "document.addEventListener('visibilitychange',function(){if(document.hidden){run=0}else if(!run){run=1;last=0;requestAnimationFrame(tick)}});" +
  "requestAnimationFrame(tick)}" +
  "function go(){(window.requestIdleCallback||function(cb){setTimeout(cb,200)})(start,{timeout:2500})}" +
  "if(document.readyState==='complete')go();else addEventListener('load',go)})();</script>";

/**
 * /fp-help/promo.json - the promotion live RIGHT NOW, for the chat help panel (promo card on
 * Home + News tab) and the teaser bubble (livechat-greeting.js).
 *
 * Source: the Fewpips LiveChat bot's /promo, i.e. the same monthly schedule (built from the
 * marketing calendar in the AIM CRM) that puts the offer in the bot's chat greeting, so the
 * site and the bot always show the same code. The bot returns ONLY the live entry, never a
 * future code, so nothing leaks early. The schedule refreshes itself every month on the bot -
 * nothing to edit here. Live ANNOUNCEMENTS banners (above) are appended as image items, so a
 * new site banner shows up in the chat panel carousel too. Edge-cached 60s; a failed bot call
 * only drops the code card.
 */
const PROMO_PATH = "/fp-help/promo.json";
// The bot moved from Railway to the AIM server on 2026-10-22 (the Railway URL is a 404 since).
const PROMO_SRC = "https://agents.aimcompany.co/fewpips-bot/promo";

async function promoJson(ctx: { request: Request; waitUntil(p: Promise<unknown>): void }): Promise<Response> {
  const reqUrl = ctx.request.url;
  const feedP = loadFeed(ctx);
  let items: any[] = [];
  try {
    const r = await fetch(PROMO_SRC, {
      cf: { cacheTtl: 60, cacheEverything: true },
      signal: AbortSignal.timeout(4000),
    } as any);
    if (r.ok) {
      const d = await r.json();
      if (Array.isArray(d)) items = d;
    }
  } catch (_e) { /* bot unreachable: no code card, banners below still show */ }
  const now = pickNow(reqUrl);
  // The code card shows the calendar banner of its own code from the feed (960x540 webp), so the
  // panel no longer needs the monthly fp-help/promo/banners.json step (still the fallback).
  const feed = await feedP;
  for (const it of items) {
    if (!it || !it.code || it.img) continue;
    const f = feed.find((x) => x.code === it.code && now >= Date.parse(x.start) && now < Date.parse(x.end));
    if (f) it.img = f.imgM.replace(/\.jpg$/, ".webp");
  }
  // ...plus every site banner from ANNOUNCEMENTS that is live right now (the same windows as the
  // hero banner, so the chat panel carousel rotates exactly what the site is running).
  for (const a of ANNOUNCEMENTS) {
    const from = Date.parse(a.start), until = Date.parse(a.end);
    if (now < from || now >= until) continue;
    items.push({
      id: a.img, active_from: new Date(from).toISOString(), active_until: new Date(until).toISOString(),
      title: a.alt, img: a.img, imgM: a.imgM, url: HREF, cta: "Get funded",
    });
  }
  const body = JSON.stringify(items);
  return new Response(body, {
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=60" },
  });
}

export const onRequest: PagesFunction<Env> = async (ctx) => {
  const path = new URL(ctx.request.url).pathname;
  if (path === PROMO_PATH) return promoJson(ctx);
  if (path.startsWith(LIVE_IMG)) return liveImage(path.slice(LIVE_IMG.length));
  // the feed is read in parallel with the page itself, so it adds no wait on an edge-cache hit
  const feedP = TARGET_PATHS.has(path) ? loadFeed(ctx).catch(() => [] as Banner[]) : null;
  const res = await ctx.next();
  try {
    const ct = res.headers.get("content-type") || "";
    if (!ct.includes("text/html")) return res;
    const b = feedP ? pickBanner(ctx.request.url, await feedP) : null;
    const sb = strikeBarOn(ctx.request.url); // top bar: every page, not just the landings
    const xm = xmasOn(ctx.request.url);      // Xmas theme: every page while its window is open

    const transformed = new HTMLRewriter()
      .on("head", {
        element(el) {
          // Reserved space ships with the initial HTML -> correct layout at first paint.
          // The boot script must stay SYNCHRONOUS and BEFORE paint, or a dismissed bar
          // would reserve space and then collapse it (a layout shift).
          if (sb) {
            el.append(strikeBarStyle(), { html: true });
            el.append(strikeBarBoot, { html: true });
          }
          if (xm) el.append(xmasStyle(), { html: true }); // lights + mascot hat at first paint
          // The banner markup is injected by script AFTER hydration, so preload the
          // image or it pops in late.
          //
          // NOT fetchpriority="high". That was written when the banner was the mobile
          // LCP element; with the current hero it is not - it sits below the fold,
          // under a 100vh hero whose mascot image is what actually paints first.
          // High priority made a below-the-fold 116KB image race the 72KB mascot:
          // both started at 99ms and mobile LCP went 2.22s -> 2.90s (measured A/B on
          // production via ?_promoDate). Default priority keeps the preload early
          // enough to avoid the pop-in while letting the hero win the race.
          if (b) {
            el.append(
              '<link rel="preload" as="image" href="' + b.imgM.replace(/\.(png|jpg)$/, ".webp") +
                '" media="(max-width:640px)">',
              { html: true },
            );
            el.append(
              '<link rel="preload" as="image" href="' + b.img.replace(/\.(png|jpg)$/, ".webp") +
                '" media="(min-width:641px)">',
              { html: true },
            );
          }
        },
      })
      .on("body", {
        element(el) {
          el.append(footerScript(), { html: true });         // Telegram community link, ALL pages
          if (b) el.append(bannerScript(b), { html: true });  // promo banner, / and /futures only
          if (sb) el.append(strikeBarScript(), { html: true }); // STRIKE top bar, ALL pages
          if (xm) el.append(xmasScript, { html: true });       // snow, ALL pages
        },
      })
      .transform(res);

    const out = new Response(transformed.body, transformed);
    // Banner pages change daily at midnight ET -> never serve stale across the date
    // boundary. The STRIKE bar has a hard expiry too, so any page carrying it must not
    // be served from cache past that moment.
    if (b || sb) out.headers.set("cache-control", "no-store");
    return out;
  } catch (_e) { return res; }
};

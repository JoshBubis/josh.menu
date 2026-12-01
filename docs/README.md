# josh.menu


**Cloudflare / Turnstile / purge (portfolio):** [`shared_docs/CLOUDFLARE.md`](../../shared_docs/CLOUDFLARE.md) — Hub owns the API token; 401 on purge ≠ rotate Vault.

Static GitHub Pages sales site for the **Josh.Menu** studio.

**Portfolio norms:** `/Users/jbair/Projects/MAP.md` (docs must match reality).
Creative companion: Hub `docs/companions/franz.md`.

**Hub hybrid:** public marketing lives here; Studio, contracts, contact verify,
and Vault live in `/Users/jbair/Projects/hub`. See root [`AGENTS.md`](../AGENTS.md)
and Hub [`AGENTS.md`](/Users/jbair/Projects/hub/AGENTS.md) § Sibling projects.

**Brand:** surname-free by design. This site is the studio; `joshbubis.com` is
the personal résumé (it may link here). Work rail carries **Visit** links only —
no **Source** links to `github.com/JoshBubis`. See `AGENTS.md`.

### Structure

- `index.html` — hero, then **samples**, then systems (“Beyond the page”), approach, **Work**, process, FAQ, about, CTA. Slim nav: Samples · Work · FAQ · About · Start. Live chat is linked from the systems card, the systems row, the first FAQ answer, and the footer — not from the primary nav. `/menu/` stays off the front.
- `menu/` — visual **plates** first, then shapes & sides (systems as sides). Classy menu metaphor — not restaurant kitsch; don’t overuse “kitchen” sitewide. Indexable.
- `samples/demo-chat.js` + `demo-chat.css` — proactive sample chat (no Turnstile, canned reply). Wired on Marlowe, Ridgewood, Elena Voss, Mora.
- `samples/alder-paw/` — fictional pet acupuncture clinic with a Central-time calendar, browser-local reservations, cart, shipping and pickup totals, and simulated payments for orders or deposits. It uses sample data and sends no bookings or payments to outside services.
- `samples/mora/` — small-batch ceramics maker (lookbook + reserve hold)
- `samples/harbor-lane/` — browse-led cruise demo; also in `/Users/jbair/Projects/clients/harborlanetravel.com`
- `samples/northline/` — classic full-bleed GC lander; also in `/Users/jbair/Projects/clients/northlinecontracting.com`
- `samples/holloway/` — quiet type-led law/editorial demo; also in `/Users/jbair/Projects/clients/hollowaylaw.com`
- `samples/marlowe/` — neighborhood restaurant (hours strip + tasting menu + reserve)
- `samples/ridgewood/` — boutique realty (listing chips + inquire)
- `samples/elena-voss/` — independent consultant (authority + book a call)
- Homepage `#samples`, `/menu/`, and `/samples/` — playable demos stay off the work rail. Wave B+ tracked as Hub Goals on project `josh-menu`.
- Work rail order: Relayra → Catamist → HackyChat → CalledFrom → josh.finance (`npm run capture-work` refreshes JPEGs; includes josh-finance). The old GPU tracker that once lived on this domain is frozen as `beanspill` (candidate revive host `josh3.com` — Hub `docs/domains.md`); do not put it back on josh.menu
- Root `404.html` — branded Pages 404 (GitHub’s stock page otherwise)
- Security headers (CSP, HSTS, frame deny, nosniff) — set at Cloudflare edge via
  Hub `bin/rails cloudflare:static_security_headers` (Pages cannot set them)
- `contact.html` + `contact.js` — form UI → Hub `/webhooks/contact` on `api.josh.menu`
- `chat/index.html` — J chat signup (no card), linked from the homepage systems section, FAQ, and footer. Posts to Hub `/webhooks/chat/signups`, then shows where to paste the widget script and the homepage verification tag. Owners can copy a private inbox link. New links use `#inbox=` and existing `?token=` links still open. A verified inbox opens with setup folded. Select a visitor to read the conversation, load earlier messages, and reply. A transcript request that fails can be retried in place, including an earlier page. Drafts stay with their visitor when you switch during the same visit. Inbox refresh pauses while the tab is hidden. The preview, confirmations, and new messages respect `prefers-reduced-motion`.
- `chat.js` — concierge chat widget → Hub `/webhooks/chat` (polling). Public (`BETA_GATE = false`). `[data-open-chat]` anywhere opens the panel (used by Systems CTA). Per-message cap is ~100k words (`MAX_LEN` / Hub `ChatMessage::MAX_BODY`) so pasted transcripts aren’t rejected.
- `style.css` / `studio.css` — keep `studio.css` a copy of `style.css`. Design tokens are the `:root` block at the top; the visual direction they encode is documented in [`AGENTS.md`](../AGENTS.md) § Design language. No film-grain overlay (read as monitor smudge); atmosphere is cursor light + lander demo.
- `script.js` — reveals (hero + section-head cascades), work-rail scroll/dots/drag (prev/next wrap at ends; drag scrollLeft clamped; `overscroll-behavior-x: contain` so trackpads can’t rubber-band into a blank tail), page-wide cursor light, parallax on `[data-parallax]` (work rail if present). Hero lander demo is CSS-only keyframes in `style.css`. Motion extras: nav/footer sliding underlines, approach/process stagger, process-num scale, button press, white→emerald heading hover — all under `prefers-reduced-motion`
- `scripts/verify-live.mjs` — pre-flight sweep (desktop/mobile/reduced-motion; surname, overflow, JS errors). Pass a local origin to run it before pushing; the `api.josh.menu` assertions are skipped off the live origin
- `scripts/audit-a11y.mjs` (`npm run audit-a11y`) — axe-core contrast/ARIA sweep of the sales pages (+ live `contracts.josh.menu`). Injects local `axe-core` so production CSP does not block the run. Exit 1 on serious/critical.
- `images/work/*.jpg` — manual Playwright captures (`npm run capture-work`)
- `images/samples/*.jpg` — tall full-page captures for sample-card scroll
  previews (`npm run capture-samples` against a local server)
- `AGENTS.md` — agent routing + shipping rules
- `scripts/rebrand.py` — one-shot record of the 2026-07-29 joshbubis.com → josh.menu
  conversion. Safe to delete once the site settles.

Work-rail panels use flat "plate" labels (JM maker's mark + domain) instead of
browser chrome; screenshots stay clickable through `.work-shot-link`. The
`.jm-mark` chip (black field, bone border, emerald J, bone M — quiet, no glow
stack) is the brand mark; reuse it rather than inventing new label motifs.
Share previews use a lean `images/og.jpg` (`npm run render-og` after editing
`og/card.html`). Keep the JPEG ~1200×630 at 1× so iMessage/Slack load fast.
Hero pitch: outcome-first (“look the part / run like you mean it”) with the
**stack** in the subhead; Kitchen section before sample plates; Work rail
proves shipped product. On phones (≤720px): hamburger full-screen nav, stacked
hero CTAs, chat as an icon chip + bottom sheet — not a wrapped desktop nav.

**Pricing copy caution:** don’t promise blanket “no monthly fees.” Focused
landers are usually one-time + handoff to hosting the client controls
(Cloudflare Pages free tier is the common path). Ongoing care, Josh-hosted
periods, or larger systems may be monthly — only when written into the
agreement. Prefer “not a website-builder subscription” / “optional care if
we agree” over absolute no-fees language.

### SEO (keep honest)

- Homepage title/description/JSON-LD target **systems + sites** (chat, booking,
  intake, payments, landers/handoff) — not generic “web design agency” spam.
- Visible `#faq` + matching `FAQPage` schema; answers must stay aligned with
  the pricing caution above.
- `sitemap.xml` lists crawl-worthy URLs (`/`, `/samples/`). Contact is
  `noindex`; individual sample demos are `noindex,follow` so fictional
  businesses don’t rank as real firms. `/menu/` is draft (pricing + plates),
  `noindex`, and off the homepage/nav until Josh promotes it.
- Surname never appears in public markup (verify-live checks).
- `/.well-known/josh` is a static Joshternet participation file (`{"version": 1}` only). It does not declare Josh identity, load a script, or call joshternet.org. Do not add their embed (`joshternet-button.js`) or any other remote script to this site.

### Backend endpoints

Both public endpoints live on `api.josh.menu`, which is the same Hub app behind the
same Cloudflare Tunnel — it exists so this site never names `hub.joshbubis.com` in
its page source. Hub 404s everything on that hostname except `/webhooks/*`.

| Endpoint | Purpose |
|---|---|
| `GET /webhooks/contact/site_config` | Turnstile sitekey for this origin (widgets are domain-scoped) |
| `POST /webhooks/contact` | Contact form → email + Lead record |
| `POST /webhooks/chat` | Concierge chat turns |

Hero live signal is four green dots only (no Hub status/uptime fetch).

### Boundaries

| Concern | Folder |
|---|---|
| This marketing UI | `/Users/jbair/Projects/josh.menu` |
| Contact verify, SES, Vault, Studio | `/Users/jbair/Projects/hub` |
| Résumé site | `/Users/jbair/Projects/joshbubis.com` |
| Product apps | Their own folders |

### Deploy

Push `main` → GitHub Pages. Bump `?v=` on CSS/JS/images when shipping so visitors
are not stuck on stale assets.

/**
 * First-frame cover for the MOSS / 550W boot sequence.
 *
 * Why this exists at all: DSH draws its own boot card ("HARNESS / Loading
 * plugins…") from the shell kernel before any client plugin is materialised, so
 * an overlay that only paints from the client half always leaves that card on
 * screen for a few hundred milliseconds — at any z-index, because it is not a
 * stacking-order problem, it is a timing problem. `dsh-550c-boot` documents the
 * same measurement on this machine: card at ~67 ms, plugin bundle evaluated at
 * ~338 ms.
 *
 * The one surface that exists earlier than the shell is the served document, and
 * DSH exposes it: `webserver/index-inject` collects a table of rows which
 * `renderIndexInjections()` splices into index.html right after `<head>` (styles
 * always head-side, `script` rows by `placement`). A style row plus one small
 * synchronous script row is therefore on the glass while the document is still
 * parsing, and the native card is never visible in the first place.
 *
 * The cover then hands over to the real overlay, which is the same colour, so
 * the handoff cannot be seen:
 *
 *   `window.__mossBootFirstFrame.end()`  called by the client half once its
 *                                       shadow root has painted;
 *   card watch                           the boot card vanishing means the app
 *                                       mounted, so the cover has no reason to
 *                                       stay;
 *   `FIRST_FRAME_MAX_MS`                 hard ceiling — a client bundle that
 *                                       fails to load must never leave a black
 *                                       window behind.
 *
 * Kept in sync with the client half: `STORE_KEY` / `archive` default (dark fill)
 * live in `build/parts/70-host.js`, `FILL_DARK` / `FILL_LIGHT` are the same two
 * colours, and the z-index sits one below the overlay's 2147483647.
 */

/** Same key the client half reads and writes (`STORE_KEY`). */
export const STORE_KEY = 'moss-boot:settings'

/** `window` handshake global the client half calls. */
export const FIRST_FRAME_GLOBAL = '__mossBootFirstFrame'

/** Painted under the overlay's own fill so the handoff is invisible. */
export const FILL_DARK = '#04050a'
export const FILL_LIGHT = '#f3f0e8'

/** Absolute ceiling (ms): past this the cover yields to whatever is on the page. */
export const FIRST_FRAME_MAX_MS = 12000

/** One below the overlay host's 2147483647. */
export const FIRST_FRAME_Z = 2147482000

/**
 * The cover itself.
 *
 * `pointer-events: none` because the boot card it covers is not interactive
 * either, and because a cover that swallows clicks would look like a frozen
 * window. The two DSH tokens are set here for the same reason the client half
 * sets them: the Desktop preload measures them into `setTitleBarOverlay`, so the
 * native caption buttons are drawn in the boot colour instead of grey over the
 * animation. They are scoped to the `moss-first` class, so removing the class
 * restores whatever DSH had.
 */
export const FIRST_FRAME_CSS = [
  'html.moss-first::before{content:"";position:fixed;inset:0;',
  'background:var(--moss-first-fill,' + FILL_DARK + ');',
  'z-index:' + FIRST_FRAME_Z + ';pointer-events:none}',
  'html.moss-first{background:var(--moss-first-fill,' + FILL_DARK + ');',
  '--dsw-specific-sidebar-fill:var(--moss-first-fill,' + FILL_DARK + ');',
  '--dsw-alias-label-primary:var(--moss-first-fill,' + FILL_DARK + ')}',
].join('')

/**
 * Marker class, colour, handshake, card watch and ceiling.
 *
 * Deliberately tiny and synchronous: it runs while `<head>` is being parsed, so
 * the cover is applied before the first paint. ES5 only — it is inlined into the
 * document, not compiled by the build.
 *
 * The colour is read here, not by the client half, because the archive setting
 * is stored in localStorage and localStorage is already readable at `<head>`
 * time. A light cover over a dark boot (or the reverse) would flash for a frame.
 */
export const FIRST_FRAME_SCRIPT =
  '(function(){' +
  'var root=document.documentElement;' +
  'if(!root)return;' +
  'var fill=' + JSON.stringify(FILL_DARK) + ';' +
  'try{' +
  'var raw=window.localStorage.getItem(' + JSON.stringify(STORE_KEY) + ');' +
  'if(raw){var parsed=JSON.parse(raw);if(parsed&&parsed.archive===true)fill=' + JSON.stringify(FILL_LIGHT) + '}' +
  '}catch(error){}' +
  'try{root.style.setProperty("--moss-first-fill",fill)}catch(error){}' +
  'var watch=null;var ended=false;var seen=false;' +
  'var end=function(){' +
  'if(ended)return;ended=true;' +
  'if(watch!==null){try{window.clearInterval(watch)}catch(error){}watch=null}' +
  'try{root.classList.remove("moss-first")}catch(error){}' +
  '};' +
  'window.' + FIRST_FRAME_GLOBAL + '={end:end};' +
  'try{root.classList.add("moss-first")}catch(error){}' +
  'try{' +
  'watch=window.setInterval(function(){' +
  'var card=document.querySelector("[data-dsh-boot]");' +
  'if(card===null){if(seen)end();return}' +
  'seen=true;' +
  '},250);' +
  '}catch(error){}' +
  'try{window.setTimeout(end,' + String(FIRST_FRAME_MAX_MS) + ')}catch(error){}' +
  '})()'

/**
 * Contribute the cover to every index response.
 *
 * `webserver/index-inject` is a plain composition event, not an injected
 * service: a profile whose carrier does not emit it simply gets no cover (the
 * client half still covers the page from its own JS), and nothing throws. The
 * table is fresh per response, so this costs two rows only when a page is served.
 *
 * @param ctx - the Host plugin context.
 * @returns whether the hook was attached.
 */
export function installFirstFrame(ctx) {
  if (!ctx || typeof ctx.on !== 'function') return false
  try {
    ctx.on('webserver/index-inject', (table) => {
      if (!Array.isArray(table)) return
      table.push({ kind: 'style', text: FIRST_FRAME_CSS })
      table.push({ kind: 'script', placement: 'head', text: FIRST_FRAME_SCRIPT })
    })
    return true
  } catch (error) {
    console.warn('[moss-boot] first-frame cover was not attached', error)
    return false
  }
}

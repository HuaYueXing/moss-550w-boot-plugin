/**
 * Host half of the MOSS / 550W boot bundle.
 *
 * Two jobs a browser half cannot do for itself:
 *
 *   1. **Cover the native splash before it paints.** DSH's own boot card is drawn
 *      by the shell kernel before any client plugin runs, so the overlay alone
 *      always loses that race. `webserver/index-inject` lets this side splice a
 *      cover into the served index.html right after `<head>`, i.e. before the
 *      document has finished parsing. See `lib/first-frame.js`.
 *   2. Serve the soundtrack files and a diagnostic log sink under
 *      `/plugins/moss-550w-boot/*`. See `lib/routes.js`.
 */

import { installFirstFrame } from './lib/first-frame.js'
import { mountRoutes } from './lib/routes.js'

export function apply(ctx) {
  /* 首帧封面先装：它决定原生启动卡片会不会被看见，失败也只是少一层封面 */
  const covered = installFirstFrame(ctx)
  if (!covered) {
    console.warn('[moss-boot] first-frame cover unavailable; the overlay will cover the page from its own JS only')
  }

  const mounted = mountRoutes(ctx, {
    info: (line) => console.log(line),
    warn: (line) => console.warn(line),
  })
  if (!mounted) {
    console.warn('[moss-boot] boot routes were not mounted; the sequence runs without its soundtrack')
  }
}

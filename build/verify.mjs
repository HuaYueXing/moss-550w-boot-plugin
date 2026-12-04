/**
 * Static checks over the generated `client.js` and the host half beside it.
 *
 * There is no browser and no second DSH process here, so these assertions stand
 * in for the parts that can be proven from the files themselves: the preview's
 * control bar is really gone, the CSS is really scoped, every engine element
 * lookup resolves against the generated markup, the soundtrack is served by the
 * host route, the settings section takes its text from the plugin's own locale
 * binding, and the overlay can only ever exist once per document.
 *
 * Run: node build/verify.mjs
 */
import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const pkgDir = resolve(here, '..')
const src = readFileSync(join(pkgDir, 'client.js'), 'utf8')

let failures = 0
function check(label, ok, detail) {
  console.log((ok ? 'PASS  ' : 'FAIL  ') + label + (ok || detail === undefined ? '' : ' -> ' + detail))
  if (!ok) failures += 1
}

function jsonConst(name) {
  const match = src.match(new RegExp('const ' + name + ' = ("(?:[^"\\\\]|\\\\.)*");'))
  if (match === null) throw new Error('missing const ' + name)
  return JSON.parse(match[1])
}

const css = jsonConst('MOSS_CSS')
const markup = jsonConst('MOSS_MARKUP')
const bgm = jsonConst('MOSS_AUDIO_BGM')
const vo = jsonConst('MOSS_AUDIO_VO')

/* --- the preview's control console must not reach the plugin ---------------- */
check('css has no :root rule', !css.includes(':root'))
check('css has no body selector', !/(^|[\s,}])body[\s,{.:]/m.test(css))
check('css has no control-console rules', !/#controls|#btnReplay|#btnFail|#btnTheme|#btnRM|#btnSound|soundNudge/.test(css))
check('markup has no control toolbar', !markup.includes('id="controls"') && !markup.includes('REPLAY'))
check('fail note drops the replay hint', markup.includes('<div class="fail-note">MOSS OVERRIDE ACTIVE</div>'))

/* --- scoping --------------------------------------------------------------- */
check('css scopes archive mode', css.includes('.moss-scope.archive'))
check('css scopes reduced motion', css.includes('.moss-scope.rm'))
check('css scopes the wrapper geometry', css.includes('position: fixed; inset: 0; overflow: hidden'))

/* --- markup / engine agreement --------------------------------------------- */
check('audio elements ship without src', markup.includes('<audio id="bgmAudio" preload="auto"></audio>') &&
  markup.includes('<audio id="voReport" preload="auto"></audio>'))
const ids = new Set([...src.matchAll(/doc\.getElementById\('([^']+)'\)/g)].map(m => m[1]))
const missing = [...ids].filter(id => !markup.includes('id="' + id + '"'))
check(`all ${ids.size} engine element ids exist in the markup`, missing.length === 0, missing.join(', '))

/* --- engine guards --------------------------------------------------------- */
const bodyStart = src.indexOf('var stage = doc.getElementById')
const bodyEnd = src.indexOf('function scheduleBg')
const engine = src.slice(bodyStart, bodyEnd)
check('engine body exists', bodyStart > 0 && bodyEnd > bodyStart)
check('engine reaches the DOM only through the shim', !/document\.[A-Za-z]/.test(engine) && !/\bdocument\b/.test(engine))
check('background loop runs at full frame rate through one cancellable handle',
  src.match(/requestAnimationFrame\(bgFrame\)/g)?.length === 1 &&
  src.match(/renderBg\(now\);/g)?.length === 1 &&
  !src.includes('BG_FRAME_MS') && !src.includes('bgNext') &&
  src.includes('if (bgStopped || bgRaf) return;'))
/* 用户明确要求还原：画布像素密度回到预览页原样（dpr 上限 2），不为了帧率降像素。 */
check('background canvas keeps the preview pixel density (2x cap, user-requested revert)',
  src.includes('Math.min(window.devicePixelRatio || 1, 2)') &&
  !src.includes('Math.min(window.devicePixelRatio || 1, 1.5)'))
check('soundtrack priming is inert, so no stray document listeners', !src.includes('tryPlay') &&
  /function primeAudio\(\) \{\n\s*audioPrimed = true;\n\s*\}/.test(src))
check('autoplay rejection is reported instead of swallowed', src.includes("console.warn('[moss-boot] autoplay blocked"))

/* --- soundtrack ------------------------------------------------------------ */
const inline = bgm !== '' || vo !== ''
if (inline) {
  check('boot score is embedded as a wav data url', bgm.startsWith('data:audio/wav;base64,') && bgm.length > 1000000,
    String(bgm.length))
  check('voice line is embedded as a wav data url', vo.startsWith('data:audio/wav;base64,') && vo.length > 100000,
    String(vo.length))
} else {
  check('soundtrack is fetched from the host route', src.includes("'/plugins/moss-550w-boot/audio/' + file") &&
    src.includes("trackUrl('bgm.wav', MOSS_AUDIO_BGM)") && src.includes("trackUrl('vo.wav', MOSS_AUDIO_VO)"))
  check('client bundle stays small without inline audio', Buffer.byteLength(src) < 400 * 1024,
    String(Buffer.byteLength(src)))
}
check('audio load failure is reported, not silent', src.includes("bgmAudio.addEventListener('error'") &&
  src.includes("reportDiag('audio-error'"))

/* --- one overlay per document ---------------------------------------------- */
check('overlay registry lives on window (survives a second module instance)',
  src.includes('window.__mossBoot550w'))
check('a second apply adopts the live overlay instead of mounting another',
  src.includes("reportDiag('duplicate-apply'") &&
  src.includes('function adoptEntry(entry, why)') &&
  src.includes("return adoptEntry(live, 'registry')") &&
  src.includes("return adoptEntry(found, 'dom')"))
check('leftover overlay nodes are hard-stopped, not just detached from the DOM',
  src.includes('function hardStopNode(node, reason)') &&
  src.includes('players[i].pause();') &&
  src.includes("reportDiag('stray-killed'"))
check('release reports and silences before it dismantles anything', (() => {
  const at = src.indexOf('function releaseEntry(entry, fade, reason)')
  if (at < 0) return false
  const body = src.slice(at, at + 2400)
  const relay = body.indexOf("reportDiag('release'")
  const silence = body.indexOf('entry.api.silence()')
  const destroy = body.indexOf('entry.api.destroy()')
  return relay > 0 && silence > relay && destroy > silence
})())
check('overlay host is opaque so the native splash is covered on first paint',
  src.includes("background:' + fill + '") && src.includes("'position:fixed;inset:0;z-index:' + OVERLAY_Z"))
check('overlay is re-attached if the app detaches it',
  src.includes('function rehost(entry, why)') && src.includes("reportDiag('rehost'") &&
  src.includes('function watchPlacement(entry)'))
check('overlay reports what it actually painted',
  src.includes('function probeOverlay(entry)') && src.includes("reportDiag('probe'"))
check('a disposed context only releases the overlay it owns',
  src.includes('held.owner === token.owner') && src.includes('entry.owner == null'))
check('the sequence can be skipped by click or any key, like dsh-550c-boot',
  src.includes('function armSkip') && src.includes('function disarmSkip') &&
  src.includes("host.addEventListener('pointerdown', skipListener)") &&
  src.includes("doc.addEventListener('keydown', skipListener, true)") &&
  src.includes("finish('skip')"))
check('the skip listeners are only armed while the sequence plays',
  src.includes('armSkip();\n      play();') &&
  src.includes('disarmSkip();\n        haltPlayback();') &&
  !/\badEventListener\(\s*'(pointerdown|keydown)'\s*,\s*[^)]*\)\s*;?\s*\n\s*[^ad]/.test(src))
check('the skip path never swallows the key from the page (no preventDefault in the skip block)',
  (() => {
    const start = src.indexOf('function armSkip')
    const end = src.indexOf('function disarmSkip')
    return start >= 0 && end > start && !src.slice(start, end).includes('preventDefault')
  })())
check('the overlay neither claims nor redirects pointer input', !src.includes('-webkit-app-region'))
check('a failed boot hands the page back instead of blocking it forever',
  src.includes('FAIL_LINGER_MS') && src.includes("releaseEntry(entry, true, 'fail')") &&
  src.includes("releaseEntry(entry, true, 'fail-dismiss')"))

/* --- native caption buttons during playback -------------------------------- */
check('caption glyphs are painted in the boot colour while playing',
  src.includes('function hideDesktopChrome') &&
  src.includes("'--dsw-alias-label-primary', '--dsw-specific-sidebar-fill'"))
check('caption colours are always restored', src.includes('entry.restoreChrome') &&
  src.includes('window.setTimeout(restore, 20000)'))
/* 皮肤（dsh-550c-skin）把令牌梯子写在 body 上、并且读它自己的 --c-* 强调色，
   只在根上改两个令牌会被盖掉，三个字形会中途浮出来——所以还有一条打在同一节点上的
   !important 规则，且必须比皮肤那条特异性更高（三个属性选择器 vs 两个）。 */
check('the caption override also beats a theme that re-ladders the tokens',
  src.includes('body > span[style*="--dsw-specific-sidebar-fill"]') &&
  src.includes('html[data-550c][data-550c]') &&
  src.includes('!important') &&
  src.includes('chromeStyle.parentNode.removeChild(chromeStyle)'))
check('the caption override leaves the skin\'s own accent alone',
  !src.includes("'--c-amber'") && !src.includes("'--c-bg-win'"))

/* --- diagnostics ----------------------------------------------------------- */
check('diagnostic beacon targets the host route',
  src.includes("'/plugins/moss-550w-boot/api/diag'") && src.includes('function reportDiag'))

/* --- settings section ------------------------------------------------------ */
check('settings section takes its text from the locale binding, not props',
  src.includes('function createSettingsSection(t)') &&
  !src.includes('var t = props'))
check('the same switches are reachable from the settings page and the plugin page',
  src.includes("surface('settings.section'") && src.includes("surface('plugins.bundle.config'") &&
  src.includes("key: PKG_NAME"))
check('settings rows are the four switches the requirement asks for',
  src.includes("row('archive'") && src.includes("row('reducedMotion'") &&
  src.includes("row('sound'") && src.includes("row('voice'"))
check('the settings panel offers a preview of the boot screen',
  src.includes("'previewTitle'") && src.includes("'/plugins/moss-550w-boot/preview'") &&
  src.includes('function mountPreview') && src.includes('moss-preview-overlay'))
check('the voice switch can be turned off on its own (BGM keeps playing)',
  src.includes('opts.voice !== false') &&
  src.includes('voReport.play = function () { return Promise.resolve(); }') &&
  src.includes("voice: settings.voice"))
check('the voice switch is stored alongside the other switches',
  src.includes('voice: DEFAULTS.voice') &&
  src.includes('voice: next.voice !== false'))
check('the preview row matches the switch rows above it',
  src.includes("className: 'mp-preview-row'") && src.includes("className: 'mp-preview-action'") &&
  src.includes("className: 'mp-row-text'"))
check('the settings section is labelled MOSS',
  src.includes("nav: 'MOSS'") && !src.includes("nav: 'MOSS 启动画面'"))
check('the preview overlay is dismissible and tears the iframe down',
  src.includes('moss-preview-close') && src.includes('overlay.parentNode.removeChild(overlay)'))

/* --- module shape ---------------------------------------------------------- */
check('module id matches the package name', src.includes("id: '@local/moss-550w-boot'"))
check('classic script bundle (no import statements)', !/^\s*import\s/m.test(src))
check('host half declares the slot and locale injections', src.includes("inject: ['slots', 'locale']"))
check('settings registration is owned by an effect', src.includes('ctx.slots.register(options,') &&
  src.includes("'moss-boot: settings surface'"))
check('each apply step is isolated so one failure cannot abort the boot',
  src.includes('function guard(label, run)') && src.includes("reportDiag('apply-error'"))

/* --- host half ------------------------------------------------------------- */
const routes = join(pkgDir, 'lib', 'routes.js')
check('host half registers a webServer prefix route', readFileSync(routes, 'utf8').includes("kind: 'prefix'") &&
  readFileSync(routes, 'utf8').includes("path: ROUTE_PREFIX"))
check('host half serves the preview page the settings panel opens',
  readFileSync(routes, 'utf8').includes("path === '/preview'") &&
  readFileSync(routes, 'utf8').includes("'../preview/moss-550w-boot.html'"))
const previewPage = join(pkgDir, 'preview', 'moss-550w-boot.html')
check('the shipped preview page exists and is self-contained',
  existsSync(previewPage) &&
  readFileSync(previewPage, 'utf8').includes('/plugins/moss-550w-boot/audio/bgm.wav') &&
  readFileSync(previewPage, 'utf8').includes('/plugins/moss-550w-boot/audio/vo_report.wav') &&
  !readFileSync(previewPage, 'utf8').includes('src="audio/'))
/* 第一版预览页是用 PowerShell 复制的：无 BOM 的源文件被按 GBK 解码再写成 UTF-8，
   整份中文都成了乱码（550W · MOSS → 550W 路 MOSS）。标题里的间隔号正是最先坏掉
   的那个字符，所以拿它当锚点——任何编码事故都会在这里现形。 */
check('the shipped preview page survived the copy without encoding damage',
  readFileSync(previewPage, 'utf8').includes('550W · MOSS Quantum Optical Core') &&
  !/路 MOSS|銆|鐢/.test(readFileSync(previewPage, 'utf8')))

/* 首帧封面：原生启动卡片由壳在插件跑起来之前画，客户端插件只靠自己永远慢半拍。
   必须走 webserver/index-inject 在 <head> 后插一行 style + 一行同步 script。 */
const firstFrame = readFileSync(join(pkgDir, 'lib', 'first-frame.js'), 'utf8')
const hostEntry = readFileSync(join(pkgDir, 'index.js'), 'utf8')
check('host half contributes an index-layer cover, not just a client overlay',
  firstFrame.includes("ctx.on('webserver/index-inject'") &&
  firstFrame.includes("kind: 'style'") &&
  firstFrame.includes("kind: 'script', placement: 'head'") &&
  hostEntry.includes('installFirstFrame(ctx)'))
check('the cover paints under the overlay and never swallows input',
  firstFrame.includes(String(2147482000)) && firstFrame.includes('pointer-events:none') &&
  src.includes(String(2147483647)))
check('the cover matches the configured fill, so the handoff cannot flash',
  firstFrame.includes('--moss-first-fill') && firstFrame.includes("'moss-boot:settings'") &&
  firstFrame.includes('#f3f0e8') && firstFrame.includes('#04050a'))
check('the cover cannot outlive a client bundle that fails to load',
  firstFrame.includes('FIRST_FRAME_MAX_MS = 12000') && firstFrame.includes('[data-dsh-boot]') &&
  firstFrame.includes('__mossBootFirstFrame'))
check('the client retires the cover once the overlay has painted',
  src.includes('function releaseFirstFrame') && src.includes('window.__mossBootFirstFrame') &&
  src.includes("releaseFirstFrame('mounted')"))
for (const file of ['bgm.wav', 'vo_report.wav']) {
  const path = join(pkgDir, 'assets', file)
  check('asset present: ' + file, existsSync(path) && statSync(path).size > 100000)
}
check('package no longer injects the settings bundle',
  !readFileSync(join(pkgDir, 'package.json'), 'utf8').includes('dsh-client-ui-settings-general'))

console.log('')
console.log(failures === 0 ? 'all checks passed' : failures + ' check(s) failed')
process.exit(failures === 0 ? 0 : 1)

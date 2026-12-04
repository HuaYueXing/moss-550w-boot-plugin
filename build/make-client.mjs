/**
 * Builds `client.js` for the MOSS / 550W boot bundle.
 *
 * The animation itself is not re-authored here: this script lifts the CSS, the
 * markup and the engine straight out of the approved preview
 * (`moss-550w-boot-preview/moss-550w-boot.html`) and applies only the edits the
 * plugin needs:
 *
 *   1. CSS is scoped for a Shadow DOM host (`:root`/`body` -> `.moss-scope`,
 *      `body.archive` -> `.moss-scope.archive`, ...) and the `#controls`
 *      console is dropped (the settings page owns those switches now).
 *   2. Markup loses the `#controls` toolbar, gains no audio URLs (the bundle
 *      owns them), and the fail note loses the "PRESS [▶ REPLAY]" hint.
 *   3. The engine is wrapped in `mountMossBoot(host, options)`: `document` is
 *      routed through a small shim so every lookup stays inside the shadow
 *      root, the DOMContentLoaded wrapper is dropped, and the bottom control
 *      wiring is replaced by the plugin adapter (skip / fail / natural end).
 *
 *   4. One measurement that only matters inside DSH is trimmed: the soundtrack
 *      is served by the Host half (`lib/routes.js`) instead of riding along as
 *      base64 — 2.4 MiB of data URLs made the module land late enough to leave
 *      the native splash on screen for a beat. Everything else runs exactly as
 *      the preview does, at full frame rate and 2x pixel density; the startup
 *      CPU cost was two stacked overlays, not the frame rate.
 *
 * Run: node build/make-client.mjs
 *      node build/make-client.mjs --inline-audio   (fallback: embed both WAVs,
 *      for a deployment where the Host route cannot be reached)
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const pkgDir = resolve(here, '..')
const workspace = resolve(pkgDir, '..')
const previewDir = join(workspace, 'moss-550w-boot-preview')
const previewFile = join(previewDir, 'moss-550w-boot.html')
const partsDir = join(here, 'parts')

const html = readFileSync(previewFile, 'utf8')
const part = name => readFileSync(join(partsDir, name), 'utf8')
const inlineAudio = process.argv.includes('--inline-audio')

function fail(message) {
  console.error('[make-client] ' + message)
  process.exit(1)
}

function cut(text, startMarker, endMarker, label) {
  const i = text.indexOf(startMarker)
  if (i < 0) fail('missing start marker for ' + label)
  const j = text.indexOf(endMarker, i)
  if (j < 0) fail('missing end marker for ' + label)
  return text.slice(0, i) + text.slice(j + endMarker.length)
}

function replaceOnce(text, from, to, label) {
  if (!text.includes(from)) fail('missing ' + label)
  return text.replace(from, to)
}

/* ------------------------------------------------------------------ CSS --- */

const styleMatch = html.match(/<style>([\s\S]*?)<\/style>/)
if (styleMatch === null) fail('no <style> block in the preview')
let css = styleMatch[1]

// The bottom console is gone: drop its rule block, its keyframes, and the
// responsive tweaks that only existed to keep the buttons reachable.
css = cut(
  css,
  '  /* 底部控制台 */',
  '    50% { color: var(--core); box-shadow: 0 0 10px rgba(255, 36, 36, 0.35); }\n  }\n',
  '#controls rule block',
)
css = cut(
  css,
  '    /* 控件换行居中，保证每个按钮都完整可达 */\n',
  '    #controls button { font-size: 10.5px; padding: 5px 8px; }\n',
  '#controls narrow-screen block',
)
css = css
  .split('\n')
  .filter(line => !/^\s*(#controls\b|body\.archive #controls|#btnSound)/.test(line))
  .join('\n')

// Scope the sheet to the shadow wrapper.
css = css.replace(/:root\s*\{/, '.moss-scope {')
css = css.replace(/body\.archive/g, '.moss-scope.archive')
css = css.replace(/body\.rm/g, '.moss-scope.rm')
css = css.replace(/body\.instant-seek/g, '.moss-scope.instant-seek')
css = replaceOnce(css, 'html, body {', '.moss-scope {', 'html, body rule')

if (/#controls|#btnReplay|#btnFail|#btnTheme|#btnRM|#btnSound|soundNudge/.test(css)) {
  fail('control-console CSS survived the purge')
}
if (/(^|[\s,}])body[\s,{.:]/m.test(css)) fail('a `body` selector survived scoping')
if (css.includes(':root')) fail('`:root` survived scoping')

// Guarantee the wrapper's geometry regardless of the host box.
css += `
  /* 插件宿主：铺满视口，且不给 fixed 子元素制造新的包含块 */
  .moss-scope {
    position: fixed; inset: 0; overflow: hidden;
    background: var(--bg); color: var(--ink-1); font-family: var(--mono);
  }
`
css = css.replace(/\n{3,}/g, '\n\n')

/* --------------------------------------------------------------- markup --- */

const bodyStart = html.indexOf('<body>')
const scriptStart = html.indexOf('<script>')
if (bodyStart < 0 || scriptStart < 0) fail('no <body>/<script> in the preview')
let markup = html.slice(bodyStart + '<body>'.length, scriptStart).trim()

markup = cut(
  markup,
  '  <div id="controls" role="toolbar" aria-label="Boot controls">',
  '  </div>\n',
  '#controls toolbar markup',
)
markup = replaceOnce(
  markup,
  '<audio id="bgmAudio" src="audio/bgm.wav" preload="auto"></audio>',
  '<audio id="bgmAudio" preload="auto"></audio>',
  'bgm audio tag',
)
markup = replaceOnce(
  markup,
  '<audio id="voReport" src="audio/vo_report.wav?v=6" preload="auto"></audio>',
  '<audio id="voReport" preload="auto"></audio>',
  'voice audio tag',
)
// The fail card keeps its identity line; the replay hint has no control to
// press in the plugin, so that half of the line goes away.
markup = replaceOnce(
  markup,
  '<div class="fail-note">MOSS OVERRIDE ACTIVE · PRESS [▶ REPLAY] TO IGNITE AGAIN</div>',
  '<div class="fail-note">MOSS OVERRIDE ACTIVE</div>',
  'fail note',
)
if (markup.includes('REPLAY')) fail('a REPLAY reference survived the markup edit')

/* --------------------------------------------------------------- script --- */

let script = html.slice(scriptStart + '<script>'.length, html.indexOf('</script>'))

script = replaceOnce(script, "window.addEventListener('DOMContentLoaded', function() {", '', 'DOMContentLoaded wrapper')
script = script.replace(/^\s*'use strict';\s*/, '')
script = replaceOnce(
  script,
  "var urlParams = new URLSearchParams(window.location.search);",
  "var urlParams = new URLSearchParams('');",
  'url param surface',
)

// Everything from the console wiring on is plugin territory.
script = script.slice(0, script.indexOf("  btnReplay.addEventListener('click', function() {"))
if (script === '') fail('console wiring marker not found')
script = script.replace(/\}\);\s*$/, '')

// Keep the engine inside the shadow root: every document lookup goes through
// the shim, while element/event factories stay on the real document.
script = script.replace(/\bdocument\./g, 'doc.')

for (const id of ['btnReplay', 'btnFail', 'btnTheme', 'btnRM', 'btnSound']) {
  script = replaceOnce(script, `var ${id} = doc.getElementById('${id}');`, `var ${id} = ctlStub();`, id + ' stub')
}

// The background canvas loop has to be interruptible at teardown.
script = script.split('requestAnimationFrame(renderBg);').join('scheduleBg();')

// 背景画布像素密度：保持预览页原样（dpr 上限 2）。
// 曾试过降到 1.5x（实测能显著提高帧率），但用户明确要求还原——"占用高就占用高"，
// 不要为了性能牺牲观感。这条不要再改，除非用户重新要求。

// The preview unlocks a blocked soundtrack on the user's first gesture. The
// plugin has no skip and no gesture at all, so that priming path can never help:
// it is replaced by an inert stub, and the real autoplay rejection is reported
// instead of being swallowed.
const primed = script.replace(
  /  function primeAudio\(\) \{[\s\S]*?\n  \}\n/,
  '  /* 插件里第一次指针/按键手势就是"跳过并进入页面"，补播逻辑不可能既生效\n' +
  '     又不违反"进入页面必须静音"，所以这里不再挂任何监听。 */\n' +
  '  function primeAudio() {\n    audioPrimed = true;\n  }\n',
)
if (primed === script || primed.includes('tryPlay') || !primed.includes('audioPrimed = true;')) {
  fail('primeAudio could not be neutralised')
}
script = primed
script = replaceOnce(
  script,
  '    bgmAudio.currentTime = 0;\n    bgmAudio.play().catch(function() {});',
  '    bgmAudio.currentTime = 0;\n    bgmAudio.play().catch(function (error) {\n' +
  '      /* 浏览器策略拦下自动播放时无手势可用：如实记录，不假装还能补播 */\n' +
  "      console.warn('[moss-boot] autoplay blocked, the boot score stays silent', error);\n" +
  '    });',
  'autoplay rejection log',
)

if (/\bdocument\.(getElementById|querySelector|body|documentElement|addEventListener)/.test(script)) {
  fail('an unscoped document lookup survived the shim rewrite')
}
if (/requestAnimationFrame\(renderBg\)/.test(script)) fail('unguarded background loop kept alive')

// Every id the engine asks for must exist in the markup we generated.
const wanted = new Set()
for (const m of script.matchAll(/doc\.getElementById\('([^']+)'\)/g)) wanted.add(m[1])
for (const id of wanted) {
  if (!markup.includes(`id="${id}"`)) fail(`engine looks up #${id}, which the markup does not have`)
}

/* ---------------------------------------------------------------- audio --- */

const b64 = file => readFileSync(file).toString('base64')
/* Default: the Host half serves both tracks, so the module stays small. The
   flag exists for the case where that route is unreachable. */
const bgmUrl = inlineAudio ? 'data:audio/wav;base64,' + b64(join(previewDir, 'audio', 'bgm.wav')) : ''
const voUrl = inlineAudio ? 'data:audio/wav;base64,' + b64(join(previewDir, 'audio', 'vo_report.wav')) : ''

/* --------------------------------------------------------------- output --- */

const out = [
  part('01-prologue.js'),
  '    const MOSS_CSS = ' + JSON.stringify(css) + ';\n',
  '    const MOSS_MARKUP = ' + JSON.stringify(markup) + ';\n',
  '    const MOSS_AUDIO_BGM = ' + JSON.stringify(bgmUrl) + ';\n',
  '    const MOSS_AUDIO_VO = ' + JSON.stringify(voUrl) + ';\n\n',
  part('40-engine-pre.js'),
  script.trim() + '\n\n',
  part('60-engine-post.js'),
  part('70-host.js'),
  part('80-settings.js'),
  part('90-epilogue.js'),
].join('')

const target = join(pkgDir, 'client.js')
writeFileSync(target, out, 'utf8')

const kb = n => (n / 1024).toFixed(1) + ' KiB'
console.log('client.js written: ' + kb(Buffer.byteLength(out)))
console.log('  css    ' + kb(css.length))
console.log('  markup ' + kb(markup.length))
console.log('  audio  ' + (inlineAudio ? kb(bgmUrl.length + voUrl.length) + ' inline' : 'served by the host half'))
console.log('  engine ' + kb(script.length))

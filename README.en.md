<div align="center">

<img src="icon.svg" width="96" height="96" alt="MOSS boot screen icon">

# MOSS / 550W Boot Animation

Replaces DeepSeek Harness's native startup splash with the 550W boot sequence from *The Wandering Earth*.

![version](https://img.shields.io/badge/version-1.1.0-brightgreen)
![DSH](https://img.shields.io/badge/DSH-0.2.2--rc.5-blue)
![platform](https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-lightgrey)
![license](https://img.shields.io/badge/license-All%20rights%20reserved-red)

**Author: 爱芳乃岁岁年年**

</div>

---

## What this is

A DSH (DeepSeek Harness) plugin.

## Features

| | |
| --- | --- |
| **Covers, never modifies** | Leaves DSH's own splash card alone; just paints an opaque overlay on top and removes it when the animation ends, leaving nothing behind |
| **Hides the window buttons while playing** | The native minimize / maximize / close glyphs are recolored to the boot background during playback — effectively invisible — and restored on exit |
| **Skippable** | A mouse click or any key ends it right there; the listeners exist only while the sequence plays and are removed on exit, so the page's own keys are never eaten. The failure card can be dismissed early too |
| **Sound always stops** | Every exit (natural end, skip, failure, hand-off) stops the score and voice line and locks them off |
| **FAIL STATE** | When DSH fails to load, a failure card takes over, lingers 9 seconds, then fades out so the real error is visible (a click or a key dismisses it early) |
| **Single instance** | Only one overlay per document; a duplicate load adopts the existing one instead of stacking a second (two overlays = the audio played twice) |
| **Preview from the panel** | One click in settings plays the boot screen right there — no restart needed to see it |
| **Stays in its lane** | No registry or system writes; settings live in `localStorage`, animation assets are served by the plugin's own Host route |

## Install

Package name `@local/moss-550w-boot` — a DSH **bundle** (`dsh.bundle.patch` + `cordis.patch.yml` + a Client half).

**1. Get the repository**

```powershell
git clone https://github.com/HuaYueXing/moss-550w-boot-plugin.git
```

**2. Install into a profile**

DSH plugins live in a profile (default `~/.dsh/profiles/desktop`). Two steps:

- Add a dependency in the profile's `package.json`:
  `"@local/moss-550w-boot": "link:F:/path/to/moss-550w-boot-plugin"` (local) or
  `"@local/moss-550w-boot": "github:HuaYueXing/moss-550w-boot-plugin"` (remote)
- Add `"@local/moss-550w-boot"` to the `dsh.profile.bundles` array in the same file

Then run `pnpm install` once in the profile directory so the dependency actually lands in `node_modules`.

You can also do it from the UI: **Plugin manager → Install bundle**, enter `github:HuaYueXing/moss-550w-boot-plugin`, and it performs both steps for you.

**3. Restart DSH**

The splash coverage comes from the Host half injecting a first-frame cover into `index.html`, which is assembled at process start — so **the whole app must restart**; refreshing the window is not enough.

**Uninstall**: remove the package name from `dsh.profile.bundles` and `dependencies`, run `pnpm install` once, restart. The plugin leaves nothing anywhere else.

## Settings

Four switches, reachable from two surfaces, reading and writing the same `localStorage` key (`moss-boot:settings`), **applied from the next launch**:

| Switch | Effect |
| --- | --- |
| **Archive mode** | Swaps deep space black for the warm paper palette of the 550W archive; the first-frame cover follows, so there is no black flash |
| **Reduced motion** | Drops jitter, sweeps and looping animation, keeps the static frames with no transitions |
| **Sound** | Off silences the whole sequence (score and voice alike) |
| **Voice line** | Mutes only the commander lines; the boot score keeps playing. No effect when sound is already off |

The two surfaces: **Settings → MOSS** (`settings.section` list slot, id `moss-boot`) and **Plugin manager → this plugin's config cell** (`plugins.bundle.config`). A failed write flips nothing and reports in-page.

**Preview**: a "Preview the boot screen" button at the bottom of the settings panel plays the whole sequence right there (about 9.4 s); press "Close preview" when done. It honours the current switches — a muted sound or voice line stays muted in the preview too, while the preview page's own console is still there for ad-hoc changes. It changes no switch and does not affect the next launch — click again to watch it again.

## Runtime requirements

- **DSH**: developed and verified on `0.2.2-rc.5`; relies on the bundle patch, the `settings.section` / `plugins.bundle.config` slots, and `webserver/index-inject`.
- **OS**: Windows / macOS / Linux. The window-button rule only applies on Windows (the shell's preload probe runs on `win32` only); elsewhere that code is inert.
- **Autoplay**: the DSH desktop shell's `autoplayPolicy` is `no-user-gesture-required`, so the boot score plays. In a plain browser that blocks autoplay the score is blocked; skipping is itself a click, but skipping ends the sequence, so the sound never gets a chance — the plugin reports that in `console.warn`.

## Layout

```
client.js             generated: CSS + markup + engine + adapter + settings UI (~141 KB, do not edit)
index.js              Host half entry: installs the first-frame cover + mounts routes
lib/first-frame.js    first-frame cover: one <style> + one synchronous <script> after <head>
lib/routes.js         /plugins/moss-550w-boot/*: two WAVs, the preview page, diagnostics, /api/ping
preview/moss-550w-boot.html   self-contained preview page (absolute audio paths, served by the Host route)
assets/bgm.wav        boot score
assets/vo_report.wav  commander voice line
cordis.patch.yml      bundle insert patch
locale/*.json         plugin title and description (zh + en)
icon.svg              plugin icon
build/make-client.mjs generator: extracts and rewrites CSS / markup / script from the preview
build/verify.mjs      static self-check
build/parts/*.js      hand-written: engine shell, plugin adapter, overlay lifecycle, settings UI
```

## Diagnostics

When a boot misbehaves, read the log:

```
%TEMP%\moss-boot-plugin\diag.log        (rotates to diag.log.1 past 512 KB)
```

Or fetch `GET /plugins/moss-550w-boot/api/diag` for the last 200 lines.

## Development

`client.js` is generated; editing it loses your work on the next build. Change behavior in `build/parts/*.js`, then:

```powershell
node build/make-client.mjs
node build/verify.mjs
```

## License and credits

**Author: 爱芳乃岁岁年年** · All rights reserved © 2026.

A fan work, unofficial and unconnected with DeepSeek or DeepSeek Harness, and not authorized by the rights holders of *The Wandering Earth*. Names, logotypes and related footage belong to their respective owners. **confirm their provenance and licensing before redistributing**.

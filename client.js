/* MOSS / 550W boot sequence for the DeepSeek Harness web client.
 *
 * The native splash (the "HARNESS / Loading plugins…" card) is covered by a
 * full-screen Shadow DOM overlay that plays the approved 550W animation while
 * the client boots. A click or any key press skips it, the soundtrack stops on
 * both exits, and a boot failure swaps in the FAIL STATE presentation.
 * The switches that used to live in the preview's bottom console now live under
 * Settings -> MOSS boot screen.
 *
 * GENERATED FILE - edit build/parts/*.js or the preview, then rebuild with
 * `node build/make-client.mjs`.
 */
window.__ModuleLoader__.load({
  id: '@local/moss-550w-boot',
  factory(require) {
    'use strict';
    const React = require('react');
    const h = React.createElement;

    const MOSS_CSS = "\n  .moss-scope {\n    --core: #ff2424;\n    --core-hot: #fff6f4;\n    --ink-logo: #f2f5fa;\n    --ink-1: #d4dce6;\n    --ink-2: #8a96a6;\n    --ink-3: #596370;\n    --line: rgba(255, 255, 255, 0.08);\n    --line-strong: rgba(255, 255, 255, 0.18);\n    --red-dim: rgba(255, 36, 36, 0.42);\n    --bg: #04050a;\n    --logo-glow: rgba(255, 36, 36, 0.42);\n    --logo-glow-hot: rgba(255, 96, 96, 0.95);\n    --ease-moss: cubic-bezier(0.22, 1, 0.36, 1);\n    --ease-snap: cubic-bezier(0.16, 1, 0.3, 1);\n    --mono: \"JetBrains Mono\", \"Cascadia Mono\", \"Consolas\", \"Microsoft YaHei UI\", \"PingFang SC\", monospace;\n    --display: \"Bahnschrift\", \"DIN Alternate\", \"Montserrat\", \"Microsoft YaHei UI\", \"PingFang SC\", sans-serif;\n  }\n\n  .moss-scope.archive {\n    --core: #b82525;\n    --core-hot: #ffffff;\n    --ink-logo: #26211f;\n    --ink-1: #2f2926;\n    --ink-2: #665a54;\n    --ink-3: #8f817b;\n    --line: rgba(54, 47, 44, 0.13);\n    --line-strong: rgba(54, 47, 44, 0.28);\n    --red-dim: rgba(184, 37, 37, 0.45);\n    --bg: #f3f0e8;\n    --logo-glow: rgba(184, 37, 37, 0.3);\n    --logo-glow-hot: rgba(184, 37, 37, 0.65);\n  }\n\n  * { margin: 0; padding: 0; box-sizing: border-box; }\n  .moss-scope {\n    height: 100%; overflow: hidden; background: var(--bg); color: var(--ink-1);\n    font-family: var(--mono); -webkit-font-smoothing: antialiased;\n    transition: background 0.45s ease, color 0.45s ease;\n  }\n\n  #vignette {\n    position: fixed; inset: 0; pointer-events: none; z-index: 1;\n    background: radial-gradient(circle at 50% 48%, transparent 32%, rgba(0, 0, 0, 0.58) 100%);\n    transition: opacity 0.45s ease;\n  }\n  .moss-scope.archive #vignette {\n    background: radial-gradient(circle at 50% 48%, transparent 45%, rgba(160, 148, 134, 0.16) 100%);\n  }\n\n  #gridAxes {\n    position: fixed; inset: 0; pointer-events: none; z-index: 1; opacity: 0.42;\n    background-image:\n      linear-gradient(to right, transparent calc(50% - 0.5px), var(--line) 50%, transparent calc(50% + 0.5px)),\n      linear-gradient(to bottom, transparent calc(50% - 0.5px), var(--line) 50%, transparent calc(50% + 0.5px));\n  }\n\n  #bgCanvas {\n    position: fixed; inset: 0; width: 100%; height: 100%;\n    pointer-events: none; z-index: 2;\n  }\n\n  /* 四角取景框 */\n  #frame {\n    position: fixed; inset: 24px; pointer-events: none; z-index: 10;\n    transform: scale(1.03); opacity: 0;\n    animation: frameLock 0.85s var(--ease-moss) 0.08s forwards;\n  }\n  @keyframes frameLock { to { transform: scale(1); opacity: 1; } }\n  #frame i {\n    position: absolute; width: 18px; height: 18px;\n    border: 1px solid var(--red-dim); transition: border-color 0.4s;\n  }\n  #frame i:nth-child(1) { top: 0; left: 0; border-right: none; border-bottom: none; }\n  #frame i:nth-child(2) { top: 0; right: 0; border-left: none; border-bottom: none; }\n  #frame i:nth-child(3) { bottom: 0; left: 0; border-right: none; border-top: none; }\n  #frame i:nth-child(4) { bottom: 0; right: 0; border-left: none; border-top: none; }\n\n  .corner-tag {\n    position: absolute; font-size: 11px; letter-spacing: 0.15em; color: var(--ink-3);\n    opacity: 0; animation: fadeIn 0.8s ease 0.25s forwards;\n  }\n  .corner-tag.tl { top: 6px; left: 28px; }\n  .corner-tag.tr { top: 6px; right: 28px; }\n  .corner-tag.bl { bottom: 6px; left: 28px; }\n  .corner-tag.br { bottom: 6px; right: 28px; }\n  .corner-tag em { font-style: normal; color: var(--core); opacity: 0.88; }\n\n  .side-stream {\n    position: fixed; top: 50%; transform: translateY(-50%);\n    font-size: 11px; line-height: 2; letter-spacing: 0.1em; color: var(--ink-3);\n    pointer-events: none; z-index: 5; opacity: 0.42; user-select: none;\n    transition: opacity 0.6s ease;\n  }\n  #streamLeft { left: 34px; text-align: left; }\n  #streamRight { right: 34px; text-align: right; }\n  @media (max-width: 900px) { .side-stream { display: none; } }\n\n  /* 主舞台 */\n  #stage { position: fixed; inset: 0; z-index: 4; transition: opacity 0.8s var(--ease-moss); }\n  /* 退场后彻底停摆：隐藏并暂停子树里所有无限循环动画，避免常驻 CPU */\n  #stage.gone {\n    opacity: 0; pointer-events: none; visibility: hidden;\n    transition: opacity 0.8s var(--ease-moss), visibility 0s linear 0.8s;\n  }\n  #stage.gone * { animation-play-state: paused !important; }\n\n  #topbar {\n    position: absolute; top: 44px; left: 0; right: 0; text-align: center;\n    font-size: 12px; letter-spacing: 0.34em; color: var(--ink-3); text-indent: 0.34em;\n    opacity: 0; animation: fadeIn 0.8s ease 0.18s forwards;\n  }\n  #topbar span { color: var(--core); font-weight: 600; }\n  #topbar::after {\n    content: \"\"; display: block; width: 180px; height: 1px; margin: 12px auto 0;\n    background: linear-gradient(90deg, transparent, var(--line-strong), transparent);\n  }\n  @keyframes fadeIn { to { opacity: 1; } }\n\n  /* 1. 自检文本 + 行锁定扫光 + 量子栅格进度条 */\n  #textBlock {\n    position: absolute; left: 50%; top: 43%;\n    transform: translate(-50%, -50%);\n    transition: transform 0.85s var(--ease-moss), opacity 0.65s ease, filter 0.65s ease;\n    text-align: center; width: max-content;\n  }\n  #textBlock.recede {\n    transform: translate(-50%, calc(-50% - 46px)) scale(0.9);\n    opacity: 0; filter: blur(3.5px); pointer-events: none;\n  }\n  #post {\n    display: flex; flex-direction: column; gap: 11px; align-items: stretch;\n    font-size: 14px; color: var(--ink-2); opacity: 0; transition: opacity 0.3s;\n    min-width: 340px; max-width: 88vw;\n  }\n  .post-line {\n    position: relative;\n    display: flex; justify-content: space-between; align-items: baseline;\n    min-height: 1.5em; letter-spacing: 0.05em; gap: 16px;\n    padding: 2px 6px;\n  }\n  .post-line.lock-flash { animation: lineLockSweep 0.48s var(--ease-snap); }\n  @keyframes lineLockSweep {\n    0% { background: linear-gradient(90deg, rgba(255, 36, 36, 0.22), rgba(255, 36, 36, 0.05) 72%, transparent); }\n    100% { background: transparent; }\n  }\n  .post-key { color: var(--ink-2); }\n  .post-dots { flex: 1; border-bottom: 1px dotted var(--ink-3); opacity: 0.45; transform: translateY(-4px); }\n  .post-val { color: var(--ink-1); }\n  .post-val.ok {\n    color: var(--core); font-weight: 600;\n    text-shadow: 0 0 12px rgba(255, 36, 36, 0.48);\n  }\n  .post-cursor { color: var(--core); margin-left: 2px; animation: blinkCursor 0.6s step-end infinite; }\n  .post-line.done .post-cursor { display: none; }\n  @keyframes blinkCursor { 50% { opacity: 0; } }\n\n  #progressRow {\n    margin-top: 24px; opacity: 0; transition: opacity 0.35s ease;\n    display: flex; flex-direction: column; align-items: center; gap: 8px;\n  }\n  .prog-bar-wrap { display: flex; align-items: center; justify-content: center; gap: 10px; }\n  .prog-bracket { font-size: 12px; color: var(--ink-3); line-height: 1; user-select: none; }\n  #progressTrack {\n    position: relative; width: 272px; height: 6px;\n    display: grid; grid-template-columns: repeat(16, 1fr); gap: 3px; align-items: center;\n  }\n  .prog-seg {\n    height: 2px; background: var(--line-strong);\n    transition: background 0.14s ease, box-shadow 0.14s ease, height 0.14s ease;\n  }\n  .prog-seg.active {\n    height: 4px; background: var(--core);\n    box-shadow: 0 0 8px rgba(255, 36, 36, 0.65);\n  }\n  .prog-seg.head {\n    height: 6px; background: var(--core-hot);\n    box-shadow: 0 0 12px var(--core);\n  }\n  #progPhase {\n    font-size: 10.5px; letter-spacing: 0.24em; color: var(--ink-3); text-transform: uppercase;\n  }\n\n  /* 登场 ROG 级红光冲击层 */\n  #rogEntryGlow {\n    position: fixed; inset: 0; pointer-events: none; opacity: 0; z-index: 6;\n    background:\n      radial-gradient(circle 50vmax at 50% 64%,\n        rgba(255, 24, 24, 0.36) 0%,\n        rgba(205, 14, 14, 0.15) 36%,\n        rgba(110, 6, 6, 0.04) 64%,\n        transparent 82%);\n  }\n\n  /* 2. 写实 MOSS 光学探头 + 环绕式动态机械云台框架 */\n  #eyeWrap {\n    position: absolute; left: 50%; top: 68%;\n    /* --ui 由 fitUi() 按窗口高度写入（1 → 0.52）：窗口变矮时镜头等比收缩，\n       否则 320px 的死尺寸会顶到顶栏、并从上方压住字标 */\n    width: calc(320px * var(--ui, 1)); height: calc(320px * var(--ui, 1));\n    transform: translate(-50%, -50%) scale(0.45);\n    opacity: 0;\n    transition:\n      top 1.08s var(--ease-moss),\n      transform 1.08s var(--ease-moss),\n      opacity 0.72s ease;\n    display: grid; place-items: center;\n    transform-style: preserve-3d;\n  }\n  #eyeWrap.lit {\n    opacity: 1;\n    transform: translate(-50%, -50%) scale(0.60) perspective(900px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg));\n  }\n  #eyeWrap.closeup {\n    top: 49%;\n    transform: translate(-50%, -50%) scale(1.48) perspective(900px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg));\n  }\n  #eyeWrap.settle {\n    top: 32.5%;\n    transform: translate(-50%, -50%) scale(0.92) perspective(900px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg));\n  }\n  #eyeWrap.exit-collapse {\n    transform: translate(-50%, -50%) scale(0.06) rotate(42deg) !important;\n    opacity: 0 !important;\n    transition:\n      transform 0.68s cubic-bezier(0.35, 0, 0.2, 1),\n      opacity 0.55s ease !important;\n  }\n\n  #eyeWrap svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }\n\n  /* 机械云台外框：开场旋转锁定 + 持续极缓摆动/旋转 + 眨眼微踢 */\n  #gimbalHousing {\n    transform-box: view-box;\n    transform-origin: 160px 160px;\n    transform: rotate(-28deg) scale(1.16);\n    opacity: 0;\n    transition: transform 1.15s var(--ease-moss), opacity 0.85s ease;\n  }\n  #eyeWrap.lit #gimbalHousing {\n    transform: rotate(0deg) scale(1);\n    opacity: 1;\n  }\n  #eyeWrap.closeup #gimbalHousing {\n    transform: rotate(45deg) scale(1.04);\n  }\n  #eyeWrap.blink #gimbalHousing {\n    transform: rotate(56deg) scale(0.97);\n    transition: transform 0.16s cubic-bezier(0.4, 0, 0.2, 1);\n  }\n  #eyeWrap.settle #gimbalHousing {\n    transform: rotate(90deg) scale(1);\n  }\n\n  /* 持续运转的分段外环与微卡爪 */\n  #gimbalRingSpin {\n    transform-box: view-box;\n    transform-origin: 160px 160px;\n    animation: spinSlow 48s linear infinite;\n  }\n  #clampTop, #clampBottom {\n    transform-box: view-box;\n    transform-origin: 160px 160px;\n    transition: transform 0.95s var(--ease-moss), opacity 0.7s ease;\n    opacity: 0.45;\n  }\n  #clampTop { transform: translateY(-16px); }\n  #clampBottom { transform: translateY(16px); }\n  #eyeWrap.lit #clampTop, #eyeWrap.lit #clampBottom {\n    transform: translateY(0px);\n    opacity: 0.96;\n  }\n  #eyeWrap.closeup #clampTop { transform: translateY(-5px); }\n  #eyeWrap.closeup #clampBottom { transform: translateY(5px); }\n\n  /* 径向耦合射线（将镜头与周围背景坐标融合） */\n  #radialCouplers {\n    transform-box: view-box;\n    transform-origin: 160px 160px;\n    opacity: 0;\n    transition: opacity 0.75s ease, transform 1s var(--ease-moss);\n    transform: scale(0.85);\n  }\n  #eyeWrap.lit #radialCouplers { opacity: 0.48; transform: scale(1); }\n  #eyeWrap.closeup #radialCouplers { opacity: 0.82; transform: scale(1.08); }\n  #eyeWrap.settle #radialCouplers { opacity: 0.38; transform: scale(0.98); }\n\n  /* 金属扫光反射 */\n  #housingSheen {\n    opacity: 0;\n    transform-box: view-box;\n    transform-origin: 160px 160px;\n    transform: rotate(-45deg);\n  }\n  #eyeWrap.lit #housingSheen {\n    animation: housingGlint 1.3s var(--ease-moss) 0.25s forwards;\n  }\n  @keyframes housingGlint {\n    0% { opacity: 0; transform: rotate(-55deg); }\n    35% { opacity: 0.65; }\n    100% { opacity: 0; transform: rotate(65deg); }\n  }\n\n  #mechScale { transform-origin: 160px 160px; animation: spinSlow 72s linear infinite; }\n  #reverseScale { transform-origin: 160px 160px; animation: spinReverse 96s linear infinite; }\n\n  /* 镜筒内侧动态标线环：分段弧 + 细刻度 + 高速雷达扫掠 */\n  #lensReticle { opacity: 0; transition: opacity 0.8s ease; }\n  #eyeWrap.lit #lensReticle { opacity: 1; }\n  #eyeWrap.blink #lensReticle { opacity: 0.42; }\n  #eyeWrap.settle #lensReticle { opacity: 0.58; }\n  #lensReticle > g {\n    transform-box: view-box;\n    transform-origin: 160px 160px;\n  }\n  #lensReticle .ret-arcs { animation: spiralSpin 26s linear infinite; }\n  #lensReticle .ret-ticks { animation: spiralSpinRev 46s linear infinite; }\n  /* 扫掠弧自带三层叠加（宽光晕 + 亮芯 + 外沿），不再用 drop-shadow，省掉逐帧重绘滤镜 */\n  #lensReticle .ret-sweep { animation: spiralSpin 4.2s linear infinite; }\n  @keyframes spinSlow { to { transform: rotate(360deg); } }\n  @keyframes spinReverse { to { transform: rotate(-360deg); } }\n\n  /* 8片真实曲面机械光圈叶片 */\n  .iris-blade {\n    transform-box: view-box;\n    transform-origin: 231.4px 134px;\n    transition: transform 0.92s var(--ease-moss);\n  }\n  #eyeWrap.blink .iris-blade {\n    transition: transform 0.14s cubic-bezier(0.4, 0, 0.2, 1);\n  }\n\n  #focusBarrel {\n    transform-origin: 160px 160px;\n    transform: rotate(-24deg);\n    transition: transform 1s var(--ease-moss);\n  }\n  #eyeWrap.lit #focusBarrel { transform: rotate(0deg); }\n  #eyeWrap.blink #focusBarrel {\n    transform: rotate(-18deg) scale(0.92);\n    transition: transform 0.14s cubic-bezier(0.4, 0, 0.2, 1);\n  }\n\n  /* 双轴光学扫描与双脉冲波 */\n  #laserSweep {\n    position: absolute; left: 50%; top: 50%; width: 0; height: 1.5px;\n    transform: translate(-50%, -50%);\n    background: linear-gradient(90deg, transparent, var(--core), var(--core-hot), var(--core), transparent);\n    box-shadow: 0 0 12px var(--core);\n    opacity: 0; pointer-events: none;\n  }\n  #laserSweep.fire { animation: laserScan 0.72s var(--ease-snap) forwards; }\n  @keyframes laserScan {\n    0% { width: 0; opacity: 1; }\n    50% { width: 320px; opacity: 0.75; }\n    100% { width: 410px; opacity: 0; }\n  }\n\n  #laserSweepV {\n    position: absolute; left: 50%; top: 50%; width: 1px; height: 0;\n    transform: translate(-50%, -50%);\n    background: linear-gradient(180deg, transparent, rgba(255, 36, 36, 0.75), var(--core-hot), rgba(255, 36, 36, 0.75), transparent);\n    opacity: 0; pointer-events: none;\n  }\n  #laserSweepV.fire { animation: laserScanV 0.72s var(--ease-snap) 0.08s forwards; }\n  @keyframes laserScanV {\n    0% { height: 0; opacity: 0.85; }\n    55% { height: 300px; opacity: 0.55; }\n    100% { height: 370px; opacity: 0; }\n  }\n\n  #pulseWave, #pulseWave2 {\n    position: absolute; width: 22px; height: 22px; border-radius: 50%;\n    border: 1px solid var(--core); opacity: 0; pointer-events: none;\n  }\n  #pulseWave.ping { animation: waveExpand 1.25s var(--ease-moss) forwards; }\n  #pulseWave2.ping { animation: waveExpand 1.45s var(--ease-moss) 0.14s forwards; border-color: rgba(255, 255, 255, 0.35); }\n  @keyframes waveExpand {\n    0% { transform: scale(0.5); opacity: 0.92; }\n    100% { transform: scale(15); opacity: 0; }\n  }\n\n  .optic-callout {\n    position: absolute; top: 50%;\n    font-size: 9px; letter-spacing: 0.18em; color: var(--ink-2);\n    white-space: nowrap; opacity: 0; pointer-events: none;\n    transition: opacity 0.45s ease, transform 0.6s var(--ease-moss);\n  }\n  .optic-callout.left { right: calc(100% + 12px); text-align: right; transform: translate(8px, -50%); }\n  .optic-callout.right { left: calc(100% + 12px); text-align: left; transform: translate(-8px, -50%); }\n  .optic-callout b { color: var(--core); font-weight: 600; }\n  #eyeWrap.closeup .optic-callout { opacity: 0.88; transform: translate(0, -50%); }\n  @media (max-width: 720px) { .optic-callout { display: none; } }\n\n  /* 镜片内环旋绕红线：多条不同速反向螺旋，构成持续缠绕的红色线环 */\n  #innerSpiral {\n    opacity: 0;\n    transition: opacity 0.7s ease;\n  }\n  #eyeWrap.lit #innerSpiral { opacity: 1; }\n  #eyeWrap.blink #innerSpiral { opacity: 0.5; }\n  #eyeWrap.closeup #innerSpiral { opacity: 1; }\n  #eyeWrap.settle #innerSpiral { opacity: 0.72; }\n  #innerSpiral > g {\n    transform-box: view-box;\n    transform-origin: 160px 160px;\n  }\n  #innerSpiral .spiral-a {\n    animation: spiralSpin 8.4s linear infinite;\n    filter: drop-shadow(0 0 3px rgba(255, 40, 40, 0.7));\n    will-change: transform;\n  }\n  #innerSpiral .spiral-b {\n    animation: spiralSpinRev 5.2s linear infinite;\n    filter: drop-shadow(0 0 2.5px rgba(255, 70, 70, 0.55));\n    will-change: transform;\n  }\n  @keyframes spiralSpin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }\n  @keyframes spiralSpinRev { from { transform: rotate(0deg); } to { transform: rotate(-360deg); } }\n\n  /* 红瞳发光层（多层视差） */\n  #irisGlow {\n    position: absolute; width: 152px; height: 152px; border-radius: 50%;\n    background: radial-gradient(circle, rgba(255, 34, 34, 0.34) 0%, rgba(155, 10, 10, 0.12) 50%, transparent 74%);\n    opacity: 0; transition: opacity 0.8s ease, transform 0.2s var(--ease-moss);\n    animation: irisBreathe 3.2s ease-in-out infinite;\n    pointer-events: none;\n  }\n  #eyeWrap.lit #irisGlow { opacity: 1; }\n  #eyeWrap.blink #irisGlow { transform: scale(0.56); opacity: 0.45; }\n  @keyframes irisBreathe {\n    0%, 100% { transform: scale(0.95); opacity: 0.86; }\n    50% { transform: scale(1.06); opacity: 1; }\n  }\n\n  #coreGroup {\n    position: relative; width: 42px; height: 42px; display: grid; place-items: center;\n    transform: translate(var(--px, 0px), var(--py, 0px));\n    transition: transform 0.22s var(--ease-moss);\n  }\n  #eyeWrap.blink #coreGroup {\n    transform: translate(var(--px, 0px), var(--py, 0px)) scale(0.5);\n    transition: transform 0.13s cubic-bezier(0.4, 0, 0.2, 1);\n  }\n  #emitterRing {\n    position: absolute; width: 22px; height: 22px; border-radius: 50%;\n    border: 1px solid rgba(255, 48, 48, 0.55);\n    box-shadow: inset 0 0 8px rgba(255, 24, 24, 0.45), 0 0 10px rgba(255, 24, 24, 0.32);\n  }\n  #core {\n    width: 9px; height: 9px; border-radius: 50%;\n    background: radial-gradient(circle at 50% 50%, var(--core-hot) 0 1.8px, var(--core) 2.8px 100%);\n    box-shadow:\n      0 0 4px  #ff2424,\n      0 0 14px rgba(255, 36, 36, 0.92),\n      0 0 32px rgba(255, 36, 36, 0.52),\n      0 0 64px rgba(255, 36, 36, 0.28);\n    animation: corePulse 2.8s ease-in-out infinite;\n  }\n  #ghostDot {\n    position: absolute; width: 3.5px; height: 3.5px; border-radius: 50%;\n    background: rgba(160, 215, 255, 0.55);\n    box-shadow: 0 0 6px rgba(120, 190, 255, 0.5), 11px 9px 0 -1px rgba(255, 85, 85, 0.35);\n    transform: translate(calc(11px - var(--px, 0px) * 1.9), calc(10px - var(--py, 0px) * 1.9));\n  }\n  @keyframes corePulse {\n    0%, 100% { filter: brightness(1); }\n    50% { filter: brightness(1.26); }\n  }\n\n  /* 回落就位：核心心跳（一次性强脉动，系统完全苏醒） */\n  #core.settleBeat { animation: coreReady 1.15s var(--ease-snap); }\n  @keyframes coreReady {\n    0% { transform: scale(1); filter: brightness(1); }\n    22% { transform: scale(1.9); filter: brightness(1.7); }\n    55% { transform: scale(1.12); filter: brightness(1.25); }\n    100% { transform: scale(1); filter: brightness(1); }\n  }\n\n  /* 3. 重新设计的中央 MOSS 建筑感字标 + 丰富信息矩阵 */\n  #mossIdentity {\n    position: absolute; left: 50%; top: 51.5%;\n    /* 整组（字标 + 副标题 + 状态行 + 遥测条）跟着 --ui 等比收缩；\n       原点定在顶边中央，所以顶边位置不变、只向下缩，translate(-50%) 仍是精确居中 */\n    transform: translate(-50%, 0) scale(var(--ui, 1));\n    transform-origin: 50% 0;\n    display: flex; flex-direction: column; align-items: center;\n    width: min(460px, 88vw);\n    pointer-events: none;\n  }\n\n  #wordmark {\n    display: flex; align-items: center; justify-content: center; gap: 24px;\n    opacity: 0; transition: opacity 0.35s ease;\n  }\n  .moss-letter {\n    display: inline-flex; align-items: center; justify-content: center;\n    height: 36px;\n    opacity: 0;\n    clip-path: inset(0 100% 0 0);\n  }\n  .moss-letter svg {\n    height: 100%; width: auto; display: block; overflow: visible;\n  }\n  .moss-letter.on {\n    opacity: 1;\n    animation: wipeIn 0.48s var(--ease-moss) forwards;\n  }\n  @keyframes wipeIn {\n    from { clip-path: inset(0 100% 0 0); transform: translateY(8px); }\n    to { clip-path: inset(0 0 0 0); transform: translateY(0); }\n  }\n\n  .moss-o-pupil {\n    opacity: 0;\n    transform-box: fill-box;\n    transform-origin: center;\n    transform: scale(0.2);\n    transition: opacity 0.4s ease 0.14s, transform 0.5s var(--ease-moss) 0.14s;\n  }\n  .moss-letter.on .moss-o-pupil {\n    opacity: 1;\n    transform: scale(1);\n  }\n\n  #wordmarkSub {\n    margin-top: 9px;\n    font-size: 10px; letter-spacing: 0.28em; text-indent: 0.28em;\n    color: var(--ink-3); white-space: nowrap;\n    opacity: 0; transform: translateY(4px);\n    transition: opacity 0.5s ease 0.22s, transform 0.5s var(--ease-moss) 0.22s;\n  }\n  #wordmarkSub.on { opacity: 0.92; transform: translateY(0); }\n  #wordmarkSub b { color: var(--core); font-weight: 600; }\n\n  #subRuleWrap {\n    margin-top: 12px;\n    display: flex; align-items: center; justify-content: center; gap: 10px;\n    width: 100%; opacity: 0; transition: opacity 0.4s ease;\n  }\n  #subRuleWrap.on { opacity: 1; }\n  .rule-tag { font-size: 9px; letter-spacing: 0.18em; color: var(--ink-3); white-space: nowrap; }\n  #subRule {\n    width: 0; height: 1px;\n    background: linear-gradient(90deg, transparent, var(--red-dim), transparent);\n    transition: width 0.78s var(--ease-moss);\n  }\n  #subRuleWrap.on #subRule { width: 170px; }\n\n  #status {\n    margin-top: 14px;\n    display: flex; flex-direction: column; gap: 9px; align-items: flex-start;\n  }\n  .status-line {\n    font-size: 11.5px; color: var(--ink-2); letter-spacing: 0.14em;\n    text-transform: uppercase; opacity: 0;\n    display: flex; align-items: center; gap: 10px;\n    padding: 3px 6px;\n    transform: translateY(6px);\n    transition: opacity 0.4s ease, transform 0.45s var(--ease-moss);\n  }\n  .status-line.on {\n    opacity: 1; transform: translateY(0);\n    animation: lineLockSweep 0.45s var(--ease-snap);\n  }\n  .status-line i {\n    width: 5px; height: 5px; border-radius: 50%; background: var(--core);\n    flex: none;\n    animation: stDotPulse 1.7s ease-in-out infinite;\n  }\n  @keyframes stDotPulse {\n    0%, 100% { box-shadow: 0 0 4px rgba(255,36,36,.6); opacity: 0.75; }\n    50% { box-shadow: 0 0 11px rgba(255,36,36,1); opacity: 1; }\n  }\n  .st-label { white-space: nowrap; }\n  .st-leader {\n    flex: 1; border-bottom: 1px dotted var(--ink-3);\n    opacity: 0.5; transform: translateY(-3px);\n    transition: opacity 0.5s ease;\n  }\n  .st-val {\n    color: var(--ink-1); letter-spacing: 0.08em;\n    white-space: nowrap; min-width: 92px; text-align: right;\n  }\n  .st-val.ok {\n    color: var(--core); font-weight: 600;\n    text-shadow: 0 0 10px rgba(255, 36, 36, 0.45);\n  }\n  .status-line.st-done .st-leader { opacity: 0.3; }\n  .status-line.st-done i { animation: none; box-shadow: 0 0 7px var(--core); }\n\n  /* 新增：MOSS 下方量子遥测胶囊条 */\n  #telemetryStrip {\n    margin-top: 14px;\n    display: flex; align-items: center; gap: 14px; flex-wrap: wrap; justify-content: center;\n    padding: 6px 14px;\n    border: 1px solid var(--line);\n    background: rgba(255, 255, 255, 0.015);\n    font-size: 10px; letter-spacing: 0.14em; color: var(--ink-3);\n    opacity: 0; transform: translateY(6px);\n    transition: opacity 0.55s ease, transform 0.55s var(--ease-moss);\n  }\n  .moss-scope.archive #telemetryStrip { background: rgba(54, 47, 44, 0.03); }\n  #telemetryStrip.on { opacity: 1; transform: translateY(0); }\n  #telemetryStrip span b { color: var(--ink-1); font-weight: 500; }\n  #telemetryStrip span em { font-style: normal; color: var(--core); }\n  .eq-bars {\n    display: inline-flex; align-items: flex-end; gap: 2px; height: 10px; vertical-align: middle;\n  }\n  .eq-bars i {\n    width: 2px; background: var(--core); opacity: 0.78;\n    animation: eqPulse 0.9s ease-in-out infinite alternate;\n  }\n  .eq-bars i:nth-child(1) { height: 4px; animation-delay: 0s; }\n  .eq-bars i:nth-child(2) { height: 9px; animation-delay: 0.2s; }\n  .eq-bars i:nth-child(3) { height: 6px; animation-delay: 0.4s; }\n  .eq-bars i:nth-child(4) { height: 10px; animation-delay: 0.1s; }\n  @keyframes eqPulse { from { transform: scaleY(0.45); opacity: 0.45; } to { transform: scaleY(1); opacity: 0.95; } }\n\n  /* 退场大红晕（收紧收热，红芯更亮、衰减更干脆） */\n  #exitGlow {\n    position: fixed; inset: 0; pointer-events: none; opacity: 0; z-index: 25;\n    background:\n      radial-gradient(circle 62vmax at 50% 34%,\n        rgba(255, 62, 50, 0.40) 0%,\n        rgba(255, 36, 36, 0.22) 22%,\n        rgba(200, 22, 22, 0.08) 48%,\n        transparent 76%);\n  }\n  .moss-scope.archive #exitGlow {\n    background:\n      radial-gradient(circle 62vmax at 50% 34%,\n        rgba(184, 37, 37, 0.24) 0%,\n        rgba(184, 37, 37, 0.10) 40%,\n        transparent 76%);\n  }\n\n  /* 退场系统下电扫描线（单程下扫） */\n  #exitScan {\n    position: fixed; left: 0; right: 0; height: 2px; top: -2px;\n    z-index: 26; pointer-events: none; opacity: 0;\n    background: linear-gradient(90deg, transparent, rgba(255,36,36,0.45), rgba(255,240,235,0.85), rgba(255,36,36,0.45), transparent);\n    box-shadow: 0 0 16px rgba(255,36,36,0.45);\n  }\n  #exitScan.run { animation: exitScan 0.55s var(--ease-snap) forwards; }\n  @keyframes exitScan {\n    0% { top: -2px; opacity: 0; }\n    14% { opacity: 1; }\n    100% { top: 100%; opacity: 0; }\n  }\n\n  /* 退场瞬间机械震颤 */\n  #stage.shake { animation: exitShake 0.5s var(--ease-moss); }\n  @keyframes exitShake {\n    0%, 100% { transform: none; }\n    18% { transform: translate(2px, -1px) scale(1.008); }\n    40% { transform: translate(-2px, 1px) scale(1.004); }\n    62% { transform: translate(1px, 1px); }\n  }\n\n  /* 4. 终幕：纯矢量 550W 电影原版字标 + 原创 HUD 副标 */\n  #done {\n    position: fixed; inset: 0; display: grid; place-items: center; z-index: 40;\n    opacity: 0; pointer-events: none; overflow: hidden;\n    background: var(--bg);\n    /* 0.55s 内基本落黑，LOGO 砸落时才不会被半透明的黑幕削掉力度 */\n    transition: opacity 0.55s var(--ease-moss);\n  }\n  #done.show { opacity: 1; pointer-events: auto; }\n\n  .logo-stage {\n    position: relative; display: flex; flex-direction: column; align-items: center;\n    transform: scale(1.55); opacity: 0; filter: blur(11px);\n    transition: opacity 0.30s ease, filter 0.62s var(--ease-moss);\n  }\n  /* LOGO 入场：由大压到小，砸出一记回弹 + 短促横震 */\n  #done.show .logo-stage {\n    opacity: 1; filter: blur(0);\n    animation: logoImpact 1.15s cubic-bezier(0.16, 0.9, 0.3, 1) 0.02s 1 both;\n  }\n  @keyframes logoImpact {\n    0%   { transform: scale(1.55) translate(0, -6px); }\n    26%  { transform: scale(1.10) translate(0, 0); }\n    39%  { transform: scale(0.962) translate(0, 2px); }\n    44%  { transform: scale(0.978) translate(-7px, -2px); }\n    49%  { transform: scale(0.996) translate(7px, 2px); }\n    54%  { transform: scale(1.010) translate(-4px, -2px); }\n    59%  { transform: scale(1.001) translate(4px, 2px); }\n    65%  { transform: scale(1.005) translate(-2px, -1px); }\n    72%  { transform: scale(0.999) translate(2px, 1px); }\n    80%  { transform: scale(1.002) translate(-1px, 0); }\n    100% { transform: scale(1) translate(0, 0); }\n  }\n\n  /* 砸落瞬间的全屏红闪 */\n  #logoImpactFlash {\n    position: absolute; inset: 0; pointer-events: none; opacity: 0;\n    background: radial-gradient(circle at 50% 46%,\n      rgba(255, 70, 70, 0.34) 0%,\n      rgba(255, 30, 30, 0.12) 26%,\n      transparent 62%);\n  }\n  #done.show #logoImpactFlash { animation: logoImpactFlash 0.62s ease-out 0.30s 1 both; }\n  @keyframes logoImpactFlash {\n    0%   { opacity: 0; }\n    18%  { opacity: 1; }\n    100% { opacity: 0; }\n  }\n\n  .logo-wrap {\n    position: relative;\n    /* 132vh 这一项是给矮窗口的上限：否则 LOGO 只按宽度算，\n       窗口一变矮终幕副标/元信息就会被底部控件压住 */\n    width: min(500px, 78vw, 132vh);\n    display: grid; place-items: center;\n  }\n  /* 红色斜切核心背后的微红光晕（点燃扩散 → 落定后缓慢呼吸）\n     注意：不用 filter: drop-shadow 做这层光，SVG 滤镜区域会把光晕裁成硬边矩形 */\n  .logo-core-aura {\n    position: absolute; left: 61%; top: 46%; width: 210px; height: 210px;\n    border-radius: 50%;\n    transform: translate(-50%, -50%) scale(0.35);\n    background: radial-gradient(circle,\n      rgba(255, 36, 36, 0.26) 0%,\n      rgba(255, 36, 36, 0.10) 40%,\n      rgba(255, 36, 36, 0.025) 66%,\n      rgba(255, 36, 36, 0) 82%);\n    pointer-events: none;\n    opacity: 0;\n  }\n  #done.show .logo-core-aura {\n    animation:\n      auraIgnite 1.05s var(--ease-moss) 0.45s 1 both,\n      auraPulse 3.6s ease-in-out 2.65s infinite;\n  }\n  @keyframes auraIgnite {\n    from { opacity: 0; transform: translate(-50%, -50%) scale(0.35); }\n    60% { opacity: 1; }\n    to { opacity: 1; transform: translate(-50%, -50%) scale(1); }\n  }\n  @keyframes auraPulse {\n    0%, 100% { opacity: 1;    transform: translate(-50%, -50%) scale(1); }\n    50%      { opacity: 0.70; transform: translate(-50%, -50%) scale(1.10); }\n  }\n  .moss-scope.archive #done.show .logo-core-aura { animation: none; opacity: 0.16; }\n\n  #svg550w {\n    width: 100%; height: auto; display: block; overflow: visible;\n    filter: drop-shadow(0 0 18px rgba(255, 36, 36, 0.12));\n  }\n  #svg550w .glyph-white {\n    fill: var(--ink-logo);\n    clip-path: inset(0 100% 0 0);\n    transition: fill 0.45s ease;\n  }\n  #done.show .glyph-white { animation: glyphWipe 0.85s var(--ease-moss) 0.18s 1 both; }\n  @keyframes glyphWipe { to { clip-path: inset(0 0 0 0); } }\n\n  /* 红色字标：只做擦显，光晕交给背后的 aura 层（SVG 滤镜会裁出硬边矩形） */\n  #svg550w .glyph-red {\n    fill: var(--core);\n    clip-path: inset(0 100% 0 0);\n    transition: fill 0.45s ease;\n  }\n  #done.show .glyph-red { animation: glyphWipe 0.6s var(--ease-snap) 0.8s 1 both; }\n\n  /* 矢量字标扫光擦显 */\n  .logo-sweep {\n    position: absolute; inset: -10px; pointer-events: none; overflow: hidden;\n  }\n  .logo-sweep::after {\n    content: \"\"; position: absolute; top: 0; bottom: 0; left: -35%; width: 28%;\n    background: linear-gradient(90deg, transparent, rgba(255, 36, 36, 0.2), rgba(255, 255, 255, 0.16), transparent);\n    transform: skewX(-18deg);\n    opacity: 0;\n  }\n  #done.show .logo-sweep::after {\n    animation: logoGlint 1.3s var(--ease-moss) 1.15s forwards;\n  }\n  @keyframes logoGlint {\n    0% { left: -35%; opacity: 0; }\n    20% { opacity: 1; }\n    100% { left: 120%; opacity: 0; }\n  }\n\n  /* 字标纵向扫描：砸落后自上而下过一道扫描带 */\n  .logo-scan {\n    position: absolute; inset: -6px; pointer-events: none; overflow: hidden;\n  }\n  .logo-scan::after {\n    content: \"\"; position: absolute; left: 0; right: 0; height: 26%; top: -30%;\n    background: linear-gradient(180deg, transparent, rgba(255, 255, 255, 0.10) 42%,\n                rgba(255, 36, 36, 0.18) 54%, transparent);\n    opacity: 0;\n  }\n  #done.show .logo-scan::after { animation: logoSweepY 1.05s cubic-bezier(0.4, 0, 0.2, 1) 0.52s 1 both; }\n  @keyframes logoSweepY {\n    0%   { top: -30%; opacity: 0; }\n    16%  { opacity: 1; }\n    84%  { opacity: 1; }\n    100% { top: 105%; opacity: 0; }\n  }\n\n  /* 终幕原创排版信息 */\n  .done-divider {\n    margin-top: 26px;\n    width: 0; height: 1px;\n    background: linear-gradient(90deg, transparent, var(--red-dim), var(--line-strong), var(--red-dim), transparent);\n    transition: width 0.9s var(--ease-moss) 1.6s;\n  }\n  #done.show .done-divider { width: min(380px, 72vw); }\n\n  .done-subtitle {\n    margin-top: 16px;\n    font-size: 12px; letter-spacing: 0.52em; text-indent: 0.52em;\n    color: var(--ink-1);\n    /* 收窄上限：窄屏允许折行，宁可两行也不裁字 */\n    max-width: min(92vw, 660px); text-align: center; line-height: 1.7;\n    opacity: 0; transform: translateY(7px); filter: blur(5px);\n    transition: opacity 0.8s ease 1.85s,\n                transform 0.85s var(--ease-moss) 1.85s,\n                filter 0.8s var(--ease-moss) 1.85s,\n                letter-spacing 1.02s var(--ease-moss) 1.85s,\n                text-indent 1.02s var(--ease-moss) 1.85s;\n  }\n  #done.show .done-subtitle {\n    opacity: 0.92; transform: translateY(0); filter: blur(0);\n    letter-spacing: 0.3em; text-indent: 0.3em;\n  }\n  .done-subtitle b { color: var(--core); font-weight: 600; }\n\n  .done-meta {\n    margin-top: 14px;\n    display: flex; align-items: center; gap: 14px; flex-wrap: wrap; justify-content: center;\n    font-size: 10.5px; letter-spacing: 0.2em; color: var(--ink-2);\n    max-width: min(92vw, 660px); text-align: center;\n    opacity: 0; transform: translateY(6px);\n    transition: opacity 0.8s ease 2.1s, transform 0.8s var(--ease-moss) 2.1s;\n  }\n  #done.show .done-meta { opacity: 0.82; transform: translateY(0); }\n  /* 元信息逐项点亮，读起来像系统在自检落项（3 项，全部在 2.86s 前收束） */\n  #done.show .done-meta > * { animation: metaPop 0.52s var(--ease-moss) both; }\n  #done.show .done-meta > *:nth-child(1) { animation-delay: 2.06s; }\n  #done.show .done-meta > *:nth-child(2) { animation-delay: 2.14s; }\n  #done.show .done-meta > *:nth-child(3) { animation-delay: 2.22s; }\n  @keyframes metaPop {\n    0%   { opacity: 0; transform: translateY(4px); filter: blur(3px); }\n    100% { opacity: 1; transform: translateY(0); filter: blur(0); }\n  }\n  .done-dot {\n    display: inline-block; width: 5px; height: 5px; border-radius: 50%;\n    background: var(--core); box-shadow: 0 0 8px var(--core);\n    vertical-align: middle; margin-right: 4px;\n    animation: doneDotPulse 2.2s ease-in-out infinite;\n  }\n\n  /* 故障状态面板 */\n  #failPanel {\n    position: fixed; inset: 0; display: none; place-items: center; z-index: 50;\n    background: rgba(4, 5, 10, 0.93); backdrop-filter: blur(4px);\n  }\n  .moss-scope.archive #failPanel { background: rgba(243, 240, 232, 0.86); }\n  #failPanel.show { display: grid; }\n  .fail-card {\n    position: relative; width: 460px; max-width: 88vw; padding: 32px;\n    border: 1px solid var(--red-dim); background: var(--bg);\n  }\n  .fail-card::before, .fail-card::after {\n    content: \"\"; position: absolute; width: 12px; height: 12px; border: 1px solid var(--core);\n  }\n  .fail-card::before { top: -1px; left: -1px; border-right: none; border-bottom: none; }\n  .fail-card::after { bottom: -1px; right: -1px; border-left: none; border-top: none; }\n  .fail-title { font-size: 14px; letter-spacing: 0.32em; color: var(--core); margin-bottom: 20px; display: flex; align-items: center; gap: 10px; }\n  .fail-title::before { content: \"\"; width: 6px; height: 6px; border-radius: 50%; background: var(--core); box-shadow: 0 0 8px var(--core); }\n  #failPanel ul { list-style: none; display: flex; flex-direction: column; gap: 10px; }\n  #failPanel li { font-size: 13px; color: var(--ink-1); line-height: 1.55; }\n  #failPanel li span { color: var(--core); }\n  .fail-note { margin-top: 22px; padding-top: 14px; border-top: 1px solid var(--line); font-size: 12px; color: var(--ink-3); letter-spacing: 0.1em; }\n\n  /* ===== 增强动效层（装饰） ===== */\n  /* 点火瞬间屏幕闪光 */\n  #ignFlash {\n    position: fixed; inset: 0; pointer-events: none; opacity: 0; z-index: 24;\n    background: radial-gradient(circle at 50% 64%, rgba(255,240,235,0.5) 0%, rgba(255,36,36,0.22) 34%, transparent 70%);\n  }\n  #ignFlash.flash { animation: ignFlashK 0.42s var(--ease-snap); }\n  @keyframes ignFlashK {\n    0% { opacity: 0.9; }\n    35% { opacity: 0.35; }\n    100% { opacity: 0; }\n  }\n\n  /* 红眼通电预热闪烁（灯丝苏醒感） */\n  #eyeWrap.lit { animation: ignitionFlicker 0.62s var(--ease-snap); }\n  @keyframes ignitionFlicker {\n    0% { opacity: 0; }\n    16% { opacity: 0.32; }\n    24% { opacity: 0.88; }\n    33% { opacity: 0.18; }\n    46% { opacity: 1; }\n    58% { opacity: 0.66; }\n    72% { opacity: 1; }\n    100% { opacity: 1; }\n  }\n\n  /* 特写镜头推近微震 */\n  #stage.push { animation: stagePush 0.85s var(--ease-moss); }\n  @keyframes stagePush {\n    0% { transform: scale(1); }\n    28% { transform: scale(1.022); }\n    100% { transform: scale(1); }\n  }\n\n  /* 取景框锁定角标闪现 */\n  #frame.lockFlash i { border-color: var(--core); }\n\n  /* 角标错峰入场 */\n  .corner-tag.tl { animation-delay: 0.25s; }\n  .corner-tag.tr { animation-delay: 0.33s; }\n  .corner-tag.bl { animation-delay: 0.41s; }\n  .corner-tag.br { animation-delay: 0.49s; }\n\n  /* 进度条头部呼吸 */\n  .prog-seg.head { animation: headPulse 0.85s ease-in-out infinite; }\n  @keyframes headPulse {\n    0%, 100% { box-shadow: 0 0 8px rgba(255,36,36,0.55); }\n    50% { box-shadow: 0 0 16px rgba(255,36,36,0.95); }\n  }\n\n  /* 光圈叶片极缓摇摆（静态生命感） */\n  #apertureBlades {\n    transform-box: view-box;\n    transform-origin: 160px 160px;\n    animation: apertureDrift 26s ease-in-out infinite alternate;\n  }\n  @keyframes apertureDrift {\n    from { transform: rotate(-1.6deg); }\n    to { transform: rotate(1.6deg); }\n  }\n\n  /* 发射环呼吸 */\n  #emitterRing { animation: emitterPulse 3.4s ease-in-out infinite alternate; }\n  @keyframes emitterPulse {\n    from { transform: scale(0.9); opacity: 0.5; }\n    to { transform: scale(1.14); opacity: 0.95; }\n  }\n\n  /* 终幕红点呼吸（红字光晕已改由 .logo-core-aura 承担，避免 SVG 滤镜裁切） */\n  @keyframes doneDotPulse {\n    0%, 100% { box-shadow: 0 0 8px var(--core); }\n    50% { box-shadow: 0 0 16px var(--core); }\n  }\n\n  /* 故障卡片入场 */\n  #failPanel.show .fail-card { animation: failIn 0.55s var(--ease-moss); }\n  @keyframes failIn {\n    from { opacity: 0; transform: translateY(14px) scale(0.985); }\n    to { opacity: 1; transform: none; }\n  }\n\n  /* 顶部编号条下划线描出 */\n  #topbar::after { animation: barDraw 1.1s var(--ease-moss) 0.55s backwards; }\n  @keyframes barDraw { from { width: 0; } to { width: 180px; } }\n\n  /* 自检文字块轻微上浮入场 */\n  #textBlock { animation: textIn 0.55s var(--ease-moss) 0.12s backwards; }\n  @keyframes textIn {\n    from { opacity: 0; transform: translate(-50%, -46%); }\n    to { opacity: 1; transform: translate(-50%, -50%); }\n  }\n\n  /* 回落态金属扫光循环（探头持续微反光） */\n  #eyeWrap.settle #housingSheen { animation: housingGlintLoop 5.6s ease-in-out 2.4s infinite; }\n  @keyframes housingGlintLoop {\n    0%, 100% { opacity: 0; transform: rotate(-45deg); }\n    40% { opacity: 0.5; transform: rotate(28deg); }\n    52% { opacity: 0; transform: rotate(34deg); }\n  }\n\n  /* MOSS 字标 O 瞳孔红光呼吸 */\n  .moss-o-pupil { animation: pupilGlow 2.8s ease-in-out infinite; }\n  @keyframes pupilGlow {\n    0%, 100% { filter: drop-shadow(0 0 1px rgba(255, 36, 36, 0)); }\n    50% { filter: drop-shadow(0 0 7px rgba(255, 36, 36, 0.85)); }\n  }\n\n  /* 进度条满格完成闪烁 */\n  #progressTrack.complete .prog-seg { animation: segComplete 0.55s var(--ease-snap); }\n  @keyframes segComplete {\n    0% { background: var(--core-hot); box-shadow: 0 0 16px var(--core); height: 6px; }\n    100% { background: var(--core); box-shadow: 0 0 8px rgba(255, 36, 36, 0.65); }\n  }\n\n  /* 故障面板标题红点脉冲 */\n  .fail-title::before { animation: failDot 1.1s ease-in-out infinite; }\n  @keyframes failDot { 50% { opacity: 0.25; } }\n\n  .moss-scope.rm #core, .moss-scope.rm #irisGlow, .moss-scope.rm #mechScale, .moss-scope.rm #reverseScale,\n  .moss-scope.rm #gimbalRingSpin, .moss-scope.rm .eq-bars i, .moss-scope.rm #innerSpiral path,\n  .moss-scope.rm #lensReticle g { animation: none !important; }\n  .moss-scope.rm * {\n    transition-duration: 0.01ms !important;\n    transition-delay: 0s !important;\n    animation-duration: 0.01ms !important;\n    animation-delay: 0s !important;\n  }\n  .moss-scope.rm .moss-letter.on { clip-path: inset(0 0 0 0) !important; opacity: 1 !important; }\n  .moss-scope.instant-seek *, .moss-scope.instant-seek *::before, .moss-scope.instant-seek *::after {\n    transition-duration: 0.01ms !important;\n    transition-delay: 0s !important;\n    animation-duration: 0.01ms !important;\n    animation-delay: 0s !important;\n  }\n  .moss-scope.instant-seek .moss-letter.on { clip-path: inset(0 0 0 0) !important; opacity: 1 !important; }\n\n  /* ===== 窄屏适配：HUD 不溢出、控件不被裁切 ===== */\n  @media (max-width: 860px) {\n    #topbar { top: 34px; font-size: 10.5px; letter-spacing: 0.2em; text-indent: 0.2em; }\n    #topbar::after { width: 132px; margin-top: 10px; }\n    #frame { inset: 16px; }\n    .corner-tag { font-size: 9.5px; letter-spacing: 0.1em; }\n    .corner-tag.tl, .corner-tag.bl { left: 20px; }\n    .corner-tag.tr, .corner-tag.br { right: 20px; }\n    #mossIdentity { top: 52.5%; }\n    .st-val { min-width: 78px; }\n  }\n  @media (max-width: 620px) {\n    /* 顶部条下移，避开左上角节点号，别让两行字叠在一起 */\n    #topbar { font-size: 9px; letter-spacing: 0.1em; text-indent: 0.1em; top: 50px; }\n    #topbar::after { margin-top: 8px; }\n    .corner-tag { font-size: 8.5px; letter-spacing: 0.05em; }\n    /* 次要光学参数让位，避免与左侧节点号相互挤压 */\n    .corner-tag.tr { display: none; }\n    .corner-tag.br { max-width: 46vw; text-align: right; }\n    #post { font-size: 12px; min-width: 280px; }\n    #progressTrack { width: 216px; }\n    #mossIdentity { width: min(460px, 92vw); top: 53%; }\n    #wordmark { gap: 16px; }\n    #wordmarkSub { font-size: 8.5px; letter-spacing: 0.16em; text-indent: 0.16em; }\n    .status-line { font-size: 10.5px; letter-spacing: 0.08em; }\n    #telemetryStrip { gap: 10px; font-size: 9px; letter-spacing: 0.1em; padding: 5px 10px; }\n  }\n  @media (max-width: 430px) {\n    .done-subtitle { font-size: 9.5px; letter-spacing: 0.26em; text-indent: 0.26em; }\n    .done-meta { font-size: 9px; gap: 9px; letter-spacing: 0.1em; }\n    .logo-wrap { width: min(500px, 88vw, 132vh); }\n  }\n  /* ===== 高度适配：窗口变矮时 HUD 与控件同步让位 =====\n     中央「镜头 + 字标」组靠 JS 写入的 --ui 等比收缩（见 fitUi），\n     这里处理剩下的固定像素块：顶栏、四角标签、POST 自检、底部控件。 */\n  @media (max-height: 660px) {\n    #topbar { top: 30px; }\n    #topbar::after { margin-top: 9px; }\n    .corner-tag { font-size: 9.5px; letter-spacing: 0.1em; }\n  }\n  @media (max-height: 560px) {\n    #topbar { top: 22px; font-size: 10px; letter-spacing: 0.16em; }\n    #topbar::after { display: none; }\n    .corner-tag { font-size: 9px; letter-spacing: 0.06em; }\n    #frame { inset: 12px; }\n    #post { font-size: 12px; gap: 7px; }\n    #progressRow { margin-top: 14px; }\n    #progressTrack { width: 216px; }\n  }\n  @media (max-height: 470px) {\n    #topbar { top: 16px; font-size: 9px; }\n    #post { font-size: 11px; gap: 5px; }\n    #progPhase { font-size: 9px; }\n    .corner-tag.bl, .corner-tag.br { display: none; }\n  }\n  /* 极矮窗口（<400px）：信息矩阵本身放不下，按重要性逐级让位，而不是硬挤成一团 */\n  @media (max-height: 400px) {\n    #topbar { top: 12px; font-size: 9px; letter-spacing: 0.12em; }\n    #topbar::after { display: none; }\n    #telemetryStrip { display: none; }\n    #status .status-line:nth-child(3) { display: none; }\n    #post { font-size: 11px; gap: 4px; }\n    #progressRow { margin-top: 10px; }\n    .corner-tag { display: none; }\n    .done-meta { display: none; }\n  }\n\n  /* 插件宿主：铺满视口，且不给 fixed 子元素制造新的包含块 */\n  .moss-scope {\n    position: fixed; inset: 0; overflow: hidden;\n    background: var(--bg); color: var(--ink-1); font-family: var(--mono);\n  }\n";
    const MOSS_MARKUP = "<div id=\"vignette\"></div>\n  <div id=\"gridAxes\"></div>\n  <canvas id=\"bgCanvas\" aria-hidden=\"true\"></canvas>\n\n  <div id=\"frame\">\n    <i></i><i></i><i></i><i></i>\n    <div class=\"corner-tag tl\">SYS.NODE // 550W-01</div>\n    <div class=\"corner-tag tr\">OPTIC // F1.4 · 12MM</div>\n    <div class=\"corner-tag bl\" id=\"telemetryClock\">T+00.000s</div>\n    <div class=\"corner-tag br\" id=\"lockTag\">QUANTUM LOCK: <em>STANDBY</em></div>\n  </div>\n\n  <div id=\"streamLeft\" class=\"side-stream\"></div>\n  <div id=\"streamRight\" class=\"side-stream\"></div>\n\n  <div id=\"rogEntryGlow\"></div>\n  <div id=\"ignFlash\"></div>\n\n  <div id=\"stage\">\n    <div id=\"topbar\"><span>550W</span> QUANTUM COMPUTER // BOOT SEQUENCE</div>\n\n    <div id=\"textBlock\">\n      <div id=\"post\"></div>\n      <div id=\"progressRow\">\n        <div class=\"prog-bar-wrap\">\n          <span class=\"prog-bracket\">[</span>\n          <div id=\"progressTrack\"></div>\n          <span class=\"prog-bracket\">]</span>\n        </div>\n        <div id=\"progPhase\">SEQ_01 // HARDWARE POST</div>\n      </div>\n    </div>\n\n    <!-- 写实 MOSS 550W 广角光学探头 + 动态环绕云台组件 -->\n    <div id=\"eyeWrap\">\n      <svg viewBox=\"0 0 320 320\">\n        <defs>\n          <linearGradient id=\"gimbalBevel\" x1=\"10%\" y1=\"5%\" x2=\"90%\" y2=\"95%\">\n            <stop offset=\"0%\" stop-color=\"rgba(165,185,215,0.28)\"/>\n            <stop offset=\"45%\" stop-color=\"rgba(45,55,72,0.16)\"/>\n            <stop offset=\"100%\" stop-color=\"rgba(180,200,230,0.22)\"/>\n          </linearGradient>\n          <linearGradient id=\"clampDark\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\">\n            <stop offset=\"0%\" stop-color=\"rgba(26,32,44,0.88)\"/>\n            <stop offset=\"100%\" stop-color=\"rgba(8,10,16,0.88)\"/>\n          </linearGradient>\n          <linearGradient id=\"bezelMetal\" x1=\"18%\" y1=\"10%\" x2=\"84%\" y2=\"90%\">\n            <stop offset=\"0%\" stop-color=\"#2c3442\"/>\n            <stop offset=\"28%\" stop-color=\"#141822\"/>\n            <stop offset=\"68%\" stop-color=\"#090b10\"/>\n            <stop offset=\"100%\" stop-color=\"#1e2430\"/>\n          </linearGradient>\n          <linearGradient id=\"bladeMetal\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\">\n            <stop offset=\"0%\" stop-color=\"#1c222d\"/>\n            <stop offset=\"55%\" stop-color=\"#0d1017\"/>\n            <stop offset=\"100%\" stop-color=\"#06070b\"/>\n          </linearGradient>\n          <radialGradient id=\"arLensCoat\" cx=\"42%\" cy=\"38%\" r=\"60%\">\n            <stop offset=\"0%\" stop-color=\"#060910\"/>\n            <stop offset=\"38%\" stop-color=\"#09101c\"/>\n            <stop offset=\"68%\" stop-color=\"#111c2e\"/>\n            <stop offset=\"86%\" stop-color=\"#070a12\"/>\n            <stop offset=\"96%\" stop-color=\"#18263c\"/>\n            <stop offset=\"100%\" stop-color=\"#23344f\"/>\n          </radialGradient>\n          <radialGradient id=\"lensVignette\" cx=\"50%\" cy=\"50%\" r=\"50%\">\n            <stop offset=\"0%\" stop-color=\"rgba(255, 28, 28, 0.22)\"/>\n            <stop offset=\"26%\" stop-color=\"rgba(85, 8, 10, 0.14)\"/>\n            <stop offset=\"64%\" stop-color=\"rgba(2, 3, 7, 0.52)\"/>\n            <stop offset=\"92%\" stop-color=\"rgba(1, 2, 5, 0.88)\"/>\n            <stop offset=\"100%\" stop-color=\"rgba(155, 200, 255, 0.16)\"/>\n          </radialGradient>\n          <linearGradient id=\"glintArcMain\" x1=\"0%\" y1=\"100%\" x2=\"100%\" y2=\"0%\">\n            <stop offset=\"0%\" stop-color=\"rgba(235,245,255,0)\"/>\n            <stop offset=\"34%\" stop-color=\"rgba(225,240,255,0.62)\"/>\n            <stop offset=\"72%\" stop-color=\"rgba(170,210,255,0.22)\"/>\n            <stop offset=\"100%\" stop-color=\"rgba(235,245,255,0)\"/>\n          </linearGradient>\n          <linearGradient id=\"glintArcSub\" x1=\"100%\" y1=\"0%\" x2=\"0%\" y2=\"100%\">\n            <stop offset=\"0%\" stop-color=\"rgba(130,195,255,0)\"/>\n            <stop offset=\"50%\" stop-color=\"rgba(130,195,255,0.24)\"/>\n            <stop offset=\"100%\" stop-color=\"rgba(255,65,65,0)\"/>\n          </linearGradient>\n          <linearGradient id=\"sheenGrad\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\">\n            <stop offset=\"40%\" stop-color=\"transparent\"/>\n            <stop offset=\"50%\" stop-color=\"rgba(255,255,255,0.28)\"/>\n            <stop offset=\"60%\" stop-color=\"transparent\"/>\n          </linearGradient>\n          <clipPath id=\"irisClip\"><circle cx=\"160\" cy=\"160\" r=\"82\"/></clipPath>\n          <clipPath id=\"glassClip\"><circle cx=\"160\" cy=\"160\" r=\"98\"/></clipPath>\n        </defs>\n\n        <!-- 径向背景耦合标线：将镜头衔接进背景坐标场 -->\n        <g id=\"radialCouplers\">\n          <line x1=\"-22\" y1=\"160\" x2=\"14\" y2=\"160\" stroke=\"rgba(255,36,36,0.45)\" stroke-width=\"1\"/>\n          <line x1=\"306\" y1=\"160\" x2=\"342\" y2=\"160\" stroke=\"rgba(255,36,36,0.45)\" stroke-width=\"1\"/>\n          <line x1=\"160\" y1=\"-18\" x2=\"160\" y2=\"12\" stroke=\"rgba(255,255,255,0.2)\" stroke-width=\"0.9\"/>\n          <line x1=\"160\" y1=\"308\" x2=\"160\" y2=\"338\" stroke=\"rgba(255,255,255,0.2)\" stroke-width=\"0.9\"/>\n          <circle cx=\"160\" cy=\"160\" r=\"154\" fill=\"none\" stroke=\"rgba(255,255,255,0.06)\" stroke-width=\"0.8\" stroke-dasharray=\"3 9\"/>\n        </g>\n\n        <!-- 环绕式半透明倒角云台与可动机械卡爪 -->\n        <g id=\"gimbalHousing\">\n          <!-- 外层持续微旋转的四分圆弧装甲框 -->\n          <g id=\"gimbalRingSpin\">\n            <path d=\"M 52 72 A 140 140 0 0 1 268 72\" fill=\"none\" stroke=\"url(#gimbalBevel)\" stroke-width=\"2.2\"/>\n            <path d=\"M 268 248 A 140 140 0 0 1 52 248\" fill=\"none\" stroke=\"url(#gimbalBevel)\" stroke-width=\"2.2\"/>\n            <path d=\"M 30 112 A 138 138 0 0 0 30 208\" fill=\"none\" stroke=\"rgba(255,36,36,0.34)\" stroke-width=\"1.4\"/>\n            <path d=\"M 290 112 A 138 138 0 0 1 290 208\" fill=\"none\" stroke=\"rgba(255,36,36,0.34)\" stroke-width=\"1.4\"/>\n            <!-- 四个对角锁定微角标 -->\n            <path d=\"M 56 44 L 68 32 L 88 32\" fill=\"none\" stroke=\"rgba(255,255,255,0.26)\" stroke-width=\"1.1\"/>\n            <path d=\"M 264 44 L 252 32 L 232 32\" fill=\"none\" stroke=\"rgba(255,255,255,0.26)\" stroke-width=\"1.1\"/>\n            <path d=\"M 56 276 L 68 288 L 88 288\" fill=\"none\" stroke=\"rgba(255,255,255,0.26)\" stroke-width=\"1.1\"/>\n            <path d=\"M 264 276 L 252 288 L 232 288\" fill=\"none\" stroke=\"rgba(255,255,255,0.26)\" stroke-width=\"1.1\"/>\n          </g>\n\n          <!-- 上下可合拢的 MOSS 倒角钛黑卡爪（半透明边缘融合背景） -->\n          <g id=\"clampTop\">\n            <polygon points=\"104,14 216,14 230,26 218,36 102,36 90,26\"\n                     fill=\"url(#clampDark)\" stroke=\"rgba(255,255,255,0.16)\" stroke-width=\"0.9\"/>\n            <line x1=\"122\" y1=\"24\" x2=\"198\" y2=\"24\" stroke=\"rgba(255,255,255,0.14)\" stroke-width=\"1\"/>\n            <circle cx=\"212\" cy=\"24\" r=\"1.8\" fill=\"var(--core)\"/>\n          </g>\n          <g id=\"clampBottom\">\n            <polygon points=\"102,284 218,284 230,294 216,306 104,306 90,294\"\n                     fill=\"url(#clampDark)\" stroke=\"rgba(255,255,255,0.16)\" stroke-width=\"0.9\"/>\n            <line x1=\"122\" y1=\"296\" x2=\"198\" y2=\"296\" stroke=\"rgba(255,255,255,0.14)\" stroke-width=\"1\"/>\n            <text x=\"160\" y=\"293\" text-anchor=\"middle\" font-size=\"5\" fill=\"rgba(255,255,255,0.34)\" letter-spacing=\"1.6\">550W · GIMBAL</text>\n          </g>\n        </g>\n\n        <!-- 外层重型金属镜筒 -->\n        <circle cx=\"160\" cy=\"160\" r=\"134\" fill=\"rgba(5,7,11,0.86)\" stroke=\"rgba(255,255,255,0.16)\" stroke-width=\"1.2\"/>\n        <circle cx=\"160\" cy=\"160\" r=\"127\" fill=\"none\" stroke=\"url(#bezelMetal)\" stroke-width=\"13\"/>\n        <circle cx=\"160\" cy=\"160\" r=\"120\" fill=\"none\" stroke=\"rgba(255,255,255,0.11)\" stroke-width=\"0.8\"/>\n        <circle id=\"housingSheen\" cx=\"160\" cy=\"160\" r=\"127\" fill=\"none\" stroke=\"url(#sheenGrad)\" stroke-width=\"13\"/>\n\n        <!-- 4颗精密内六角固定螺钉 -->\n        <g fill=\"#12161f\" stroke=\"rgba(255,255,255,0.22)\" stroke-width=\"0.8\">\n          <circle cx=\"70.2\" cy=\"70.2\" r=\"4.2\"/><circle cx=\"249.8\" cy=\"70.2\" r=\"4.2\"/>\n          <circle cx=\"70.2\" cy=\"249.8\" r=\"4.2\"/><circle cx=\"249.8\" cy=\"249.8\" r=\"4.2\"/>\n        </g>\n        <g fill=\"#040508\">\n          <circle cx=\"70.2\" cy=\"70.2\" r=\"1.7\"/><circle cx=\"249.8\" cy=\"70.2\" r=\"1.7\"/>\n          <circle cx=\"70.2\" cy=\"249.8\" r=\"1.7\"/><circle cx=\"249.8\" cy=\"249.8\" r=\"1.7\"/>\n        </g>\n\n        <!-- 镜筒外圈微刻光学参数 -->\n        <path id=\"textArc\" d=\"M 46 160 A 114 114 0 1 1 274 160\" fill=\"none\"/>\n        <text font-size=\"6.4\" font-weight=\"500\" fill=\"rgba(255,255,255,0.34)\" letter-spacing=\"2.4\">\n          <textPath href=\"#textArc\" startOffset=\"12%\">550W QUANTUM OPTICS · f/1.4 · 12MM WIDE</textPath>\n        </text>\n\n        <!-- 四向工程基准刻线 -->\n        <path d=\"M18 160 H30 M290 160 H302\" stroke=\"var(--core)\" stroke-width=\"1.4\"/>\n        <path d=\"M160 18 V28 M160 292 V302\" stroke=\"rgba(255,255,255,0.36)\" stroke-width=\"1\"/>\n\n        <!-- 镜筒内侧动态标线环（JS 生成） -->\n        <g id=\"lensReticle\"></g>\n\n        <!-- 双层反向精密游标刻度 -->\n        <circle id=\"mechScale\" cx=\"160\" cy=\"160\" r=\"108\" fill=\"none\"\n                stroke=\"rgba(255,255,255,0.24)\" stroke-width=\"2.2\" stroke-dasharray=\"1 5.6\"/>\n        <circle id=\"reverseScale\" cx=\"160\" cy=\"160\" r=\"103\" fill=\"none\"\n                stroke=\"rgba(255,36,36,0.3)\" stroke-width=\"1\" stroke-dasharray=\"8 24 1 24\"/>\n\n        <!-- 凸面抗反射镀膜玻璃与深邃消光内腔 -->\n        <g clip-path=\"url(#glassClip)\">\n          <circle cx=\"160\" cy=\"160\" r=\"98\" fill=\"url(#arLensCoat)\"/>\n          <circle cx=\"160\" cy=\"160\" r=\"92\" fill=\"none\" stroke=\"rgba(255,255,255,0.06)\" stroke-width=\"1.2\"/>\n          <circle cx=\"160\" cy=\"160\" r=\"86\" fill=\"none\" stroke=\"rgba(165,205,255,0.08)\" stroke-width=\"0.9\"/>\n          <circle cx=\"160\" cy=\"160\" r=\"79\" fill=\"none\" stroke=\"rgba(255,255,255,0.05)\" stroke-width=\"1\"/>\n\n          <!-- 8片真实重叠曲面机械光圈叶片 -->\n          <g id=\"apertureBlades\" clip-path=\"url(#irisClip)\"></g>\n\n          <circle cx=\"160\" cy=\"160\" r=\"54\" fill=\"none\" stroke=\"rgba(255,36,36,0.2)\" stroke-width=\"0.9\"/>\n          <circle cx=\"160\" cy=\"160\" r=\"38\" fill=\"none\" stroke=\"rgba(255,48,48,0.26)\" stroke-width=\"0.8\"/>\n          <circle cx=\"160\" cy=\"160\" r=\"98\" fill=\"url(#lensVignette)\"/>\n\n          <!-- 镜片内环旋绕红线（螺旋线，JS 按半径生成） -->\n          <g id=\"innerSpiral\"></g>\n        </g>\n        <circle cx=\"160\" cy=\"160\" r=\"98\" fill=\"none\" stroke=\"rgba(255,255,255,0.26)\" stroke-width=\"1.1\"/>\n\n        <path d=\"M 76 116 A 92 92 0 0 1 196 68\" fill=\"none\" stroke=\"url(#glintArcMain)\" stroke-width=\"3.2\" stroke-linecap=\"round\"/>\n        <path d=\"M 88 126 A 80 80 0 0 1 180 82\" fill=\"none\" stroke=\"rgba(220,238,255,0.18)\" stroke-width=\"1.1\" stroke-linecap=\"round\"/>\n        <path d=\"M 232 204 A 86 86 0 0 1 180 245\" fill=\"none\" stroke=\"url(#glintArcSub)\" stroke-width=\"1.6\" stroke-linecap=\"round\"/>\n\n        <circle cx=\"160\" cy=\"160\" r=\"68\" fill=\"none\" stroke=\"rgba(255,36,36,0.34)\" stroke-width=\"1\"/>\n        <g id=\"focusBarrel\">\n          <circle cx=\"160\" cy=\"160\" r=\"46\" fill=\"none\" stroke=\"rgba(255,36,36,0.52)\" stroke-width=\"1.25\" stroke-dasharray=\"52 24\"/>\n          <circle cx=\"160\" cy=\"160\" r=\"30\" fill=\"none\" stroke=\"rgba(255,255,255,0.15)\" stroke-width=\"0.85\" stroke-dasharray=\"14 8\"/>\n        </g>\n      </svg>\n\n      <div class=\"optic-callout left\">FOCAL // <b>12.0MM</b><br>APERTURE // f/1.4</div>\n      <div class=\"optic-callout right\">COHERENCE // <b>99.98%</b><br>GIMBAL // LOCKED</div>\n\n      <div id=\"laserSweep\"></div>\n      <div id=\"laserSweepV\"></div>\n      <div id=\"pulseWave\"></div>\n      <div id=\"pulseWave2\"></div>\n      <div id=\"irisGlow\"></div>\n\n      <div id=\"coreGroup\">\n        <div id=\"emitterRing\"></div>\n        <div id=\"core\"></div>\n        <div id=\"ghostDot\"></div>\n      </div>\n    </div>\n\n    <!-- 3. 重新设计的定制几何 MOSS 字标与结构化信息 -->\n    <div id=\"mossIdentity\">\n      <div id=\"wordmark\" role=\"img\" aria-label=\"MOSS\">\n        <!-- M: 几何倒角建筑体 -->\n        <span class=\"moss-letter\">\n          <svg width=\"54\" height=\"36\" viewBox=\"0 0 60 40\">\n            <path d=\"M 2 38 L 2 6 L 8 2 L 16 2 L 30 22 L 44 2 L 52 2 L 58 6 L 58 38 L 50 38 L 50 14 L 33 35 L 27 35 L 10 14 L 10 38 Z\"\n                  fill=\"var(--ink-1)\"/>\n          </svg>\n        </span>\n        <!-- O: 八角光学瞳孔环 + 红色激光核心 -->\n        <span class=\"moss-letter\">\n          <svg width=\"58\" height=\"36\" viewBox=\"0 0 64 40\">\n            <path d=\"M 11 2 L 53 2 L 62 11 L 62 29 L 53 38 L 11 38 L 2 29 L 2 11 Z\n                     M 15 9 L 10 14 L 10 26 L 15 31 L 49 31 L 54 26 L 54 14 L 49 9 Z\"\n                  fill=\"var(--ink-1)\" fill-rule=\"evenodd\"/>\n            <g class=\"moss-o-pupil\">\n              <circle cx=\"32\" cy=\"20\" r=\"6.5\" fill=\"none\" stroke=\"var(--core)\" stroke-width=\"1.3\" opacity=\"0.72\"/>\n              <circle cx=\"32\" cy=\"20\" r=\"2.7\" fill=\"var(--core)\"/>\n            </g>\n          </svg>\n        </span>\n        <!-- S1: 切角工业几何 S -->\n        <span class=\"moss-letter\">\n          <svg width=\"52\" height=\"36\" viewBox=\"0 0 58 40\">\n            <path d=\"M 10 2 L 50 2 L 56 8 L 56 12 L 48 12 L 46 9 L 13 9 L 10 12 L 10 15.5 L 13 17 L 49 17 L 56 23 L 56 32 L 50 38 L 8 38 L 2 32 L 2 28 L 10 28 L 12 31 L 46 31 L 48 29 L 48 25 L 45 23.5 L 9 23.5 L 2 17.5 L 2 10 Z\"\n                  fill=\"var(--ink-1)\"/>\n          </svg>\n        </span>\n        <!-- S2 -->\n        <span class=\"moss-letter\">\n          <svg width=\"52\" height=\"36\" viewBox=\"0 0 58 40\">\n            <path d=\"M 10 2 L 50 2 L 56 8 L 56 12 L 48 12 L 46 9 L 13 9 L 10 12 L 10 15.5 L 13 17 L 49 17 L 56 23 L 56 32 L 50 38 L 8 38 L 2 32 L 2 28 L 10 28 L 12 31 L 46 31 L 48 29 L 48 25 L 45 23.5 L 9 23.5 L 2 17.5 L 2 10 Z\"\n                  fill=\"var(--ink-1)\"/>\n          </svg>\n        </span>\n      </div>\n\n      <div id=\"wordmarkSub\">INTELLIGENT QUANTUM COMPUTER <b>//</b> SERIES 550W</div>\n\n      <div id=\"subRuleWrap\">\n        <span class=\"rule-tag\">[ NODE_01 ]</span>\n        <div id=\"subRule\"></div>\n        <span class=\"rule-tag\">[ UEG.AUTH ]</span>\n      </div>\n\n      <div id=\"status\"></div>\n\n      <div id=\"telemetryStrip\">\n        <span class=\"eq-bars\" aria-hidden=\"true\"><i></i><i></i><i></i><i></i></span>\n        <span>COHERENCE <b id=\"teleCoherence\">99.984%</b></span>\n        <span>LATENCY <b id=\"teleLatency\">0.020ms</b></span>\n        <span>TEMP <em>14.2mK</em></span>\n      </div>\n    </div>\n  </div>\n\n  <!-- 退场大红晕 -->\n  <div id=\"exitGlow\"></div>\n  <div id=\"exitScan\"></div>\n\n  <!-- 4. 终幕：纯矢量电影原版 550W 字标 + 原创设计副信息 -->\n  <div id=\"done\">\n    <div id=\"logoImpactFlash\"></div>\n    <div class=\"logo-stage\">\n      <div class=\"logo-wrap\">\n        <div class=\"logo-core-aura\"></div>\n        <svg id=\"svg550w\" viewBox=\"-8 -8 476 165\" aria-label=\"550W\">\n          <path class=\"glyph-white\" fill-rule=\"evenodd\" d=\"M 0.00 112.67 L 6.33 125.00 L 16.67 135.67 C 21.14 139.04, 26.26 141.78, 31.00 143.67 L 44.33 147.33 L 61.00 147.67 L 71.33 145.33 C 74.16 144.43, 76.97 143.13, 79.67 141.67 L 85.67 137.67 L 94.67 128.00 L 89.00 116.33 L 82.33 124.00 L 72.00 131.00 L 63.67 134.00 L 58.00 135.00 C 54.48 135.22, 50.85 135.33, 47.33 135.00 L 38.00 133.00 L 27.67 128.00 L 23.67 125.00 L 17.00 118.00 L 11.33 108.33 L 0.00 112.67 Z M 362.00 4.00 L 352.67 33.00 L 356.00 38.33 L 360.67 49.00 L 366.67 34.67 L 368.00 33.00 L 369.33 34.00 C 380.42 68.54, 392.17 103.05, 403.00 137.67 L 403.67 138.33 L 416.33 138.33 L 427.67 105.33 L 460.00 4.33 L 445.67 4.00 L 445.00 4.67 L 413.00 100.67 L 411.00 104.00 L 409.33 104.00 L 407.67 102.00 L 375.33 5.33 L 374.33 4.00 L 362.00 4.00 Z M 139.00 3.67 L 121.00 58.00 L 121.67 60.67 L 130.00 65.67 L 131.33 65.67 L 143.33 56.67 L 150.33 53.67 L 159.00 51.67 C 162.73 51.29, 166.62 51.45, 170.33 51.67 L 176.00 52.67 C 178.60 53.46, 181.25 54.44, 183.67 55.67 L 191.33 60.67 L 199.00 69.00 L 202.00 73.67 L 206.00 82.67 L 209.00 95.67 L 215.00 110.00 C 218.03 115.32, 221.30 119.52, 225.00 123.67 C 228.34 127.45, 231.69 130.20, 235.33 133.00 L 245.33 139.33 L 254.67 143.67 L 270.33 147.67 L 277.33 148.33 C 282.10 148.33, 286.95 148.20, 291.67 147.67 L 300.33 145.67 L 305.67 143.33 L 301.33 132.00 L 296.00 134.00 C 292.48 134.81, 288.94 135.53, 285.33 135.67 C 280.33 135.87, 275.23 135.78, 270.33 135.00 L 256.33 131.00 L 248.33 127.00 L 239.00 120.00 L 232.33 113.00 L 224.67 101.33 L 216.33 75.00 L 210.33 63.33 L 205.33 56.67 C 201.99 53.26, 198.45 49.77, 194.67 47.33 L 181.00 41.00 L 169.00 39.00 L 160.00 39.00 L 152.67 40.00 L 142.00 43.67 L 139.67 42.00 L 145.67 22.33 L 148.67 16.00 C 164.00 13.91, 179.35 15.78, 194.67 15.67 L 195.00 4.00 L 194.33 3.33 L 139.00 3.67 Z M 33.33 3.67 L 15.33 59.00 L 16.00 60.33 L 26.33 66.00 L 32.67 60.00 C 34.93 58.24, 37.16 56.87, 39.67 55.67 L 48.00 52.67 L 54.33 51.67 L 63.67 51.67 C 66.81 52.00, 69.98 52.77, 73.00 53.67 L 80.33 56.67 L 86.00 60.33 L 94.00 68.00 L 99.00 76.67 L 101.00 82.67 L 103.00 103.00 L 105.00 110.33 L 109.00 119.33 C 110.87 122.63, 112.90 125.27, 115.00 128.00 L 119.67 133.00 C 122.32 135.33, 125.21 137.47, 128.00 139.33 L 136.33 143.67 L 152.33 147.67 C 156.64 148.26, 160.98 147.95, 165.33 147.67 L 173.00 146.33 L 182.00 143.33 L 189.00 139.67 L 194.33 135.67 L 202.67 126.67 L 196.67 116.00 L 195.67 115.67 L 190.33 122.33 L 185.33 127.00 L 176.00 132.33 L 167.33 135.00 L 151.67 135.00 L 144.00 133.00 C 140.25 131.46, 136.33 129.69, 133.00 127.33 C 129.38 124.76, 126.07 121.60, 123.33 118.33 C 120.77 115.27, 119.22 112.46, 117.67 109.00 L 114.67 99.00 L 113.67 82.33 L 111.67 74.67 L 106.00 63.67 L 97.33 53.67 C 95.12 51.50, 92.84 49.94, 90.33 48.33 L 82.33 44.00 L 72.00 40.33 L 66.67 39.33 C 62.13 39.01, 57.54 38.79, 53.00 39.00 L 45.67 40.33 L 36.67 43.67 L 34.67 42.67 L 34.67 40.33 L 39.67 24.67 L 43.33 16.00 L 86.00 16.00 L 87.33 15.00 L 87.00 3.67 L 33.33 3.67 Z\"/>\n          <path class=\"glyph-red\" fill-rule=\"evenodd\" d=\"M 240.00 11.33 L 228.67 20.33 L 222.33 27.33 L 214.33 39.00 L 212.00 46.33 L 218.67 54.00 L 220.33 54.67 L 225.33 45.67 L 232.33 35.67 L 245.33 23.33 L 256.33 17.00 L 268.67 13.67 L 272.00 14.00 L 274.67 18.33 L 279.67 31.33 L 280.00 34.00 L 288.33 55.33 C 297.70 81.54, 307.01 107.77, 316.33 134.00 L 318.67 137.00 L 324.33 134.33 L 332.00 128.33 L 341.00 118.00 L 345.00 111.33 L 349.00 102.00 L 351.67 90.33 C 352.40 84.13, 352.48 77.90, 352.33 71.67 L 351.00 62.67 L 348.00 52.33 L 340.00 37.67 L 334.67 31.33 L 325.00 23.33 L 313.33 17.67 L 303.33 15.00 L 301.67 15.67 L 304.67 26.33 L 306.33 29.33 L 319.00 36.33 C 322.14 38.58, 325.25 41.65, 327.67 44.67 L 333.67 54.67 L 337.67 67.33 C 338.49 72.24, 338.61 77.36, 338.33 82.33 L 336.00 96.33 L 329.67 110.00 L 327.67 113.00 L 324.33 115.33 L 322.33 113.00 L 319.67 104.00 L 309.33 78.00 L 307.67 71.67 C 299.13 47.96, 290.51 24.28, 281.67 0.67 L 280.00 0.00 L 272.67 0.00 L 256.33 3.33 C 250.64 5.30, 244.91 8.30, 240.00 11.33 Z\"/>\n        </svg>\n        <div class=\"logo-sweep\"></div>\n        <div class=\"logo-scan\"></div>\n      </div>\n\n      <div class=\"done-divider\"></div>\n      <div class=\"done-subtitle\">INTELLIGENT QUANTUM COMPUTER <b>//</b> MOSS</div>\n      <div class=\"done-meta\">\n        <span><i class=\"done-dot\"></i>CORE SYNCHRONIZED</span>\n        <span>COHERENCE 99.984%</span>\n        <span>SYS.NODE 550W-01 ONLINE</span>\n      </div>\n    </div>\n  </div>\n\n  <!-- 故障面板 -->\n  <div id=\"failPanel\">\n    <div class=\"fail-card\">\n      <div class=\"fail-title\">CORE LOAD FAILED</div>\n      <ul>\n        <li><span>[ERR_01]</span> GRAVITY WAVE ANTENNA … TIMEOUT (3000ms)</li>\n        <li><span>[ERR_02]</span> EPHEMERIS TABLE VERIFY … HASH MISMATCH</li>\n        <li><span>[ERR_03]</span> SLEEPER WAKE QUEUE … FORCE ABORT</li>\n      </ul>\n      <div class=\"fail-note\">MOSS OVERRIDE ACTIVE</div>\n    </div>\n  </div>\n\n\n  <!-- 音频层：单条 BGM 覆盖全程 0-9.30s（含 LOGO 落定），不循环，动画结束即停 + 开机台词 -->\n  <audio id=\"bgmAudio\" preload=\"auto\"></audio>\n  <audio id=\"voReport\" preload=\"auto\"></audio>";
    const MOSS_AUDIO_BGM = "";
    const MOSS_AUDIO_VO = "";

    /* ================== 动画引擎 ==================
     * 预览页的整段脚本被原样搬进 mountMossBoot()，只把 `document` 换成
     * 落在 shadow root 里的 shim，因此几何、时序、音频编排与预览完全一致。
     */
    function noop() {}

    function mountMossBoot(host, opts) {
      const root = host.shadowRoot || host.attachShadow({ mode: 'open' });
      root.textContent = '';

      const styleEl = document.createElement('style');
      styleEl.textContent = MOSS_CSS;
      root.appendChild(styleEl);

      const wrap = document.createElement('div');
      wrap.className = 'moss-scope';
      wrap.innerHTML = MOSS_MARKUP;
      root.appendChild(wrap);

      /* 预览页底部控制台的五个按钮在插件里不存在；保留空壳让引擎的
         残留引用保持无副作用。 */
      function ctlStub() {
        return {
          classList: { add: noop, remove: noop, toggle: noop, contains() { return false; } },
          setAttribute: noop,
          removeAttribute: noop,
          addEventListener: noop,
          textContent: '',
        };
      }

      const doc = {
        getElementById(id) { return wrap.querySelector('#' + id); },
        querySelector(selector) { return wrap.querySelector(selector); },
        querySelectorAll(selector) { return wrap.querySelectorAll(selector); },
        createElement(tag) { return document.createElement(tag); },
        createElementNS(ns, tag) { return document.createElementNS(ns, tag); },
        addEventListener(type, listener, options) { document.addEventListener(type, listener, options); },
        removeEventListener(type, listener, options) { document.removeEventListener(type, listener, options); },
        body: wrap,
        documentElement: wrap,
      };

var stage = doc.getElementById('stage');
  var textBlock = doc.getElementById('textBlock');
  var post = doc.getElementById('post');
  var progressRow = doc.getElementById('progressRow');
  var progressTrack = doc.getElementById('progressTrack');
  var progPhase = doc.getElementById('progPhase');
  var eyeWrap = doc.getElementById('eyeWrap');
  var apertureBlades = doc.getElementById('apertureBlades');
  var innerSpiral = doc.getElementById('innerSpiral');
  var lensReticle = doc.getElementById('lensReticle');
  var wordmark = doc.getElementById('wordmark');
  var wordmarkSub = doc.getElementById('wordmarkSub');
  var subRuleWrap = doc.getElementById('subRuleWrap');
  var status = doc.getElementById('status');
  var telemetryStrip = doc.getElementById('telemetryStrip');
  var rogEntryGlow = doc.getElementById('rogEntryGlow');
  var exitGlow = doc.getElementById('exitGlow');
  var done = doc.getElementById('done');
  var failPanel = doc.getElementById('failPanel');
  var laserSweep = doc.getElementById('laserSweep');
  var laserSweepV = doc.getElementById('laserSweepV');
  var pulseWave = doc.getElementById('pulseWave');
  var pulseWave2 = doc.getElementById('pulseWave2');
  var telemetryClock = doc.getElementById('telemetryClock');
  var lockTag = doc.getElementById('lockTag');
  var streamLeft = doc.getElementById('streamLeft');
  var streamRight = doc.getElementById('streamRight');
  var bgCanvas = doc.getElementById('bgCanvas');
  var bgCtx = bgCanvas.getContext('2d');
  var ignFlash = doc.getElementById('ignFlash');
  var exitScan = doc.getElementById('exitScan');
  var bootFrame = doc.getElementById('frame');
  var core = doc.getElementById('core');
  var teleCoherence = doc.getElementById('teleCoherence');
  var teleLatency = doc.getElementById('teleLatency');

  var btnReplay = ctlStub();
  var btnFail = ctlStub();
  var btnTheme = ctlStub();
  var btnRM = ctlStub();
  var btnSound = ctlStub();

  var bgmAudio = doc.getElementById('bgmAudio');
  var voReport = doc.getElementById('voReport');
  var voEls = [voReport];
  var soundOn = true;
  var voTimers = [];
  var audioPrimed = false;

  /* BGM 增益：基准 0.85（立体声源，感知响度较单声道版更高）。
     闪避不用固定比例，而是「台词期间把 BGM 压到 0.50 的绝对上限」：
     BGM 自身前 5.6s 还在从 45% 渐强，固定乘 0.57 会把整段渐强一起削掉；
     绝对上限只在音乐真正起来后才生效，渐强段几乎不动，满功率时的深度与旧版一致。 */
  var BGM_BASE = 0.85;
  var BGM_SPEECH_CAP = 0.50;   /* ≈ 旧版 0.85 × 0.57 = 0.485，满功率段听感不变 */
  var VO_START = 2.80;         /* 台词起点：总指挥 2.88 / 特殊项目研究完毕 3.72（研究完毕正落在 4.35 settle 上）/ 收尾 5.15 */
  var VO_DUR = 2.35;
  var DUCK_IN = 2.50;    /* 台词开口前 0.30s 开始下压 */
  var DUCK_FULL = 2.80;  /* 台词开口时已压到位 */
  var DUCK_HOLD = 5.20;  /* 保持闪避到台词收尾（5.10s）之后 */
  var DUCK_OUT = 5.55;   /* 5.55s 起恢复满功率，给 6.15s 爆点留 0.6s 纯音乐 */

  var SEG_COUNT = 16;
  var SCRAMBLE_CHARS = '0123456789ABCDEFX:';

  var POST_ITEMS = [
    { key: 'OPTIC ARRAY',    val: 'OK',        ok: true },
    { key: 'EPHEMERIS LOCK', val: 'VERIFIED',  ok: true },
    { key: 'CRYO ROSTER',    val: '00 ACTIVE', ok: false },
    { key: 'QUANTUM LOOP',   val: 'LOCKED',    ok: true }
  ];

  var STATUS_LINES = [
    { offset: 0.0,  label: 'COMPUTE CHANNEL',         value: '12/12 READY', ok: false },
    { offset: 0.38, label: 'DIALOG CORE',             value: 'ASSUMED OK', ok: true },
    { offset: 0.76, label: 'QUANTUM MAINTENANCE LOOP', value: 'LOCKED',     ok: true }
  ];

  var CODE_POOL = [
    '0x550W::Q_COHERENCE = 0.999984',
    'UEG.NET // EPHEMERIS_SYNC [LOCK]',
    'MOSS.OPTIC.CAL :: f/1.4 GAIN=+2.4dB',
    'MEM_ADDR 0x7FF9A4C0 -> VERIFIED',
    'QUANTUM_GATE [HADAMARD] :: φ=0.0041',
    'SYS.OVERRIDE >> 550W_CORE_01',
    'CRYO_MANIFEST [00/00] :: IDLE',
    'THRUSTER_TELEMETRY :: NOMINAL',
    'NAV_MATRIX [3.14159, 0.0021, 9.81]',
    'KERNEL_SEQ_04 :: HASH_CHECK_PASS',
    'OPTIC_IRIS :: STEPPER_CALIB_OK',
    'LINK://EARTH_ENGINE_GRID_12'
  ];

  var TYPE_SPEED = 42;
  var rafId = null;
  var t0 = null;
  var lastTelemetryTick = -1;
  var flags = {};
  var lastStreamTick = 0;
  var bladeEls = [];
  var bgNodes = [];
  var scanLineY = -100;
  var bgBurst = 0;
  var rainCols = [];
  var bgGlitch = { t: 0, y: 0, h: 0 };

  /* 背景数据雨：一列列下落短刻度，给代码场持续的纵向流动 */
  function seedRain(w, h) {
    rainCols = [];
    var count = Math.max(26, Math.round(w / 34));
    for (var i = 0; i < count; i++) {
      rainCols.push({
        x: Math.round(Math.random() * w),
        y: Math.random() * h,
        v: 34 + Math.random() * 150,
        len: 8 + Math.random() * 40,
        k: Math.random(),
        red: Math.random() < 0.22
      });
    }
  }
  var urlParams = new URLSearchParams('');
  var seekSec = parseFloat(urlParams.get('t'));
  var holdSeek = urlParams.get('hold') === '1';

  /* 只认 body.rm：系统偏好会在初始化时折算成这个类，保证 JS 与 CSS 判据一致 */
  function isReduced() {
    return doc.body.classList.contains('rm');
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function buildIrisBlades() {
    var SVG_NS = 'http://www.w3.org/2000/svg';
    apertureBlades.innerHTML = '';
    bladeEls = [];
    var count = 8;
    for (var i = 0; i < count; i++) {
      var deg = i * (360 / count);
      var g = doc.createElementNS(SVG_NS, 'g');
      g.setAttribute('transform', 'rotate(' + deg + ' 160 160)');

      var blade = doc.createElementNS(SVG_NS, 'path');
      blade.setAttribute('class', 'iris-blade');
      blade.setAttribute('d', 'M 225.4 66.6 A 114 114 0 0 1 189.5 270.1 L 204.4 197.3 Q 227.3 169.5 225.4 66.6 Z');
      blade.setAttribute('fill', 'url(#bladeMetal)');
      blade.setAttribute('stroke', 'rgba(255,255,255,0.16)');
      blade.setAttribute('stroke-width', '0.75');
      bladeEls.push(blade);

      g.appendChild(blade);
      apertureBlades.appendChild(g);
    }
    setIrisAngle(36);
  }

  function setIrisAngle(deg) {
    for (var i = 0; i < bladeEls.length; i++) {
      bladeEls[i].style.transform = 'rotate(' + deg + 'deg)';
    }
  }

  /* 镜片内环旋绕红线：阿基米德螺旋，逐条按半径生成，避免在 HTML 里堆长路径 */
  function buildInnerSpiral() {
    var SVG_NS = 'http://www.w3.org/2000/svg';
    if (!innerSpiral) return;
    innerSpiral.innerHTML = '';

    var makeCoil = function(opts) {
      var r0 = opts.r0, r1 = opts.r1, turns = opts.turns;
      var phase = opts.phase || 0;
      var total = turns * Math.PI * 2;
      var step = 0.14;
      var pts = [];
      var ex = 160, ey = 160;
      for (var a = 0; a <= total; a += step) {
        var rad = r0 + (r1 - r0) * (a / total);
        var ang = a + phase;
        ex = 160 + rad * Math.cos(ang);
        ey = 160 + rad * Math.sin(ang);
        pts.push(ex.toFixed(1) + ' ' + ey.toFixed(1));
      }

      var g = doc.createElementNS(SVG_NS, 'g');
      g.setAttribute('class', opts.cls);

      var p = doc.createElementNS(SVG_NS, 'path');
      p.setAttribute('d', 'M ' + pts.join(' L '));
      p.setAttribute('fill', 'none');
      p.setAttribute('stroke', opts.stroke);
      p.setAttribute('stroke-width', opts.width);
      p.setAttribute('stroke-linecap', 'round');
      p.setAttribute('stroke-linejoin', 'round');
      if (opts.dash) p.setAttribute('stroke-dasharray', opts.dash);
      g.appendChild(p);

      /* 随螺旋一起旋转的发光头部：让“旋绕”有明确的运动指向 */
      if (opts.head) {
        var halo = doc.createElementNS(SVG_NS, 'circle');
        halo.setAttribute('cx', ex.toFixed(1));
        halo.setAttribute('cy', ey.toFixed(1));
        halo.setAttribute('r', String(opts.head * 3.4));
        halo.setAttribute('fill', 'rgba(255,60,60,0.20)');
        g.appendChild(halo);

        var dot = doc.createElementNS(SVG_NS, 'circle');
        dot.setAttribute('cx', ex.toFixed(1));
        dot.setAttribute('cy', ey.toFixed(1));
        dot.setAttribute('r', String(opts.head));
        dot.setAttribute('fill', 'rgba(255,190,190,0.95)');
        g.appendChild(dot);
      }

      innerSpiral.appendChild(g);
    };

    /* 主旋线：一圈半，从内环刮到镜片边缘，最亮最粗 */
    makeCoil({ r0: 79.5, r1: 92.0, turns: 1.6, cls: 'spiral-a',
               stroke: 'rgba(255,42,42,0.92)', width: 3.2, head: 1.7 });
    /* 反向内收旋线：与主线交错咬合，形成缠绕感 */
    makeCoil({ r0: 92.0, r1: 80.5, turns: 1.15, cls: 'spiral-b',
               stroke: 'rgba(255,88,88,0.72)', width: 1.9, dash: '17 10', phase: 1.35 });
  }

  /* 镜筒内侧标线环：分段弧 + 细刻度 + 高速扫掠弧 */
  function buildLensReticle() {
    var SVG_NS = 'http://www.w3.org/2000/svg';
    if (!lensReticle) return;
    lensReticle.innerHTML = '';

    var polar = function(r, a) {
      return [(160 + r * Math.cos(a)).toFixed(1), (160 + r * Math.sin(a)).toFixed(1)];
    };
    var arcD = function(r, a0, a1) {
      var p0 = polar(r, a0), p1 = polar(r, a1);
      var large = (a1 - a0) > Math.PI ? 1 : 0;
      return 'M ' + p0[0] + ' ' + p0[1] + ' A ' + r + ' ' + r + ' 0 ' + large + ' 1 ' + p1[0] + ' ' + p1[1];
    };
    var mkGroup = function(cls) {
      var g = doc.createElementNS(SVG_NS, 'g');
      g.setAttribute('class', cls);
      lensReticle.appendChild(g);
      return g;
    };
    var mkPath = function(parent, d, stroke, width, cap) {
      var p = doc.createElementNS(SVG_NS, 'path');
      p.setAttribute('d', d);
      p.setAttribute('fill', 'none');
      p.setAttribute('stroke', stroke);
      p.setAttribute('stroke-width', String(width));
      p.setAttribute('stroke-linecap', cap || 'butt');
      parent.appendChild(p);
      return p;
    };

    /* 三段粗弧：绕镜筒内侧缓慢巡行 */
    var arcs = mkGroup('ret-arcs');
    var segs = [[-0.10, 1.02], [1.22, 2.38], [2.58, 3.86], [4.06, 5.28]];
    for (var i = 0; i < segs.length; i++) {
      mkPath(arcs, arcD(100.6, segs[i][0], segs[i][1]), 'rgba(255,45,45,0.5)', 1.7, 'round');
    }

    /* 48 根细刻度：反向慢转，提供精密仪表感 */
    var ticks = mkGroup('ret-ticks');
    for (var k = 0; k < 48; k++) {
      var ang = k * (Math.PI * 2 / 48);
      var major = k % 4 === 0;
      var r0t = 103.0;
      var r1t = major ? 106.6 : 105.0;
      var a = polar(r0t, ang), b = polar(r1t, ang);
      mkPath(ticks, 'M ' + a[0] + ' ' + a[1] + ' L ' + b[0] + ' ' + b[1],
             major ? 'rgba(210,222,240,0.30)' : 'rgba(200,214,232,0.16)', major ? 1.15 : 0.85);
    }

    /* 高速扫掠弧：一圈 4.2s，读作雷达扫描头 */
    var sweep = mkGroup('ret-sweep');
    mkPath(sweep, arcD(99.2, -0.34, 0.30), 'rgba(255,90,90,0.28)', 5.0, 'round');
    mkPath(sweep, arcD(99.2, -0.16, 0.16), 'rgba(255,150,150,0.92)', 2.2, 'round');
    mkPath(sweep, arcD(105.6, -0.10, 0.10), 'rgba(255,70,70,0.55)', 1.4, 'round');
  }

  function triggerPulse() {
    [pulseWave, pulseWave2].forEach(function(el) {
      if (!el) return;
      el.classList.remove('ping');
      void el.offsetWidth;
      el.classList.add('ping');
    });
  }

  function triggerLaser() {
    [laserSweep, laserSweepV].forEach(function(el) {
      if (!el) return;
      el.classList.remove('fire');
      void el.offsetWidth;
      el.classList.add('fire');
    });
  }

  /* 锁定状态变更：角标红闪反馈 */
  function setLock(text) {
    if (lockTag) lockTag.innerHTML = 'QUANTUM LOCK: <em>' + text + '</em>';
    flashScan();
  }

  /* 取景框扫描闪光（锁定/回落复用） */
  function flashScan() {
    if (!bootFrame || isReduced()) return;
    bootFrame.classList.remove('lockFlash');
    void bootFrame.offsetWidth;
    bootFrame.classList.add('lockFlash');
    setTimeout(function() { bootFrame.classList.remove('lockFlash'); }, 620);
  }

  function resizeBg() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    bgCanvas.width = Math.floor(window.innerWidth * dpr);
    bgCanvas.height = Math.floor(window.innerHeight * dpr);
    bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawnBgNode(initial) {
    var w = window.innerWidth;
    var h = window.innerHeight;
    var text = CODE_POOL[Math.floor(Math.random() * CODE_POOL.length)];
    var x, y;
    for (var tries = 0; tries < 5; tries++) {
      x = 42 + Math.random() * Math.max(120, w - 260);
      y = 64 + Math.random() * Math.max(120, h - 130);
      var dx = Math.abs(x - w * 0.5);
      var dy = Math.abs(y - h * 0.48);
      if (dx > w * 0.17 || dy > h * 0.22) break;
    }
    return {
      x: x, y: y,
      vx: (Math.random() - 0.5) * 8,
      text: text,
      isRed: Math.random() < 0.18,
      age: initial ? Math.random() * 2.5 : 0,
      life: 1.6 + Math.random() * 2.4,
      maxAlpha: 0.045 + Math.random() * 0.075,
      flashAt: 0.15 + Math.random() * 0.5
    };
  }

  function initBgNodes() {
    bgNodes = [];
    var count = window.innerWidth < 760 ? 14 : 26;
    for (var i = 0; i < count; i++) {
      bgNodes.push(spawnBgNode(true));
    }
  }

  var lastBgTime = 0;
  function renderBg(now) {
    var dt = lastBgTime ? Math.min((now - lastBgTime) / 1000, 0.05) : 0.016;
    lastBgTime = now;

    var w = window.innerWidth;
    var h = window.innerHeight;
    var archive = doc.body.classList.contains('archive');
    var rm = isReduced();

    bgCtx.clearRect(0, 0, w, h);

    var cx = w * 0.5;
    var cy = h * 0.48;
    bgCtx.save();
    bgCtx.strokeStyle = archive ? 'rgba(54, 47, 44, 0.055)' : 'rgba(200, 212, 228, 0.045)';
    bgCtx.lineWidth = 1;
    var baseR = Math.min(w, h) * 0.34;
    bgCtx.setLineDash([2, 10]);
    bgCtx.beginPath();
    bgCtx.arc(cx, cy, baseR, 0, Math.PI * 2);
    bgCtx.stroke();

    bgCtx.setLineDash([12, 28]);
    bgCtx.beginPath();
    bgCtx.arc(cx, cy, baseR * 1.28, (now * 0.00004) % (Math.PI * 2), (now * 0.00004) % (Math.PI * 2) + Math.PI * 2);
    bgCtx.stroke();
    bgCtx.restore();

    if (rm) {
      scheduleBg();
      return;
    }

    bgBurst = Math.max(0, bgBurst - dt * 1.4);

    /* 数据雨：纵向流动的短刻度 */
    if (rainCols.length === 0) seedRain(w, h);
    bgCtx.save();
    bgCtx.lineWidth = 1;
    for (var ri = 0; ri < rainCols.length; ri++) {
      var rc = rainCols[ri];
      rc.y += rc.v * dt * (1 + bgBurst * 3.4);
      if (rc.y > h + 140) {
        rc.y = -Math.random() * h * 0.6;
        rc.v = 34 + Math.random() * 150;
        rc.len = 8 + Math.random() * 40;
        rc.k = Math.random();
        rc.red = Math.random() < 0.22;
      }
      var ra = (0.045 + rc.k * 0.055) * (1 + bgBurst * 1.6);
      if (rc.red && !archive) {
        bgCtx.strokeStyle = 'rgba(255, 48, 48, ' + ra.toFixed(3) + ')';
      } else {
        bgCtx.strokeStyle = archive
          ? 'rgba(54, 47, 44, ' + ra.toFixed(3) + ')'
          : 'rgba(180, 200, 228, ' + ra.toFixed(3) + ')';
      }
      bgCtx.beginPath();
      bgCtx.moveTo(rc.x, rc.y);
      bgCtx.lineTo(rc.x, rc.y + rc.len);
      bgCtx.stroke();
    }
    bgCtx.restore();

    /* 偶发横向撕裂带：给静态代码场一点不安定的颗粒 */
    if (bgGlitch.t <= 0) {
      if (Math.random() < 0.014 || bgBurst > 0.55) {
        bgGlitch.t = 0.05 + Math.random() * 0.07;
        bgGlitch.y = Math.random() * h;
        bgGlitch.h = 2 + Math.random() * 11;
      }
    }
    if (bgGlitch.t > 0) {
      bgGlitch.t -= dt;
      var ga = 0.035 + bgBurst * 0.075;
      var gg = bgCtx.createLinearGradient(0, 0, w, 0);
      gg.addColorStop(0, 'transparent');
      gg.addColorStop(0.28, 'rgba(255, 48, 48, ' + ga.toFixed(3) + ')');
      gg.addColorStop(0.52, 'rgba(206, 224, 255, ' + (ga * 0.55).toFixed(3) + ')');
      gg.addColorStop(1, 'transparent');
      bgCtx.fillStyle = gg;
      bgCtx.fillRect(0, bgGlitch.y, w, bgGlitch.h);
    }

    scanLineY += dt * 44;
    if (scanLineY > h + 40) scanLineY = -40;
    var scanGrad = bgCtx.createLinearGradient(0, scanLineY, w, scanLineY);
    var scanColor = archive ? 'rgba(184, 37, 37, 0.05)' : 'rgba(255, 36, 36, 0.045)';
    scanGrad.addColorStop(0, 'transparent');
    scanGrad.addColorStop(0.5, scanColor);
    scanGrad.addColorStop(1, 'transparent');
    bgCtx.fillStyle = scanGrad;
    bgCtx.fillRect(0, scanLineY, w, 1);

    bgCtx.font = '11px "JetBrains Mono", "Cascadia Mono", Consolas, monospace';
    for (var i = 0; i < bgNodes.length; i++) {
      var n = bgNodes[i];
      n.age += dt * (1 + bgBurst * 1.8);
      n.x += n.vx * dt;
      if (n.age >= n.life) {
        bgNodes[i] = spawnBgNode(false);
        continue;
      }
      var p = n.age / n.life;
      var env = p < 0.18 ? (p / 0.18) : (p > 0.72 ? (1 - p) / 0.28 : 1);
      var flashBoost = Math.abs(p - n.flashAt) < 0.06 ? 1.65 : 1;
      var alpha = clamp(n.maxAlpha * env * flashBoost + bgBurst * 0.055, 0, 0.2);

      var charsShown = p < 0.22 ? Math.max(2, Math.floor((p / 0.22) * n.text.length)) : n.text.length;
      var str = n.text.slice(0, charsShown);

      if (n.isRed) {
        bgCtx.fillStyle = archive
          ? 'rgba(184, 37, 37, ' + alpha.toFixed(3) + ')'
          : 'rgba(255, 42, 42, ' + alpha.toFixed(3) + ')';
      } else {
        bgCtx.fillStyle = archive
          ? 'rgba(54, 47, 44, ' + alpha.toFixed(3) + ')'
          : 'rgba(195, 208, 224, ' + alpha.toFixed(3) + ')';
      }
      bgCtx.fillText(str, n.x, n.y);
    }

    scheduleBg();
  }

  function updateStreams(t) {
    if (!streamLeft || !streamRight) return;
    if (t - lastStreamTick < 0.11) return;
    lastStreamTick = t;
    var hex = function() {
      return Math.floor(Math.random() * 0xffff).toString(16).toUpperCase().padStart(4, '0');
    };
    var leftLines = [];
    var rightLines = [];
    for (var i = 0; i < 7; i++) {
      leftLines.push('0x' + hex() + ' : ' + hex());
      rightLines.push('QUBIT_' + i + ' [' + (Math.random() * 0.99).toFixed(3) + ']');
    }
    streamLeft.innerHTML = leftLines.join('<br>');
    streamRight.innerHTML = rightLines.join('<br>');
  }

  function initDOM() {
    post.innerHTML = POST_ITEMS.map(function(item) {
      return (
        '<div class="post-line" data-key="' + item.key + '" data-val="' + item.val + '" data-ok="' + (item.ok ? '1' : '0') + '">' +
          '<span class="post-key"></span>' +
          '<span class="post-dots"></span>' +
          '<span class="post-val"></span>' +
          '<span class="post-cursor">▍</span>' +
        '</div>'
      );
    }).join('');

    var segs = '';
    for (var s = 0; s < SEG_COUNT; s++) {
      segs += '<i class="prog-seg"></i>';
    }
    progressTrack.innerHTML = segs;

    status.innerHTML = STATUS_LINES.map(function(item) {
      return (
        '<div class="status-line">' +
          '<i></i>' +
          '<span class="st-label">' + item.label + '</span>' +
          '<span class="st-leader"></span>' +
          '<span class="st-val"></span>' +
        '</div>'
      );
    }).join('');
  }

  function renderProgress(p) {
    var segEls = progressTrack.children;
    var litCount = Math.round(p * SEG_COUNT);
    for (var i = 0; i < segEls.length; i++) {
      segEls[i].classList.remove('active', 'head');
      if (i < litCount) {
        segEls[i].classList.add('active');
        if (i === litCount - 1 && p < 1) {
          segEls[i].classList.add('head');
        }
      }
    }
    if (progPhase) {
      progPhase.textContent = p < 0.55 ? 'SEQ_01 // HARDWARE POST' : (p < 1 ? 'SEQ_02 // OPTIC LINK' : 'SEQ_03 // CORE READY');
    }
    if (p >= 1) progressTrack.classList.add('complete');
  }

  function scrambleChar(seed) {
    return SCRAMBLE_CHARS[Math.floor(Math.abs(Math.sin(seed * 97.13)) * SCRAMBLE_CHARS.length) % SCRAMBLE_CHARS.length];
  }

  function renderPost(t) {
    var instant = isReduced();
    var lines = post.children;
    for (var idx = 0; idx < lines.length; idx++) {
      var el = lines[idx];
      var key = el.getAttribute('data-key');
      var val = el.getAttribute('data-val');
      var isOk = el.getAttribute('data-ok') === '1';
      var totalLen = key.length + val.length;
      var shown = instant ? totalLen : Math.max(0, Math.floor((t - 0.35 - idx * 0.34) * TYPE_SPEED));

      var keyEl = el.querySelector('.post-key');
      var valEl = el.querySelector('.post-val');

      if (shown <= key.length) {
        var kPrefix = key.slice(0, Math.max(0, shown - 1));
        var kTail = shown > 0 && shown < key.length && !instant ? scrambleChar(t * 25 + idx) : key.slice(Math.max(0, shown - 1), shown);
        keyEl.textContent = kPrefix + kTail;
        valEl.textContent = '';
        valEl.className = 'post-val';
        el.classList.remove('done');
      } else if (shown < totalLen) {
        keyEl.textContent = key;
        var vLen = shown - key.length;
        var vPrefix = val.slice(0, Math.max(0, vLen - 1));
        var vTail = !instant ? scrambleChar(t * 31 + idx) : val.slice(Math.max(0, vLen - 1), vLen);
        valEl.textContent = vPrefix + vTail;
        valEl.className = 'post-val';
        el.classList.remove('done');
      } else {
        keyEl.textContent = key;
        valEl.textContent = val;
        valEl.className = isOk ? 'post-val ok' : 'post-val';
        if (!el.classList.contains('done')) {
          el.classList.add('done');
          el.classList.add('lock-flash');
        }
      }
    }
  }

  function tick(now) {
    if (!t0) {
      t0 = (!isNaN(seekSec) && seekSec > 0) ? (now - seekSec * 1000) : now;
    }
    var t = (holdSeek && !isNaN(seekSec)) ? seekSec : (now - t0) / 1000;
    var rm = isReduced();

    if (telemetryClock) {
      telemetryClock.textContent = 'T+' + t.toFixed(3).padStart(6, '0') + 's';
    }

    var glyphs = wordmark.querySelectorAll('.moss-letter');

    if (rm) {
      textBlock.classList.add('recede');
      eyeWrap.classList.add('lit', 'settle');
      setIrisAngle(0);
      wordmark.style.opacity = '1';
      wordmarkSub.classList.add('on');
      subRuleWrap.classList.add('on');
      telemetryStrip.classList.add('on');
      if (lockTag) lockTag.innerHTML = 'QUANTUM LOCK: <em>ACTIVE</em>';
      for (var i = 0; i < glyphs.length; i++) glyphs[i].classList.add('on');
      for (var j = 0; j < status.children.length; j++) {
        var rmLine = status.children[j];
        rmLine.classList.add('on', 'st-done');
        var rmVal = rmLine.querySelector('.st-val');
        rmVal.textContent = STATUS_LINES[j].value;
        if (STATUS_LINES[j].ok) rmVal.classList.add('ok');
      }
      /* 减少动态 ≠ 不交代结局：6.40s 后仍要交出终幕 LOGO，只是全程无运动 */
      if (t >= 6.40) {
        stage.classList.add('gone');
        done.classList.add('show');
      }
      rafId = requestAnimationFrame(tick);
      return;
    }

    /* BGM 音量自动化：台词段温和闪避，6.15s 爆点前回到满功率（逐帧计算，无跳变） */
    if (soundOn && !bgmAudio.paused) {
      /* 台词期间把 BGM 压到绝对上限，台词外回到基准；逐帧插值，无跳变 */
      var duckTarget = Math.min(BGM_BASE, BGM_SPEECH_CAP);
      var duckAmt = 0;
      if (t >= DUCK_IN && t < DUCK_FULL) {
        duckAmt = (t - DUCK_IN) / (DUCK_FULL - DUCK_IN);
      } else if (t >= DUCK_FULL && t < DUCK_HOLD) {
        duckAmt = 1;
      } else if (t >= DUCK_HOLD && t < DUCK_OUT) {
        duckAmt = 1 - (t - DUCK_HOLD) / (DUCK_OUT - DUCK_HOLD);
      }
      bgmAudio.volume = BGM_BASE + (duckTarget - BGM_BASE) * duckAmt;
    }

    if (t < 2.6) {
      updateStreams(t);
    } else if (!flags.streamLocked) {
      flags.streamLocked = true;
      if (streamLeft) streamLeft.style.opacity = '0.22';
      if (streamRight) streamRight.style.opacity = '0.22';
    }

    if (t >= 0.35 && t < 2.55) {
      post.style.opacity = '1';
      progressRow.style.opacity = '1';
      renderPost(t);
      renderProgress(clamp((t - 0.35) / 1.9, 0, 1));
    }

    /* 1.35s: MOSS 登场 + 云台旋转锁定 + 光圈开启 + ROG 红光 */
    if (t >= 1.35 && !flags.lit) {
      flags.lit = true;
      eyeWrap.classList.add('lit');
      setIrisAngle(0);
      triggerPulse();
      bgBurst = 0.9;
      setLock('IGNITION');
      if (ignFlash) {
        ignFlash.classList.remove('flash');
        void ignFlash.offsetWidth;
        ignFlash.classList.add('flash');
      }
    }
    if (t >= 1.35 && t < 2.38) {
      var entryP = (t - 1.35) / 1.03;
      var rogAlpha = entryP < 0.18 ? (entryP / 0.18) : Math.pow(1 - (entryP - 0.18) / 0.82, 1.7);
      rogEntryGlow.style.opacity = String(clamp(rogAlpha, 0, 1));
    } else if (rogEntryGlow.style.opacity !== '0') {
      rogEntryGlow.style.opacity = '0';
    }

    /* 2.55s: 推近特写 + 云台转位 + 双轴激光扫描 */
    if (t >= 2.55 && !flags.closeup) {
      flags.closeup = true;
      textBlock.classList.add('recede');
      eyeWrap.classList.add('closeup');
      bgBurst = 0.55;
      setLock('SCANNING');
      stage.classList.add('push');
      setTimeout(function() { stage.classList.remove('push'); }, 900);
      setTimeout(triggerLaser, 240);
    }

    /* 3.48s: 光圈微眨 + 云台扭矩微踢 */
    if (t >= 3.48 && !flags.blinked) {
      flags.blinked = true;
      eyeWrap.classList.add('blink');
      setIrisAngle(34);
      setTimeout(function() {
        eyeWrap.classList.remove('blink');
        setIrisAngle(10);
      }, 175);
    }

    /* 5.6s: 二次微眨（双眨节奏） */
    if (t >= 5.6 && !flags.thirdBlink) {
      flags.thirdBlink = true;
      eyeWrap.classList.add('blink');
      setIrisAngle(34);
      setTimeout(function() {
        eyeWrap.classList.remove('blink');
        setIrisAngle(10);
      }, 175);
    }

    /* 4.35s: 回落就位 + 核心心跳 + 定制 MOSS 字标 + 遥测信息 */
    if (t >= 4.35 && !flags.settle) {
      flags.settle = true;
      eyeWrap.classList.remove('closeup');
      eyeWrap.classList.add('settle');
      wordmark.style.opacity = '1';
      wordmarkSub.classList.add('on');
      subRuleWrap.classList.add('on');
      setLock('ACTIVE');
      flashScan();
      setIrisAngle(10);
      bgBurst = 0.5;
      if (core) {
        core.classList.remove('settleBeat');
        void core.offsetWidth;
        core.classList.add('settleBeat');
        setTimeout(function() { core.classList.remove('settleBeat'); }, 1200);
      }
    }

    if (t >= 4.35) {
      for (var k = 0; k < glyphs.length; k++) {
        if (t >= 4.35 + k * 0.08 && !glyphs[k].classList.contains('on')) {
          glyphs[k].classList.add('on');
        }
      }
    }

    if (t >= 4.85) {
      var elapsed = t - 4.85;
      for (var m = 0; m < STATUS_LINES.length; m++) {
        var line = status.children[m];
        var since = elapsed - STATUS_LINES[m].offset;
        if (since < 0) continue;
        if (!line.classList.contains('on')) line.classList.add('on');
        var valEl = line.querySelector('.st-val');
        var full = STATUS_LINES[m].value;
        var chars = Math.min(full.length, Math.floor(since * 24));
        if (chars < full.length) {
          valEl.textContent = full.slice(0, chars);
        } else if (!line.classList.contains('st-done')) {
          valEl.textContent = full;
          valEl.classList.add('ok');
          line.classList.add('st-done');
        }
      }
      if (elapsed >= 0.95 && !flags.stripOn) {
        flags.stripOn = true;
        telemetryStrip.classList.add('on');
      }
    }

    /* 遥测末位持续微跳：信息矩阵是活的，不是一张静态截图 */
    if (t >= 5.75 && t < 6.15 && t - lastTelemetryTick > 0.17) {
      lastTelemetryTick = t;
      if (teleCoherence) teleCoherence.textContent = (99.972 + Math.random() * 0.026).toFixed(3) + '%';
      if (teleLatency) teleLatency.textContent = (0.017 + Math.random() * 0.008).toFixed(3) + 'ms';
    }

    /* 6.15s - 6.40s: 退场旋转收缩 + 瞬间闪光 + 下电扫描线 + 终幕字标 */
    if (t >= 6.15) {
      if (!flags.closing) {
        flags.closing = true;
        triggerPulse();
        setIrisAngle(38);
        eyeWrap.classList.add('exit-collapse');
        bgBurst = 0.75;
        stage.classList.add('shake');
        setTimeout(function() { stage.classList.remove('shake'); }, 520);
        if (exitScan) {
          exitScan.classList.remove('run');
          void exitScan.offsetWidth;
          exitScan.classList.add('run');
        }
        if (ignFlash) {
          ignFlash.classList.remove('flash');
          void ignFlash.offsetWidth;
          ignFlash.classList.add('flash');
        }
      }
      var exitT = clamp((t - 6.15) / 0.26, 0, 1);
      var glowAlpha;
      if (exitT < 0.12) {
        glowAlpha = exitT / 0.12;
      } else {
        glowAlpha = Math.pow(1 - (exitT - 0.12) / 0.88, 2.4);
      }
      exitGlow.style.opacity = String(clamp(glowAlpha, 0, 1));

      if (t >= 6.28 && !flags.stageFade) {
        flags.stageFade = true;
        stage.classList.add('gone');
      }

      if (t >= 6.40) {
        exitGlow.style.opacity = '0';
        done.classList.add('show');
        /* LOGO 幕开始：音乐继续铺，直到 LOGO 落定（9.30s）才停 */
        return;
      }
    }

    rafId = requestAnimationFrame(tick);
  }

  function stopAudio() {
    for (var i = 0; i < voTimers.length; i++) clearTimeout(voTimers[i]);
    voTimers = [];
    bgmAudio.pause();
    bgmAudio.currentTime = 0;
    for (var j = 0; j < voEls.length; j++) {
      voEls[j].pause();
      voEls[j].currentTime = 0;
    }
  }

  /* t0 来自 rAF 的时间戳（performance.now 基准），取当前进度必须用同一基准，
     不能用 Date.now()——两者差一个纪元量级，会导致恢复播放永不生效 */
  function nowSec() {
    if (t0 === null || t0 === undefined) return 0;
    return (performance.now() - t0) / 1000;
  }

  /* 从动画当前进度接续音频：BGM 对齐到同一时刻，台词未到点就补上，到 9.4s 收尾 */
  function resumeAudioFrom(el) {
    if (!soundOn) return;
    if (!(el >= 0) || el >= 9.4) return;
    bgmAudio.volume = BGM_BASE;
    bgmAudio.currentTime = Math.min(el, bgmAudio.duration || 9.4);
    bgmAudio.play().catch(function() {});
    voTimers.push(setTimeout(function() { bgmAudio.pause(); }, (9.4 - el) * 1000));
    /* 台词：未开口就等点起播，已开口就按进度 seek 进去，避免重复念前半句 */
    if (el < VO_START + VO_DUR) {
      var voOff = Math.max(0, el - VO_START);
      voTimers.push(setTimeout(function() {
        voReport.currentTime = Math.min(voOff, VO_DUR - 0.05);
        voReport.play().catch(function() {});
      }, Math.max(0, VO_START * 1000 - el * 1000)));
    }
  }

  /* 插件里第一次指针/按键手势就是"跳过并进入页面"，补播逻辑不可能既生效
     又不违反"进入页面必须静音"，所以这里不再挂任何监听。 */
  function primeAudio() {
    audioPrimed = true;
  }

  function startAudio() {
    primeAudio();
    if (!soundOn) return;
    stopAudio();
    bgmAudio.volume = BGM_BASE;
    bgmAudio.currentTime = 0;
    bgmAudio.play().catch(function (error) {
      /* 浏览器策略拦下自动播放时无手势可用：如实记录，不假装还能补播 */
      console.warn('[moss-boot] autoplay blocked, the boot score stays silent', error);
    });
    voReport.volume = 1.0;
    /* 台词 2.80s 起：总指挥 2.88 / 特殊项目研究完毕 3.72-5.10 / 收尾 5.15 */
    voTimers.push(setTimeout(function() {
      voReport.currentTime = 0;
      voReport.play().catch(function() {});
    }, VO_START * 1000));
    /* 动画落定 9.30s；音乐文件在 9.40s 自然淡至静音，停在此处即无硬切 */
    voTimers.push(setTimeout(function() {
      bgmAudio.pause();
    }, 9400));
    /* 自动播放被拦时，提示用户点一下解锁声音 */
    setTimeout(function() {
      if (soundOn && bgmAudio.paused) btnSound.classList.add('nudge');
    }, 1500);
  }

  function play() {
    if (rafId) cancelAnimationFrame(rafId);
    t0 = null;
    flags = {};
    lastStreamTick = 0;
    lastTelemetryTick = -1;
    bgBurst = 0.45;

    stage.classList.remove('gone');
    done.classList.remove('show');
    failPanel.classList.remove('show');
    textBlock.classList.remove('recede');
    wordmarkSub.classList.remove('on');
    subRuleWrap.classList.remove('on');
    telemetryStrip.classList.remove('on');

    if (lockTag) lockTag.innerHTML = 'QUANTUM LOCK: <em>STANDBY</em>';
    if (streamLeft) streamLeft.style.opacity = '0.42';
    if (streamRight) streamRight.style.opacity = '0.42';

    eyeWrap.classList.remove('lit', 'closeup', 'settle', 'blink', 'exit-collapse');
    eyeWrap.style.transform = '';
    eyeWrap.style.opacity = '';
    setIrisAngle(36);
    stage.classList.remove('push');
    stage.classList.remove('shake');
    if (ignFlash) ignFlash.classList.remove('flash');
    if (exitScan) exitScan.classList.remove('run');
    if (core) core.classList.remove('settleBeat');

    wordmark.style.opacity = '0';
    var glyphs = wordmark.querySelectorAll('.moss-letter');
    for (var i = 0; i < glyphs.length; i++) {
      glyphs[i].classList.remove('on');
    }

    post.style.opacity = '0';
    progressRow.style.opacity = '0';
    rogEntryGlow.style.opacity = '0';
    exitGlow.style.opacity = '0';
    progressTrack.classList.remove('complete');

    initDOM();
    renderProgress(0);
    updateStreams(0);
    startAudio();
    rafId = requestAnimationFrame(tick);
  }

      /* ================== 插件适配层 ==================
       * 预览页原来在这里接按钮（REPLAY / FAIL STATE / ARCHIVE / RM / SOUND），
       * 插件里这些开关搬到设置面板，这里只留三种收场：
       *   skip  —— 点击或按键，立即结束（音频同步停止）
       *   done  —— 自然播完，9.40s 收尾
       *   fail  —— DSH 启动失败，切到 FAIL STATE
       */
      var MOSS_END_AT = 9.4;
      var __disposed = false;
      var bgStopped = false;
      var bgRaf = 0;
      var ended = false;
      var endTimer = null;

      soundOn = opts.sound !== false;
      /* 台词可以单独关掉：BGM 照常，只让总指挥那几句不出声。包一层 play，
         台词到点也不会真的起播；BGM 的闪避编排照旧（那是配乐自己的编排，
         不是台词的附属品）。开关只在下次启动生效，与其它开关一致。 */
      var voiceOn = opts.voice !== false;
      if (!voiceOn) {
        voReport.play = function () { return Promise.resolve(); };
      }
      if (opts.archive) wrap.classList.add('archive');
      if (opts.reducedMotion) wrap.classList.add('rm');

      /* 音频由 Host 侧路由提供（内联 base64 会让模块膨胀到 2.4 MiB 而拖慢首帧）；
         构建时若带 --inline-audio，则退回内联 data URL。 */
      function trackUrl(file, inline) {
        if (inline) return inline;
        return '/plugins/moss-550w-boot/audio/' + file;
      }

      bgmAudio.src = trackUrl('bgm.wav', MOSS_AUDIO_BGM);
      voReport.src = trackUrl('vo.wav', MOSS_AUDIO_VO);

      function onTrackError(which) {
        return function (event) {
          var el = event && event.currentTarget;
          var code = el && el.error ? el.error.code : null;
          reportDiag('audio-error', { which: which, code: code });
          console.warn('[moss-boot] ' + which + ' track failed to load (code ' + String(code) + ')');
        };
      }

      bgmAudio.addEventListener('error', onTrackError('bgm'));
      voReport.addEventListener('error', onTrackError('vo'));

      /* 背景逐帧跟满刷新率（和预览页一致），画布像素密度保持预览页原样（dpr 上限 2）。
         保留句柄只是为了退场时能真正停下，不是为了降帧：曾试过 30fps 与 1.5x 像素，
         用户实测"占用没变低、还更卡"，已按用户要求全部还原——占用高就占用高。 */
      function scheduleBg() {
        if (bgStopped || bgRaf) return;
        bgRaf = requestAnimationFrame(bgFrame);
      }

      function bgFrame(now) {
        bgRaf = 0;
        if (bgStopped) return;
        renderBg(now);
        scheduleBg();
      }

      /* 立即静音：进入 DSH 页面后声音必须停，任何补播路径都不能再响 */
      function stopSound() {
        soundOn = false;
        stopAudio();
        if (endTimer !== null) { clearTimeout(endTimer); endTimer = null; }
      }

      function haltPlayback() {
        stopSound();
        if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
      }

      /* 跳过：鼠标点击或任意键直接结束。照 dsh-550c-boot 的做法——监听器只挂在
         播放期间，结束就摘掉，所以不会吃掉页面自己的按键。故意不 preventDefault：
         键名不该被启动画面吞掉，播完那一刻它照旧到达页面。 */
      var skipArmed = false;
      var skipListener = null;

      function armSkip() {
        if (skipArmed) return;
        skipArmed = true;
        skipListener = function () {
          /* 故障画面期间也要能提前关掉：先判它，再判 ended（enterFail 会把 ended
             置真，但那时恰恰是最需要"点一下就撤"的时刻）。 */
          if (failPanel.classList.contains('show')) {
            if (typeof opts.onFailDismiss === 'function') opts.onFailDismiss();
            return;
          }
          if (ended) return;
          finish('skip');
        };
        host.addEventListener('pointerdown', skipListener);
        doc.addEventListener('keydown', skipListener, true);
      }

      function disarmSkip() {
        if (!skipArmed) return;
        skipArmed = false;
        host.removeEventListener('pointerdown', skipListener);
        doc.removeEventListener('keydown', skipListener, true);
        skipListener = null;
      }

      function finish(kind) {
        if (ended) return;
        ended = true;
        disarmSkip();
        haltPlayback();
        if (typeof opts.onEnd === 'function') opts.onEnd(kind || 'done');
      }

      function enterFail() {
        if (ended) return;
        ended = true;
        haltPlayback();
        stage.classList.add('gone');
        done.classList.remove('show');
        rogEntryGlow.style.opacity = '0';
        exitGlow.style.opacity = '0';
        if (lockTag) lockTag.innerHTML = 'QUANTUM LOCK: <em>OVERRIDE</em>';
        failPanel.classList.add('show');
        if (typeof opts.onFail === 'function') opts.onFail();
      }

      /* 鼠标视差 */
      function onMove(e) {
        if (isReduced()) return;
        var nx = (e.clientX / window.innerWidth - 0.5) * 2;
        var ny = (e.clientY / window.innerHeight - 0.5) * 2;
        eyeWrap.style.setProperty('--px', (nx * 5.2).toFixed(2) + 'px');
        eyeWrap.style.setProperty('--py', (ny * 5.2).toFixed(2) + 'px');
        eyeWrap.style.setProperty('--rx', (-ny * 5.5).toFixed(2) + 'deg');
        eyeWrap.style.setProperty('--ry', (nx * 5.5).toFixed(2) + 'deg');
      }

      /* 窗口变矮时把「镜头 + 字标信息组」整组等比收缩（--ui 由 CSS 读取） */
      function fitUi() {
        var h = window.innerHeight || 720;
        var ui = Math.max(0.42, Math.min(1, (h - 60) / 580));
        doc.documentElement.style.setProperty('--ui', ui.toFixed(4));
      }

      function onResize() {
        fitUi();
        resizeBg();
        initBgNodes();
        rainCols = [];   /* 宽度变了要按新列宽重新分布数据雨 */
      }

      window.addEventListener('mousemove', onMove);
      window.addEventListener('resize', onResize);

      fitUi();
      resizeBg();
      initBgNodes();
      buildIrisBlades();
      buildInnerSpiral();
      buildLensReticle();
      scheduleBg();
      armSkip();
      play();
      endTimer = setTimeout(function () { finish('done'); }, MOSS_END_AT * 1000);

      return {
        finish: finish,
        fail: enterFail,
        /* 只收声音与收尾计时，画面继续演完淡出 */
        silence: stopSound,
        destroy: function () {
          if (__disposed) return;
          __disposed = true;
          disarmSkip();
          haltPlayback();
          bgStopped = true;
          if (bgRaf) { cancelAnimationFrame(bgRaf); bgRaf = 0; }
          window.removeEventListener('mousemove', onMove);
          window.removeEventListener('resize', onResize);
          try { bgmAudio.pause(); voReport.pause(); } catch (e) { /* 已卸载 */ }
          root.textContent = '';
        },
      };
    }
    /* ================== 覆盖层生命周期 ==================
     * 覆盖层在 apply() 里就挂上：Client 插件的 apply 早于 uiRenderer.mount，
     * 所以这一层天然盖住原生启动页，也盖住随后挂载的页面，直到它自己退场。
     *
     * 真实机器上抓到的问题（%TEMP%\moss-boot-plugin\diag.log）：同一页面里
     * apply 被调用了**两次**（loads 1→2），于是挂了两层覆盖层、两套 audio；
     * 第二层挂载前把第一层的节点当"残留"清掉，但被清掉的那一份引擎还在跑，
     * 声音继续响——听感就是"念了两遍"，CPU 也是两份画布。
     *
     * 所以这里的规则改成：**DOM 是权威**。
     *   1. 登记表（window 上，跨模块实例共享）里有活着的就**接手**，不再挂第二层；
     *   2. DOM 里残留的覆盖层，能按 host.__mossBootEntry 接手就接手，
     *      接不了就彻底掐死（停音频 + destroy，而不是只从 DOM 里摘掉）；
     *   3. 退场顺序改成"先留证、先静音，再拆卸"，任何一步抛错都不会留下会响的孤儿。
     */
    var STORE_KEY = 'moss-boot:settings';
    var OVERLAY_ID = 'moss-boot-overlay';
    var OVERLAY_ATTR = 'data-moss-boot-overlay';
    var OVERLAY_Z = 2147483647;
    var DIAG_URL = '/plugins/moss-550w-boot/api/diag';
    var REPORT_NONCE = Math.random().toString(36).slice(2, 8);
    var REPORT_SEQ = 0;
    var FILL_DARK = '#04050a';
    var FILL_LIGHT = '#f3f0e8';
    /* 故障画面自己停多久再淡出：不跳过，就不该让它永久挡住真正的报错 */
    var FAIL_LINGER_MS = 9000;

    var DEFAULTS = { archive: false, reducedMotion: false, sound: true, voice: true };

    function readSettings() {
      var out = { archive: DEFAULTS.archive, reducedMotion: DEFAULTS.reducedMotion, sound: DEFAULTS.sound, voice: DEFAULTS.voice };
      try {
        var raw = window.localStorage.getItem(STORE_KEY);
        if (raw) {
          var parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object') {
            if (typeof parsed.archive === 'boolean') out.archive = parsed.archive;
            if (typeof parsed.reducedMotion === 'boolean') out.reducedMotion = parsed.reducedMotion;
            if (typeof parsed.sound === 'boolean') out.sound = parsed.sound;
            if (typeof parsed.voice === 'boolean') out.voice = parsed.voice;
          }
        }
      } catch (e) { /* 存储被禁用时退回默认值 */ }
      return out;
    }

    /* 返回是否真的落盘：设置页据此决定要不要翻转开关。 */
    function writeSettings(next) {
      try {
        window.localStorage.setItem(STORE_KEY, JSON.stringify({
          archive: next.archive === true,
          reducedMotion: next.reducedMotion === true,
          sound: next.sound !== false,
          voice: next.voice !== false,
        }));
        return true;
      } catch (e) {
        return false;
      }
    }

    /* 诊断信标：Host 侧 /plugins/moss-550w-boot/api/diag 追加一行日志。
       任何失败都吞掉——开机动画不该因为日志通道不通而受影响。 */
    function reportDiag(event, detail) {
      try {
        if (typeof fetch !== 'function') return;
        REPORT_SEQ += 1;
        var body = JSON.stringify({
          event: event,
          href: String((window.location && window.location.href) || ''),
          detail: {
            nonce: REPORT_NONCE,
            seq: REPORT_SEQ,
            at: Date.now(),
            ready: document.readyState,
            extra: detail || null,
          },
        });
        var request = fetch(DIAG_URL, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: body,
          keepalive: true,
        });
        if (request && typeof request.catch === 'function') request.catch(function () {});
      } catch (e) { /* 通道不可用 */ }
    }

    /* 全文档共享的登记表：跨模块实例也能看见彼此（window 上不会随实例消失）。 */
    function registry() {
      var reg = window.__mossBoot550w;
      if (!reg || typeof reg !== 'object') {
        reg = { loads: 0, entries: [], seq: 0, settingsSeq: 0 };
        window.__mossBoot550w = reg;
      }
      if (!Array.isArray(reg.entries)) reg.entries = [];
      if (typeof reg.loads !== 'number') reg.loads = 0;
      if (typeof reg.seq !== 'number') reg.seq = 0;
      if (typeof reg.settingsSeq !== 'number') reg.settingsSeq = 0;
      return reg;
    }

    /* 启动期间把根背景压成深空色，避免原生启动页的白底在先渲染的一瞬闪出。 */
    function injectOverlayStyle(fill) {
      var style = document.createElement('style');
      style.setAttribute('data-plugin', '@local/moss-550w-boot');
      style.textContent = 'html,body{background:' + fill + ' !important}';
      (document.head || document.documentElement).appendChild(style);
      return style;
    }

    /* Windows 的原生标题栏按钮由系统画在页面之上，插件删不掉它们。它们的颜色来自
       壳的 preload 探针：一个挂在 body 下的隐藏 span，探针读它自己的
       background-color（--dsw-specific-sidebar-fill）和 color
       （--dsw-alias-label-primary）交给主进程 setTitleBarOverlay。
       所以有两条路，缺一条就会漏：
       1) 把这两个令牌改成开机底色 —— 主题没接管时够用；
       2) 再叠一条 !important 规则直接打在那个 span 上 —— dsh-550c-skin 这类皮肤走
          的是 body 级令牌梯子（而且读它自己的 --c-bg-win / --c-amber），只改根上的
          令牌会被它盖掉，播放到一半三个字形就浮出来了。
       注意不要去写 --c-bg-win / --c-amber：那是皮肤自己的强调色，写了会把整界面
       的强调色也改掉，而 !important 规则已经够了。退场时两样都原样收回。 */
    function hideDesktopChrome(fill) {
      var chromeStyle = null;
      try {
        var root = document.documentElement;
        if (!root || !root.style || typeof root.style.setProperty !== 'function') return null;
        var names = ['--dsw-alias-label-primary', '--dsw-specific-sidebar-fill'];
        var previous = [];
        for (var i = 0; i < names.length; i++) {
          previous.push([names[i], root.style.getPropertyValue(names[i])]);
          root.style.setProperty(names[i], fill);
        }
        var restored = false;
        /* 探针是 body 的直接子节点、内联样式里带着令牌引用；这两点就是它的签名。 */
        var probe = 'body > span[style*="--dsw-specific-sidebar-fill"]';
        chromeStyle = document.createElement('style');
        chromeStyle.setAttribute('data-plugin', '@local/moss-550w-boot');
        chromeStyle.setAttribute('data-purpose', 'caption-glyphs');
        chromeStyle.textContent =
          'html ' + probe + ',html[data-550c][data-550c] ' + probe +
          '{background-color:' + fill + ' !important;color:' + fill + ' !important}';
        (document.head || root).appendChild(chromeStyle);
        function restore() {
          if (restored) return;
          restored = true;
          try {
            if (chromeStyle && chromeStyle.parentNode) chromeStyle.parentNode.removeChild(chromeStyle);
          } catch (e) { /* 已被宿主清掉 */ }
          for (var j = 0; j < previous.length; j++) {
            var name = previous[j][0];
            /* 只收回自己写过的那一次：宿主若在中途重写了这个变量，就让它赢 */
            try {
              if (root.style.getPropertyValue(name) !== fill) continue;
              if (previous[j][1]) root.style.setProperty(name, previous[j][1]);
              else root.style.removeProperty(name);
            } catch (e) { /* 继续收下一个 */ }
          }
        }
        /* 兜底：即使退场路径全部失效，也不能把界面文字永久留成底色 */
        var watchdog = window.setTimeout(restore, 20000);
        return function () {
          window.clearTimeout(watchdog);
          restore();
        };
      } catch (e) {
        return null;
      }
    }

    /* 把覆盖层放回文档：桌面壳与页面都不该把它挤掉，若被挤掉就再放回去。 */
    function hostParent() {
      return document.documentElement || document.body || null;
    }

    /* 首帧封面（Host 半边经 webserver/index-inject 插进 <head> 的那层）由这里撤：
       原生启动卡片是壳在插件跑起来之前画的，光靠这一层永远慢半拍，所以封面的存在
       早于文档解析，撤它的时机就只能是"覆盖层真的画上去之后"。
       撤晚一帧都没关系——两层是同一个底色，撤早才会露白页，所以等一帧再撤。
       封面自己还有卡片消失与 12s 两道兜底，这里撤失败也只是让兜底接管。 */
    function releaseFirstFrame(why) {
      var cover = window.__mossBootFirstFrame;
      if (!cover || typeof cover.end !== 'function') return;
      var done = false;
      function end() {
        if (done) return;
        done = true;
        try { cover.end(); } catch (e) { /* 已被封面的兜底撤掉 */ }
        reportDiag('first-frame-end', { why: why });
      }
      try { window.requestAnimationFrame(end); } catch (e) { end(); }
      window.setTimeout(end, 500);
    }

    function rehost(entry, why) {
      if (!entry || entry.released || !entry.host) return;
      var parent = hostParent();
      if (parent === null) return;
      try {
        parent.appendChild(entry.host);
        reportDiag('rehost', { id: entry.id, why: why, parent: parent.nodeName });
      } catch (e) { /* 下个观察周期再试 */ }
    }

    function watchPlacement(entry) {
      if (typeof MutationObserver !== 'function') return null;
      var check = function () {
        if (entry.released || !entry.host) return;
        if (entry.host.isConnected !== true) rehost(entry, 'detached');
      };
      var observer = new MutationObserver(check);
      var targets = [document.documentElement, document.body];
      for (var i = 0; i < targets.length; i++) {
        if (targets[i]) {
          try { observer.observe(targets[i], { childList: true }); } catch (e) { /* 忽略 */ }
        }
      }
      return function () { observer.disconnect(); };
    }

    /* 不提供跳过：按用户要求，开机序列只按自己的时间轴走完（9.40s），
       期间不监听任何输入，也不吞掉鼠标键盘事件。 */

    /* 退场：先留证、先静音，再拆卸。任何一步出错都不能留下会响的孤儿。 */
    function releaseEntry(entry, fade, reason) {
      if (!entry || entry.released) return;
      entry.released = true;
      reportDiag('release', { id: entry.id, fade: fade === true, reason: reason || 'unknown' });
      if (entry.failTimer !== null) {
        try { window.clearTimeout(entry.failTimer); } catch (e) { /* 已触发 */ }
        entry.failTimer = null;
      }
      var reg = registry();
      var at = reg.entries.indexOf(entry);
      if (at >= 0) reg.entries.splice(at, 1);
      try { if (entry.observer) entry.observer.disconnect(); } catch (e) { /* 继续拆 */ }
      entry.observer = null;
      try { if (entry.undoDesktop) entry.undoDesktop(); } catch (e) { /* 继续拆 */ }
      entry.undoDesktop = null;
      try { if (entry.restoreChrome) entry.restoreChrome(); } catch (e) { /* 继续拆 */ }
      entry.restoreChrome = null;
      try { if (entry.detachPlacement) entry.detachPlacement(); } catch (e) { /* 继续拆 */ }
      entry.detachPlacement = null;
      /* 进入页面后声音必须停：这一步先于任何拆卸，失败也能保证静音 */
      try { if (entry.api) entry.api.silence(); } catch (e) { /* 已停机 */ }
      var finalize = function () {
        try { if (entry.api) entry.api.destroy(); } catch (e) { /* 已拆解 */ }
        try { if (entry.style && entry.style.parentNode) entry.style.parentNode.removeChild(entry.style); } catch (e) { /* 已摘 */ }
        try { if (entry.host && entry.host.parentNode) entry.host.parentNode.removeChild(entry.host); } catch (e) { /* 已摘 */ }
        try { if (entry.host) delete entry.host.__mossBootEntry; } catch (e) { /* 忽略 */ }
      };
      if (fade) {
        try {
          entry.host.style.pointerEvents = 'none';
          entry.host.style.opacity = '0';
        } catch (e) { /* 直接拆 */ }
        window.setTimeout(finalize, 460);
      } else {
        finalize();
      }
    }

    /* 接手一份已经在跑的覆盖层：不重新挂载、不重新起播，只补上观察器。 */
    function adoptEntry(entry, why) {
      var reg = registry();
      if (reg.entries.indexOf(entry) < 0) reg.entries.push(entry);
      if (!entry.detachPlacement) entry.detachPlacement = watchPlacement(entry);
      if (entry.host && entry.host.isConnected !== true) rehost(entry, 'adopt');
      reportDiag('adopt', { id: entry.id, why: why, live: reg.entries.length });
      return entry;
    }

    /* 没有 entry 的残留节点（上一个模块实例留下的）：至少把声音掐死，再摘掉节点。 */
    function hardStopNode(node, reason) {
      if (!node) return;
      var entry = node.__mossBootEntry;
      if (entry && !entry.released) {
        releaseEntry(entry, false, reason || 'sweep');
        return;
      }
      try {
        var root = node.shadowRoot;
        if (root) {
          var players = root.querySelectorAll('audio');
          for (var i = 0; i < players.length; i++) {
            try {
              players[i].pause();
              players[i].removeAttribute('src');
            } catch (e) { /* 已卸载 */ }
          }
        }
      } catch (e) { /* 继续摘 */ }
      try { if (node.parentNode) node.parentNode.removeChild(node); } catch (e) { /* 已摘 */ }
      reportDiag('stray-killed', { reason: reason || 'sweep' });
    }

    /* 原生启动页报错时切到 FAIL STATE：先看失败节点的样式钩子，再看文案。
       观察器只能看到"之后"的变化，所以挂上后立刻同步判一次。
       注意此刻 <body> 可能还没解析出来，那就观察 <html>，别让观察器整个失效。
       启动期的 DOM 抖动不在这里优化：用户已明确"占用高就占用高"，不要再为了
       性能把这条判定改成低频轮询。 */
    function watchFailure(entry) {
      var watchRoot = document.body || document.documentElement;
      if (typeof MutationObserver !== 'function' || !watchRoot) return null;
      var fired = false;
      var queued = false;
      var observer = null;

      function checkNow() {
        queued = false;
        if (fired) return;
        var card = document.querySelector('[data-dsh-boot]');
        if (card === null) {
          /* 原生启动页已经消失，说明应用挂载成功 */
          if (observer !== null) observer.disconnect();
          return;
        }
        var failed = card.querySelector('[class*="failed"]') !== null ||
          /Failed to load/i.test(card.textContent || '');
        if (failed) {
          fired = true;
          reportDiag('fail-state', { source: 'boot-card' });
          try { entry.api.fail(); } catch (e) { /* 覆盖层已退场 */ }
        }
      }

      /* 启动期间 React 挂载会让 body 抖动得非常密；每次抖动都去 document 根上
         做一次 querySelector + 读 textContent，是播放卡顿的一个真实来源。
         合并到一帧一次：判定语义不变（故障仍在同一帧内被抓到），只是不再
         每mutation都摸DOM。首次判定保持同步——兄弟插件可能失败得更早。 */
      function evaluate() {
        if (fired || queued) return;
        queued = true;
        (window.requestAnimationFrame || function (fn) { window.setTimeout(fn, 16); })(checkNow);
      }

      observer = new MutationObserver(evaluate);
      observer.observe(watchRoot, { childList: true, subtree: true, characterData: true });
      checkNow();
      return observer;
    }

    /* 桌面壳的原生失败回调也接一份，网页里没有这个对象。
       注意：桌面壳用 contextBridge.exposeInMainWorld 暴露这个对象，渲染进程里它的
       属性是只读的——包不上去（实测每次启动都抛 "Cannot assign to read only
       property 'failed'"）。所以这里包一层 try：包不上就算了，故障画面本来还有
       watchFailure() 那条 MutationObserver 路径，它才是主路径。 */
    function hookDesktopFailure(entry) {
      var boot = globalThis.dshDesktopBoot;
      if (!boot || typeof boot.failed !== 'function') return null;
      var original = boot.failed;
      try {
        boot.failed = function (message) {
          reportDiag('fail-state', { source: 'desktop-boot' });
          try { entry.api.fail(); } catch (e) { /* 覆盖层已退场 */ }
          return original.call(boot, message);
        };
      } catch (error) {
        return null;
      }
      return function () {
        try { if (boot.failed !== original) boot.failed = original; } catch (e) { /* 只读 */ }
      };
    }

    /* 一眼看清"到底画出来没有"：几何、层级、可见性、原生卡片是否还在。 */
    function probeOverlay(entry) {
      if (!entry || entry.released || !entry.host) return;
      try {
        var host = entry.host;
        var root = host.shadowRoot;
        var scope = root ? root.querySelector('.moss-scope') : null;
        var rect = scope ? scope.getBoundingClientRect() : null;
        var hostCss = window.getComputedStyle(host);
        var scopeCss = scope ? window.getComputedStyle(scope) : null;
        var canvas = root ? root.querySelector('canvas') : null;
        var mountPoint = document.getElementById('root');
        reportDiag('probe', {
          id: entry.id,
          connected: host.isConnected === true,
          parent: host.parentNode ? host.parentNode.nodeName : null,
          z: hostCss.zIndex,
          opacity: hostCss.opacity,
          display: hostCss.display,
          scope: rect ? Math.round(rect.width) + 'x' + Math.round(rect.height) : 'none',
          scopeBg: scopeCss ? scopeCss.backgroundColor : null,
          canvas: canvas ? canvas.width + 'x' + canvas.height : 'none',
          viewport: window.innerWidth + 'x' + window.innerHeight,
          bootCard: document.querySelector('[data-dsh-boot]') !== null,
          rootChildren: mountPoint ? mountPoint.children.length : -1,
          live: registry().entries.length,
          loads: registry().loads,
        });
      } catch (e) {
        reportDiag('probe-error', { message: String((e && e.message) || e) });
      }
    }

    function mountOverlay() {
      var reg = registry();

      /* 1) 登记表里还有活着的：接手，绝不再挂第二层。 */
      for (var i = 0; i < reg.entries.length; i++) {
        var live = reg.entries[i];
        if (live && !live.released && live.api) {
          reportDiag('duplicate-apply', { live: reg.entries.length });
          return adoptEntry(live, 'registry');
        }
      }
      reg.entries.length = 0;

      /* 2) DOM 里的残留：能接手就接手，接不了就彻底掐死（不是只摘节点）。 */
      var strays = document.querySelectorAll('[' + OVERLAY_ATTR + ']');
      for (var k = 0; k < strays.length; k++) {
        var node = strays[k];
        var found = node.__mossBootEntry;
        if (found && !found.released && found.api) return adoptEntry(found, 'dom');
        hardStopNode(node, 'mount');
      }

      if (!document.documentElement) return null;
      reg.seq += 1;

      var settings = readSettings();
      var fill = settings.archive ? FILL_LIGHT : FILL_DARK;
      reportDiag('mount', { id: reg.seq, settings: settings, loads: reg.loads, fill: fill });

      var host = document.createElement('div');
      host.id = OVERLAY_ID;
      host.setAttribute(OVERLAY_ATTR, '');
      /* 纯装饰层：装饰性画面不该被读屏器念出来 */
      host.setAttribute('aria-hidden', 'true');
      host.setAttribute('role', 'presentation');
      /* 自底向上不透明：即使影子树第一帧还没画出来，原生启动卡片也已经看不见了。 */
      host.style.cssText = 'position:fixed;inset:0;z-index:' + OVERLAY_Z +
        ';opacity:1;transition:opacity .45s ease;background:' + fill + ';';
      var style = injectOverlayStyle(fill);

      var entry = {
        id: reg.seq,
        host: host,
        style: style,
        api: null,
        owner: null,
        observer: null,
        undoDesktop: null,
        detachPlacement: null,
        restoreChrome: null,
        failTimer: null,
        released: false,
      };
      host.__mossBootEntry = entry;

      var parent = hostParent();
      if (parent === null) return null;
      parent.appendChild(host);

      try {
        entry.api = mountMossBoot(host, {
          archive: settings.archive,
          reducedMotion: settings.reducedMotion,
          sound: settings.sound,
          voice: settings.voice,
          onEnd: function () { releaseEntry(entry, true, 'done'); },
          onFailDismiss: function () {
            /* 故障画面被点击/按键提前关掉：不等满 9 秒，立刻把页面交还给用户。 */
            reportDiag('fail-dismiss');
            if (entry.failTimer !== null) {
              window.clearTimeout(entry.failTimer);
              entry.failTimer = null;
            }
            releaseEntry(entry, true, 'fail-dismiss');
          },
          onFail: function () {
            /* 故障画面没有控制栏，也没有"按键查看详情"的提示：不跳过就意味着
               它会一直挡着真正的报错。所以停一段时间后自己淡出，把页面交还给用户，
               让他看清 DSH 到底报了什么。 */
            reportDiag('fail-linger', { ms: FAIL_LINGER_MS });
            if (entry.failTimer !== null) return;
            entry.failTimer = window.setTimeout(function () {
              entry.failTimer = null;
              releaseEntry(entry, true, 'fail');
            }, FAIL_LINGER_MS);
          },
        });
      } catch (error) {
        /* 开机动画绝不能拖垮启动：出错就整层撤掉，交给原生启动页。 */
        console.error('[moss-boot] overlay failed to start', error);
        reportDiag('mount-error', { message: String((error && error.message) || error) });
        try { if (style.parentNode) style.parentNode.removeChild(style); } catch (e) { /* 已摘 */ }
        try { if (host.parentNode) host.parentNode.removeChild(host); } catch (e) { /* 已摘 */ }
        return null;
      }

      entry.restoreChrome = hideDesktopChrome(fill);
      entry.observer = watchFailure(entry);
      entry.undoDesktop = hookDesktopFailure(entry);
      entry.detachPlacement = watchPlacement(entry);
      reg.entries.push(entry);

      window.setTimeout(function () { probeOverlay(entry); }, 700);
      window.setTimeout(function () { probeOverlay(entry); }, 3000);
      releaseFirstFrame('mounted');
      return entry;
    }
    /* ================== 设置面板 ==================
     * 预览页底部的控制栏（REPLAY / FAIL STATE / ARCHIVE MODE / REDUCED MOTION
     * / SOUND）在插件里不再出现在动画上，取而代之的是这一页开关。
     *
     * 宿主渲染 settings.section 时只传 `{ close }`（见 dsh-cordis-client-runner
     * 里的 SettingsSectionOwnerProps），没有 `t`——文案必须来自本插件自己的
     * `ctx.locale.bind()`，所以组件由 createSettingsSection(t) 现场生成。
     */
    var NS = 'moss-boot';
    /* 插件管理页按"包名"派发 plugins.bundle.config 的格子 */
    var PKG_NAME = '@local/moss-550w-boot';

    var DICT_ZH = {
      nav: 'MOSS',
      intro: 'DSH 启动时播放 550W / MOSS 风格的开机序列。下面的开关在下次启动时生效。',
      archiveTitle: '档案模式',
      archiveDesc: '把深空黑换成 550W 档案中的米色纸感配色。',
      rmTitle: '减少动态效果',
      rmDesc: '关闭视差、扫描与循环动画，只保留静态分镜，切换不再有过渡。',
      soundTitle: '声音',
      soundDesc: '播放开机 BGM 与总指挥台词；关闭后整段静音。',
      voiceTitle: '台词声音',
      voiceDesc: '只关掉总指挥的台词，BGM 照常播放；声音关掉时整段静音。',
      previewTitle: '预览开机画面',
      previewDesc: '在面板里直接播放一遍开机序列（约 9.4 秒），看完关闭即可，不影响下次启动。',
      previewAction: '预览',
      previewPlaying: '播放中…',
      saveFailed: '无法保存这次改动，本地存储不可用。',
      note: '改动立即保存。启动画面只在 DSH 启动时播放一次，播完（约 9.4 秒）声音停止并进入页面。',
    };

    var DICT_EN = {
      nav: 'MOSS',
      intro: 'Plays a 550W / MOSS-style boot sequence while DSH starts. These switches apply from the next launch.',
      archiveTitle: 'Archive mode',
      archiveDesc: 'Swaps deep space black for the warm paper palette of the 550W archive.',
      rmTitle: 'Reduced motion',
      rmDesc: 'Turns off parallax, sweeps and looping animation, keeping the static frames with no transitions between them.',
      soundTitle: 'Sound',
      soundDesc: 'Plays the boot score and the commander voice line; off keeps the whole sequence silent.',
      voiceTitle: 'Voice line',
      voiceDesc: 'Mutes only the commander lines; the boot score keeps playing. Turning sound off silences everything.',
      previewTitle: 'Preview the boot screen',
      previewDesc: 'Plays the boot sequence right here in the panel (about 9.4 s). Close it when done; it does not affect the next launch.',
      previewAction: 'Preview',
      previewPlaying: 'Playing…',
      saveFailed: 'Could not save this change. Local storage is unavailable.',
      note: 'Changes are saved immediately. The sequence runs once, when DSH starts; when it ends (about 9.4 s) the sound stops and the page takes over.',
    };

    /* 开关与排版照抄 DSH 自己的设置行：显隐令牌、几何、圆角与焦点环保持一致，
       避免插件页看起来像另一套设计语言。 */
    var SETTINGS_CSS = [
      '.mp-intro{margin:8px 0 4px;font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary)}',
      '.mp-row{display:flex;align-items:center;justify-content:space-between;gap:24px;padding:16px 0;',
      'border-bottom:.5px solid var(--dsw-alias-border-l2)}',
      '.mp-row-text{min-width:0}',
      '.mp-title{font-size:14px;line-height:20px;color:var(--dsw-alias-label-primary)}',
      '.mp-desc{margin-top:4px;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary)}',
      '.mp-error{margin:12px 0 0;font-size:12px;line-height:18px;color:var(--dsw-alias-state-error-primary)}',
      '.mp-note{margin:16px 0 0;font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary)}',
      '.mp-switch{box-sizing:border-box;position:relative;flex:0 0 auto;width:36px;height:20px;padding:2px;',
      'border:0;border-radius:999px;corner-shape:round;background:var(--dsw-alias-border-l3);cursor:pointer}',
      '.mp-switch[aria-checked="true"]{background:var(--dsw-alias-brand-primary)}',
      '.mp-switch:focus-visible{outline:var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));',
      'outline-offset:2px}',
      '.mp-thumb{display:block;width:16px;height:16px;border-radius:50%;corner-shape:round;',
      'background:var(--dsw-alias-label-primary-foreground);transition:transform .12s ease}',
      '.mp-switch[aria-checked="false"] .mp-thumb{background:var(--dsw-alias-switch-thumb)}',
      '.mp-switch[aria-checked="true"] .mp-thumb{transform:translate(16px)}',
      /* 预览行：与上面三个开关同一套排版（.mp-row 的节奏），右侧换成一个小按钮，
         这样它在面板里读起来是"这一节的另一个操作"，而不是另一张卡片。 */
      '.mp-preview-row{display:flex;align-items:center;justify-content:space-between;gap:24px;padding:16px 0;',
      'border-bottom:.5px solid var(--dsw-alias-border-l2)}',
      '.mp-preview-action{flex:0 0 auto;display:inline-flex;align-items:center;gap:6px;padding:6px 14px;',
      'border-radius:999px;border:.5px solid var(--dsw-alias-border-l2);background:transparent;',
      'color:var(--dsw-alias-label-primary);font-size:13px;cursor:pointer}',
      '.mp-preview-action:hover{background:var(--dsw-alias-bg-l2)}',
      '.mp-preview-action:focus-visible{outline:var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));',
      'outline-offset:2px}',
      '.moss-preview-overlay{position:fixed;inset:0;z-index:2147483000;background:#04050a;',
      'display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px}',
      '.moss-preview-frame{width:min(100vw,calc(100vh * 16 / 9));aspect-ratio:16/9;border:0;background:#04050a}',
      '.moss-preview-close{flex:0 0 auto;padding:8px 16px;border-radius:999px;border:.5px solid rgba(255,255,255,.28);',
      'background:transparent;color:#e8e8e8;font-size:13px;cursor:pointer}',
      '.moss-preview-close:hover{background:rgba(255,255,255,.1)}',
    ].join('');

    var settingsStyle = null;

    function ensureSettingsStyle() {
      if (settingsStyle !== null && settingsStyle.parentNode) return;
      settingsStyle = document.createElement('style');
      settingsStyle.setAttribute('data-plugin', '@local/moss-550w-boot');
      settingsStyle.textContent = SETTINGS_CSS;
      (document.head || document.documentElement).appendChild(settingsStyle);
    }

    function dropSettingsStyle() {
      if (settingsStyle !== null && settingsStyle.parentNode) settingsStyle.parentNode.removeChild(settingsStyle);
      settingsStyle = null;
    }

    /* 预览：在设置面板里挂一个全屏覆盖层，里面是同一份开机动画（自包含的一页，
       由 Host 路由提供）。关掉就是把覆盖层和 iframe 一起摘掉——iframe 的浏览
       上下文被销毁，里面正在播的声音随之停止，不需要跨文档去喊停。 */
    var PREVIEW_URL = '/plugins/moss-550w-boot/preview';

    function mountPreview(onClose) {
      if (document.querySelector('.moss-preview-overlay')) return null;
      var overlay = document.createElement('div');
      overlay.className = 'moss-preview-overlay';
      overlay.setAttribute('data-plugin', '@local/moss-550w-boot');
      var frame = document.createElement('iframe');
      frame.className = 'moss-preview-frame';
      frame.title = 'MOSS boot preview';
      frame.src = PREVIEW_URL;
      var close = document.createElement('button');
      close.type = 'button';
      close.className = 'moss-preview-close';
      close.textContent = '关闭预览';
      close.addEventListener('click', function () {
        if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
        if (typeof onClose === 'function') onClose();
      });
      overlay.appendChild(frame);
      overlay.appendChild(close);
      document.documentElement.appendChild(overlay);
      return close;
    }

    function SettingsRow(props) {
      return h('div', { className: 'mp-row' },
        h('div', { className: 'mp-row-text' },
          h('div', { className: 'mp-title' }, props.title),
          h('div', { className: 'mp-desc' }, props.description)),
        h('button', {
          type: 'button',
          role: 'switch',
          className: 'mp-switch',
          'aria-checked': props.checked ? 'true' : 'false',
          'aria-label': props.title,
          onClick: props.onToggle,
        }, h('span', { className: 'mp-thumb' })));
    }

    /* 宿主只给 { close }（设置页）或 { view }（插件自己的页面）：所有文案走闭包里的
       t，不读 props.t。插件页会先要一份 summary 的一句话简介，那里不出开关。 */
    function createSettingsSection(t) {
      function MossBootSettings(props) {
        var view = props && props.view;
        var state = React.useState(readSettings);
        var settings = state[0];
        var setSettings = state[1];
        var failure = React.useState(false);
        var saveFailed = failure[0];
        var setSaveFailed = failure[1];
        var previewOpen = React.useState(false);
        var previewIsOpen = previewOpen[0];
        var setPreviewOpen = previewOpen[1];

        /* 保存失败就不改界面状态：开关不能显示一个下次启动并不生效的值。 */
        function toggle(key) {
          var next = {
            archive: settings.archive,
            reducedMotion: settings.reducedMotion,
            sound: settings.sound,
            voice: settings.voice,
          };
          next[key] = !next[key];
          if (writeSettings(next)) {
            setSettings(next);
            setSaveFailed(false);
          } else {
            setSaveFailed(true);
          }
        }

        function row(key, titleKey, descKey) {
          return h(SettingsRow, {
            key: key,
            checked: settings[key] === true,
            title: t(titleKey),
            description: t(descKey),
            onToggle: function () { toggle(key); },
          });
        }

        /* 插件页面同时会问一句 summary（一句话简介），开关只出现在 page 形态里 */
        if (view === 'summary') return null;

        return h('div', { className: 'mp-section' },
          h('p', { className: 'mp-intro' }, t('intro')),
          row('archive', 'archiveTitle', 'archiveDesc'),
          row('reducedMotion', 'rmTitle', 'rmDesc'),
          row('sound', 'soundTitle', 'soundDesc'),
          row('voice', 'voiceTitle', 'voiceDesc'),
          saveFailed ? h('p', { className: 'mp-error', role: 'alert' }, t('saveFailed')) : null,
          h('div', { className: 'mp-preview-row' },
            h('div', { className: 'mp-row-text' },
              h('div', { className: 'mp-title' }, t('previewTitle')),
              h('div', { className: 'mp-desc' }, t('previewDesc'))),
            h('button', {
              type: 'button',
              className: 'mp-preview-action',
              onClick: function () {
                if (previewIsOpen) return;
                if (mountPreview(function () { setPreviewOpen(false); }) !== null) setPreviewOpen(true);
              },
            }, previewIsOpen ? t('previewPlaying') : '▶ ' + t('previewAction'))),
          h('p', { className: 'mp-note' }, t('note')));
      }
      MossBootSettings.displayName = 'MossBootSettings';
      return MossBootSettings;
    }
    return {
      inject: ['slots', 'locale'],
      apply: function apply(ctx) {
        /* 真实机器上抓到过 apply 被调用两次（同一个模块实例、同一个 window）。
           所以这里每一步各自兜住异常：任何一处失败都不许把设置页和覆盖层一起带走。 */
        function guard(label, run) {
          try {
            return run();
          } catch (error) {
            reportDiag('apply-error', { step: label, message: String((error && error.message) || error) });
            console.error('[moss-boot] ' + label + ' failed', error);
            return null;
          }
        }

        ctx.effect(function () {
          return guard('locale', function () {
            return ctx.locale.register(NS, { zh: DICT_ZH, en: DICT_EN });
          });
        }, 'moss-boot: locale dictionaries');

        var t = ctx.locale.bind(NS);

        ctx.effect(function () {
          return guard('settings-style', function () {
            ensureSettingsStyle();
            return dropSettingsStyle;
          });
        }, 'moss-boot: settings styles');

        /* 同一份开关放两处，用户在哪一页找都能找到：
           1) 设置 -> MOSS：settings.section（列表槽，id 用插件自己的）；
           2) 插件管理 -> 本插件详情页的配置区：plugins.bundle.config（按包名 keyed，
              这一格就是插件自己页面里 data-plugin-config 的那块）。
           两处渲染同一个组件，读写同一份 localStorage。 */
        ctx.effect(function () {
          var disposers = [];

          function surface(slot, options) {
            guard('settings:' + slot, function () {
              var dispose = ctx.slots.inject(slot, function () {
                return ctx.slots.register(options, createSettingsSection(t));
              });
              if (typeof dispose === 'function') disposers.push(dispose);
              reportDiag('settings-surface', { slot: slot });
            });
          }

          surface('settings.section', {
            name: 'settings.section',
            id: NS,
            order: 60,
            label: function () { return t('nav'); },
          });
          surface('plugins.bundle.config', {
            name: 'plugins.bundle.config',
            key: PKG_NAME,
          });

          return function () {
            for (var i = disposers.length - 1; i >= 0; i--) {
              try { disposers[i](); } catch (e) { /* 已被宿主回收 */ }
            }
            disposers.length = 0;
          };
        }, 'moss-boot: settings surface');

        /* 覆盖层挂载点：apply 早于 uiRenderer.mount，所以这一层天然盖住原生启动页。 */
        var documentReady = false;
        var entry = null;
        var token = { owner: null };
        ctx.effect(function () {
          var reg = registry();
          reg.loads += 1;
          token.owner = reg.loads;
          var stack = '';
          try { stack = String(new Error().stack || '').split('\n').slice(1, 6).join(' | '); } catch (e) { /* 无所谓 */ }
          reportDiag('apply', { loads: reg.loads, live: reg.entries.length, stack: stack });

          entry = guard('mount', function () { return mountOverlay(); });
          if (entry !== null && entry.owner == null) entry.owner = token.owner;

          /* 极端情况下 <html> 都还没就位：等文档解析出根元素再挂，别丢掉整个动画。 */
          if (entry === null && !document.documentElement) {
            documentReady = function () {
              entry = guard('mount-late', function () { return mountOverlay(); });
              if (entry !== null && entry.owner == null) entry.owner = token.owner;
            };
            document.addEventListener('DOMContentLoaded', documentReady, { once: true });
          }

          return function () {
            if (documentReady !== false) {
              try { document.removeEventListener('DOMContentLoaded', documentReady); } catch (e) { /* 已移除 */ }
              documentReady = false;
            }
            /* 只释放自己挂起来的那一层：接手别人的层时（同一页面第二次 apply）
               由真正的持有者收场，否则会把还活着的动画提前掐断。 */
            var held = entry;
            entry = null;
            if (held !== null && held.owner === token.owner) releaseEntry(held, false, 'dispose');
          };
        }, 'moss-boot: boot overlay');
      },
    };
  },
});

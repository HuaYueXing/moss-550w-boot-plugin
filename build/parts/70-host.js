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

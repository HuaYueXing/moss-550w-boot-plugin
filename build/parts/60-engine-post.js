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

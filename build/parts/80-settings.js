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

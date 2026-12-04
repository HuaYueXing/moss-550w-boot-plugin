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

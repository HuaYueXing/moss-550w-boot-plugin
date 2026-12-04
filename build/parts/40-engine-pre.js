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


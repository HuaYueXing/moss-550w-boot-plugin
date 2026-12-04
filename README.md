<div align="center">

<img src="icon.svg" width="96" height="96" alt="MOSS boot screen icon">

# MOSS / 550W 启动动画

把 DeepSeek Harness 的原生启动页，换成《流浪地球》里 550W 的开机序列。

*Replaces DSH's startup splash with the 550W / MOSS boot sequence from The Wandering Earth.*

![version](https://img.shields.io/badge/version-1.1.0-brightgreen)
![DSH](https://img.shields.io/badge/DSH-0.2.2--rc.5-blue)
![platform](https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-lightgrey)
![license](https://img.shields.io/badge/license-All%20rights%20reserved-red)

**作者：爱芳乃岁岁年年**

</div>

---

## 这是什么

一个 DSH（DeepSeek Harness）插件。

## 特性

| | |
| --- | --- |
| **覆盖而不改造** | 不改写 DSH 自己的启动卡片，只在最上层盖一层不透明覆盖层；动画结束就撤掉，页面上不留东西 |
| **播放期间隐藏窗口按钮** | 「最小化 / 最大化 / 关闭」三个原生字形在播放期间被染成开机底色，等于隐形；退场原样恢复 |
| **可跳过** | 鼠标点击或按任意键直接结束；监听器只在播放期间存在，结束即摘掉，页面自己的按键不会被吃掉。故障画面也能提前关掉 |
| **声音一定停** | 自然播完、跳过、故障收场、被接管后释放——每条出口都会停掉 BGM 与台词，并锁死为不再响 |
| **FAIL STATE** | DSH 加载失败时切到故障画面，停留 9 秒后自己淡出（点击或按键可提前关掉），把页面交还给你去看真正的报错 |
| **单实例** | 同一个文档里只允许一层；重复加载会接管而不是叠第二层（叠层会变成两套音频 = "念了两遍"） |
| **设置里可预览** | 面板里一键播放一遍开机画面，不用重启 DSH 就能看效果 |
| **只在这里存在** | 不写注册表、不写系统目录；设置存在 `localStorage`，动画资源由插件自己的 Host 路由供给 |

## 安装

包名 `@local/moss-550w-boot`，是一个 DSH **bundle**（`dsh.bundle.patch` + `cordis.patch.yml` + 一个 Client 半边）。

**1. 拿到仓库**

```powershell
git clone https://github.com/HuaYueXing/moss-550w-boot-plugin.git
```

**2. 装进某个 profile**

DSH 的插件是装在 profile 里的（默认 `~/.dsh/profiles/desktop`）。两步：

- 在 profile 的 `package.json` 的 `dependencies` 里加一条依赖：
  `"@local/moss-550w-boot": "link:F:/path/to/moss-550w-boot-plugin"`（本地）或
  `"@local/moss-550w-boot": "github:HuaYueXing/moss-550w-boot-plugin"`（远程）
- 把 `"@local/moss-550w-boot"` 加进同一个文件里的 `dsh.profile.bundles` 数组

然后在 profile 目录跑一次 `pnpm install`，让依赖真的落到 `node_modules`。

也可以只走界面：**插件管理 → 安装 bundle**，填入 `github:HuaYueXing/moss-550w-boot-plugin`，它会把上面两步一起做掉。

**3. 重启 DSH**

启动画面的覆盖靠 Host 半边往 `index.html` 注入首帧封面，这部分在进程启动时装配，所以**必须整个重启**，只刷新窗口不够。

**卸载**：把包名从 `dsh.profile.bundles` 与 `dependencies` 里删掉，`pnpm install` 一次，重启。插件没有往别处留任何东西。

## 设置

四个开关放在两个入口，读写同一份 `localStorage`（键 `moss-boot:settings`），**下次启动生效**：

| 开关 | 作用 |
| --- | --- |
| **档案模式**（ARCHIVE MODE） | 换成米白纸质配色，底色也跟着变（首帧封面同样跟随，不会闪一下黑） |
| **减少动态效果**（REDUCED MOTION） | 去掉抖动、扫描等动态，保留信息层级 |
| **声音**（SOUND） | 关闭后整段静音（BGM 与台词都不播） |
| **台词声音**（VOICE） | 只关掉总指挥的台词，BGM 照常播放；声音已关时它没有作用 |

两个入口：**设置 → MOSS**（`settings.section` 列表槽，id `moss-boot`），以及**插件管理 → 本插件详情页的配置区**（`plugins.bundle.config`）。写入失败时开关不翻转，并在页内报错。

**预览**：设置面板底部有一个「预览开机画面」按钮，点一下就在面板里直接播放一遍开机序列（约 9.4 秒），看完点「关闭预览」即可。它会遵循当前设置——关掉的声音或台词在预览里同样不出声；预览页自己的控制栏仍在，想临时改一改用它。它不影响下次启动，也不改动任何开关——想反复看就反复点。

## 运行环境

- **DSH**：在 `0.2.2-rc.5` 上开发与验证；依赖的接口是 bundle 补丁、`settings.section` / `plugins.bundle.config` 两个槽、以及 `webserver/index-inject`。
- **系统**：Windows / macOS / Linux 都能用。窗口按钮那条只对 Windows 生效（壳的 preload 探针只在 `win32` 下跑），其它平台那段代码写了也没人读，无害。
- **自动播放**：DSH 桌面壳的 `autoplayPolicy` 是 `no-user-gesture-required`，开机声正常播。在会拦自动播放的普通浏览器里，开机声会被拦下；跳过本身就是一次点击，但跳过即结束，声音不会再响——这时插件只在 `console.warn` 里如实报告。

## 目录结构

```
client.js             生成产物：CSS + 标记 + 引擎 + 适配层 + 设置页（约 141 KB，勿手改）
index.js              Host 半边入口：装首帧封面 + 挂载路由
lib/first-frame.js    首帧封面：往 index.html 的 <head> 后插一行 style + 一行同步 script
lib/routes.js         /plugins/moss-550w-boot/*：两条 WAV、预览页、诊断信标、/api/ping
preview/moss-550w-boot.html   预览页（自包含，音频走绝对路径，由 Host 路由提供）
assets/bgm.wav        开机 BGM
assets/vo_report.wav  总指挥台词
cordis.patch.yml      bundle 的 insert 补丁
locale/*.json         插件标题与描述（zh + en）
icon.svg              插件图标
build/make-client.mjs 生成器：从预览页抽取并改写 CSS / 标记 / 脚本
build/verify.mjs      静态自检
build/parts/*.js      手写部分：引擎外壳、插件适配层、覆盖层生命周期、设置页
```

## 诊断与排查

启动异常时可看日志：

```
%TEMP%\moss-boot-plugin\diag.log        （超过 512 KB 轮转为 diag.log.1）
```

也可以直接 `GET /plugins/moss-550w-boot/api/diag` 读回末尾 200 行。

## 开发

`client.js` 是生成出来的，改它会在下次生成时被覆盖。要改行为，改 `build/parts/*.js`，然后：

```powershell
node build/make-client.mjs
node build/verify.mjs
```

## 许可与致谢

**作者：爱芳乃岁岁年年**　·　版权所有 © 2026，保留所有权利（All rights reserved）。

这是一个非官方的同人作品，与 DeepSeek、DeepSeek Harness 官方无关，也未经《流浪地球》版权方授权。片中名称、字标与相关素材的权利归各自所有者。**公开分发前请自行确认其来源与授权。

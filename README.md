# xframelib Taro 公开示例

基于 Taro、Vue 3、Pinia、Vue Router、NutUI 和 xframelib-taro 的博物馆小程序示例，支持微信小程序和 H5。业务视图使用内存路由，功能面板通过 Widget 配置加载。

## 开发环境

- Node.js >= 22.13，建议使用 Node.js 24 LTS。
- pnpm 12.18.0，与 `package.json` 的 `packageManager` 保持一致。
- 微信小程序调试需要微信开发者工具。

```powershell
pnpm.cmd install --frozen-lockfile
pnpm.cmd check
pnpm.cmd dev:weapp
```

将项目根目录导入微信开发者工具，编译目录使用 `dist/`。`project.private.config.json` 是本机配置，已加入忽略列表。

当前 `xframelib-taro` 使用本地依赖 `file:../xframelib-taro/publish`（0.3.0），安装前请确保同级库的 `publish/dist` 已构建。本地库更新后运行 `pnpm.cmd install`，再执行 `pnpm.cmd build:weapp` 同步并编译。视图导航直接使用库导出的 `PathTourist`，菜单等业务类型在 `src/models/appConfig.ts`；布局通过 `main` 插槽显式渲染 `router-view`。

## 常用命令

| 命令 | 用途 |
| --- | --- |
| `pnpm.cmd dev:weapp` | 微信小程序开发构建与监听 |
| `pnpm.cmd dev:h5` | H5 开发服务 |
| `pnpm.cmd build:weapp` | 微信小程序生产构建 |
| `pnpm.cmd build:h5` | H5 生产构建 |
| `pnpm.cmd typecheck` | 检查 TypeScript 和 Vue 模板类型 |
| `pnpm.cmd lint:check` | 只检查代码，不修改文件 |
| `pnpm.cmd lint:fix` | 自动修复可修复的规则问题 |
| `pnpm.cmd test` | 启动引导、Store、弹窗及音频换源回归测试 |
| `pnpm.cmd test:weapp` | 加载当前微信构建产物，检查 App 与全部页面的模块依赖及注册 |
| `pnpm.cmd check` | 类型检查、ESLint、回归测试 |
| `pnpm.cmd clean` | 清理构建产物及 SWC 缓存，保留锁文件 |

两端目前共用 `dist/`，请分别构建和调试，切换平台前先停止另一个开发进程。

按需生成小程序包体分析报告：

```powershell
$env:ANALYZE = 'true'
pnpm.cmd build:weapp
Remove-Item Env:ANALYZE
```

## 源码目录

- `config/`：两端构建配置、组件自动注册和 UnoCSS 接入。
- `src/boot/`：Pinia、xframelib 和路由初始化。
- `src/stores/`：用户及应用配置状态。
- `src/settings/`：Widget、菜单、弹窗和功能配置。
- `src/wxpack/`：主包页面、博物馆业务视图和 Widget。
- `src/wxpackA/`、`src/wxpackZ/`：示例分包和通用页面。
- `src/assets/SysConfig.js`：运行时服务地址及系统配置。
- `types/`：全局声明及插件生成的组件类型文件。
- `tests/`：使用 Node.js 内置测试运行器的回归测试，不访问真实后端。

## 依赖升级记录（2026-12-14）

| 依赖 | 升级前 | 当前目标 |
| --- | --- | --- |
| Taro 全套包 | 4.3.2 | 4.3.3，统一固定版本 |
| Vue / compiler-sfc | 3.5.45 | 3.5.47，保持一致 |
| Vue Router | 5.4.0 | 5.7.1 |
| NutUI Taro | 4.3.14 | 4.3.16 |
| xframelib-taro | 0.1.9 | 0.2.0 |
| UnoCSS / Webpack 插件 | 66.12.0 / 缺失 | 66.14.0 |
| 小程序 UnoCSS 预设 | unocss-applet 0.16.1 | preset-applet / preset-rem-rpx 0.18.3 |
| ESLint | 10.14.0 | 10.17.0 |
| typescript-eslint | 8.72.1 | 8.75.0 |

具体安装版本以提交的 `pnpm-lock.yaml` 为准。Pinia 4.1.0 已是本次检查时的最新版本。

### 兼容约束

- Taro 4.3.3 的 Babel preset 要求 Babel 7，因此使用 Babel 7.29.x。项目没有 JSX/TSX，已设置 `vueJsx: false` 并删除 JSX 插件。
- TypeScript 保持 `~6.0.3`：typescript-eslint 8.75.0 声明支持 `<6.1.0`，暂不升到 TypeScript 7。通过 `vue-tsc` 同时检查 SFC 模板。
- Webpack 保持项目已固定的 5.104.1。Taro 依赖旧的 Webpack 内部接口，不直接跟进最新 Webpack。
- UnoCSS 66.14 的 CommonJS 入口与 ESM-only 的 magic-string 1.x 存在导出兼容问题。`config/unocss.cjs` 保留原生动态导入，使用 UnoCSS ESM 入口，同时避开 Taro 的 SWC 转译。
- 使用 ESLint 10 flat config；移除了仅支持 ESLint 8 的旧 Taro lint 配置和重复的 `.eslintrc`。

### 验证范围与已知限制

升级时应运行 `pnpm.cmd check`、`pnpm.cmd build:weapp` 和 `pnpm.cmd build:h5`。生产构建通过不代表真实设备和后端联调已经完成。

Taro 上游仍将部分 Webpack peer 版本精确声明为 5.91.0，本项目实际使用 Webpack 5.104.1。Taro 的可选 Less loader 还会报告其间接安装的 Less 3 与 peer 要求 Less 4 不一致；本项目仅使用 Sass，不启用 Less。不要仅为消除提示而切换构建器或跨版本升级 Webpack。

H5 仍有 Taro 视频组件内部的动态导入注释警告及部分资源体积警告。后续可按需优化拆包与首屏资源。

项目保留演示登录、静态预约和接口示例；上线前需要接入真实鉴权与业务接口，并移除接口示例中的固定凭据。微信端还需按实际部署配置请求、资源及业务域名。

## 依赖精简与启动引导

直接依赖由 58 项减少到 41 项，锁文件包条目由 1539 个减少到 1368 个。

- 删除未使用的 `@iconify/tools`、`@iconify/utils`、Stylelint、排序插件及重复的 TypeScript ESLint 直接依赖。
- 删除未使用的自动导入插件和全局声明，源码采用显式导入；组件按需注册仍保留。
- 用 Webpack 5 原生 `asset/inline` 替代 SVG loader，用显式 `@` / `src` 别名替代路径解析插件。
- UnoCSS 改为 `@unocss/core`、Webpack 插件和实际使用的两个小程序预设，移除整包、图标预设和其他未使用预设。
- 删除冗余的 CSS/style loader 直接依赖、Less、esbuild 和 JSX 插件；Taro 自身使用的内部依赖仍由 Taro 管理。
- 活动列表移除结果未被使用的管理接口请求，首页和活动列表请求增加失败处理。

启动引导由 `src/components/StartupGuide.vue` 实现，直接挂载在 `src/wxpack/pages/index.vue`，不再等待异步默认布局加载。每次冷启动显示一次，返回首页或从后台恢复时不重复播放。旧缓存中的 `loadingGuide: false` 会被忽略，新版本不持久化该字段。

视频静音自动播放，显示加载提示，可通过原生 `cover-view` 按钮跳过；播放结束或加载错误时退出，连续等待 15 秒仍未播放时自动进入首页。回归测试覆盖旧缓存迁移、播放与缓冲、完成事件去重和计时器清理。

视频继续使用 CDN 地址，不将本地约 19.4 MiB 的视频打入小程序包。已确认 CDN 返回 `200 OK`、`video/mp4` 和 `Accept-Ranges: bytes`；正式部署仍需在微信后台配置该域名，并做真机播放验证。

## 微信调试构建

`pnpm.cmd dev:weapp` 会执行开发监听构建。UnoCSS 忽略 Vue 的虚拟子模块查询路径，仅从真实 Vue 原文件提取样式，避免监听模式将 `index.vue?vue&type=script...` 当成文件读取而中断。

开发构建保留 source map；生产构建在打包后自动运行 `test:weapp`。该检查在隔离的微信 API 模拟环境中加载真实产物，验证公共分包和全部页面都能完成注册，不替代模拟器和真机测试。

微信开发者工具请关闭本地「编译热重载」。该设置可能由 `project.private.config.json` 覆盖项目配置；切换 H5/微信构建或更新依赖后，请清除一次编译缓存并完整编译，避免混用旧页面与新公共模块。若出现 `runtime.js` 中的“某模块不是函数”，优先查看首个错误，而不是后续的 `wx://not-found` 连带错误。

## 图标渲染

现有 `<svg-icon-web>` 标签由本地 `AppIcon.vue` 兼容组件实现。组件将本地 SVG 定义转换成 base64 图片，交给原生 `<image>` 渲染，避免微信端不支持 CSS mask 时显示实心黑块。图标无需请求在线服务。

支持 `icon`、`size`、`color`、`width`、`height` 和 `className`，点击事件继续透传。图标变色请使用 `color` 属性；图片内部不继承父元素的 CSS `color`。新增图标时将对应定义加入 `src/assets/icons/app-icons.json`，来源及许可证见同目录的 `README.md`。

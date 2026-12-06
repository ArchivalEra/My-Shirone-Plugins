# My-Shirone-Plugins

[English](./README.md) | [简体中文](./README.zh-CN.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Ecosystem: Shirone](https://img.shields.io/badge/Ecosystem-Shirone-pink.svg)](https://github.com/LyraVoid/Shirone)

面向 [`Shirone`](https://github.com/LyraVoid/Shirone) 博客主题生态的模块化插件、AST 编译期集成与 Material 3 Expressive 功能扩展集合（专为配合 [`Shirone-personalized`](https://github.com/ArchivalEra/Shirone-personalized) 的 `shirones` 包模式而设计）。

---

## 设计契约

- **零破坏性可选（Zero-Breaking Optionality）**：宿主通过配置开关显式启用插件；未启用时不得产生任何网络请求、占位 DOM 节点或额外客户端包体积。
- **按意图懒加载（On-Intent Lazy Loading）**：运行时数据拉取或重型播放引擎仅在用户显式交互或声明的视口相交时触发。
- **M3E 设计令牌规范**：UI 组件严格复用 Shirone 的 CSS 设计令牌（`--shape-corner-*`、`--m3e-type-*`、surface/on-surface 变量），避免硬编码颜色十六进制字面量。

---

## 插件索引

| 插件 | 状态 | 说明 |
|---|---|---|
| [`what-im-doing`](./plugins/what-im-doing) | Active | 基于 Protobuf 与边缘/无服务器遥测中枢的实时多设备活动状态聚合器，以及按需懒加载的 M3 活动状态胶囊。 |
| [`strip-first-h1`](./plugins/strip-first-h1) | Active | 编译期 Remark AST 插件与 Astro 集成，自动剥离文章首部多余的 `<h1>` 标题，消除双标题与目录（TOC）污染。 |
| [`pretext-masonry`](./plugins/pretext-masonry) | Active | 基于 `@chenglou/pretext` 的纯算术零回流瀑布流布局插件，消除传统瀑布流对 DOM 测量的强制回流抖动。 |
| [`mixed-feed`](./plugins/mixed-feed) | Active | 混合时间线信息流辅助模块，用于在包模式自定义路由中聚合长篇博文与轻量动态说说。 |
| [`repo-inventory`](./plugins/repo-inventory) | Active | 构建期公开仓库清单探测器，自动采集 GitHub Pages 状态、加速镜像可用性、最近推送时间与主语言信息。 |
| [`repo-pages`](./plugins/repo-pages) | Active | 仓库集群 GitHub Pages 批量启用工具与 EdgeOne 二级子路径反代展示集成（`isui.ren/repo/*`）。 |
| [`mellow-player`](./plugins/mellow-player) | Active | 为 `::artplayer` 嵌入提供 M3E 播放表面，并通过按需引擎接缝挂载 [Mellow-Player](https://github.com/ArchivalEra/Mellow-Player) 有界 Range / WebCodecs 引擎（默认回退至原生 `<video>`）。 |
| [`dynamic-svg`](./plugins/dynamic-svg) | Active | 编译期 Rehype 插件与 Astro 集成，将标记为 `#dynamic` 的本地 SVG 内联至 DOM，从而响应浅/深色模式与 Material 3 动态取色变量。 |
| [`steam-recent`](./plugins/steam-recent) | Active | Steam 最近游玩区块的构建期快照渲染器，以纯 SSR HTML 输出，访客零运行时请求且不暴露任何凭据。 |
| [`mangomesa-hub`](./plugins/mangomesa-hub) | Active | 连接 MangoMesa 多站群的跨站导航中枢与班车切换胶囊组件。 |

---

## 目录结构与使用方式

每个插件独立位于 `plugins/<plugin-name>/` 目录下，包含：

- `README.md`：设计动机、配置项与接入说明。
- `package.json` 与 `tsconfig.json`：独立的 `@shirone-plugins/<plugin-name>` ESM 包元数据与 TypeScript 配置。
- `src/` 与 `tests/`：源码实现以及基于 `node:test` 的单元测试集（`*.test.mjs`）。

与同级目录的 [`Shirone-personalized`](https://github.com/ArchivalEra/Shirone-personalized) 联调时，可在宿主仓库根目录一键构建所有关联插件：

```bash
pnpm plugins:build
```

---

## 本地验证

在仓库根目录运行插件单元测试、TypeScript 类型检查与 Einfacht 治理门禁：

```bash
find plugins -name '*.test.mjs' -not -path '*/node_modules/*' -exec node --test {} +
python3 zreflect/registry.py --run commit
python3 zreflect/harness.py
```

---

## 许可证

[MIT](./LICENSE) © 2026 ArchivalEra

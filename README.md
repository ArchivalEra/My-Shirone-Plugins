# My-Shirone-Plugins

[English](./README.md) | [简体中文](./README.zh-CN.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Ecosystem: Shirone](https://img.shields.io/badge/Ecosystem-Shirone-pink.svg)](https://github.com/LyraVoid/Shirone)

A curated collection of modular plugins, AST integrations, and Material 3 Expressive extensions for the [`Shirone`](https://github.com/LyraVoid/Shirone) blog theme ecosystem (designed to pair cleanly with [`Shirone-personalized`](https://github.com/ArchivalEra/Shirone-personalized) in `shirones` package mode).

---

## Design Contracts

- **Zero-Breaking Optionality**: Host integrations enable plugins explicitly via configuration flags; disabled features must emit zero network requests, zero placeholder DOM nodes, and zero extra client bundle overhead.
- **On-Intent Lazy Loading**: Runtime fetching or heavy playback engines trigger only on explicit user interaction or declared viewport intersection.
- **M3E Design Tokens**: UI surfaces strictly consume Shirone CSS design tokens (`--shape-corner-*`, `--m3e-type-*`, surface/on-surface tokens) rather than hardcoded color hex literals.

---

## Plugins Index

| Plugin | Status | Description |
|---|---|---|
| [`what-im-doing`](./plugins/what-im-doing) | Active | Serverless/edge fleet telemetry hub (Protobuf) & on-intent lazy-loaded Material 3 multi-device activity capsule. |
| [`strip-first-h1`](./plugins/strip-first-h1) | Active | Compile-time Remark AST plugin & Astro integration stripping redundant leading `<h1>` headings to prevent double titles and TOC pollution. |
| [`pretext-masonry`](./plugins/pretext-masonry) | Active | Zero-reflow pure arithmetic waterfall layout powered by `@chenglou/pretext`, eliminating forced DOM layout thrashing. |
| [`mixed-feed`](./plugins/mixed-feed) | Active | Unified chronological timeline feed helper combining long-form blog posts and micro-moments for package-mode routes. |
| [`repo-inventory`](./plugins/repo-inventory) | Active | Build-time public repository inventory probing GitHub Pages status, accelerated mirrors, last push timestamp, and primary language. |
| [`repo-pages`](./plugins/repo-pages) | Active | GitHub Pages fleet automation & EdgeOne subpath reverse-proxy integration (`isui.ren/repo/*`). |
| [`mellow-player`](./plugins/mellow-player) | Active | M3E playback surface for `::artplayer` embeds with an on-intent engine seam for the [Mellow-Player](https://github.com/ArchivalEra/Mellow-Player) bounded-range WebCodecs engine (native `<video>` fallback by default). |
| [`dynamic-svg`](./plugins/dynamic-svg) | Active | Build-time Rehype plugin & Astro integration inlining local `#dynamic` SVGs so they inherit Material 3 CSS variables across light/dark modes. |
| [`steam-recent`](./plugins/steam-recent) | Active | Build-time Steam recently-played snapshot renderer producing pure SSR markup with zero visitor runtime requests or exposed credentials. |
| [`mangomesa-hub`](./plugins/mangomesa-hub) | Active | Cross-site navigation hub & shuttle pill linking the MangoMesa site cluster. |

---

## Plugin Structure & Usage

Each plugin lives under `plugins/<plugin-name>/` with:

- `README.md`: Design rationale, configuration keys, and integration instructions.
- `package.json` & `tsconfig.json`: Independent `@shirone-plugins/<plugin-name>` ESM package metadata and TypeScript config.
- `src/` & `tests/`: Source implementation and `node:test` suites (`*.test.mjs`).

When paired with a sibling [`Shirone-personalized`](https://github.com/ArchivalEra/Shirone-personalized) checkout (`../Shirone-personalized`), build all linked plugins from the host repository:

```bash
pnpm plugins:build
```

---

## Verification

Run plugin unit tests, TypeScript checks, and Einfacht governance gates locally:

```bash
find plugins -name '*.test.mjs' -not -path '*/node_modules/*' -exec node --test {} +
python3 zreflect/registry.py --run commit
python3 zreflect/harness.py
```

---

## License

[MIT](./LICENSE) © 2026 ArchivalEra

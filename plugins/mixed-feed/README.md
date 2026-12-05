# Plugin: Mixed Timeline Feed (`@shirone-plugins/mixed-feed`)

Unified chronological timeline feed helper combining long-form blog posts and short-form status updates (Moments) for Shirone package mode (`shirones/scripts/` route replacement) and custom feeds.

## API

- `mergeFeed(posts, moments, options?)`: merges posts and moments, keeping pinned items first (`pinned: true`), sorting chronologically descending by `published`, and breaking timestamp ties deterministically by `id`.
- `resolveMomentTileLayout(imageCount)`: returns `{ variant, visibleCount, remainder }` (`"single" | "pair" | "mosaic" | "trio"`, capped at `MAX_MOMENT_TILES = 6`).
- `getMomentTileSizes(variant, index)`: returns responsive `<img sizes>` hints matching each tile variant.
- `formatFeedMomentBadge(momentsLabel, category?)`: formats the moment header badge label.

## Package-Mode Usage (`shirones/scripts/routes.ts`)

Use `api.routes.replace("/[...page]", "./shirones/pages/home.astro")` and delegate feed merging and tile layout computation to `@shirone-plugins/mixed-feed`.

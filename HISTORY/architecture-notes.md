# HISTORY · Architecture Notes (`My-Shirone-Plugins`)

> Historical architectural decisions, operational lessons, and retired mechanisms migrated from `maintaince.md`.
> Active plugin guidelines and verification commands live in `AGENTS.md` and `PRINCIPLES.md`; measured plugin inventory lives in `STATE.md`.

## Retired `maintaince.md` Pre-Push Gate

- From `2026-09-16` through `2026-12-05`, `.githooks/pre-push` required updating `maintaince.md` on every push.
- Under Einfacht v33 (`REFLECT_HISTORY_MODE=folder`), historical changelogs and design retrospectives move into `HISTORY/`, leaving `STATE.md`, `PRINCIPLES.md`, `questions/`, and `HISTORY/` as the four canonical carriers (`REFLECT_RETIRED=maintaince.md`).

## Plugin Design & Operational Lessons

- **`what-im-doing` telemetry infrastructure**:
  - Terminological contract recorded across docs & `CONTEXT.md`: use `Fleet`, `Device`, `Device Token`, `Activity Report`, `Last Seen`, and `Edge Hub`.
  - EdgeOne `/api/activity` is read-only (`GET` only); ingest writes (`POST /activity/report` and `/origin-cache`) go directly to Cloudflare Worker (`what-im-doing-db` D1) at `api.mango-mesa.ccwu.cc`.
  - Tunnel Token (`a === env.ACCOUNT_ID` via `/etc/cloudflared/token`) replaced manual `ADMIN_KEY` provisioning for automatic host onboarding; devices mark offline after 15 minutes (`15m`) without reports.
- **`mellow-player` playback & signed reads**:
  - Vite dev mode rewrites dynamic `import()` paths with `__vite__injectQuery`, rejecting source imports from `/public`; production builds cleanly with `engineUrl`.
  - Origin reachability probes (`bytes=0-0`) require HTTP `206` (`200` means ignored Range and would trigger unbounded download).
  - Signed reads (`ticket: { endpoint, hosts }`) fetch pre-signed URLs before reachability probing (`ADR-0027`), re-signing before expiry and falling back to native `<video>` on failure.
  - Package mode (`2026-12-05`) toggles `target.video.style.display = "none"` directly so host themes do not need a global CSS `[hidden]` patch.
- **`repo-inventory` formatting & inclusion policy**:
  - Snapshot serializer emits Biome-compatible tab-indented JSON with 80-column scalar arrays so host consumers require no `biome.json` ignore rule.
  - Fork exclusion policy (`2026-10-04`): public forks (such as Octave Wasm build dependency forks) are excluded in `selectDiscovered` prior to the manual exclusion list, ensuring auto-discovered project cards stay clean.
- **GitRoll round-3 remediation (`2026-11-01` – `2026-11-15`)**:
  - Resolved 80 findings across plugins and fixed two behavioral bugs (`register-device.mjs` regex `$` anchoring so `/activity/other` is not rewritten to `/other`, and argument loop parsing via `while`). Remaining high-complexity warnings in CLI parsers were documented as irreducible branching.

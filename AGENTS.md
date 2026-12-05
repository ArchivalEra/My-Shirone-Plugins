# AGENTS.md

Routing contract for `My-Shirone-Plugins`.

## Truth Sources & Routing

- **Hard rules**: [`PRINCIPLES.md`](PRINCIPLES.md) (`zreflect/doc.py` + `zreflect/registry.py`).
- **Measured live state**: [`STATE.md`](STATE.md) and [`FACTS.json`](FACTS.json) (`reflect-local/measure_plugins.py`).
- **Questions & resolutions**: [`questions/`](questions/).
- **History & architectural retrospectives**: [`HISTORY/`](HISTORY/) (`REFLECT_HISTORY_MODE=folder`, unscanned changelog and operational notes).

## Plugin Contracts

- **Zero-breaking optionality**: host integrations enable plugins explicitly via config flags; disabled plugins must emit zero network requests, zero placeholder DOM nodes, and zero extra client bundle overhead.
- **M3E design tokens**: UI components use Shirone CSS design tokens (`--shape-corner-*`, `--m3e-type-*`, surface/on-surface tokens) rather than hardcoded color hex literals.
- **On-intent lazy loading**: runtime data fetching triggers only on explicit user interaction or declared viewport intersection.
- **`what-im-doing` terminology**: use `Fleet`, `Device`, `Device Token`, `Activity Report`, `Last Seen`, and `Edge Hub`.

## Verification

```bash
python3 zreflect/registry.py --run commit
python3 zreflect/harness.py
```

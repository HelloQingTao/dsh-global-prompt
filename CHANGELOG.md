# Changelog

## 0.1.0 — 2026-10-13

First maintained release, based on [couplingartist/dsh-global-prompt](https://github.com/couplingartist/dsh-global-prompt) (MIT). Behavior is unchanged; everything below fixes packaging so the plugin can actually be installed.

### Fixed

- Ships prebuilt `lib/` so `dsh plugin add github:HelloQingTao/dsh-global-prompt` works out of the box. Upstream ignored `lib/` in git and had no `prepare`/`prepack` hook, so GitHub installs produced an empty shell (`ERR_MODULE_NOT_FOUND` on `lib/index.js`).
- Package renamed to `@zfgcta/dsh-global-prompt`: the unscoped npm name `dsh-global-prompt` belongs to an unrelated project.
- Peer/engines declarations updated for dsh 0.2.x: `@deepseek-ai/dsh-client-*` peers now use ranges (`>=0.2.0-rc.1 <0.3.0-0`) instead of the exact `0.1.1-rc.2` pins that made dsh 0.2.0-rc.2 reject the install; added `engines.dsh`.
- `dsh.client.inject` now lists modules that exist in the 0.2.0-rc.2 shell (`dsh-client-ui-slots`, `dsh-client-ui-primitives`).
- Client bundle registers under the full package id (`@zfgcta/dsh-global-prompt`) and no longer ships a source map embedding local paths; tsdown externals mirror the shell's verified frozen module table.
- Added LICENSE (MIT), this changelog, a bilingual README, repository metadata and the settings-page screenshot.

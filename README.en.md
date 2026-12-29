<div align="center">

<img src="icon.png" alt="dsh-fish" width="96">

# @fish-under-sea/dsh-fish

<p><a href="README.md">简体中文</a> · <a href="README.en.md"><b>English</b></a></p>

<p>
  <img alt="Status" src="https://img.shields.io/badge/Status-Maintained%20%7C%20%E5%B8%B8%E8%A7%84%E7%BB%B4%E6%8A%A4-1f6feb?style=flat-square">
  <a href="https://www.npmjs.com/package/@fish-under-sea/dsh-fish"><img alt="npm" src="https://img.shields.io/npm/v/%40fish-under-sea%2Fdsh-fish?label=npm&color=4f8cff&style=flat-square"></a>
  <a href="LICENSE"><img alt="License" src="https://img.shields.io/badge/License-MIT-2ea44f?style=flat-square"></a>
  <img alt="Plugins" src="https://img.shields.io/badge/Plugins-5%20in%201-8A2BE2?style=flat-square">
  <img alt="Node" src="https://img.shields.io/badge/Node-%5E24.22.3%20%7C%7C%20%3E%3D26.13.1-339933?style=flat-square">
</p>

<p><b>5.0.0 · Personal DSH (DeepSeek Harness) plugin bundle: 5 plugins adapted for DSH 0.4.0-rc.1 in one pnpm workspace.</b></p>

</div>

> [!NOTE]
> **Maintenance Status: Maintained** — Actively maintained for upstream compatibility and key improvements. For flagship projects, visit [Fish-under-sea](https://github.com/Fish-under-sea).

## ✨ Included Plugins (5-in-1)

All 5 members are **5.0.0** and live under `packages/` in this repository. The aggregate itself is **5.0.0**, with exact dependency pins.

| Plugin | npm | Capabilities |
| --- | --- | --- |
| Approval Guide | `@fish-under-sea/dsh-approval-guide` | Chinese action, risk and rationale explanations for approval prompts; empty-input Send auto-continues. |
| Settings Navigation | `@fish-under-sea/dsh-settings-nav-order` | Reorders and hides settings entries; orders the whole start-page command column with local persistence; manages extension-command icons and localized titles. |
| Usage Monitor | `@fish-under-sea/dsh-usage-fish` | Token usage by provider and model, balances, quotas, peak/off-peak cost estimates, Token Bank and a sidebar summary. |
| Session Archive | `@fish-under-sea/dsh-session-archive-fish` | Central inventory, batch archive, guarded cascade deletion and automatic retention rules. |
| AgentTeams | `@fish-under-sea/dsh-agent-teams-fish` | Natural-language teams, task DAGs, global console & runtime controls, quality gates, durable recovery and vendor artwork. |

## 🚀 Quick Install

```sh
dsh plugin --profile <profile> add @fish-under-sea/dsh-fish@5.0.0
```

Restart DSH after installation. With no desktop CLI, add the same package in the plugin manager. Requires Node `^24.22.3 || >=26.13.1`; recommended Host **`0.4.0-rc.1`** (compatible with `>=0.4.0-rc.1 <0.5.0-0`, incompatible with `0.3.x` / `0.2.x`; stay on `4.0.0` for `0.3.x` or `3.1.0` for `0.2.2` hosts). Every member retains its own Host compatibility declaration.

## 📖 What's New & Migration

### What's New in 5.0.0

**5.0.0: Full adaptation to DSH `0.4.0-rc.1` (React 19 / Cordis 4.3 / Schemastery 3.21) and upstream `dsh-web` v0.4.41.**

- **DSH `0.4.0-rc.1` baseline**: All 5 members and the aggregate narrow `engines.dsh` to `>=0.4.0-rc.1 <0.5.0-0` (Node `^24.22.3 || >=26.13.1`, React 19, Cordis `~4.3.0`, Schemastery `~3.21.0`). `4.0.0` (`0.3.x` hosts) and `3.1.0` (`0.2.2` hosts) stay un-deprecated on npm.
- **`dsh-web` forks synced to v0.4.41**: `dsh-usage-fish` and `dsh-session-archive-fish` sync with upstream [zhu1090093659/dsh-web](https://github.com/zhu1090093659/dsh-web) **v0.4.41** (period/calendar breakdowns, trend chart, budget service, Kimi Code quotas, inline updater retargeted to `@fish-under-sea/dsh-fish` & `@fish-under-sea/dsh-usage-fish`, Cordis 4.3 `fiber-lifecycle` and SQLite cleanup hardening), updating `shared/` and `scripts/sync-shared.mjs` (27 generated copies committed; associated service key migrated to `connection:authentication`).
- **AgentTeams adapted to `0.4.0-rc.1`**: Upstream [NanmiCoder/dsh-agent-teams](https://github.com/NanmiCoder/dsh-agent-teams) remains at feature tag **v0.1.34** (MIT); this release keeps the MIT `v0.1.34` baseline and independently adapts to `0.4.0-rc.1`—adding `src/workspace-roots.ts` for DSH 0.4 multi-directory workspace `environments`, migrating member fallback recovery to `agent/request-finish` (retaining legacy `agent/request-error` with re-entry guards), migrating `MessageSourceMap` augmentation to `@deepseek-ai/dsh-llm/types`, and persisting `agent-team.defaultEnabled` for new sessions; synchronized with [Fish-under-sea/dsh-agent-teams-fish](https://github.com/Fish-under-sea/dsh-agent-teams-fish).
- **Fish-native plugins verified**: `dsh-approval-guide` and `dsh-settings-nav-order` verified against DSH `0.4.0-rc.1` approval/composer slots, split `dsh-client-commands` / `commandUi.candidates`, and settings sidebar selectors with all tests green.
- **Unified versioning**: All 5 members and the aggregate share **5.0.0** with exact dependency pins.

### Migrating & Coexistence

- Back up `$DSH_HOME`, the profile manifest, patches, and any locally linked sources first.
- **Host track selection**: Install `@fish-under-sea/dsh-fish@5.0.0` on DSH `0.4.0-rc.1+`; pin `@fish-under-sea/dsh-fish@4.0.0` on DSH `0.3.x`; pin `@fish-under-sea/dsh-fish@3.1.0` if staying on DSH `0.2.2`.
- **Retired plugins**: `dsh-ssh-fish` retired in **3.1.0** (**3.0.1** was the last aggregate shipping it); `dsh-better-reasoning-effort-fish` (Issue #2), `dsh-client-ui-task-board-fish`, `dsh-skill-lens-fish`, `dsh-visual-companion` and `dsh-git-sync` retired in **3.0.1** (**2.3.1** was the last aggregate shipping them). All six are removed from this repository and deprecated on npm while remaining installable at pinned versions.
- **Git Graph remains standalone**: Install `@fish-under-sea/dsh-client-ui-git-graph-fish@1.0.2` separately if needed (never alongside the bundle).
- **Deprecated releases**: Versions below `2.3.1` and withdrawn `3.0.0` are deprecated on npm; manually clean up legacy standalone rows in the plugin manager before restarting.
- **Stale profile rows**: After upgrading, remove retired rows such as `visual-companion` and `ui-task-board` from your profile `cordis.patch.yml`; legacy `$DSH_HOME/task-board/`, `$DSH_HOME/dsh-git-sync/`, and `$DSH_HOME/dsh-ssh.json` data files are left untouched.
- **Coexistence & data**: Do not enable upstream `dsh-web-all` alongside Fish rows. Data stays under `$DSH_HOME` or the workspace (physical deletion is irreversible; schedules and team runs consume real model quota).

## 🛠️ Development & Verification

The following checks are manual, not release gates (a tag release only creates a GitHub Release without building or testing):

```sh
pnpm install --frozen-lockfile
pnpm test:release
pnpm -r --if-present typecheck
pnpm -r --if-present test
pnpm -r --if-present build
```

The aggregate itself is an empty entry; `cordis.patch.yml` is the mount point. All 5 members live in `packages/` with `lib` committed and remain independently buildable and publishable.

## 🤝 Attribution & License

Fish-native plugins: Approval Guide, Settings Navigation. Fork sources:

- [zhu1090093659/dsh-web](https://github.com/zhu1090093659/dsh-web) · Apache-2.0 (Git Graph and SSH are no longer bundled)
- [NanmiCoder/dsh-agent-teams](https://github.com/NanmiCoder/dsh-agent-teams) · MIT (dedicated repo: [Fish-under-sea/dsh-agent-teams-fish](https://github.com/Fish-under-sea/dsh-agent-teams-fish))

Original copyrights and each member's LICENSE/NOTICE are retained. The aggregate entry is licensed under **MIT**. Historical changes live in [CHANGELOG](CHANGELOG.en.md).

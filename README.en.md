<div align="center">

<img src="icon.png" alt="dsh-fish" width="96">

# @fish-under-sea/dsh-fish

<p><a href="README.md">简体中文</a> · <a href="README.en.md"><b>English</b></a></p>

<p>
  <img alt="Status" src="https://img.shields.io/badge/Status-Maintained%20%7C%20%E5%B8%B8%E8%A7%84%E7%BB%B4%E6%8A%A4-1f6feb?style=flat-square">
  <a href="https://www.npmjs.com/package/@fish-under-sea/dsh-fish"><img alt="npm" src="https://img.shields.io/npm/v/%40fish-under-sea%2Fdsh-fish?label=npm&color=4f8cff&style=flat-square"></a>
  <a href="LICENSE"><img alt="License" src="https://img.shields.io/badge/License-MIT-2ea44f?style=flat-square"></a>
  <img alt="Plugins" src="https://img.shields.io/badge/Plugins-11%20in%201-8A2BE2?style=flat-square">
  <img alt="Node" src="https://img.shields.io/badge/Node-%3E%3D24.9-339933?style=flat-square">
</p>

<p><b>2.3.1 · Personal DSH (DeepSeek Harness) plugin bundle: 11 self-built and adapted plugins in one pnpm workspace.</b></p>

</div>

> [!NOTE]
> **Maintenance Status: Maintained** — Actively maintained for upstream compatibility and key improvements. For flagship projects, visit [Fish-under-sea](https://github.com/Fish-under-sea).

## ✨ Included Plugins (11-in-1)

All 11 members are **2.3.1** and live under `packages/` in this repository. The aggregate itself is **2.3.1**, with exact dependency pins.

| Plugin | npm | Capabilities |
| --- | --- | --- |
| Approval Guide | `@fish-under-sea/dsh-approval-guide` | Chinese action, risk and rationale explanations for approval prompts; empty-input Send auto-continues. |
| Git Sync | `@fish-under-sea/dsh-git-sync` | Previews, commits, pulls and restores selected DSH configuration through a private Git repository; credentials never travel through Git sync. |
| Settings Navigation | `@fish-under-sea/dsh-settings-nav-order` | Reorders and hides settings entries; orders the whole start-page command column with cross-machine restore; manages extension-command icons and localized titles. |
| Visual Companion | `@fish-under-sea/dsh-visual-companion` | Binds a visual-companion directory and delivers submitted selections and notes as a user message that wakes the target session. |
| Skill Lens | `@fish-under-sea/dsh-skill-lens-fish` | Lists, inspects, edits, creates, imports and deletes skills; graphs dependencies. |
| Task Board | `@fish-under-sea/dsh-client-ui-task-board-fish` | Host-authoritative task ledger, Kanban and subtasks; real session execution, cron and one-shot schedules, acceptance and team execution. |
| SSH Operations | `@fish-under-sea/dsh-ssh-fish` | Host inventory, pooled connections, Web PTY terminals, SFTP, port-forward tunnels and cluster execution. |
| Usage Monitor | `@fish-under-sea/dsh-usage-fish` | Token usage by provider and model, balances, quotas, peak/off-peak cost estimates and a sidebar summary. |
| Session Archive | `@fish-under-sea/dsh-session-archive-fish` | Central inventory, batch archive, guarded cascade deletion and automatic retention rules. |
| Reasoning Effort | `@fish-under-sea/dsh-better-reasoning-effort-fish` | Per-model reasoning effort and image-input declarations, backed by a model knowledge base and wire-protocol inference, editable in the model card. |
| AgentTeams | `@fish-under-sea/dsh-agent-teams-fish` | Natural-language teams, task DAGs, mailboxes, quality gates and repair rounds, durable recovery and vendor artwork. |

## 🚀 Quick Install

```sh
dsh plugin --profile <profile> add @fish-under-sea/dsh-fish@2.3.1
```

Restart DSH after installation. With no desktop CLI, add the same package in the plugin manager. Requires Node `>=24.9`; Host `>=0.2.2-rc.3` and not compatible with `0.3.0` prereleases. Every member retains its own Host compatibility declaration.

### Optional: Install Jailbreak Separately

Jailbreak `@fish-under-sea/dsh-purge-fish` is **not bundled**. Install it separately when needed—it injects replaceable cleanup prompts per model and ships a red-team playground with one-click rollback:

```sh
dsh plugin --profile <profile> add https://github.com/Fish-under-sea/dsh-purge/archive/refs/heads/master.tar.gz
```

Its own `cordis.patch.yml` performs the host prompt rewrite; the bundle no longer does it. Row id `dsh-purge` and data directory `$DSH_HOME/redteam` are unchanged.

## 📖 What's New & Migration

### What's New in 2.3.1

**2.3.1: fixes the four 2.3.0 member tarballs that shipped without `lib/` (Issue #3), and narrows the Host range.**

- **Missing `lib/` fixed (Issue #3)**: `scripts/pack-tarball.mjs` expanded `files` with single-segment wildcards only, so `lib/**/*.js` silently expanded to nothing and the 2.3.0 tarballs of `dsh-client-ui-task-board-fish`, `dsh-ssh-fish`, `dsh-usage-fish` and `dsh-session-archive-fish` contained no `lib/` at all — the Host failed to load them. Multi-segment globs are now supported (`**` matches zero or more segments), the expansion lives in `scripts/lib/pack-files.mjs` so the contract test can reuse it, and trailing-slash entries (`lib/`) are normalized.
- **New artifact contract gate**: `scripts/release-contract.test.mjs` now asserts that every member's `main` and `exports` entry files are actually staged into its tarball (red first, then green).
- **Host range narrowed to `>=0.2.2-rc.3 <0.3.0-0`**: `0.3.0-alpha.1` is published on npm but this repository is not adapted to it; the previous `<0.3.0` bound accepted it and loaded a bundle whose members cannot start. A `0.3.0` Host now rejects the bundle explicitly, guarded by a new rejection assertion in `scripts/compatibility-tdd.mjs`.
- **Unified versioning**: All 11 members and the aggregate share **2.3.1** with exact dependency pins.

### Migrating & Coexistence

- Back up `$DSH_HOME`, the profile manifest, patches, and any locally linked sources first.
- **Effort and AgentTeams are now bundled**: Remove standalone `@fish-under-sea/dsh-better-reasoning-effort-fish` (0.5.x) or `@fish-under-sea/dsh-agent-teams-fish` (1.1.0) installs and bundle rows before upgrading to avoid double mounting.
- **Git Graph & Jailbreak remain standalone**: Install `@fish-under-sea/dsh-client-ui-git-graph-fish@1.0.2` separately if needed (never alongside the bundle).
- **Deprecated releases**: Versions below `2.3.0` are deprecated on npm; 2.3.0 ships four members without `lib/`, so install `@fish-under-sea/dsh-fish@2.3.1` and manually clean up legacy standalone rows in the plugin manager before restarting.
- **Coexistence & data**: Do not enable upstream `dsh-web-all` or `skill-lens` alongside Fish rows. Data stays under `$DSH_HOME` or the workspace (SSH credentials may be stored in plain text; physical deletion is irreversible; Git sync is not a full backup; schedules and team runs consume real model quota).

## 🛠️ Development & Verification

The following checks are manual, not release gates (a tag release only creates a GitHub Release without building or testing):

```sh
pnpm install --frozen-lockfile
pnpm test:release
pnpm -r --if-present typecheck
pnpm -r --if-present test
pnpm -r --if-present build
```

The aggregate itself is an empty entry; `cordis.patch.yml` is the mount point. All 11 members live in `packages/` with `lib` committed and remain independently buildable and publishable.

## 🤝 Attribution & License

Fish-native plugins: Approval Guide, Git Sync, Settings Navigation, Visual Companion. Fork sources:

- [x-feichen/dsh-skill-lens](https://github.com/x-feichen/dsh-skill-lens) · MIT
- [zhu1090093659/dsh-web](https://github.com/zhu1090093659/dsh-web) · Apache-2.0 (Git Graph retired upstream)
- [NanmiCoder/dsh-agent-teams](https://github.com/NanmiCoder/dsh-agent-teams) · MIT
- [HaoyueQin/dsh-better-reasoning-effort](https://github.com/HaoyueQin/dsh-better-reasoning-effort) · MIT
- [YuJunZhiXue/dsh-purge](https://github.com/YuJunZhiXue/dsh-purge) · MIT (upstream of the standalone Jailbreak package)

Original copyrights and each member's LICENSE/NOTICE are retained. The aggregate entry is licensed under **MIT**. Historical changes live in [CHANGELOG](CHANGELOG.en.md).

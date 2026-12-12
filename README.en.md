<div align="center">

<img src="icon.png" alt="dsh-fish" width="96">

# @fish-under-sea/dsh-fish

<p><a href="README.md">简体中文</a> · <a href="README.en.md"><b>English</b></a></p>

<p>
  <img alt="Status" src="https://img.shields.io/badge/Status-Maintained%20%7C%20%E5%B8%B8%E8%A7%84%E7%BB%B4%E6%8A%A4-1f6feb?style=flat-square">
  <a href="https://www.npmjs.com/package/@fish-under-sea/dsh-fish"><img alt="npm" src="https://img.shields.io/npm/v/%40fish-under-sea%2Fdsh-fish?label=npm&color=4f8cff&style=flat-square"></a>
  <a href="LICENSE"><img alt="License" src="https://img.shields.io/badge/License-MIT-2ea44f?style=flat-square"></a>
  <img alt="Plugins" src="https://img.shields.io/badge/Plugins-6%20in%201-8A2BE2?style=flat-square">
  <img alt="Node" src="https://img.shields.io/badge/Node-%3E%3D24.9-339933?style=flat-square">
</p>

<p><b>3.0.1 · Personal DSH (DeepSeek Harness) plugin bundle: 6 self-built and adapted plugins in one pnpm workspace.</b></p>

</div>

> [!NOTE]
> **Maintenance Status: Maintained** — Actively maintained for upstream compatibility and key improvements. For flagship projects, visit [Fish-under-sea](https://github.com/Fish-under-sea).

## ✨ Included Plugins (6-in-1)

All 6 members are **3.0.1** and live under `packages/` in this repository. The aggregate itself is **3.0.1**, with exact dependency pins.

| Plugin | npm | Capabilities |
| --- | --- | --- |
| Approval Guide | `@fish-under-sea/dsh-approval-guide` | Chinese action, risk and rationale explanations for approval prompts; empty-input Send auto-continues. |
| Settings Navigation | `@fish-under-sea/dsh-settings-nav-order` | Reorders and hides settings entries; orders the whole start-page command column with cross-machine restore; manages extension-command icons and localized titles. |
| SSH Operations | `@fish-under-sea/dsh-ssh-fish` | Host inventory, pooled connections, Web PTY terminals, SFTP, port-forward tunnels and cluster execution. |
| Usage Monitor | `@fish-under-sea/dsh-usage-fish` | Token usage by provider and model, balances, quotas, peak/off-peak cost estimates and a sidebar summary. |
| Session Archive | `@fish-under-sea/dsh-session-archive-fish` | Central inventory, batch archive, guarded cascade deletion and automatic retention rules. |
| AgentTeams | `@fish-under-sea/dsh-agent-teams-fish` | Natural-language teams, task DAGs, mailboxes, quality gates and repair rounds, durable recovery and vendor artwork. |

## 🚀 Quick Install

```sh
dsh plugin --profile <profile> add @fish-under-sea/dsh-fish@3.0.1
```

Restart DSH after installation. With no desktop CLI, add the same package in the plugin manager. Requires Node `>=24.9`; Host `>=0.2.2-rc.3` and not compatible with `0.3.0` prereleases. Every member retains its own Host compatibility declaration.

### Optional: Install Jailbreak Separately

Jailbreak `@fish-under-sea/dsh-purge-fish` is **not bundled**. Install it separately when needed—it injects replaceable cleanup prompts per model and ships a red-team playground with one-click rollback:

```sh
dsh plugin --profile <profile> add https://github.com/Fish-under-sea/dsh-purge/archive/refs/heads/master.tar.gz
```

Its own `cordis.patch.yml` performs the host prompt rewrite; the bundle no longer does it. Row id `dsh-purge` and data directory `$DSH_HOME/redteam` are unchanged.

## 📖 What's New & Migration

### What's New in 3.0.1

**3.0.1: five plugins retired, the bundle converges on six members (3.0.0 withdrawn after a publish incident).**

- **Five plugins retired**: `dsh-better-reasoning-effort-fish` (Issue #2), `dsh-client-ui-task-board-fish`, `dsh-skill-lens-fish`, `dsh-visual-companion` and `dsh-git-sync` were deleted from this repository and are no longer mounted by the bundle; all five are deprecated on npm and remain installable standalone.
- **Six members remain**: Approval Guide, Settings Navigation, SSH Operations, Usage Monitor, Session Archive and AgentTeams; `cordis.patch.yml`, dependency pins, the lockfile and the release contract test converge with them.
- **Settings Navigation follow-up**: the retired `companion` (Visual Companion) command left the factory defaults; `state.json` is still written, but the Git-sync cross-machine channel is gone (it was owned by the retired `dsh-git-sync`), so the file must be moved manually.
- **Security side effect**: two open Issue #1 items disappear with the retirement (Skill Lens origin checks, Git Sync secret scan on pull); the SSH host-key verification gap remains.
- **3.0.0 withdrawn**: during the 3.0.0 publish the `dsh-usage-fish` tarball was corrupt and its version stayed staged on the registry, while `dsh-agent-teams-fish` uploaded a corrupt artifact; the aggregate 3.0.0 pins both versions exactly, so installing it fails. 3.0.1 republishes all 7 packages and 3.0.0 is deprecated on npm.
- **Unified versioning**: all 6 members and the aggregate share **3.0.1** with exact dependency pins.
### Migrating & Coexistence

- Back up `$DSH_HOME`, the profile manifest, patches, and any locally linked sources first.
- **Five plugins retired in 3.0.1**: Reasoning Effort, Task Board, Skill Lens, Visual Companion and Git Sync are no longer bundled; their sources were deleted from this repository and the packages are deprecated on npm. Install them standalone if needed (their `engines.dsh` stays on the 0.2.2 line); **2.3.1 is the last aggregate release that shipped them**.
- **Git Graph & Jailbreak remain standalone**: Install `@fish-under-sea/dsh-client-ui-git-graph-fish@1.0.2` separately if needed (never alongside the bundle).
- **Deprecated releases**: Versions below `2.3.1` are deprecated on npm (2.3.0 ships four members without `lib/`); install `@fish-under-sea/dsh-fish@3.0.1` (3.0.0 is withdrawn) and manually clean up legacy standalone rows in the plugin manager before restarting.
- **Stale profile rows**: After upgrading, remove the `visual-companion` and `ui-task-board` rows from your profile `cordis.patch.yml`; `$DSH_HOME/task-board/` and `$DSH_HOME/dsh-git-sync/` become orphaned data and are left untouched.
- **Coexistence & data**: Do not enable upstream `dsh-web-all` alongside Fish rows. Data stays under `$DSH_HOME` or the workspace (SSH credentials may be stored in plain text and **host keys are not verified**; physical deletion is irreversible; schedules and team runs consume real model quota).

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

Fish-native plugins: Approval Guide, Settings Navigation. Fork sources:

- [zhu1090093659/dsh-web](https://github.com/zhu1090093659/dsh-web) · Apache-2.0 (Git Graph retired upstream)
- [NanmiCoder/dsh-agent-teams](https://github.com/NanmiCoder/dsh-agent-teams) · MIT
- [YuJunZhiXue/dsh-purge](https://github.com/YuJunZhiXue/dsh-purge) · MIT (upstream of the standalone Jailbreak package)

Original copyrights and each member's LICENSE/NOTICE are retained. The aggregate entry is licensed under **MIT**. Historical changes live in [CHANGELOG](CHANGELOG.en.md).

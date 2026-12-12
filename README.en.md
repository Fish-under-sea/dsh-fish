<div align="center">

<img src="icon.png" alt="dsh-fish" width="96">

# @fish-under-sea/dsh-fish

<p><a href="README.md">简体中文</a> · <a href="README.en.md"><b>English</b></a></p>

<p>
  <img alt="Status" src="https://img.shields.io/badge/Status-Maintained%20%7C%20%E5%B8%B8%E8%A7%84%E7%BB%B4%E6%8A%A4-1f6feb?style=flat-square">
  <a href="https://www.npmjs.com/package/@fish-under-sea/dsh-fish"><img alt="npm" src="https://img.shields.io/npm/v/%40fish-under-sea%2Fdsh-fish?label=npm&color=4f8cff&style=flat-square"></a>
  <a href="LICENSE"><img alt="License" src="https://img.shields.io/badge/License-MIT-2ea44f?style=flat-square"></a>
  <img alt="Plugins" src="https://img.shields.io/badge/Plugins-5%20in%201-8A2BE2?style=flat-square">
  <img alt="Node" src="https://img.shields.io/badge/Node-%3E%3D24.9-339933?style=flat-square">
</p>

<p><b>3.1.0 · Personal DSH (DeepSeek Harness) plugin bundle: 5 self-built and adapted plugins in one pnpm workspace.</b></p>

</div>

> [!NOTE]
> **Maintenance Status: Maintained** — Actively maintained for upstream compatibility and key improvements. For flagship projects, visit [Fish-under-sea](https://github.com/Fish-under-sea).

## ✨ Included Plugins (5-in-1)

All 5 members are **3.1.0** and live under `packages/` in this repository. The aggregate itself is **3.1.0**, with exact dependency pins.

| Plugin | npm | Capabilities |
| --- | --- | --- |
| Approval Guide | `@fish-under-sea/dsh-approval-guide` | Chinese action, risk and rationale explanations for approval prompts; empty-input Send auto-continues. |
| Settings Navigation | `@fish-under-sea/dsh-settings-nav-order` | Reorders and hides settings entries; orders the whole start-page command column with local persistence; manages extension-command icons and localized titles. |
| Usage Monitor | `@fish-under-sea/dsh-usage-fish` | Token usage by provider and model, balances, quotas, peak/off-peak cost estimates, Token Bank and a sidebar summary. |
| Session Archive | `@fish-under-sea/dsh-session-archive-fish` | Central inventory, batch archive, guarded cascade deletion and automatic retention rules. |
| AgentTeams | `@fish-under-sea/dsh-agent-teams-fish` | Natural-language teams, task DAGs, global console & runtime controls, quality gates, durable recovery and vendor artwork. |

## 🚀 Quick Install

```sh
dsh plugin --profile <profile> add @fish-under-sea/dsh-fish@3.1.0
```

Restart DSH after installation. With no desktop CLI, add the same package in the plugin manager. Requires Node `>=24.9`; recommended Host `0.2.2-rc.5` (compatible with `>=0.2.2-rc.3 <0.3.0-0`, not compatible with `0.3.0` prereleases). Every member retains its own Host compatibility declaration.

### Optional: Install Jailbreak Separately

Jailbreak `@fish-under-sea/dsh-purge-fish` is **not bundled**. Install it separately when needed—it injects replaceable cleanup prompts per model and ships a red-team playground with one-click rollback:

```sh
dsh plugin --profile <profile> add https://github.com/Fish-under-sea/dsh-purge/archive/refs/heads/master.tar.gz
```

Its own `cordis.patch.yml` performs the host prompt rewrite; the bundle no longer does it. Row id `dsh-purge` and data directory `$DSH_HOME/redteam` are unchanged.

## 📖 What's New & Migration

### What's New in 3.1.0

**3.1.0: `dsh-ssh-fish` retired, bundle converges on 5 members, upstream synced and qualified against DSH `0.2.2-rc.5`.**

- **`dsh-ssh-fish` retired**: its source was removed from this repository and the bundle now ships **5 members** (`dsh-approval-guide`, `dsh-settings-nav-order`, `dsh-usage-fish`, `dsh-session-archive-fish`, `dsh-agent-teams-fish`); `dsh-ssh-fish` is deprecated on npm and remains installable standalone (**3.0.1 is the last aggregate release that included it**). The remaining Issue #1 SSH host-key verification gap is no longer exposed by the bundle.
- **`dsh-web` forks synced to v0.4.21**: `dsh-usage-fish` and `dsh-session-archive-fish` sync with upstream [zhu1090093659/dsh-web](https://github.com/zhu1090093659/dsh-web) **v0.4.21** (including the `connection-trust` gate and latest fixes), updating shared presets `shared/tsdown.client.ts` and `shared/web-platform.ts` and rebuilding `lib/`.
- **AgentTeams synced to v0.1.33**: `dsh-agent-teams-fish` syncs with upstream [NanmiCoder/dsh-agent-teams](https://github.com/NanmiCoder/dsh-agent-teams) **v0.1.33**, bringing the cross-workspace TeamConsole, live pause/resume/model-switch/message/reassign/compact/archive RuntimeControls and MemberInspector telemetry while keeping all 18-vendor Fish artwork and Enable AgentTeam switch takeover, synchronized with [Fish-under-sea/dsh-agent-teams-fish](https://github.com/Fish-under-sea/dsh-agent-teams-fish).
- **DSH `0.2.2-rc.5` baseline**: Workspace dev dependencies converge on `0.2.2-rc.5`, passing `doctor` cohort inspection and real-Harness mock-LLM E2E; `engines.dsh` stays `>=0.2.2-rc.3 <0.3.0-0` (rejecting `0.3.0` prereleases).
- **Unified versioning**: All 5 members and the aggregate share **3.1.0** with exact dependency pins.

### Migrating & Coexistence

- Back up `$DSH_HOME`, the profile manifest, patches, and any locally linked sources first.
- **Retired plugins**: `dsh-ssh-fish` retired in **3.1.0** (**3.0.1** was the last aggregate shipping it); `dsh-better-reasoning-effort-fish` (Issue #2), `dsh-client-ui-task-board-fish`, `dsh-skill-lens-fish`, `dsh-visual-companion` and `dsh-git-sync` retired in **3.0.1** (**2.3.1** was the last aggregate shipping them). All six are removed from this repository and deprecated on npm while remaining installable at pinned versions.
- **Git Graph & Jailbreak remain standalone**: Install `@fish-under-sea/dsh-client-ui-git-graph-fish@1.0.2` separately if needed (never alongside the bundle).
- **Deprecated releases**: Versions below `2.3.1` and withdrawn `3.0.0` are deprecated on npm; install `@fish-under-sea/dsh-fish@3.1.0` and manually clean up legacy standalone rows in the plugin manager before restarting.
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
- [YuJunZhiXue/dsh-purge](https://github.com/YuJunZhiXue/dsh-purge) · MIT (upstream of the standalone Jailbreak package)

Original copyrights and each member's LICENSE/NOTICE are retained. The aggregate entry is licensed under **MIT**. Historical changes live in [CHANGELOG](CHANGELOG.en.md).

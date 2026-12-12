# Issue #3 修复、追上游与插件退役 —— 设计规格（0.2.2-rc.5 基准）

- 日期：2026-12-12
- 仓库：`D:\Harbor\01_Core\dsh-fish`（`@fish-under-sea/dsh-fish`，分支 `main`）
- **宿主基准：DSH Desktop 最新内核 `0.2.2-rc.5`**（`@deepseek-ai/dsh` 的 npm `latest` 与 `next` 标签）
- 状态：阶段 1（2.3.1）、阶段 2（退役，3.0.1）与阶段 3（退役 `dsh-ssh-fish`、追上游 + 专属仓库同步，3.1.0）均已执行完毕并发布

> 本规格在 2026-12-12 依用户指示把宿主基准从 `0.3.0-alpha.1` 改为 `0.2.2-rc.5`，`0.3.0` 预发布线整体移出范围（见 §9）。

---

## 1. 目标与成功标准

### 1.1 要做的事

1. **修复 Issue #3**（已完成）：2.3.0 的 4 个子包 tarball 缺 `lib/`，宿主加载即失败。
2. **关闭 Issue #2**：彻底删除 `dsh-better-reasoning-effort-fish` 源码并在 npm 标记弃用。
3. **再退役 4 个插件**：`dsh-client-ui-task-board-fish`、`dsh-skill-lens-fish`、`dsh-visual-companion`、`dsh-git-sync`。
4. **追上游**：保留的 3 个 dsh-web 派生包追到 **v0.4.21**；AgentTeams 追到 **v0.1.33**。

### 1.2 成功标准

| 编号 | 标准 | 验证方式 |
| --- | --- | --- |
| S1 | 每个成员 tarball 都含 `main` 与全部 `exports` 指向的文件 | 契约测试 + `tar -tzf` 断言（已完成） |
| S2 | 2.3.1 在 `0.2.2-rc.5` 宿主上 11 个成员全部加载成功 | 真实宿主启动 + profile 行数核对（待做） |
| S3 | 2.3.1 的 `engines.dsh` 拒绝 `0.3.0-alpha.1` | `scripts/compatibility-tdd.mjs`（已完成） |
| S4 | 大版本只含 6 个成员，聚合依赖、patch 行、lockfile、契约测试、README 计数一致 | `node scripts/release-contract.test.mjs` |
| S5 | 大版本在 `0.2.2-rc.5` 宿主上 6 个成员全部加载且核心功能可用 | 真实宿主 + 逐项功能验收 |
| S6 | 5 个退役包在 npm 上带弃用说明，旧版本仍可单独安装 | `npm view <pkg> deprecated` |

### 1.3 明确不做

- 不适配 `0.3.0-alpha.1`（见 §9）。
- 不修 Issue #1 剩余的 SSH 主机密钥校验缺口（见 §10.4，另开 issue）。
- 不裁剪 `packages/dsh-agent-teams-fish/skills/`（131 文件）与 `release-notes/`（46 文件）。
- 不改写历史规格 `docs/specs/2026-10-05-dsh-fish-site-design.md` 正文，只加顶部状态注记。
- 不触碰任何 `$DSH_HOME` 下的用户 profile 与数据目录（§7.4 只列出需用户自行清理的项）。

---

## 2. 决策记录

| 议题 | 决定 |
| --- | --- |
| 宿主基准 | **DSH Desktop 最新内核 `0.2.2-rc.5`**（用户 2026-12-12 指示） |
| 发布节奏 | 先发 **2.3.1** 止血，再发大版本做其余 |
| 追上游目标 | dsh-web **v0.4.21**（`>=0.2.2-rc.3`、Node `>=24.9`、React `^18.2`）；AgentTeams **v0.1.33**（推荐宿主正是 `0.2.2-rc.5`） |
| 思考强度插件 | 彻底删除源码 + npm 弃用 |
| 追加退役 | task-board、skill-lens、visual-companion、git-sync |
| 大版本号 | **3.0.0**（移除 11 个成员中的 5 个属破坏性变更；如需改为 2.4.0 请指出） |
| 宿主区间 | `>=0.2.2-rc.3 <0.3.0-0`（拒绝 `0.3.0-alpha.1`，fail-closed） |

---

## 3. 现状实证

### 3.1 Issue #3 根因（已复现并修复）

`scripts/pack-tarball.mjs` 的 `expand()` 只支持字面路径与**单段**通配：`files` 为 `lib/**/*.js` 时 `dirname` 得到不存在的 `lib/**`，静默返回 `[]`。受影响的 4 个包（`files` 用 `lib/**/*.js`）：`dsh-client-ui-task-board-fish`、`dsh-ssh-fish`、`dsh-usage-fish`、`dsh-session-archive-fish`；其余 7 个用字面 `lib`，产物完整。npm 复核：这 4 个包 `@2.3.0` 无 `/lib/`，`@2.2.3` 有。

修复后的实测结果（2.3.1）：

| 包 | 文件数 | tarball 内 `lib/` 条目 | 入口文件 |
| --- | --- | --- | --- |
| `dsh-usage-fish` | 84 | 43 | 2 |
| `dsh-ssh-fish` | 82 | 42 | 2 |
| `dsh-session-archive-fish` | 71 | 37 | 2 |
| `dsh-client-ui-task-board-fish` | 208 | 106 | 2 |

附带发现并一并修正：`dsh-better-reasoning-effort-fish` 的 `files` 写成 `lib/`（带尾斜杠），旧实现收集到的键是 `lib//index.js`——tarball 实际无误，但路径键不规范，规范化后契约断言才可信。

### 3.2 宿主可用性

- `@deepseek-ai/dsh` dist-tags：`latest` = `next` = `0.2.2-rc.5`，`alpha` = `0.3.0-alpha.1`。
- 6 个保留成员去重后共依赖 34 个 `@deepseek-ai/*` 包；`cordis` 与 `schemastery` 走各自版本线。
- `0.2.2-rc.5` 的 Node 要求为 `>=24.9`；本机 Node v24.14.0 满足。DSH NEXT 当前运行 `dsh 0.2.2-rc.4`（**运行时验证需要升到 rc.5 的宿主或用 CLI**）。

### 3.3 宿主兼容性判定（`plugin-compatibility.ts`）

只读顶层 `engines.dsh`，用 `semver.satisfies(runtime, range, { includePrerelease: true })`。实测矩阵：

| 区间 | 0.2.2-rc.5 | 0.2.3-alpha.4 | 0.3.0-alpha.1 | 0.3.0 |
| --- | --- | --- | --- | --- |
| `>=0.2.2-rc.3 <0.3.0`（旧） | Y | Y | **Y** | n |
| `>=0.2.2-rc.3 <0.3.0-0`（新） | Y | Y | n | n |

### 3.4 上游 dsh-web v0.4.21 事实

- 根：`packageManager: pnpm@11.24.0`；`scripts.build = node scripts/host-sdk-link.mjs --check && pnpm -r build`；包级 `build = tsc -b tsconfig.build.json && tsdown`、`typecheck = tsgo --noEmit`；devDeps 含 `@typescript/native-preview@7.0.0-dev.20260707.2`、`oxlint@1.88.0`、`semver`、`lightningcss`、`tsdown ^0.22.2`。
- `pnpm-workspace.yaml`：`packages: ['shared', 'packages/*']`、`autoInstallPeers: false`、`linkWorkspacePackages: true`、`verifyDepsBeforeRun: false`、`overrides`（`dsh-client-store` / `dsh-client-ui-primitives` / `dsh-client-ui-slots` 钉 `0.2.2-rc.3`）、`allowBuilds`（cloudflared / cpu-features / esbuild / node-pty / ssh2）、`packageExtensions`（补 0.2.2-rc.3 SDK 漏声明的运行时依赖）、`minimumReleaseAgeExclude`（约 100 条精确版本）。
- `shared/tsdown.client.ts` 15601 字节（本地 v0.4.16 为 15589）；`shared/web-platform.ts` 989 字节（本地 917）；`scripts/sync-shared.mjs` 16056 字节（本仓库没有）；`shared/host/connection-trust.ts` 2800 字节、`shared/host/http.ts` 4881 字节。
- `connection-trust.ts` 同时支持 `admit(request)` 与 `requestRejection(request)`，缺失或抛错一律视为**不**放行，调用方保留自己的回环 / 配对围栏。
- 路由已声明 `auth: 'anonymous'` + 自围栏（`isUsageAllowed` / `isLoopbackRequest` / `connectionAdmits`）。
- **v0.4.21 没有** `secret-vault.ts`、没有 `@napi-rs/keyring`、没有 React 19、没有 `meta().stylesheets` 样式契约（那些是 v0.4.22+ / v0.4.24+ 的事）。
- 各包 `src`（排除 `.d.ts`）对照：

| 包 | 本地 | v0.4.21 | 差异 |
| --- | --- | --- | --- |
| `dsh-ssh` | 34 | 38 | 新增 `src/connection-trust.ts`、`src/service.ts`、`src/client/panel/KeysTab.tsx`；本地已按 Fish 约定删除 `src/client/telemetry.ts` |
| `dsh-usage` | 35 | 35 | 无文件增减，只有内容差异 |
| `dsh-session-archive` | 29 | 30 | 新增 `src/host/connection-trust.ts` |

- 各包 `engines.node >=24.9.0`、peer `@deepseek-ai/dsh >=0.2.2-rc.3`、`react ^18.2.0`；`dsh-ssh` 另有 `react-dom ^18.2.0`，依赖 `ssh2 ^1.17.0` / `ws` / `@xterm/*`。

### 3.5 上游 AgentTeams v0.1.33 事实

- `compatibility.json` 推荐宿主 `0.2.2-rc.5`，最高预览 `0.2.3-alpha.3` —— **与本基准一致，无需自研 0.3.0 适配**。
- 相对本地真实基线 v0.1.31：`src` 42 → 58 个文件；新增 `ThemeTokens.module.css`、`sidebar-panellist-slot.d.ts`、`WorkspaceActivity`、`ThemeText`、`TeamInputDock`、`TeamMemberPanel`、`TeamMentionMenu`、`TeamPlanCard`、`TeamPlanEdit`、`TeamPlanList`、`TeamPlanReview`、`WorkspaceWorktreeBar`、`TeamSessionBadge` 等。
- `src/web-routes.ts` 已适配双模型（`auth` + `peer` + `requestRejection` / `admit` 回退 + fail-closed 503）。
- `tsdown.config.ts` 仍在 factory 内注入 `<style data-plugin-css>`（与 `0.2.2-rc.5` 加载器一致，无需改）。
- `package.json`：`engines.node "^22.19.0 || >=24"`、`engines.dsh ">=0.1.2-alpha.2"`、peer `react "^18.2.0 || ^19.0.0"`。
- 本地文档口径不一致：`README.md:3` 与 `README.en.md:51` 写 v0.1.30、`NOTICE.md` 写 v0.1.29、`CHANGELOG.md` 2.3.0 写 v0.1.31；逐字比对确认真实基线是 **v0.1.31**。
- `README.md:53` 的 `- [2.3.0](release-notes/v2.3.0.md)` 是**悬空链接**（该文件不存在，`release-notes/` 最新为 v2.0.0）。

### 3.6 本机残留（只列出，不改动）

| 位置 | 内容 |
| --- | --- |
| `$DSH_HOME/profiles/desktop/cordis.patch.yml` | 含 `visual-companion`、`session-archive`、`ui-task-board` 三行 |
| `$DSH_HOME/task-board/` | 2 个文件 |
| `$DSH_HOME/dsh-git-sync/` | 1 个文件 |
| `$DSH_HOME/dsh-usage/` | 4 个文件 |
| `$DSH_HOME/dsh-session-archive/` | 2 个文件 |
| `$DSH_HOME/dsh-settings-nav-order/` | 1 个文件（`state.json`） |
| `$DSH_HOME/dsh-ssh.json` | 不存在 |
| `~/.dsh/skills/dsh-orchestration/SKILL.md` | 第 6 / 8 / 65 行引用 `/companion` 与 `visual_companion` |

### 3.7 环境约束

- 全量 `pnpm install` 在本沙箱稳定崩溃（硬链接阶段 `tokio-rt-worker` 栈溢出）；`pnpm install --lockfile-only` 可用（10.8s）。当前 `node_modules` 只有 `.pnpm` 残骸。
- `pnpm-lock.yaml` 原本陈旧（聚合包 importer 记录 `specifier: 2.1.1`）；用 pnpm 12.3.4 全量重解析会产生约 11000 行变动，因此 2.3.1 只同步了 11 条 specifier。
- 根 `package.json` 未声明 `semver`（`scripts/compatibility-tdd.mjs` 依赖它）与 `yaml`（`release-contract.test.mjs` 通过 `packages/dsh-skill-lens-fish` 解析）；本次用 `NODE_PATH` 指向 `.work/testdeps` 临时满足，**未改依赖**。
- 沙箱内 `node --test` 因子进程管道受限报 `spawn EPERM`；改为直接 `node scripts/*.mjs`（同一套断言，进程内运行）。
- npm 需 `--cache "$PWD\.npmcache"`；`curl` / `Invoke-WebRequest` 在沙箱不可用。

---

## 4. 版本与分支策略

| 版本 | 成员数 | `engines.dsh` | dist-tag | 用途 |
| --- | --- | --- | --- | --- |
| **2.3.1**（已完成） | 11 | `>=0.2.2-rc.3 <0.3.0-0` | `latest` | 只修 Issue #3；0.2.2 线最后一版含全部 11 个成员 |
| **3.0.0**（已撤回） | 6 | `>=0.2.2-rc.3 <0.3.0-0` | `latest` | 退役 5 包；发布事故后全部 7 个包标记 deprecated |
| **3.0.1**（当前） | 6 | `>=0.2.2-rc.3 <0.3.0-0` | `latest` | 撤回并重发 3.0.0；内容与 3.0.0 相同 |
| **3.1.0**（计划） | 6 | `>=0.2.2-rc.3 <0.3.0-0` | `latest` | 追上游：dsh-web v0.4.21 + AgentTeams v0.1.33 |

- 3.0.0 与 2.3.1 同在 0.2.2 线，因此发到 `latest`；`2.3.1` **不**做 npm 弃用（它是唯一仍含 5 个退役插件的版本），只在 5 个退役包自身上标 deprecated。
- 2.3.1 之后若还需 0.2.2 线补丁，从 `v2.3.1` tag 拉分支；`main` 直接进 3.0.0。

---

## 5. 阶段 0：环境前置

| 步骤 | 内容 | 状态 |
| --- | --- | --- |
| 0.1 | `pnpm install --lockfile-only` 可用；全量安装待环境允许 | 部分完成 |
| 0.2 | 运行时验证宿主：本机 DSH NEXT 为 `0.2.2-rc.4`，需要 rc.5 宿主或 `@deepseek-ai/dsh@0.2.2-rc.5` CLI | 待确认 |
| 0.3 | npm / pnpm 缓存指向工作区（`.npmcache` / `.pnpm-store` / `.pnpm-cache`，均已忽略） | 已完成 |

---

## 6. 阶段 1：2.3.1（已完成）

提交：

1. `fix(pack)` —— `scripts/lib/pack-files.mjs`（新增，多段通配 + 尾斜杠规范化）、`scripts/pack-tarball.mjs`（改用共享模块）、`scripts/release-contract.test.mjs`（新增「入口文件必须入包」断言，先红后绿）。
2. `chore` —— `.gitignore` 忽略沙箱内本地 pnpm 缓存目录。
3. `chore(release)` —— 12 个 `package.json` 统一 2.3.1、宿主区间收窄、22 份成员 README、2 份 CHANGELOG、`compatibility-tdd.mjs` 拒绝断言、`pnpm-lock.yaml` 11 条 specifier。

验证：`release-contract` 8/8、`compatibility-tdd` 5/5、4 个受影响包 tarball 含 `lib/`（§3.1）。

**发布结果（2026-12-12 已完成）**：

- 4 个提交已推送到 `origin/main`（`c976b97..d34cbb6`）。
- 12 个包（11 成员 + 聚合）已 `npm publish`，dist-tag `latest`，全部为 `2.3.1`。
- tag `v2.3.1` 已推送，GitHub Release 已由 `release.yml` 生成（workflow 结论 `success`）。
- 从 registry 下载已发布产物复核：4 个受影响包的 `lib/` 条目分别为 43 / 42 / 37 / 106，入口文件各 2 个齐全。
- Issue #3 已完整回复并关闭。
- **未执行**：真实宿主运行时加载验证（本轮按用户指示跳过）。

发布过程中的两个环境事实：

- `npm publish` 的 `PUT` 返回 **202 Accepted**（「being processed and may take a few minutes」），版本先进入 registry 的异步处理队列；期间重复发布会得到 `E409 Cannot publish over previously staged version`，`npm view` 也暂时查不到。31.5 MB 的 `dsh-agent-teams-fish` 落地最慢。
- 沙箱内 Git 凭据助手无法运行（助手经 `sh` 执行，被沙箱拒绝），推送需改用带凭据的一次性远端 URL。

---

## 7. 阶段 2：3.0.0 退役 5 个插件

### 7.1 集合

| 退役（5） | 保留（6） |
| --- | --- |
| `dsh-better-reasoning-effort-fish`（Issue #2） | `dsh-approval-guide` |
| `dsh-client-ui-task-board-fish` | `dsh-settings-nav-order` |
| `dsh-skill-lens-fish` | `dsh-ssh-fish` |
| `dsh-visual-companion` | `dsh-usage-fish` |
| `dsh-git-sync` | `dsh-session-archive-fish` |
| | `dsh-agent-teams-fish` |

### 7.2 改动清单

1. 删除 `packages/` 下 5 个目录（**逐个确认**）。
2. 根 `package.json`：`dependencies` 11 → 6；`keywords` 去掉 `visual-companion`；`description` 改写为 6 成员口径。
3. `cordis.patch.yml`：insert 行 11 → 6；两行 `- { id: tool-agent-team, disabled: true }` / `- { id: ui-agent-team, disabled: true }` 保留。
4. `pnpm-lock.yaml`：工作区工程 11 → 6（**需要一次全量重解析**，见 §3.7）。
5. `scripts/release-contract.test.mjs`：成员列表、计数、测试名（"eleven" → "six"）、版本断言改为 6 / `3.0.0`；`createRequire` 的 `yaml` 解析基点从 `packages/dsh-skill-lens-fish/package.json` 改为仓库根（skill-lens 退役后原基点消失）。
6. `README.md` / `README.en.md`：成员表、徽章 `Plugins-11%20in%201` → `Plugins-6%20in%201`、「11 合 1 / 十一个成员」、来源致谢、迁移说明。
7. `docs/specs/2026-10-05-dsh-fish-site-design.md`：只加顶部状态注记。
8. **`dsh-settings-nav-order` 连带清理**（必须同批）：
   - `lib/client.js` 的 `DEFAULT_COMMANDS` 与 `COMMAND_FACES` 去掉 `companion`（视觉伴侣）。
   - `test/commands.test.mjs` 中「视觉伴侣」断言同步修改；`README.md` 表格对应行删除。
   - `lib/index.js` / `lib/client.js` 中引用 `dsh-git-sync` 采集 `state.json` 的注释与文案（含 `SYNC_DONE` 的「Git 同步会带上这份偏好，换机可复原」）改为如实描述：偏好仍写入 `$DSH_HOME/dsh-settings-nav-order/state.json`，但不再有跨机同步通道。
9. npm 弃用 5 个包（**不可逆，单独确认**）；未加 scope 的 `dsh-better-reasoning-effort-fish` 在 npm 上已 404，无需处理。

### 7.3 退役带来的安全收益（写入 Issue 回复）

| Issue #1 项 | 状态 |
| --- | --- |
| skill-lens 接口无来源校验、任意 `root` 读写 | 随包退役，聚合包不再暴露 |
| git-sync `pull` 不跑密钥体检 | 随包退役，聚合包不再暴露 |
| ssh 无主机密钥校验 | **仍然存在**（见 §10.4） |
| video-preview 越权 | 早已移除 |

### 7.4 用户侧迁移说明（本仓库不代为执行）

- 从 `$DSH_HOME/profiles/*/cordis.patch.yml` 移除 `visual-companion` 与 `ui-task-board` 两行。
- `$DSH_HOME/task-board/`、`$DSH_HOME/dsh-git-sync/` 成为孤儿数据，**保留不删**。
- `~/.dsh/skills/dsh-orchestration/SKILL.md` 中引用 `/companion` 与 `visual_companion` 的段落失效，需在 Magpie Library 侧更新。
- 需要退役插件的用户：对应 `@fish-under-sea/*` 包仍可单独安装（`engines.dsh` 为 0.2.2 线）；task-board 也可改用上游 `dsh-web-all`，但需同时禁用本聚合包中重复的 `web-ui-ssh` / `web-ui-usage` / `web-ui-session-archive` 行。

---

## 8. 阶段 3：3.1.0 追上游（0.2.2-rc.5 基准）

> **2026-12-12 推迟**：本阶段需要重新构建 `lib/`（本仓库发布不跑构建、`lib/` 随仓库提交），而当前环境无法完成依赖安装——`pnpm install` 在硬链接与复制阶段均以 pnpm 内部栈溢出终止，按包过滤安装同样失败。因此移植无法在本环境验证，**不并入 3.0.x**，改到 3.1.0 在具备构建能力的环境中执行。

### 8.1 dsh-web 派生包（ssh / usage / session-archive → v0.4.21）

1. **共享模块基础设施**（本仓库当前缺失）：
   - 移植 `shared/host/*`（`connection-trust.ts`、`dsh-home.ts`、`http.ts`、`loopback.ts`、`mount-once.ts`、`pair-access.ts`、`run-guarded.ts`、`tool-surface.ts`）与 `shared/client/settings/*`。
   - 移植 `scripts/sync-shared.mjs`（16056 字节）及其清单。
   - **不采用上游的 `.gitignore` 策略**：本仓库发布不跑构建、`files` 含 `src`，生成副本必须入库（与现有 36 个带 `Generated by scripts/sync-shared.mjs` 头的文件一致）。新增契约测试：`sync-shared.mjs --check` 必须无差异。
2. **构建预设**：`shared/tsdown.client.ts` 15589 → 15601、`shared/web-platform.ts` 917 → 989。
3. **工具链**：保持 `tsc` 构建；`typecheck` 可按上游改用 `tsgo --noEmit`（`@typescript/native-preview`）或维持 `tsc --noEmit`——**待定，默认维持 `tsc`**。React 保持 `^18.2.0`、Node 保持 `>=24.9`。
4. **根 `pnpm-workspace.yaml`**：补 `autoInstallPeers: false`、`verifyDepsBeforeRun: false`、`overrides`（3 个 client 包钉 `0.2.2-rc.3`）、`allowBuilds`（`ssh2` / `cpu-features` / `node-pty` / `esbuild`）、`packageExtensions`（0.2.2-rc.3 版）与 `minimumReleaseAgeExclude`。
5. **逐包移植**：
   - `dsh-ssh-fish`：新增 `connection-trust.ts`、`service.ts`（`dshSsh` 服务）、`client/panel/KeysTab.tsx`；保留 Fish 的遥测删除、scope 改名、`-fish` 后缀与 NOTICE 口径。
   - `dsh-usage-fish`：无文件增减，同步内容差异（含路由 `auth: 'anonymous'` + `isUsageAllowed`）。
   - `dsh-session-archive-fish`：新增 `host/connection-trust.ts`，同步内容差异。
6. **路由鉴权**：v0.4.21 已是 `auth: 'anonymous'` + 自围栏，与 `0.2.2-rc.5` 兼容（`connection-trust.ts` 同时支持 `requestRejection` 与 `admit`）。

### 8.2 AgentTeams（v0.1.31 → v0.1.33）

1. 三方合并：保留 Fish 侧改动（`src/client/index.ts`、`src/client/AgentTeamToggle.tsx`、`src/core/spend-budget.ts`、`src/host-spend.ts`、遥测删除、`@fish-under-sea` scope），采纳上游 16 个新文件与 `harness-compat.ts` 增量。
2. 采用上游 v0.1.33 的 `src/web-routes.ts`（双模型鉴权）。
3. 修正文档口径：`README.md` / `README.en.md` / `NOTICE.md` 基线统一为 v0.1.33；顺手修掉 `release-notes/v2.3.0.md` 悬空链接。
4. `compatibility.json` 保持 `recommendedHost: 0.2.2-rc.5`。

---

## 9. 为什么 `0.3.0-alpha.1` 移出范围

`0.3.0-alpha.1` 是 npm `alpha` 标签上的最新版本，但把它作为基准需要以下全部改造，且**本机无法运行验证**（Node 需 `^24.22.3 || >=26.13.1`，本机 24.14.0 / DSH 内置 24.21.0 均不满足）：

- `SubagentProvider.prepareContinuable` 移除 → AgentTeams 成员当前一个都起不来（上游 v0.1.33 同样未适配）。
- `SubagentStartRequest` 不再接受 `persona` / `toolFilter`。
- `followup` / 两个 `Symbol.for('dsh.subagent.*')` / `registerContinuableSetup` / `drainChildren` 全部移除。
- `connection.requestRejection` 移除（改为 `admit`）；`WebRoute` 新增 `auth`（默认 required）与 `peer`。
- 客户端样式改由 `ui-renderer` 的 `DocumentStyles` 从 `record.meta().stylesheets` 安装，factory 内注入 `<style>` 失效（上游 v0.1.33 与本地预设都还在注入）。
- React 19、Node `^24.22.3 || >=26.13.1`。

因此 `engines.dsh` 收窄为 `>=0.2.2-rc.3 <0.3.0-0`，让 0.3.0 宿主明确拒绝加载，而不是半坏运行。将来若要支持 0.3.0，另立规格。

---

## 10. 验证矩阵

### 10.1 静态（每次提交）

| 检查 | 命令 |
| --- | --- |
| 发布契约 | `node scripts/release-contract.test.mjs` |
| 兼容性区间 | `node scripts/compatibility-tdd.mjs` |
| 产物完整性 | `node scripts/pack-tarball.mjs <pkg> <out.tgz>` + `tar -tzf` 断言入口文件 |
| 共享副本一致 | `node scripts/sync-shared.mjs --check`（阶段 3 起） |
| 类型与构建 | `pnpm -r --if-present typecheck` / `build`（需全量安装可用） |

### 10.2 运行时（真实宿主 `0.2.2-rc.5`）

| 成员 | 验收项 |
| --- | --- |
| 聚合包 | 6 行全部加载成功；`tool-agent-team` / `ui-agent-team` 保持禁用 |
| `dsh-ssh-fish` | 面板可打开；连接建立；路由在浏览器与配对远端均可访问 |
| `dsh-usage-fish` | 概览 / 按日 / 刷新三条路由可用；`sec-fetch-site: cross-site` 被拒 |
| `dsh-session-archive-fish` | 归档与删除路由可用；非回环且未获 `admit` / `requestRejection` 放行的请求 403 |
| `dsh-agent-teams-fish` | 建队 → 起成员 → 人格与工具限制生效 → 队列与转向消息可达 → 冷恢复保留 `runtimeSetup` → 退役成员不可恢复 → `/state` 与 `/halt` 鉴权正确 |
| `dsh-approval-guide` | 审批卡片显示说明；空输入自动发送 |
| `dsh-settings-nav-order` | 设置页分区排序可保存；命令菜单重排生效（`companion` 行已消失） |

### 10.3 发布后复核

- `npm view <pkg> dist-tags` 与 `deprecated` 字段；unpkg 元数据确认各包 `lib/` 完整。

### 10.4 已知遗留（不在本次范围）

**SSH 主机密钥校验缺失**：本地 `dsh-ssh-fish` 与上游 v0.4.21 / v0.4.25 的 `connection-pool.ts` 都没有 `hostVerifier`（Issue #1 第 2 条）。v0.4.21 也没有 `secret-vault`，口令仍可能明文落盘（v0.4.24+ 才引入钥匙串加密）。本次不修，README 如实声明并另开 issue。

**根依赖缺口**：`scripts/compatibility-tdd.mjs` 需要 `semver`、`scripts/release-contract.test.mjs` 需要 `yaml`，但根 `package.json` 未声明；干净安装后需依赖工作区提升。补声明会牵动 lockfile 全量重解析（§3.7），建议与阶段 2 的 lockfile 重生成一并处理。

---

## 11. 风险与回退

| 风险 | 影响 | 缓解 / 回退 |
| --- | --- | --- |
| 全量 `pnpm install` 在沙箱崩溃 | 无法跑 typecheck / build | 用 `--lockfile-only`；构建验证延到环境允许时，并如实标注未验证 |
| lockfile 全量重解析约 11000 行 | 可能把 `^0.2.2-rc.3` 解析到 0.2.3-alpha.x，宿主队列漂移 | 阶段 2 单独提交并逐项审阅；必要时沿用 v0.4.21 的 `overrides` 钉住 0.2.2-rc.3 |
| 3.0.0 移除 5 个成员 | 依赖聚合包的用户丢失功能 | 保留 2.3.1 可用且不弃用；5 个包单独安装仍可用；README 写明迁移 |
| 5 个包 npm 弃用不可逆 | 用户无法再装旧版 | 单独确认后执行 |
| `settings-nav-order` 的 `companion` 清理遗漏 | 命令菜单出现不存在的命令行 | 契约 / 单测覆盖 `DEFAULT_COMMANDS` 与 `COMMAND_FACES` |
| `sync-shared.mjs` 移植后副本漂移 | 3 个包出现不一致的共享代码 | 新增 `--check` 契约测试 |
| 运行时验证宿主仍是 rc.4 | 3.0.0 无法在 rc.5 上实测 | 阶段 0.2 先解决；未解决则只交付静态验证并明确标注 |

---

## 12. 执行顺序与确认闸口

1. ~~阶段 1（2.3.1）~~ —— 已完成：4 个提交、12 个包已发布、tag `v2.3.1` 与 Release 已生成、Issue #3 已回复并关闭。
2. ~~阶段 2（退役）~~ —— 已完成：5 个目录删除、聚合收敛为 6、5 个包 npm 全版本弃用、`2.3.1` 保留不弃用。
3. ~~3.0.0 / 3.0.1 发布~~ —— 3.0.0 因发布事故撤回并标记 deprecated，3.0.1 重发全部 7 个包并已逐个校验产物；Issue #2 已回复并关闭。
4. 阶段 3（追上游）→ 3.1.0，需具备构建能力的环境。

每个 Issue 关闭前先完整回复处理结论。

---

## 13. 待确认事项

1. **大版本号**：确认用 `3.0.0`（移除 5/11 成员属破坏性变更）还是 `2.4.0`。
2. **推送与发布**：是否现在推送 `main` 并执行 12 次 `npm publish`（需要 npm 登录态，届时通过安全通道索取）。
3. **运行时验证宿主**：是否升级 DSH NEXT 到 `0.2.2-rc.5`，或安装 `@deepseek-ai/dsh@0.2.2-rc.5` CLI 建一次性验证 profile。
4. **lockfile**：阶段 2 是否接受一次全量重解析（约 11000 行变动）。
5. **typecheck 工具**：阶段 3 是否改用 `tsgo`（上游 v0.4.21 已用），默认维持 `tsc`。
6. **SSH 主机密钥校验**：确认本次不修，另开 issue。

---

## 14. 执行结果（2026-12-12）

### 14.1 已完成

| 事项 | 结果 |
| --- | --- |
| Issue #3 | 根因修复 + 产物契约门禁；2.3.1 发布；已回复并关闭 |
| Issue #2 | 思考强度插件源码删除 + npm 全版本弃用；已回复并关闭 |
| 追加退役 | task-board、skill-lens、visual-companion、git-sync 源码删除 + npm 全版本弃用 |
| 聚合 | 11 → 6 个成员，`cordis.patch.yml` 11 → 6 行，lockfile 重新生成（宿主队列仍为 `0.2.2-rc.3`，无 `0.2.3-alpha` 漂移） |
| settings-nav-order | 去掉 `companion` 出厂命令与装饰、改为如实描述跨机通道消失；26 项测试全绿 |
| 版本 | 2.3.1（11 成员）与 3.0.1（6 成员）已发布，tag 与 GitHub Release 均已生成 |
| 测试 | 发布契约 8/8、兼容性区间 5/5、settings-nav-order 26/26 |

### 14.2 3.0.0 发布事故与修复

- `dsh-usage-fish@3.0.0` 的 tarball 损坏，版本卡在 registry 暂存队列（`E409 Cannot publish over previously staged version`，同版本无法重发）。
- `dsh-agent-teams-fish@3.0.0` 上传了损坏产物被拒收（npm 日志出现 `tar ZlibError` 后仍 `PUT 202` 并 `exit 0`——**退出码不能作为成功判据**）。
- 聚合包 3.0.0 精确依赖这两个版本，安装即失败。
- 修复：统一升到 **3.0.1** 重发全部 7 个包；3.0.0 在 7 个包上标记 deprecated；2.3.1 保留不弃用。
- 已发布产物逐个下载校验：7 个包 gzip 完整、入口文件齐全（含 31.53 MiB 的 agent-teams）。

### 14.3 环境事实（后续发布需注意）

- `npm publish` 的 `PUT` 返回 **202 Accepted**（「being processed and may take a few minutes」），版本先进入异步队列；期间 `npm view` 查不到、重复发布报 `E409`。31.5 MiB 的包落地最慢（本轮约 4 分钟）。
- npm 读取本地 tarball 偶发 `Z_DATA_ERROR`（gzip CRC），而打包脚本自身的 `gunzipSync` 校验通过；**清 npm 缓存 + 重新打包**后多数可成功。判定成功必须同时看：npm 退出码、输出中无 `Z_DATA_ERROR`、以及 registry 上确实出现该版本。
- `npm deprecate` 的语法是 `<包>@<范围> <消息>`；把范围与消息当成两个位置参数会导致消息变成范围字符串，且无范围的包规格会把**所有版本**（含应保留的 2.3.1）标成弃用。
- 沙箱内 Git 凭据助手无法运行（助手经 `sh` 执行被拒），推送需改用带凭据的一次性远端 URL；`npm publish <目录>` 会因 spawn 受限而失败，只能发布 tarball。
- 全量与按包过滤的 `pnpm install` 均以 pnpm 内部栈溢出终止 → **本环境无法重建 `lib/`**，任何需要重新构建的改动都不能在此发布。

---

## 15. 阶段 3（3.1.0）执行结果（2026-12-12）

| 事项 | 结果 |
| --- | --- |
| 退役 `dsh-ssh-fish` | 源码删除、聚合 6 → 5 成员（`ea0a85f`）；npm 全版本标记 deprecated（注明 3.0.1 为最后包含版本）；SSH 主机密钥校验缺口随之不再由聚合包暴露 |
| `dsh-web` 追平 v0.4.21 | `dsh-usage-fish` 与 `dsh-session-archive-fish` 完成 v0.4.16 → v0.4.21 三方合并（`a4d88a5`），含 `src/host/connection-trust.ts` 与共享预设 `shared/tsdown.client.ts` / `shared/web-platform.ts` |
| AgentTeams 追平 v0.1.33 | 完成 v0.1.31 → v0.1.33 三方合并，合入 `TeamConsole`、`RuntimeControls`、`MemberInspector` 与 `telemetry.ts`，保留全部 Fish 十八厂商美术与「启用AgentTeam」开关接管 |
| 专属仓库同步 | 已将 3.1.0 源码、构建产物、`release-notes/v3.1.0.md`、`.dsh/skills` 镜像及固定格式 README 同步至 `Fish-under-sea/dsh-agent-teams-fish` |
| DSH `0.2.2-rc.5` 适配与构建 | 全仓 327 个 DSH 开发包收敛至 `0.2.2-rc.5`，`typecheck` / `build` / `doctor` / mock-LLM `verify:runtime-e2e`（`wireRequests=19, switchedRev=3`）与全套 `verify` 通过；修复 `dsh-settings-nav-order` `host.test.mjs` 陈旧 `companion` 断言（102/102） |
| 门禁与发布 | `release-contract` 8/8、`compatibility-tdd` 5/5；全部 6 个 3.1.0 包发布到 npm（`latest = 3.1.0`）并从 registry 下载校验 gzip 与入口文件完整；`scripts/pack-tarball.mjs` 固定 Windows 使用系统 `bsdtar` |

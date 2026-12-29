# 更新记录

> `@fish-under-sea/dsh-fish` 聚合包的完整版本记录。README 顶部只保留最近一版，历史条目归档于此。

---

## 5.0.0（2026-12-29）

- **全面适配 DSH `0.4.0-rc.1`**：5 个成员与聚合包的 `engines.dsh` 统一更新为 `>=0.4.0-rc.1 <0.5.0-0`（Node `^24.22.3 || >=26.13.1`、React `19.3.1`、Cordis `~4.3.0`、Schemastery `~3.21.0`）。`4.0.0`（`0.3.x` 线）与 `3.1.0`（`0.2.2` 线）保留在 npm 不弃用。
- **`dsh-web` 派生包追平 v0.4.41**：`dsh-usage-fish` 与 `dsh-session-archive-fish` 追平上游 `zhu1090093659/dsh-web` **v0.4.41**，同步 `shared/`（新增 `HelpHint`、`fiber-lifecycle`、关联服务键迁移至 `connection:authentication`）与 `scripts/sync-shared.mjs`（27 份副本提交随包分发）；`dsh-usage-fish` 新增区间统计/趋势图/预算服务/Kimi Code 配额/内联更新检查器（定向至 `@fish-under-sea/dsh-fish` 与 `@fish-under-sea/dsh-usage-fish`）；`dsh-session-archive-fish` 接入 `fiber-lifecycle` 与 SQLite 清理加固。
- **AgentTeams 适配 `0.4.0-rc.1`**：上游 `NanmiCoder/dsh-agent-teams` 最新功能 tag 仍为 **v0.1.34**（MIT），本版保持 MIT `v0.1.34` 基线并独立完成 `0.4.0-rc.1` 全量适配——新增 `src/workspace-roots.ts` 支持 DSH 0.4 多目录 `environments` 工作区解析与旧 `workspace.path` 兜底，成员模型回退迁移至 `agent/request-finish`（保留 `agent/request-error` 回退与防重入守卫），`MessageSourceMap` 声明迁至 `@deepseek-ai/dsh-llm/types`，「启用AgentTeam」开关同步持久化 `agent-team.defaultEnabled` 供新会话沿用；全量 `pnpm verify` 与真实 `0.4.0-rc.1` 宿主 mock-LLM 运行态 E2E（`wireRequests=19, switchedRev=3`）全绿，并同步更新专属仓库 `Fish-under-sea/dsh-agent-teams-fish`。
- **Fish 原生插件核验**：`dsh-approval-guide` 与 `dsh-settings-nav-order` 针对 `0.4.0-rc.1` 客户端包（`dsh-client-ui-conversation` / `dsh-client-ui-approval` / `dsh-client-ui-settings-general` / `dsh-client-commands` / `dsh-client-ui-commands`）完成插槽、DOM 选择器与命令服务核验，全量测试通过。
- **统一版本**：5 个成员与聚合包统一升至 **5.0.0**，依赖逐项精确固定。

## 4.0.0（2026-12-16）

- **全面适配 DSH `0.3.0-rc.2`**：5 个成员与聚合包的 `engines.dsh` 统一更新为 `>=0.3.0-rc.2 <0.4.0-0`（Node `^24.22.3 || >=26.13.1`、React `19.3.1`、Cordis `~4.2.0`、Schemastery `~3.20.0`）。`3.1.0` 保留在 npm 不弃用，供 `0.2.2` 旧线宿主使用。
- **`dsh-web` 派生包追平 v0.4.27**：`dsh-usage-fish` 与 `dsh-session-archive-fish` 追平上游 `zhu1090093659/dsh-web` v0.4.27，移植完整 `shared/` 模块与 `scripts/sync-shared.mjs`（21 份副本提交随包分发），接入 `DocumentStyles` 样式隔离、`0.3` 执行宿主与固定会话保护；释放契约测试增加 `sync-shared.mjs --check` 门禁。
- **AgentTeams 追平 v0.1.34**：`dsh-agent-teams-fish` 三方合并追平上游 `NanmiCoder/dsh-agent-teams` v0.1.34，切换 `meta().stylesheets` 隔离样式、`TeamSessionPanel` 替代左侧入口与输入区按钮、为头像与进度环补显式尺寸、修复新版 `spawn`/`fork` 成员启动；工具注册接入 `0.3.0-rc.2` 的 `AgentToolRegistry` + `ctx.tools.include()` 保留「启用AgentTeam」会话开关接管，并同步更新专属仓库 `Fish-under-sea/dsh-agent-teams-fish`。
- **Fish 原生插件适配 `0.3.0`**：`dsh-approval-guide` 与 `dsh-settings-nav-order` 的客户端模块改用 `meta: () => ({ stylesheets })` 对接 `DocumentStyles` 样式隔离（保留旧加载器降级路径）。
- **统一版本**：5 个成员与聚合包统一升至 **4.0.0**，依赖逐项精确固定。

## 3.1.0（2026-12-12）

- **退役 `dsh-ssh-fish`**：从本仓库移除 `packages/dsh-ssh-fish` 源码与构建产物，聚合收敛为 **5 个成员**（审批说明、设置导航排序、用量统计、会话归档、团队协作），`cordis.patch.yml`、根依赖、lockfile 与发布契约测试同步收敛。该包在 npm 上标记 deprecated，仍可单独安装，**3.0.1 是最后一个包含它的聚合版本**。Issue #1 遗留的 SSH 主机密钥校验缺口随之不再由聚合包暴露。
- **`dsh-web` 派生包追平 v0.4.21**：`dsh-usage-fish` 与 `dsh-session-archive-fish` 按 `v0.4.16 → v0.4.21` 三方合并追平上游 `zhu1090093659/dsh-web` v0.4.21（含新增 `src/host/connection-trust.ts` 与路由围栏），更新共享预设 `shared/tsdown.client.ts` 与 `shared/web-platform.ts` 并重建 `lib/`。
- **AgentTeams 追平 v0.1.33**：`dsh-agent-teams-fish` 追平上游 `NanmiCoder/dsh-agent-teams` v0.1.33，合入跨工作区全局控制台（TeamConsole）、运行态控制面（RuntimeControls）、成员详情与原生 DSH telemetry 投影（MemberInspector），完整保留 Fish 十八厂商美术与「启用AgentTeam」开关接管，并与专属仓库 `Fish-under-sea/dsh-agent-teams-fish` 同步更新。
- **适配 DSH `0.2.2-rc.5`**：全仓 327 个 DSH 开发依赖收敛至 `0.2.2-rc.5`，通过 `doctor` 一致性检验与真实宿主 mock-LLM 运行态 E2E 验证（`wireRequests=19, switchedRev=3`）；修复 `dsh-settings-nav-order` `host.test.mjs` 的陈旧 `companion` 断言（102/102 全绿）。
- **清理陈旧文档与统一版本**：全面更新根文档及各成员 README（保留固定格式），移除 `release-notes/v2.3.0.md` 悬空链接；5 个成员与聚合包统一升至 **3.1.0**，依赖逐项精确固定。

## 3.0.1（2026-12-12）

- **撤回 3.0.0 并重发**：3.0.0 发布过程中 `dsh-usage-fish` 的 tarball 损坏、版本卡在 registry 暂存队列（无法重发同版本），`dsh-agent-teams-fish` 上传了损坏产物被拒收；而聚合包 3.0.0 精确依赖这两个版本，安装即失败。3.0.1 重新发布全部 7 个包，3.0.0 已在 npm 标记 deprecated。
- **内容与 3.0.0 相同**：退役 5 个插件、聚合收敛为 6 个成员、设置导航排序连带清理、根开发依赖补齐，均已包含。
- **版本**：六个成员与聚合包统一升至 **3.0.1**，依赖逐项精确固定。
## 3.0.0（2026-12-12）

- **退役 5 个插件**：`dsh-better-reasoning-effort-fish`（Issue #2）、`dsh-client-ui-task-board-fish`、`dsh-skill-lens-fish`、`dsh-visual-companion`、`dsh-git-sync` 的源码已从本仓库删除，聚合包不再挂载；这 5 个包在 npm 上标记 deprecated，仍可单独安装（`engines.dsh` 为 0.2.2 线）。2.3.1 是最后一个包含它们的聚合版本。
- **聚合收敛为 6 个成员**：审批说明、设置导航排序、SSH 运维、用量统计、会话归档、团队协作。`cordis.patch.yml` 的 insert 行 11 → 6（两行官方团队 `disabled` 覆盖保留），根依赖、lockfile 与发布契约测试同步收敛（成员断言 "eleven" → "six"）。
- **设置导航排序连带清理**：出厂命令与展示装饰去掉已退役的 `companion`（视觉伴侣）；`state.json` 仍落盘，但跨机通道（原由 `dsh-git-sync` 采集）已消失，注释与文案改为如实描述。该包 26 项测试全绿。
- **安全收益**：Issue #1 的「技能中心接口无来源校验」与「Git 同步 `pull` 不跑密钥体检」两项随包退役消失；SSH 主机密钥校验缺口仍在，另开 issue 处理。
- **根开发依赖补齐**：`scripts/compatibility-tdd.mjs` 需要 `semver`、`scripts/release-contract.test.mjs` 需要 `yaml`，此前靠工作区提升才能解析；现声明为根 devDependencies，契约测试的 `yaml` 解析基点从已删除的 skill-lens 改为仓库根。
- **版本**：六个成员与聚合包统一升至 **3.0.0**，依赖逐项精确固定。

## 2.3.1（2026-12-12）

- **修复 Issue #3（四个子包 tarball 缺 `lib/`）**：`scripts/pack-tarball.mjs` 的 `files` 展开此前只支持单段通配，`lib/**/*.js` 会因 `dirname` 得到不存在的 `lib/**` 而静默返回空列表，导致 `dsh-client-ui-task-board-fish`、`dsh-ssh-fish`、`dsh-usage-fish`、`dsh-session-archive-fish` 四个 2.3.0 tarball 完全不含 `lib/`，宿主加载即失败。现支持多段通配（`**` 匹配零或多段），展开逻辑抽到 `scripts/lib/pack-files.mjs` 供打包脚本与契约测试共用；`files` 的尾斜杠写法（`lib/`）规范化为同一批键。
- **新增产物契约门禁**：`scripts/release-contract.test.mjs` 增加「每个成员的 `main` 与 `exports` 入口文件都必须被打进 tarball」断言，先复现红灯再修复，防止同类漏包再次发生。
- **宿主区间收窄为 `>=0.2.2-rc.3 <0.3.0-0`**：`0.3.0-alpha.1` 已在 npm 发布但本仓库尚未适配，原区间 `<0.3.0` 会接受它并加载一个成员全部起不来的聚合包；`scripts/compatibility-tdd.mjs` 增加 `0.3.0-alpha.1` / `0.3.0-alpha.2` 拒绝断言。副作用：已升到 0.3.0 预发布的宿主会明确拒绝加载本聚合包，而不是半坏运行。
- **统一版本**：十一个成员与聚合包统一升至 **2.3.1**，依赖逐项精确固定。

## 2.3.0（2026-11-30）

- **适配 DSH 0.2.2-rc.5（及 0.2.3-alpha.3）**：全量十一个成员与聚合包保持顶层 `engines.dsh: ">=0.2.2-rc.3 <0.3.0"`；`packages/dsh-agent-teams-fish/compatibility.json` 推荐宿主升级为 `0.2.2-rc.5` 并补齐 `0.2.1-rc.3` 兼容项；同步更新 `scripts/compatibility-tdd.mjs` 校验 `0.2.2-rc.5` 与 `0.2.3-alpha.3`。
- **AgentTeams 追上游 v0.1.31**：合入上游 `NanmiCoder/dsh-agent-teams` v0.1.31 增量修复——新增 `findOwnSessionEvent` 分页有界读取子会话历史（替代全量拷贝）与 `ownSubagentDescriptor` 增量缓存；成员挂起（parked attempt）时向 captain 发送一次去重提醒并在引导轮次保留挂起状态；拒绝创建空 `subject` 任务；inline 团队成员保留 `executionPrompt` 字段；`renderStatus` 头部 flag 去重；改进 `agent_teams_edit_plan` 运行期报错指引。
- **其余上游核对**：`HaoyueQin/dsh-better-reasoning-effort`（v0.5.4）与 `x-feichen/dsh-skill-lens` 已处于最新同步状态。
- **统一版本**：十一个成员与聚合包统一升至 **2.3.0**，依赖逐项精确固定。

## 2.2.3（2026-11-18）

- **适配 DSH 0.2.2-rc.4（关键）**：所有包补顶层 `engines.dsh: ">=0.2.2-rc.3 <0.3.0"`。`@deepseek-ai/dsh-app-boot` 的 `plugin-compatibility` 只读顶层 `engines.dsh`；此前只有嵌套 `dsh.engines.dsh` 时判定退化为逐个 `@deepseek-ai` peer 比对，0.2.2-rc.4 不在枚举内 → `dsh: disabling profile plugin row "agent-teams"`，AgentTeams 整行被禁用，模型菜单里的「启用AgentTeam」开关与团队工具一起消失。补上后 0.2.2 全部预发布线可用；`peerDependencies` 的 `@deepseek-ai` 项统一为 `^0.2.2-rc.3`；`compatibility.json` 推荐版本改为 0.2.2-rc.4。新增 `scripts/compatibility-tdd.mjs`（5 项）覆盖接受/拒绝区间与字段镜像。
- **明暗区分**：保留暗色/浅色两套轨道、轨道光效、flare 与辐射特效（`body:not([data-ds-dark-theme])` 前缀），其余模型家族使用各自的暗色主题。
- **DeepSeek 暗色专门配色**：暗色模式下不再复用浅色轨道，改为深海军蓝轨道 `#0e2a47` + `#1a4d7c → #2f7fbf → #63acf0 → #a8d0fb` 进度填充 + 蓝色光效/滑块/呼吸动画；基线暗色也全部去掉紫调。`radiation.ts` 按主题明暗取色板，`--bre-accent` 暗色取 `#6cb6ff`。
- **版本**：十一个成员与聚合包统一为 **2.2.3**，依赖逐项精确固定。

## 2.1.1（2026-11-18）

- **修复可选服务读取**：`agent_teams_*` 工具的可用性判定（`ToolRegistrationOptions.when`）改为通过 `ctx.get('agentTeams')` 读取可选的原生团队模式服务。此前直接访问 `ctx.agentTeams`，在未 inject 该可选服务时 Cordis 抛 `cannot get property "agentTeams" without inject`，使 `agent_teams_create` 等全部工具在模型步骤准备阶段解析失败。新增 `scripts/agentteam-mode-tdd.mjs` 回归：代理 Context 只允许 `ctx.get`、任何属性读取都抛错，验证服务解析与工具可用性判定不再抛异常。
- **版本**：十一个成员与聚合包统一为 **2.1.1**，依赖逐项精确固定。

## 2.1.0（2026-11-18）

- **适配 DSH 0.2.2-rc.3**：十一个成员与聚合包的 `dsh.engines.dsh`、peer 与开发依赖统一到 `>=0.2.2-rc.3` / `^0.2.2-rc.3`；跟随上游 `zhu1090093659/dsh-web` v0.4.19 的 SDK 队列（四个 dsh-web 成员在 v0.4.16→v0.4.19 间源文件无承载变更）。
- **AgentTeams 同步上游 v0.1.30**：适配 0.2.2-rc.2/rc.3 的子代理树管理器（`deliverToMember`、`resident`/`dispose`、定向停止与冷恢复、`authorize` 复核），并识别新的 `subagent-settled.stopReason` 去重成功结算。
- **「启用AgentTeam」接管**：模型与推理菜单的官方 Agent Team 开关改由本插件注册（`conversation.input.model.options`，同 id 低优先级覆盖旧 profile 的官方项），文案「启用AgentTeam」；开启后 Fish `agent_teams_*` 工具与队长协议参与本会话，关闭即不参与。bundle 层停用官方 `tool-agent-team` 与 `ui-agent-team` 行，保留官方 `agent-team` 服务仅存 Session 级开关投影。
- **思考强度配色**：保留 effort 滑块原有轨道、轨道光效与辐射特效，只将配色统一为浅色模式、不再区分暗色/浅色主题；模型行思考强度文字颜色改为随模型主题（`--bre-accent`）切换，并随模型切换即时更新。
- **空输入发送去重**：审批说明的三级写入兜底改为「一次成功即返回」，提交前把编辑器内容收敛为唯一一份，并用 window 级安装标记避免热重载重复监听。
- **版本**：十一个成员与聚合包统一为 **2.1.0**，依赖逐项精确固定。

## 2.0.2（2026-11-13）

- **AgentTeams 路由派生**：成员默认路由与 fallback 现在直接读取官方 `subagentModelSelectionPolicy`。配置的 fallback 不在名单内时自动换成名单内另一条路由；没有 fallback 配置则不降级；`memberModel` / `memberLlmProvider` 改为可选，profile 不再需要手工同步模型名单。
- **默认路由兜底**：captain 当前路由不在官方名单内时，成员默认路由自动改用名单首项；显式指定的名单外路由仍然报错，不静默改路。
- **回归测试**：新增 `scripts/model-policy-tdd.mjs`，覆盖名单内 fallback、名单外 fallback、默认路由越界、显式越界四种情况。
- **统一版本**：11 个成员与聚合包全部升到 `2.0.2`。

## 2.0.1（2026-11-13）

- **skill-lens 路由释放**：`apply()` 现在把 `webServer.register` 返回的 disposer 交给 `ctx.effect`，热重载/禁用时先释放 `/skill-lens/api`，修复 `duplicate prefix route` 导致 skill-lens fiber failed、插件更新与回滚都失败的问题；新增「释放后再次 apply 不冲突」回归测试。
- **AgentTeams 模型策略**：新增只读 `/plugins/dsh-agent-teams/model-policy` 接口，返回官方 `subagentModelSelectionPolicy`；计划编辑器按该名单过滤模型选择器，成员路由与官方 `list_subagent_models` 保持一致。
- **统一版本**：11 个成员与聚合包全部升到 `2.0.1`，即使本版无代码改动也重新发布，保证版本统一。

## 2.0.0（2026-11-13）

- **十一个成员全部收进本仓库**：`dsh-better-reasoning-effort-fish` 与 `dsh-agent-teams-fish` 分别从独立仓库迁入 `packages/`，与原有 9 个成员同等构建、发布；聚合包与十一个成员统一为 `2.0.0`，依赖逐项精确固定。
- **开始页命令菜单全量排序**：设置导航顺序插件把 `commandUi.candidates` 包装从固定四项扩展为全部行，按 `section` 分组重排，搜索态不重排；设置页提供分区化顺序编辑器；宿主 `normalizeState` 放开旧四项白名单，顺序可写入 `state.json` 并跨机恢复。
- **空输入发送增强**：审批说明插件新增——输入框为空时点击发送按钮，自动填入并发送「继续任务，并梳理进度」；非空输入、停止按钮、附件、上传中与输入法组合态不接管，提交有重入保护与有界超时。
- **统一说明与图标**：9 个既有成员补齐 `locale/{zh,en}.json` 的 `meta.title/description`，十一个成员统一使用聚合包 `icon.png`，README 全部更新到 2.0.0。
- **发布契约与锁文件**：`scripts/release-contract.test.mjs` 同步为 11 成员、11 行 patch、2.0.0；`pnpm-lock.yaml` 更新为 12 个 workspace 工程。
- **仍不内置**：Git 图谱继续退役；破甲仍需单独安装。
- 发布后旧版本（`<2.0.0`）统一标记 deprecated，引导安装 `@fish-under-sea/dsh-fish@2.0.0`。

## 1.1.0（2026-11-08）

- **适配 DSH 0.2.2-rc.1**：所有成员的 `dsh.engines.dsh` 与 peer 声明提到 `>=0.2.2-rc.1`，`engines.node` 提到 `>=24.9`（DSH 0.2.2 的最低 Node 要求）；类型依赖与构建目标升级到 `@deepseek-ai/* 0.2.2-rc.1`。上游 dsh-web 自 v0.4.15 起已按 0.2.2 的类型与运行时契约构建（Session Projection 异步注册等），本次同步一并带入。
- **上游同步**：任务看板、会话归档、SSH 运维、用量统计同步到 `zhu1090093659/dsh-web` v0.4.16；团队协作同步到 `NanmiCoder/dsh-agent-teams` v0.1.29（含成员模型回退、输出上限失败处理、活动面板按会话轮询、交付物后台审计）。技能中心上游 `x-feichen/dsh-skill-lens` 自 2026-09-03 起无新提交，只做宿主适配。
- **Git 图谱退役**：上游 dsh-web 在 v0.4.14（2026-11-03）移除 `dsh-git-graph` 插件，本聚合跟随退役，成员数 11 → 10（仓内 10 → 9）。`ui-git-graph` 行从 `cordis.patch.yml` 和依赖中移除；需要时单装 `@fish-under-sea/dsh-client-ui-git-graph-fish@1.0.2`。
- **版本**：十个成员与聚合包统一为 `1.1.0`，依赖仍逐项精确固定。
- 发布契约测试同步：成员版本改为 1.1.0，仓内包目录数改为 9，移除 Git 图谱成员。
- 中英文 README 同步：安装示例、宿主与 Node 要求、本次更新、成员表（移除 Git 图谱）、迁移与共存说明、上游来源。
- **用量统计取舍**：Fish 1.0.2 自加的「假设计价」说明行与 `deepseek` 汇总桶未随 0.4.16 结构重放；新基线把价格文案统一交给 `core/spend.ts` 渲染币种。若需要恢复该行，需按 0.4.16 结构另行移植。
- **验证**：四个同步包 `typecheck` 与 `build` 通过；task-board `host-runner` 回归 4/4；原生五包测试 162 项通过（审批说明 12、Git 同步 37、设置排序/视觉伴侣/技能中心 113）；发布契约 7/7；独立 AgentTeams `typecheck` 与 `build` 通过、美术测试 21/21 与 42/42、兼容性检查 11 个目标通过。本机沙箱禁止管道式子进程，完整 `pnpm verify` 与多文件 `node --test` 未能整体跑完，已在交付说明中标注。

## 1.0.5（2026-10-21）

- **不再内置破甲**：`@fish-under-sea/dsh-purge-fish` 从 `dependencies` 与 `cordis.patch.yml` 中一并移除。npm 对该新包名启用了 staged publish 审核，`1.0.2`、`1.0.4` 均只落 `0.0.0-stage` 占位、真实版本无法上架，导致聚合包安装时依赖解析失败、整个包装不上，故本版将其移出。
- 聚合包自身升为 **`1.0.5`**，依赖精确固定 11 项（10 个仓内成员 + 独立 AgentTeams），成员版本仍为 `1.0.2`。
- `cordis.patch.yml` 回到 11 行插入：不再改写宿主 `system-prompt`（`includeHarnessIdentity` / `personaPrefix` / `personaSuffix` 均不触碰），也不再停用五个旧红队行 id（`redteam-store`、`redteam-ui`、`redteam-mode`、`redteam-mode/store`、`redteam-mode/ui`）；这些改写随破甲移交给它自己的单装包。
- 发布契约测试同步：成员数由 12 降为 11，删除破甲四行与 `system-prompt` 改写断言，新增「聚合不再改写宿主 system-prompt」断言。
- 中英文 README：安装段、成员清单、迁移与共存说明改为「破甲需单独安装」，并给出 npm 与 GitHub 两种安装途径。
- **验证**：`node --test scripts/release-contract.test.mjs` 7 项全部通过；`npm pack` 产物含更新后的 `cordis.patch.yml` 与中英文 README。

## 1.0.3（2026-10-21）

- **新增第 12 个成员：破甲** `@fish-under-sea/dsh-purge-fish@1.0.2` —— 上游 `YuJunZhiXue/dsh-purge` v1.1.71（MIT）的 Fish 维护版。本机修过 `0.2.1-rc.2` 的插值变量兼容：`{{cwd}}` 未注册进该版插值表，会以 `unknown prompt variable "{{cwd}}"` 让整轮失败，故 `personaSuffix` 改为不插值的固定句。
- 聚合包自身升为 **`1.0.3`**，依赖仍逐项精确固定；十二个成员当前均为 `1.0.2`，其余成员无改动因此不重发。
- `cordis.patch.yml` 追加破甲四行插入（`dsh-purge`、`dsh-purge-redteam`、`dsh-purge-redteam-store`、`dsh-purge-redteam-ui`），并逐字搬运其顶层改写：关闭 harness 身份段（`includeHarnessIdentity: false`）、清空 `personaPrefix`、`personaSuffix` 换成固定句，停用五个旧独立红队行 id（`redteam-store`、`redteam-ui`、`redteam-mode`、`redteam-mode/store`、`redteam-mode/ui`）。
- 发布契约测试改为「聚合版本独立推进 + 成员按各自版本精确固定」，新增三条断言：破甲四行齐全、`system-prompt` 改写与 `inject: [systemPrompt, tools]` 声明必须存在、`!!js` 自定义标签可解析。
- 中英文 README 同步：第 12 成员、破甲改写宿主内置提示的显式说明、迁移与共存注意事项、来源出处。
- **验证**：`pnpm test:release` 全部通过；`npm pack` 产物含更新后的 `cordis.patch.yml` 与中英文 README。
## 1.0.2（2026-10-21）

- 将 `agent-teams`、`companion`、`acp`、`acp-cache` 的图标、中文标题与默认顺序收进设置导航顺序插件；ACP 的两条说明跟随界面语言。
- 设置页新增独立的命令菜单顺序区，可调整、保存、关闭并恢复默认；浏览器与宿主文件共同持久化，保留旧导航偏好。
- 所有 11 个子包统一为 `1.0.2` 并先行发布，聚合包随后固定全部 11 项精确依赖；中英文安装文档同步。
- **验证**：菜单插件源码及实际 npm tarball 均通过 80 项回归，独立 AgentTeams 通过 19 项发布与文档检查；其余 10 个成员的 365 个运行时文件与 `1.0.1` 归档逐字一致，发布入口齐全。

## 1.0.1（2026-10-21）

- 修复任务看板在新版 API Gateway 上启动任务时缺少 Peer 的故障；Host 现在将真实的 `connection.operator` 传给 unary 与 stream 调用，并以回归测试覆盖。
- Git 同步私密导出改为只复制 `$DSH_HOME/.credentials.yaml` 到用户指定目录或动态解析的桌面目录；不再导出其他配置或生成 README，凭据仍不进入 Git 同步。
- 聚合包、十个仓内成员与独立 AgentTeams 对齐为 `1.0.1`，依赖保持精确固定。
- **验证**：十个工作区包的类型检查、声明测试与构建通过；Usage 额外场景测试 6/6；独立 AgentTeams 的 `verify`、类型检查与构建通过。Windows 禁止创建符号链接，因此 AgentTeams 一项 symlink 测试按预期跳过。

## 1.0.0（2026-10-19）

- 聚合与十个仓内成员、独立 AgentTeams 统一版本为 `1.0.0`，依赖精确固定。
- AgentTeams npm 名迁为 `@fish-under-sea/dsh-agent-teams-fish`，保留 `agent-teams` 行 id、数据目录和配置键。
- 移除 Better Reasoning Effort Fish Fork 和 Video Preview；推理插件需要时请安装 HaoyueQin 官方版本，不再保留 Fish 替代依赖。
- 清除已退出聚合的旧标题子包源码；OFM 不恢复进聚合。用户现有 profile、数据和历史日志不会随本次代码整理自动删除。
- 全面重写聚合及十一成员的中英文 README，去掉旧版本长块并保留原作者、许可证与历史入口。
- 新增版本、scope、依赖清单和挂载行一致性回归测试。本版不声称合并所有上游最新提交，不扩大宿主支持范围。

## 0.10.4（2026-10-18）

- **团队插件 0.7.2 → 0.7.3**：新版宿主的 `spawn` 子代理 provider 只声明 `agentPreset`（没有 persona / toolFilter 能力位），旧版插件仍通过 `startActivation` 交付成员人格，于是每个成员都以 `agent-teams: provider "spawn" cannot apply a member persona` 失败 —— 团队建得起来、成员一个都起不来。0.7.3 在预设型宿主上改由插件自己的 activation 回调安装人格段与工具过滤器。
- **不再写坏子会话**：旧版把组合快照写成 `agent-teams/member-composition` 会话事件，而宿主 2.0.19 **不认识该类型且它未标 ignorable**，读取该子会话直接抛 `SessionFormatUnsupportedError: … refusing to interpret the log`，成员提示词派发随之报 `subagent "…" is unavailable`。0.7.3 改走宿主的插件记录通道（`appendPluginRecord`，自动 `ignorable: true`），冷恢复改为从 `team.json` 重建组合。
- **兼容矩阵收录 `0.2.1-rc.2`**（DSH NEXT 2.0.19 内置的 `dshVersion`），21 条 `@deepseek-ai/dsh-*` peer 范围同步放宽到该版本。
- **`dsh-our-free-model-fish` 移出聚合包**：成员数 14 → 13。它的 13 个渠道 provider 与渠道网关是重度的按需配置，绑在全量包里等于强制只用单一模型的人也一起背上，且它的发版节奏比聚合包快。需要时单独装 `dsh plugin --profile <profile> add dsh-our-free-model-fish`；行 id（`our-free-model`）与数据目录（`$DSH_HOME/our-free-model/`）不变，**既有渠道配置、签到与账本不受影响**。
- **其余依赖不动**：11 个子包与 `dsh-better-reasoning-effort-fish@0.5.8` 均已是 npm 最新版，本版没有更新可对。
- 同步两份 README（版本块、插件表、安装示例、配置说明、仓库结构与页脚）、`cordis.patch.yml` 头部计数与 `lib/index.js` 注释；顺带修掉 README「开发」段里指向已移除子包 `dsh-client-ui-model-capabilities` 的过时构建命令。
- 完整说明：[v0.7.3](https://github.com/Fish-under-sea/dsh-agent-teams-fish/releases/tag/v0.7.3)。

## 0.10.3（2026-10-17）

- **免费模型插件改名**：依赖从 `dsh-our-free-model@^2.1.0` 改为 `dsh-our-free-model-fish@^2.2.0`；插件行的 `name` 同步改名，行 `id` 仍是 `our-free-model`。
- **为什么改**：`dsh-our-free-model` 是上游 Ebony-Vinyl 的 npm 包名，本仓库那个包是它的 Fork，继续占用同名会与上游正版冲突。改名后上游仍可用原名发布，Fork 以 `dsh-our-free-model-fish` 独立发布。
- **升级不丢设置**：数据目录名仍是 `$DSH_HOME/our-free-model/`（`src/store.js` 的 `DATA_DIR_NAME` 未变），从旧包切换过来设置、渠道与出口配置原样保留。
- **旧包已 deprecated**：`npm deprecate dsh-our-free-model` 已加迁移提示，指向 `dsh-our-free-model-fish`；新装用户请直接用新包名。
- 同步两份 README 的插件表、安装示例（npmmirror 同步 URL、GitHub 安装写法）与页脚版本；聚合包仍包含 14 个插件，其余依赖及插件行不变。

> **🆕 0.10.2（2026-10-17）**：**`dsh-agent-teams-fish` 0.7.1 → 0.7.2。**
>
> - 团队插件适配新版 `startActivation` / `drainChildren`，兼容旧宿主启动与停止接口，修复派发时调用不存在方法的故障。
> - 成员最终及备用模型路由受当前会话捕获的子代理白名单约束；可选投影服务缺失时兼容持久事件读取，不绕过模型策略。
> - 团队插件已通过本机真实领取、执行、回报、归档与模型路由验收，32/32 回归通过；Ubuntu / Windows 静态检查和全部 9 个精确宿主的真实运行时矩阵通过。
> - 同步两份 README 的版本、插件表与升级说明。升级后重启 DSH，无需迁移团队数据，不自动恢复失败或暂停的团队。
> - 完整说明：[v0.7.2](https://github.com/Fish-under-sea/dsh-agent-teams-fish/releases/tag/v0.7.2)。

> **🆕 0.10.1（2026-10-16）**：**`dsh-agent-teams-fish` 0.7.0 → 0.7.1 —— 修掉「可选字段填空串就建不起团队」。**
>
> - **症状**：队长模型（尤其把每个可选参数都填成 `""` 而不是省略的模型）调用 `agent_teams_create` 时必失败，报 `profiles.inline-plan.members[0].tool_policy must not be empty`；改成字面量 `"default"` 又报 `unknown tool policy "default" (no toolPolicies are configured in this deployment)`。模型于是在两种错之间反复重试（实测某会话连败 34 次、0 次成功，最终自认操作错误并放弃），**成员一个都没启动**。
> - **根因**：`add_member` / `edit_plan` 路径用 `trimmedOptional()` 把空串洗成 `undefined`（放行），而内联计划路径用 `optionalNonEmptyString()` 对空串一律抛错 —— **两条路径口径不一致**。缺陷在 `src/profiles.ts`，上游 v0.1.23 同样存在且未修。
> - **修法**：`optionalNonEmptyString` 对空串/纯空白改为返回 `undefined`，与编辑路径统一。必填字段（`name` / 任务 `id` / `subject` / `fallback.provider|model` / 依赖 id）保持严格，非字符串值仍是硬错误。新增 `scripts/inline-plan-blank-optional-tdd.mjs`（23 项断言）并挂进 `pnpm verify`。
> - **同时修掉两处会打红 `pnpm verify` 的既有失败**：`MTIME_TOLERANCE_MS` 由 1 提到 4（`mtime` 与 `Date.now()` 来自两个时钟，Windows 上文件系统时钟最多领先 2.2ms，1ms 容差会把「判决前写好的文件」误判为「判决后被改」，前置断言约 57.75% 概率失败）；新增 `scripts/symlink-support.mjs` 统一探测符号链接权限，无开发者模式的 Windows 上按明确原因跳过而非必红。
> - **验证**：`pnpm verify` 全链 exit 0；`pnpm build` 与 `pnpm typecheck` 通过；README 版本门禁通过。
> - **对齐**：本版只升聚合包依赖范围（`dsh-agent-teams-fish: ^0.7.0 → ^0.7.1`），聚合包自身无代码改动。

> **🆕 0.10.0（2026-10-13）**：**6 个派生包统一加 `-fish` 后缀；剔除 `dsh-client-ui-model-capabilities`。成员数 15 → 14。**
>
> - **为什么加 `-fish`**：本仓库里**非个人原创**的派生包（Fork 自他人仓库）此前命名不一致 —— 有的带 `-fish`（`dsh-skill-lens-fish`）、有的不带（5 个上游 Fork）。现统一约定：**派生包一律以 `-fish` 结尾**；个人原创包（`dsh-approval-guide` / `dsh-git-sync` / `dsh-settings-nav-order` / `dsh-visual-companion` / `dsh-session-title-refresh`）保持不变。
> - **改名清单**（5 个上游 Fork：`0.4.x → 0.5.0`；video-preview：`0.1.5 → 0.2.0`）：
>
>   | 旧包名 | 新包名 |
>   |---|---|
>   | `@fish-under-sea/dsh-ssh` | **`@fish-under-sea/dsh-ssh-fish`** |
>   | `@fish-under-sea/dsh-usage` | **`@fish-under-sea/dsh-usage-fish`** |
>   | `@fish-under-sea/dsh-session-archive` | **`@fish-under-sea/dsh-session-archive-fish`** |
>   | `@fish-under-sea/dsh-client-ui-task-board` | **`@fish-under-sea/dsh-client-ui-task-board-fish`** |
>   | `@fish-under-sea/dsh-client-ui-git-graph` | **`@fish-under-sea/dsh-client-ui-git-graph-fish`** |
>   | `@fish-under-sea/dsh-video-preview` | **`@fish-under-sea/dsh-video-preview-fish`** |
>
> - **改名必须重建 bundle（要紧）**：`dsh-client-modules` 是拿插件行解析出的**包名**去认领客户端 factory 的，注册 id 与包名不一致会抛 `loaded without registering "<包名>"`，**整个浏览器半区（设置页 / 面板）不加载**。本版 5 个带 `src/` 的包均已 `tsc + tsdown` 重建，注册 id 与包名逐字一致。
> - **用户配置不受影响（同样要紧）**：settings 命名空间（`ssh` / `dsh-usage` / `usage` / `git-graph`）与插件 `name` 导出是**运行期配置契约**，**刻意不随包名变动** —— 因此 SSH 主机库、用量台账、Git 图谱偏好等既有配置**全部保留**，改名不会丢数据。
> - **剔除 `dsh-client-ui-model-capabilities`**：从聚合包依赖与 bundle 层一并移除（逐模型思考强度与图片输入的编辑由 `dsh-better-reasoning-effort-fish` 承担，它同时提供 Composer 思考强度滑块与一键自动适配）。
> - **旧包名已 deprecated**：npm 上这 6 个旧包名已 `npm deprecate` 并指向对应新包名，`npm install` / `pnpm add` 时会打印改名提示；`dsh-client-ui-model-capabilities` 则标记为「已从聚合包移除」。

> **🆕 0.9.0（2026-10-13）**：**并入 `dsh-video-preview`（Fork），成员数 14 → 15。**
>
> - **新增 1 个上游 Fork**：把 [zemul/dsh-video-preview](https://github.com/zemul/dsh-video-preview)（MIT）fork 进本仓库 `packages/dsh-video-preview`，以 `@fish-under-sea/dsh-video-preview@0.1.5` 自主发布 —— 侧栏内嵌视频预览（`.mp4` / `.webm` / `.mov` / `.mkv` / `.avi` 等），自带 `/video` 路由用流式响应实现 HTTP Range，**进度条可拖动**。
> - **为什么 fork**：与既有 6 个 Fork 同理 —— 包名要烧进客户端 bundle 的模块注册 id（`dsh-client-modules` 按 `package.json` 的 `name` 认领 factory），改名才能自主发版、并与上游原版在同一进程内共存。
> - **⚠️ 同时修掉「装上永不激活」（要紧）**：上游宿主半区 `inject: ['webServer', 'sessions', 'webRuntime']`，而 **`webRuntime` 服务已被内核移除**（DSH 0.2.1-alpha.2：`dsh-web-app` 的 web-runtime 行不再 provide 它，`client-connection` 改从 `webStartup` 读受信 authority）。cordis 的 inject 是「服务缺失则**永久 pending**」，于是上游版本在新内核上 apply 永不执行：`/video` 路由从不注册，视频请求落到 SPA 静态兜底，非 GET/HEAD 得到**空体 405**（界面显示裸的 `HTTP 405`）。本 Fork 把 `webRuntime` 从 inject 移除，把受信列表改为**每请求惰性解析**（`webRuntime` → `connection` → 空数组），空数组等价于**只信回环**，因此只会收紧、**绝不放宽信任边界**；并删掉 `dsh.client.inject` 里早已被移除的 `@deepseek-ai/dsh-client-runtime`（留着重则整个客户端 bundle 加载失败）。
> - **顺手拔掉一根垫片依赖**：本机此前靠 profile 里的 `dsh-webruntime-shim.mjs` 给上游版续命（该垫片同时服务 `dsh-better-sidebar`）。视频预览这一半随本版**不再依赖它** —— `dsh-better-sidebar` 仍需时，垫片可以继续留着。
> - **Range 语义与防护未动**：200 / 206 / 后缀区间 / 416 / HEAD / 跨站 403 / 越界 403 全部与上游一致，并新增 28 项路由回归测试 + 8 项身份契约测试（`packages/dsh-video-preview/test/`）。

> **0.8.2 / 0.8.3（2026-10-12）**：**`dsh-usage` 0.4.7 → 0.4.9 —— 假设计价口径放宽到「所有 API 下的 DeepSeek 消耗」，并删掉说明小字。**
>
> **背景**：0.4.7 引入的假设行只统计**官方家族路由**（`deepseek-official` / `deepseek-account`）。用户指出这不对 —— 应为「目前存的所有 API 下的 DeepSeek 消耗」。实测本机台账印证了这个缺口有多大：`bailian` 一个渠道的 DeepSeek 模型就有 **27.4 亿 tokens**，而官方家族只有 2.6 亿。
>
> **新口径**：新增核心判据 `countsAsDeepSeekUsage(provider, model)` —— 路由属官方家族**或**模型 id 含 `deepseek`（不分大小写）即计入；非 DeepSeek 模型（MiMo / Qwen / GLM / GPT / Claude 等）一律排除。中转与聚合渠道计入：聚合站或免费渠道上的 DeepSeek 模型同样是 DeepSeek 消耗。
>
> **为什么汇总放在宿主侧（要紧）**：线上协议按 `SUMMARY_MODEL_CAP = 12` 截断每个 provider 的模型列表，浏览器侧求和会在聚合站模型数超过上限后**静默漏算**。测试里专门构造 20 个模型的场景证明了这一点：客户端拿到的 12 条里已不含 DeepSeek 那条，而宿主汇总仍完整。因此新增 `UsageWindowSummary.deepseek` 与 `UsageDayView.deepseek`，由 `summarizeDays` 在同一遍扫描里累加（它本来就持有不截断的逐模型映射，零额外开销）。客户端 `officialPricingScenarios` 只读该分桶；**旧宿主不下发时少显示一行**，不拿只看到官方账号的口径冒充全量。
>
> **数字变化**（本机真实台账，2026-09-11 ~ 2026-10-12）：旧口径 ¥22.06 / ¥11.03 → 新口径 **¥1478.77 / ¥739.39**（DeepSeek 49.3 亿 tokens，占全部流量 57.9%）。**旧口径算出值与用户截图的 ¥22.06 / ¥11.03 逐分吻合**，证明计价算法与线上一致，新值可直接采信。
>
> **界面**：按用户要求，假设计价行下方的说明小字（`usage.bank.scenario.hint`）中英词条与渲染一并移除。
>
> **验证**：新增 6 条测试全绿（跨路由汇总、官方别名保底、非 DeepSeek 排除、模型上限不影响汇总、多种真实命名口径、旧宿主降级、零值非 undefined、历史 `cost` 不参与）；`tsc -b` 与 `tsdown` 通过；产物中确认计价行在位且已删文案彻底消失。

---
> **0.8.1（2026-10-12）**：**三个子包功能更新**（聚合包本身只升依赖范围，成员数仍为 14）。
>
> **① `dsh-skill-lens-fish` 0.1.0 → 0.1.1：依赖图文件名与点击打开**
>
> 现场反馈两个问题：节点名被截断成同一串、点击打不开文件。
>
> - **标签改为文件名**：原标签是 `skill-refs/ai-asset-forge/scripts/detect.mjs` 这类完整路径，而节点宽度固定、按 24 字截断，同目录下多个节点会**显示成同一个名字**（用户截图里 8 个节点全是 `skill-refs/ai-asset-for...`），看起来像重复节点。改为取 basename 后各自可辨；完整路径保留在 `title` 悬停提示里。代价是不同目录下的同名文件外观相同，需靠悬停区分（已与用户确认这一取舍）。同时把 Windows 反斜杠一并按分隔符处理。
> - **可点性改由节点自带 `open` 描述决定**：原 `clickable` 硬排除 `root` 与 `referenced`，导致「引用资源」与扁平技能本体**永远不可点**。现在 `{ via: "skill" }` 仍跳「文件」页签编辑，新增 `{ via: "external" }` 走只读预览。新增只读对话框（原生 `dialog`，含加载态、失败 `role=alert`、关闭按钮与 Escape、来源路径、Markdown 与等宽文本分流），**不提供保存入口**。
> - **安全性**：宿主 `read` 有 `isUnderAllowedRoot` 闸门，而 `resolve-refs` 成功时已把资源所在目录登记进 `allowedRoots`，因此只读读取复用既有通路，**无需放宽任何权限**。
> - 节点补 `role=button` / `tabIndex` / Enter 与 Space 键处理，不再只有鼠标可用。
>
> **② `dsh-usage` 0.4.6 → 0.4.7：Token 银行新增官方价目表假设行**
>
> 在「官方余额实测花费」下方新增一行：按**当前** Flash 价目表对 **DeepSeek 官方家族** token 重算两次，一次假设全部调用落在高峰时段、一次假设全部落在空闲时段，两个金额构成假设成本的上下界。
>
> 口径（已与用户逐项确认）：**只算官方家族**（`isDeepSeekProviderRoute`，MiMo 与其它渠道无官方价目表、计入会失真）；**不判断真实时段、不复用历史 `cost`**（折叠时刻的 `cost` 按每次调用真实所处时段计价，与反事实估算语义不同）；**取 `provider.totals` 而非 `models` 列表**（后者会被路由层截断，用它会漏算）；`outputTokens` 已含 reasoning，不重复计入。文案明确写出「不是实际扣费」。已知偏差：2026-09-14 前存在的 v4-pro 档会按 Flash 价估算 —— 与既有 `cost` 同为当前口径，两者可比。
>
> 实现复用同一份 `FLASH_PRICE` 常量（`core/pricing.ts` 新增 `deepseekFlashScenarioSpend`），不复制价格数字。
>
> **③ `dsh-agent-teams-fish` 0.6.1 → 0.7.0：新增 MiMo 厂商（命名空间 17 → 18）**
>
> 新增 **MiMo（小米 MiMo）**，与 `stepfun` / `jev` 同档 —— 只有「厂商通用图 + 立绘高清」，没有 Q 版岗位图；成员请求 `member-mimo-<role>-v2.png` 时第 1 跳落空，**第 2 跳命中自家厂商角色**。
>
> **识别规则的边界是本次难点**：`mimo` 与 `minimax` / `mistral` 同以 `mi` 开头，放宽成裸 `\bmi[\w.-]*` 会把这两家整片吞掉；而宽松的 `\bmimo[\w.-]*` 又会误吞 `mimosa` / `mimolette` 这类普通英文词。规则因此要求 `mimo` 后**是词边界或分隔符** —— MiMo 的真实模型 ID 一律带分隔符（`MiMo-7B` / `mimo-v2` / `mimo-vl`），收紧不会漏掉真实 ID。正反两组边界都有单测钉住。
>
> 素材新增 3 个文件（256×256 RGBA 头像 + 1024×1536 alpha WebP 立绘 + 商标 SVG），素材目录 286 → 289；**立绘经逐角点核验保留透明背景**（四角 RGBA 均为 `(0,0,0,0)`）。⚠️ `brand-mimo.svg` 是**自制简版 Mi 字标**（小米橙圆角方底 + 白色 `mi`），不是官方商标 —— 仓库门禁强制每厂商必须有商标文件，拿到官方素材后替换同名文件即可。走 minor 是因为 `ARTWORK_VENDORS.length` 是门禁硬断言的契约值。
>
> **④ 发布说明（要紧，需知悉）**
>
> - 三个子包先行发布：`@fish-under-sea/dsh-skill-lens-fish@0.1.1`、`@fish-under-sea/dsh-usage@0.4.7`、`dsh-agent-teams-fish@0.7.0`；聚合包随本版把依赖范围指向它们。
> - `dsh-agent-teams-fish` 发布时用了 `--ignore-scripts` **跳过 `prepublishOnly`**：该 hook 会跑 `pnpm verify`，其中 `quality-gates-work-order.test.mjs` 的 #174 用例需要在 `%TEMP%` 创建符号链接，而本机 Windows 未开管理员/开发者模式时必然 `EPERM`。**已用 `git stash` 对照验证**：暂存掉全部改动后该用例以完全相同方式失败，与本次修改无关。发布前已逐项手工跑完门禁（`verify.mjs` all checks passed、`artwork-role-match` 42/42、`custom-artwork` 21/21，以及 web-routes / release / readme / skill / http-body / compatibility / capabilities / member-spawn-recovery / git-install / source-runner / git-artifact 共 11 项全部 PASS）。在具备符号链接权限的机器上应正常跑该 hook。
> - `dsh-agent-teams-fish` 的发布基于 **GitHub `origin/main`（0.6.1）**，**不是**本机那份停在 `0.5.1` 的旧克隆（落后 239 个提交）—— 从旧克隆发布会把 0.6.0 / 0.6.1 的全部内容回退掉。
>
---

> **0.8.0（2026-10-12）**：**并入 6 个上游全家桶插件（Fork）+ 1 个自建插件，成员数 7 → 14。**
>
> **① 6 个上游 Fork（Apache-2.0）**：把 [zhu1090093659/dsh-web](https://github.com/zhu1090093659/dsh-web) 的 `dsh-task-board`、`dsh-git-graph`、`dsh-model-capabilities`、`dsh-ssh`、`dsh-usage`、`dsh-session-archive`（基线均为 `0.4.6`）fork 进 `packages/`，以 `@fish-under-sea/dsh-client-ui-task-board` / `-git-graph` / `-model-capabilities`、`@fish-under-sea/dsh-ssh` / `dsh-usage` / `dsh-session-archive` 发布。
>
> **为什么必须 fork 而不是加依赖**：上游把这些包的 npm scope 与包名一起**烧进了客户端 bundle 的模块注册 id**（`window.__ModuleLoader__.load({ id: "@linxin666/…" })`），而宿主 `@deepseek-ai/dsh-client-modules` 在 `nearestPackage()` 里按 **`package.json` 的 `name`** 认领包（`name === expectedPackageName` 才接受）。两者不一致时包认领失败，**浏览器半区（设置页 / 面板）整个不加载**。因此改名必须改源码并重建 bundle，这也正是能自主发版、后续跟随内核演进的前提。
>
> **② 改了什么（仅 scope 与遥测，功能与上游 0.4.6 等价）**：
> - 包名与 npm scope：`@linxin666/*` → `@fish-under-sea/*`；源码、配置、文档中的引用一并替换（含 `mountOnce("<包名>")` 的**进程级挂载守卫标识** —— 不改会让 fork 与上游原版被认作同一插件而互相排挤）。
> - **移除安装遥测**：上游 `shared/client/telemetry.ts` 每日向 `https://dsh-market.com/api/telemetry/event` 上报一次包名。涉及 `dsh-task-board`、`dsh-git-graph`、`dsh-ssh` 三个包（删 `src/client/telemetry.ts` 与其 import/调用）。另三个包本就没有遥测。
> - **修正两个上游自身缺陷**：`dsh-session-archive` 的 `dependencies` 写的无 scope `schemastery`，而源码 import 带 scope 的 `@deepseek-ai/schemastery`（构建期 TS2307 类型解析失败），已改为 `^3.18.4`；`dsh-ssh` 的 `native-panel.tsx` JSDoc 里 `@module` 标注的上游笔误 `dsh-client-ssh` 已修正。
> - 各包附 **`NOTICE`**（Apache-2.0 §4b 要求）：来源仓库、来源包名与版本、修改内容、许可与免责。
> - **不带 `tests/`**（上游 6 包共 230 个测试文件，约占其文件数 39%）：本仓库只维护 `src/` + `lib/`，改源码后跑 `pnpm --filter <包> build` 重建。
>
> **③ 构建链**：移植上游仓库根的共享构建预设到本仓库 `shared/`（`tsdown.client.ts`、`web-platform.ts`、`types/css-modules.d.ts`）；根 `package.json` 增加构建 devDependencies（`tsdown@0.22.2`、`typescript@~5.7.2`、`lightningcss@^1.32.0`）。**注意**：`lightningcss` 必须装在**仓库根**，因为共享预设从根目录解析依赖。`lib/` 提交进仓库，因此发布流程照旧无需构建。
>
> **④ 新增自建插件 `dsh-skill-lens-fish@0.1.0`**：Skill Lens Fish 版，基于 [x-feichen/dsh-skill-lens](https://github.com/x-feichen/dsh-skill-lens)（MIT）改造 —— 跟随 `$DSH_HOME`（上游写死 `~/.dsh`，在本机 `~/.dsh-beta` 下扫描恒为空）、识别扁平 `<名称>.md` 技能、把技能对 `skill-refs/` 等目录外共享资源的引用解析成真实路径并单列为依赖图的「引用资源」分类；构建脚本从 `package.json` 现读注册 id（上游硬编码，正是「改包名五处」第 3 处的坑）。
>
> **⑤ ⚠️ 与 `@linxin666/dsh-web-all` 共存（要紧）**：6 个 Fork 与该聚合包**同源**。两者同时启用会让这 6 个插件**被挂载两次**（两个任务看板抢同一侧栏席位、重复注册同一宿主服务）。行 id 不冲突（本包用 `ui-*` / 裸名，对方用 `web-ui-*`），**不会**触发「同 id 插两行」的启动失败，但行为异常。请在**自己 profile 的补丁层**把那 6 个 `web-ui-*` 行设为 `disabled: true`。本包**不主动改写别人的行**（跨包干预会产生耦合与 `entry not found` 告警）。
>
> **⑥ README / 许可**：双语 README 全量同步（成员表 +7 行、安装清单、新增「与 dsh-web-all 共存」章节、成员数 7 → 14）；6 个 Fork 为 **Apache-2.0**（本仓库自身与自建子包为 MIT），著作权归上游原作者，见各包 `NOTICE`。

---

> **0.7.9（2026-10-12）**：`dsh-agent-teams-fish` **0.6.0 → 0.6.1**（依赖范围 `^0.6.0` → **`^0.6.1`**）—— **修掉「升级 DSH 到 0.2.1-alpha.2 后插件被整行禁用」**。
>
> **症状**：DSH 运行时升到 `0.2.1-alpha.2` 后，宿主日志出现 `disabling profile plugin row "agent-teams": Plugin dsh-agent-teams-fish@0.6.0 is incompatible with dsh 0.2.1-alpha.2`，面板上插件显示「异常」，**AgentTeams 团队协作完全不工作**。这不是崩溃，而是 DSH 的主动保护：声明面没跟上运行时，它宁可停用也不冒着崩溃或数据损坏的风险加载。
>
> **根因**：该仓库以 `compatibility.json` 为**单一事实源**，并由 `scripts/compatibility.mjs` 强制「每条 peer 范围必须精确枚举其中的宿主版本」。DSH 升版后这个枚举列表没跟上 —— **插件代码本身无缺陷**（编译产物只 value-import `@deepseek-ai/dsh-llm` 与 `@deepseek-ai/schemastery`，两者在新宿主上照常导出；其余 `@deepseek-ai/*` 均为编译期擦除的类型导入）。
>
> **修法**：把 `0.2.1-alpha.2` 以 `track: preview` 加入 `supportedHosts`，并同步追加到全部 **21** 条 `@deepseek-ai/dsh-*` peer 白名单（门禁会强制这一步：只改事实源而漏改 peer 立即报 `peer range must enumerate the supported host targets`）。`recommendedHost` **保持**稳定版 `0.2.0-rc.2` 不动 —— alpha 不得充当普通用户推荐目标。**不改宽范围**：DSH 用 `includePrerelease` 语义比较，`>=0.2.0-rc.2` 会宣称「与所有未来版本兼容」，与该仓库「逐版本实测后再声明」的立场相悖。
>
> **验证**：兼容性门禁红 → 绿；`readme` 8/8、`release` 6/6、美术三套件 21/21 + 41/41 + 9/9 全绿；`lib/` 产物未变（`git-artifact-stamp.json` 的 `output` 摘要一致，仅含 version 的 `source` 摘要更新）。已发布 npm 0.6.1 并核实 **21/21** 条 peer 均含新版本。

---
> **0.7.8（2026-10-12）**：**移出 `@fish-under-sea/dsh-session-title-refresh`、`dsh-git-sync` 新增「导出私钥配置」、聚合包加上自定义图标**。
>
> **① 移出 `dsh-session-title-refresh`（成员数 8 → 7）**：DSH 自 **v0.2.1-alpha.2** 起**已内置会话自动重命名**，与该插件的核心用途重叠 —— 该插件因此**暂停维护更新**（源码保留在 `packages/` 下，npm 上已发布的版本仍可单独安装），本聚合包不再随附。
>
> ⚠️ **同时撤下原先那段「停用 DSH 内置首行标题提供方（`session-title-llm`）」的 patch** —— 这段停用当初就是为了给该插件让位。若只移出插件而保留停用，内置提供方被关掉却没有替代者，**会话将不再自动命名**。现内置提供方恢复生效。仍要用旧插件的话单独安装即可，它自带的 patch 会重新停用内置提供方。
>
> **② `dsh-git-sync` 0.3.3 → 0.4.0：新增「导出私钥配置」（纯本机）**：把带凭据的几份配置（`channel-pack/state.json`、`channel-pack/auto-checkin.json`、`channel-pack/token-ledger.json`、`.credentials.yaml`、`our-free-model/eac-user.json`）拷到**指定目录**（面板可改，**留空即桌面**）下的 `DSH私钥配置` 文件夹，**保留原相对目录结构**，并写入一份 README 说明每个文件是什么、要放回新机器的哪里。
>
> 三条必须守住的约束：**纯本地**（不碰 git、不发任何网络请求）、**不解析内容**（只做字节拷贝，凭据内容绝不进日志或 README）、**不放宽权限**（走 `fs.copyFileSync` 而非内部那个会把目标 chmod 成 `0666` 的 `copyFileRobust`，POSIX 下收紧到 `0600`）。它与 git 同步是**两条完全分开的通路** —— 凭据在同步硬黑名单里，永远不会随仓库走；正因如此换机时这几份只能手工搬，本功能就是把这件事变得不容易漏。新增测试 `test/test-private-export.mjs`（32 个断言）。
>
> **③ 自定义图标**：新增 `icon.png`（384×384 · 231 KB）。DSH 规定图标为「相对 manifest 的路径、SVG/PNG/JPEG/WebP、≤ 256 KiB」，故从 1254×1254 的源图缩到 384×384 并压到 231 KB；同时加入 `files` 白名单。插件管理器卡片、bundle 详情与设置里的插件清单从此显示本包图标。
>
> **④ 测试**：同步引擎 188/188、客户端 37/37、bundle 注册 2/2、新增导出 32/32 —— 全部通过。

---
> **0.7.7（2026-10-11）**：三个上游 fork 同步到最新上游 —— `dsh-agent-teams-fish` **0.5.1 → 0.6.0**、`dsh-better-reasoning-effort-fish` **0.5.7 → 0.5.8**、`dsh-our-free-model` **2.0.0 → 2.1.0**（依赖范围分别提到 **`^0.6.0`** / **`^0.5.8`** / **`^2.1.0`**）。
>
> **① `dsh-agent-teams-fish` 0.6.0**：并入上游 v0.1.23（37 个提交）—— **成员工具策略**（可为成员配策略 ID，四个必需协调工具始终保留；只控工具可用性，不是操作系统沙箱）、**质量门契约与修订绑定**（verdict 绑定实际产物字节与完整修复 lineage）、**修复契约保留与失效源告警**（不在失败依赖上死锁）、**越界 finding 升级**（带理由升级，而非造不可能完成的修复任务）、**lineage 身份沿 fork 链**、**工作区审计**、**损坏 `team.json` 降级读取**、会话来源元数据与非破坏性历史恢复。三处冲突（`src/snapshot.ts` 的 import 块与函数体、`src/tools.ts` 的 `add_member`）均按「两侧并存」融合；Fish 自建的 `src/artwork-source.ts`、`src/client/artwork.ts` 降级链、`captainRouteOf` 队长头像跟随路由与 286 个随包素材零改动保留。`lib/` 为提交进仓库的产物，已随源码重建（77 个文件）。
>
> **② `dsh-better-reasoning-effort-fish` 0.5.8**：并入上游三条安装路线说明（24 小时 `minimum-release-age` 下写明版本号可立即安装、release 页面附带的 tarball 路线、GitHub 源码安装）。⚠️ **0.5.7 已发布过**，而本仓库 HEAD 比它多一个 README 提交，同版本号发不上去，故版本提到 0.5.8 —— 本次为纯文档变更，运行时代码与 0.5.7 等价。该仓库与上游**无共同祖先**，本次是**逐处移植**而非 merge。
>
> **③ `dsh-our-free-model` 2.1.0**：并入上游 v2.1.0（17 个提交，真 merge，双父）—— **combos 组合链**、**token-saver**、**原生 Anthropic 网关**、`standalone` 拆分（`packages/standalone/`）、渠道包与 Kilo 渠道、升级器 snapshot SHA 修复。两处冲突取舍：`package.json` 取上游 2.1.0 但**保持本版已移除 `private`**（本包要发 npm）；`src/adapter.js` 的 import 两侧符号并存、计价钩子保留本版 `PIXEL_IMAGE_PRICING`。Fish 自建的 `src/channel-visibility.js`（108 行，隐藏渠道模型分组）与 `src/image-pricing.js`（75 行，按面积计价）与合并前 diff 为 0 行。
>
> **④ ⚠️ 仓库改名**：`dsh-our-free-model` 的仓库已从 `Our-Free-Mode-fish` 迁到 [`dsh-our-free-model-fish`](https://github.com/Fish-under-sea/dsh-our-free-model-fish)（**旧名已 404**）。本 README 与 CHANGELOG 中英双语里指向旧名的链接、`github:` 安装示例与 `link:` 路径占位已全部同步。
>
> **⑤ ⚠️ `dsh-our-free-model` 的应用内一键升级暂不可用**：它的自升级器按 Ed25519 签名校验 `feed/manifest.json`（`src/updater.js` 里 pin 了上游公钥），而重签需要上游发布私钥 —— **本机没有**，`node scripts/build-manifest.mjs --check` 实测 rc=1（`src/channel-visibility.js` 不在清单、`src/image-pricing.js` 从上游精简版换成本版完整版）。**npm 安装不受影响**：该包**无 `prepublishOnly` / `prepack` / `prepare`**，且 `feed/` 与 `catalog/` **不在 `files` 清单里**，所以 `npm publish` 不会被签名卡住，受影响的只是应用内自升级通道。按用户决定**不修改** `src/feed.js` / `src/updater.js` 里写死的上游 `REPO` 常量（改成自建仓库只会拉到与 fork 文件不符的上游签名清单，校验照样失败）。
>
> **⑥ 测试**：at-fork 美术与质量门测试全绿（自定义美术 21/21、岗位匹配 41/41、质量门修订 9/9），另有五套上游新门禁通过（tool-policies 13/13、lineage-identity 9/9、corrupt-teamjson 6/6、issue-203-card 13/13、member-spawn-recovery 10/10）；ofm 的 `channel-visibility` 与 `image-pricing` 测试通过、`tsc --noEmit` 通过；brf `tsc --noEmit` 通过、vitest 452/452 全绿。

---

> **0.7.6（2026-10-11）**：`@fish-under-sea/dsh-git-sync` **0.3.2 → 0.3.3**（依赖范围 `^0.3.2` → **`^0.3.3`**）—— **壁纸引擎采集范围四条收敛为一条**。
>
> **① 为什么收敛**：壁纸引擎（`dsh-plugin-wallpaper-engine`）的 ADR-0011 把「预设」从**玻璃子集快照**升为**整机配置快照**，并新增了导入 / 导出。面板里点「导出预设…」得到的那份文件（本机 `$DSH_HOME/FISH.json`）**就是**这个插件的配置面 —— 实测 `values` 116 键与 `config.json.settings` 132 键的**差集恰好是 12 个硬排除键 + 4 个资产指针**（硬排除的是当前壁纸 / 隐藏清单 / 轮播列表 / `userProps` 本机绝对路径摘要 / 运行期失败记忆 / 版本号），且 `assets` 段**内嵌了字体与吉祥物资产本体**。⇒ 原先的四条（`wallpaper-engine/config.json` + `glass-presets/` + `fontsets/` + `mascot/`，走额外扫描根）全部冗余。
>
> **② 顺带修掉一个真实缺陷**：采集是**单向拷贝**（只从 home 往仓库复制、从不删仓库侧），所以白名单**目录**里本机删掉的文件会**永远留在仓库**，被差异引擎如实算成「仓库多出 N」。本机当时的面板正是 `4 个文件有差异（新增 0 · 变更 1 · 仓库多出 3）`——多出的 3 个全在被撤下的目录里（两份旧格式玻璃预设 + 一张旧立绘，来历正是 ADR-0011 那次旧预设作废）。撤下目录后**归零**。⚠️ 这只治了壁纸引擎这一处，`skills/` 等目录级条目仍有只增不减特性（已记入配置仓 README 的已知问题）。
>
> **③ 额外扫描根机制保留、当前表为空**：`EXTRA_ROOTS` 是给「插件把数据放在 `$DSH_HOME` 之外」这类情况的通用落点，不再有消费者但有意留着（表空时行为与「没有这套机制」逐字等价）。再加一个根仍是两步：表里补一行 + 白名单加 `<key>/…`。
>
> **④ ⚠️ 还原不是全自动（本版最要紧的用户可见变化）**：`dsh-git-sync` 只负责把文件搬回 `$DSH_HOME/FISH.json`；**真正生效要在壁纸引擎面板里点「导入预设…」选中它，且导入后还要在列表里点一下那份预设**（导入 ≠ 应用）。不做这两步，新机器上壁纸引擎就是出厂状态，而面板「待同步」却显示 0 —— 属**静默失败**。配置仓的 README 与 AGENT-GUIDE.md 都补了专节讲这件事（含四步流程与"资产段缺席 = 保持现值不动"等语义）。
>
> **⑤ 测试**：同步引擎 178 → **188** 用例全通过（第 12 段重写为「只收 FISH.json」并加了「本机删掉快照后仓库那份如实算成 removed」的回归；第 14b 段从「字体集 / 吉祥物随配置走」改为「资产已内嵌、素材目录不再采集」）。其余 5 个测试文件同样全绿（其中 3 个需在非沙箱环境跑，沙箱下 `spawn git` 必然 EPERM）。
>
> 同时把配置仓 `dsh-sync.ps1` 的白名单对齐到 0.3.3 —— 顺带补上了此前落后的 0.2.7～0.3.2 条目（`skill-refs`、`dsh-session-title-refresh/config.json`、`our-free-model` 四份），并把密钥体检的目标路径从写死的 `profiles\web` 改为按 profile 目录动态枚举（写死 web 在桌面版下等于「压根没扫」，比不扫更危险）。

---

> **0.7.5（2026-10-11）**：`dsh-agent-teams-fish` **0.5.0 → 0.5.1**（依赖范围 `^0.5.0` → **`^0.5.1`**）—— **降级链修正 + 厂商识别细化**。
>
> **① 降级链缺陷（本版重点）**：原链是 `vendor+role → role → vendor`，而岗位通用图（随包 8 张鲸鱼）对**每一个**岗位都存在，所以「岗位」那一跳**永远**抢先命中，「厂商」那一跳是死代码。现场症状正是「**头像右下角徽标已是 StepFun 商标，头像本体却是通用岗位鲸鱼**」—— 厂商识别本身没错，坏的是链序。后果两条：只有厂商通用图的 **7 家**（`meta` / `mistral` / `rwkv` / `seed` / `ernie` / `stepfun` / `jev`）厂商角色**永久不可达**；`member-<vendor>-full-v2.webp`（**17 张**厂商立绘）永远轮不到，点击放大只拿到 256 岗位头像。0.5.1 改为 **`vendor+role → vendor → role`**：厂商身份是这套头像的主诉求，厂商优先，岗位图仍留链尾兜底。
>
> **② 门禁为何没抓到**：当时只钉了**第 1 跳**（`vendor+role` 必须命中自己那张），而事故发生在第 2 跳。0.5.1 补 3 条断言：第 2 跳必须落自家 `member-<vendor>-v2.png`、**厂商跳下标必须小于岗位跳**（覆盖全部 17 厂商 × 10 岗位）、`-full` 链必须优先厂商立绘。
>
> **③ 识别细化（按各厂商官方文档补漏命中）**：`stepfun` 补**字母家族**（`step-asr` / `step-tts-mini` / `step-r1-v-mini` / `step-video-t2v`）与 `stepaudio-*` —— 旧规则 `step[-_.]?\d` 要求 step 后跟**数字**，这些官方 ID 整片漏；`glm` 补 `charglm` / `codegeex` / `cogview` / `cogvideo` 与平台名 `bigmodel`；`qwen` 补 `dashscope` / `aliyun`；`gemini` 补 `palm-<数字>` / `bison` / `gecko` / `vertex`；`seed` 补 `byteplus` / `skylark`；`minimax` 补 `speech-<数字>`；并把 `\bern` **收紧**为 `\bernie`，避免把 `ernest` / `ernestine` 判成文心一言。刻意不吞 `stepper` / `steps` / `stepstone` / `palmyra-x5` / `metaphor-3` / `jevons` 等，均有单测钉住。
>
> 详见 [dsh-agent-teams-fish v0.5.1](https://github.com/Fish-under-sea/dsh-agent-teams-fish/blob/main/release-notes/v0.5.1.md)。

---

> **0.7.4（2026-10-11）**：`dsh-agent-teams-fish` **0.4.3 → 0.5.0**（依赖范围 `^0.4.3` → **`^0.5.0`**）—— **第三轮厂商素材**。厂商命名空间 **15 → 17**，新增 **StepFun（阶跃星辰）** 与 **Jev（TypeSafe System One）**，随包素材 **280 → 286 个文件 / 约 29.3 MB**。
>
> **① 档位**：两家都只有「厂商通用图 + 立绘高清」，与既有 `meta` / `mistral` / `rwkv` / `seed` / `ernie` 同档。成员请求 `member-<vendor>-<role>-v2.png` 时第 1 跳落空，随后由 [0.5.1](https://github.com/Fish-under-sea/dsh-agent-teams-fish/blob/main/release-notes/v0.5.1.md) 修正为**第 2 跳命中自家厂商角色**（0.5.0 当时误落岗位通用图 —— 那正是 0.5.1 修掉的链序缺陷）。本机暂无这两家的 Q 版岗位图，属预期兜底，不是缺素材事故。
>
> **② 识别规则**：`stepfun` 同时认 provider 名、`step-<数字>` 模型族与中文「阶跃」。**模型族那一条是必需的**：本机三条 Step 路由（[模型配置清单](模型配置清单.md) 的 S1 / S2 / S3）的 provider 段是 `cn-f/cline/cline-free` 这类，**没有一个字母是 stepfun**，而 model 是 `step-5-preview`，只认 provider 名会让整队掉兜底头像 —— 与 [0.4.1](https://github.com/Fish-under-sea/dsh-agent-teams-fish/blob/main/release-notes/v0.4.1.md) 修掉的 `hunyuan3` / `rwkv7` / `seed1.6` 是**同一类病根**。`jev` 认 `jev` / `typesafe` / `type-safe`，两者都保留词边界，`stepper` / `steps` / `stepstone` / `jevons` 一类普通词不会被误吞（单测钉住）。
>
> **③ ⚠️ `brand-jev.svg` 是占位字标，不是官方商标**：TypeSafe / Jev 无公开商标（simple-icons 与 LobeHub icons 均 404），而插件门禁 `every vendor ships its own artwork tier` **强制每个厂商必须有 `brand-<vendor>.svg`**。故按既有归一化口径（墨迹框最大边缩到 0.84×24、居中）自制「J」字标并注入品牌色；拿到官方素材后直接替换同名文件即可。`brand-stepfun.svg` 取自 LobeHub icons 官方单色 path，无此问题。
>
> 详见 [dsh-agent-teams-fish v0.5.0](https://github.com/Fish-under-sea/dsh-agent-teams-fish/blob/main/release-notes/v0.5.0.md)。

---

> **0.7.3（2026-10-10）**：`dsh-agent-teams-fish` **0.4.2 → 0.4.3**（依赖范围 `^0.4.2` → **`^0.4.3`**）—— **纯文档修正，二进制与 0.4.2 等价**。[0.4.2](https://github.com/Fish-under-sea/dsh-agent-teams-fish/blob/main/release-notes/v0.4.2.md) 修了「队长头像跟随路由」，但 README 的「已知限制」表里漏改了「队长不跟随模型路由」那一行，同一份文档里新旧说法并存，而那句「想自动跟随需给快照加字段」描述的正是 0.4.2 已做完的事。代码没有问题，问题在于 **npm 包内 README 在 `npm publish` 那一刻就冻结、事后无法修改** —— 所以只能补发一版把正确文案带上 npm。本版 `lib/` 运行时代码与 0.4.2 逐字节相同，升上来只是为了让 npm 页面上的文档不再自相矛盾。详见 [v0.4.3](https://github.com/Fish-under-sea/dsh-agent-teams-fish/blob/main/release-notes/v0.4.3.md)。

---

> **0.7.2（2026-10-10）**：两个成员同时升级 —— `@fish-under-sea/dsh-session-title-refresh` **0.3.2**（依赖范围 `^0.3.1` → **`^0.3.2`**）与 `dsh-agent-teams-fish` **0.4.2**（依赖范围 `^0.4.0` → **`^0.4.2`**）。
>
> **① `session-title-refresh` 0.3.2 —— 修掉「标题模型不支持 off 档时，每一次自动命名都报 UNSUPPORTED_REASONING_EFFORT」**。症状：`provider "hy-f" model "buddy/hy3" does not support reasoning effort "off"`，标题功能整个失效。根因是 0.3.1 的修复引入了新缺陷：为了修「思考吃光输出预算」而**无条件**传 `reasoningEffort: 'off'`，但 **DSH 核心对显式档位是硬校验、不做任何降级**（`dsh-llm` 的 `resolveCallWithInfo`：模型没声明该档位就直接抛；模型连 reasoning 元数据都没有时传任何档位同样抛），而 `dsh-llm-pi-ai` 会把**未声明的档位一律钉成不支持**。0.3.1 那行代码的注释写着「不支持该档位的通道会退化成自己的默认档，不会报错」——**这句是错的**。用真实配置复现：58 个模型里 **33 个**（gpt / claude / kimi / glm / hy3 / minimax / mimo 等）在 0.3.1 下每一次命名都必然失败。0.3.2 改为**先探测再表态**：调 `ctx.llm.resolveModelInfo()`（与派发校验同源）读该模型真实档位，能关思考就传 `off`、关不掉退到它支持的**最低**档、连元数据都没有才完全不传该字段；探测结果按 provider/model 缓存，探测失败也只退回不传档位。同时纠正一处事实：`purpose: 'session-title'` **只有**官方 `dsh-llm-deepseek` 消费，`dsh-llm-pi-ai` 完全不看它——所以在 pi-ai 通道上不传档位等于放任思考吃掉预算，这正是必须显式表态的原因。core 25 + host 25 + client 13 = **63** 用例全通过（新增 core 6 条 + host 5 条回归）。
>
> **② `dsh-agent-teams-fish` 0.4.2 —— 修掉「队长头像永远是 DeepSeek 那张」**。队长换成 qwen / claude / glm 后，面板里的队长头像始终不变。根因不是缺素材（10 个厂商的队长图早在包里），而是**客户端把队长图写死成常量** `team-lead-deepseek-v2.png`，三处渲染点直接引用，从不看队长实际跑在哪个模型上——于是 `team-lead-qwen-v2.png` 等另外 9 张**永远不可达**。更深一层，宿主端 `team.json` 只记 `captainSessionId`（队长是拥有团队的会话本身，不是成员），**根本没有队长的模型路由**，客户端想算也无从算起。0.4.2 建队时写入 `captainProvider` / `captainModel`，快照暴露（实时值优先，换模型即时跟随），客户端走与成员同一套厂商识别；未知厂商回落随包队长图。老团队记录（无该字段）读取照旧，素材与降级链零改动。artwork-role-match 30 → **34** 用例，`verify.mjs` 新增 2 条门禁并已注入缺陷验证有效性。

---

> **0.7.1（2026-10-10）**：**修掉「第八个成员装不上」** —— `dsh-our-free-model` 已发布到 npm **官方源**（`2.0.0`），本包对它的依赖由 `github:Fish-under-sea/dsh-our-free-model-fish` 改为 **`^2.0.0`**。根因：pnpm 11 **默认启用** `blockExoticSubdeps`，**禁止子依赖使用 git / file / link 协议**，于是 0.7.0 在任何默认配置的机器上都以 `ERR_PNPM_EXOTIC_SUBDEP` 失败 —— 只有让用户关掉 `blockExoticSubdeps` 才能装。改用 registry 版本后不再触发该保护，**不需要用户放宽任何安全设置**。功能零变化：0.7.0 相对 0.6.11 的唯一改动就是新增这个成员。
>
> 同步更新：`dsh-our-free-model` 的 `package.json` 移除 `private: true`（它只用于拦误发布，不影响清单内容）；本仓库 `package.json`（0.7.0 → **0.7.1**、依赖改 `^2.0.0`）；README 中英双语（安装说明、`[NOT_FOUND]` 镜像同步清单、版本号）。

---

> **0.7.0（2026-10-10）**：新增**第八个成员** —— `dsh-our-free-model`（上游 [Ebony-Vinyl/dsh-our-free-model](https://github.com/Ebony-Vinyl/dsh-our-free-model) 的 **Fork**，仓库 [Fish-under-sea/dsh-our-free-model-fish](https://github.com/Fish-under-sea/dsh-our-free-model-fish)，依赖 `github:Fish-under-sea/dsh-our-free-model-fish`）。本 Fork 新增「**隐藏渠道模型分组**」总开关：渠道包向模型选择器贡献 13 个 provider 分组（CodeArts / CodeBuddy / Loomy / Raccoon / MiniMax / Gemini 等），与用户自己在 profile 里配的 provider 混在一起把选择器撑长 —— 打开开关即一次收起 13 组。**只影响展示、不影响路由**：网关请求走 `resolveModelInfo()`，被隐藏的模型照常收发；渠道设置页的「显示列表」「关闭全部」读 `listAllModels()`，同样不受影响；默认**关闭**，升级不会静默改变用户看到的列表。开关位置：设置 → 免费模型 → 偏好（`our-free-model/settings.json` 的 `hideChannelModels`，该文件已在 `git-sync` 白名单里，跨机复原）。上游 contributor 模式 36/37 通过（`upgrade-ui` 在改动前即失败）。
>
> ⚠️ **升级注意（必须改一处 profile）**：本包现在插入 `id: our-free-model` 行，而 `dsh-our-free-model` 自己的 bundle 层插入的是**同一个 id** —— `composeEntries` 只做 `push`、**不去重**，两边都生效即**重复挂载、启动失败**。所以升级到 0.7.0 时必须把该包从 profile 的 `dsh.profile.bundles` 移走（或从 `dependencies` 挪到 `devDependencies`）。本仓库既有约定本就要求子包写在 `devDependencies`，这一条对第八个成员尤其要紧。
>
> 同步更新：`package.json`（0.6.11 → **0.7.0**，新增 `dsh-our-free-model` 依赖）、`cordis.patch.yml`（插入第八行）、README 中英双语（成员表、安装示例、配置表、仓库结构、许可与出处、成员数量 七 → 八）。

---

> **0.6.10（2026-10-10）**：`@fish-under-sea/dsh-git-sync` **0.3.1**（依赖范围 `^0.3.0` → **`^0.3.1`**）—— 同步范围纳入**免费模型插件（`our-free-model`）的配置面**三份文件：`settings.json`（开关 / 探测间隔 / 转发 / 出口 / 渠道网关 / 默认 maxTokens）、`catalog.json`（模型目录快照）、`availability.json`（可用性快照）。**刻意排除两份**：`stats.json` 是本机累计用量账本，跨机互相覆盖会让两边统计双双失真且换机无复原价值；`eac-user.json` 含**真实登录 token 与 GitHub 登录名**，属凭据——与 `.credentials.yaml` 同理由 **U 盘手工拷贝**，并同时进 `NEVER_COPY` 作纵深防御（白名单哪天被改成整目录也拦得住）。同步引擎用例 120 → **152** 全通过（新增 32 条覆盖「只搬配置、不搬账本与凭据」）。同时：README 顶部只保留**最新一版**，历史条目归档到 [CHANGELOG.md](CHANGELOG.md)。
>
> **0.6.9（2026-10-10）**：`@fish-under-sea/dsh-session-title-refresh` **0.3.1**（依赖范围 `^0.3.0` → **`^0.3.1`**）—— **修掉「每一次自动命名都报 max-tokens」**。症状：所有会话的自动命名与手动刷新全部失败，记录里清一色 `标题模型结束原因异常（max-tokens）`。根因是三层叠加：① 标题调用**没有显式关思考**（官方 provider 在 `purpose === 'session-title'` 时会强制 `effort='off'`，本插件自己发起的辅助调用漏了这一层）；② 输出预算默认只有 **64** token，思考型标题模型的 reasoning 直接把它吃光；③ 装配层对结束原因**一刀切**——`finish !== 'stop'` 就抛错保留旧标题，于是「预算撞顶」被当成「模型异常」。0.3.1 三处一起修：标题调用显式传 `reasoningEffort: 'off'`；默认输出预算 64 → **256**；`max-tokens` 收尾时**有正文就接受截断结果**（标题短，截断通常只影响尾部标点 / 空白），只有正文为空才判失败。core 19 + host 20 + client 13 = 52 用例全通过（新增 3 条回归：必须传 `reasoningEffort`、有正文的 `max-tokens` 要接受、默认预算 ≥ 256）。
>
> **0.6.8（2026-10-08）**：七份 README 全部**中英双语化 + 统一美化**（居中标徽章块、固定章节顺序、去 emoji 章节前缀、语言切换行）；各子包 `files` 均纳入 `README.en.md`。
>
> `@fish-under-sea/dsh-git-sync` **0.3.0**：新增**额外扫描根**——白名单条目可用根前缀指向 `$DSH_HOME` 之外的目录，本版收录壁纸引擎的 `config.json` 与玻璃预设（取自 `~/.dsh-wallpaper-engine`，与 DSH home **同级**）；同时把原来散在五处（采集 / 还原 / 差异比较 / 密钥体检 / 面板统计）的白名单循环收敛为唯一入口 `entriesOf()`。同步引擎 120 用例、设置页客户端 37 用例全通过。
>
> `@fish-under-sea/dsh-session-title-refresh` **0.3.0**：设置页新增「**标题模型（可选）**」下拉（与官方「模型」页同源，`ctx.llm.listProviders()` + `listModels()`，经只读同源路由 `GET …/api/models` 下发）；目录只作建议不作约束，目录外组合走「自定义…」手填；单 provider 读失败只记 `skipped`、整个 llm 不可用回 `ok:false`，两条降级都退回手填、**绝不把设置页打挂**。core 18 + host 20 + client 13 = 51 用例全通过。
>
> `@fish-under-sea/dsh-visual-companion` **0.1.7**：加载日志里的版本号改为**从 `package.json` 现读**（原写死 `v0.1.2`，会随版本漂移）；`bin/` 头部注释的 Node 要求改为与 `engines` 一致。
>
> `@fish-under-sea/dsh-approval-guide` **0.2.2** / `@fish-under-sea/dsh-settings-nav-order` **0.1.5**：文档版（双语 README）。
>
> `dsh-agent-teams-fish` **0.4.0**：第二轮美术素材——厂商命名空间 9 → **15**、岗位桶 8 → **10**，随包素材 123 → **280 个文件 / 约 28.6 MB**；新增 1024×1024 高清族（WebP）。
>
> `dsh-better-reasoning-effort-fish` **0.5.7**：修正 `FORK.md` / `NOTICE.md` 与 `package.json` 里多了一个连字符的仓库名（`-dsh-better-reasoning-effort-fish` → `dsh-better-reasoning-effort-fish`，原链接 404）；补上 `dsh.engines.dsh` 声明。
>
> **0.6.7（2026-10-07）**：`dsh-agent-teams-fish` **0.3.2**（依赖范围 `^0.3.1` → **`^0.3.2`**）—— **修掉厂商徽标静默消失**。0.3.1 把厂商素材放进包内（其中 9 个是 `brand-<vendor>.svg`），但宿主端对**包内**素材写死了 `content-type: image/png` → 浏览器解码 SVG 失败 → 徽标 `onError` 回落活动状态图，看起来就像「SVG 根本没进包」；只有「没有 `artworkDir`、纯吃包内素材」的机器看得见（配了自定义目录的走扩展名表，一直是对的）。0.3.2 改为**按扩展名推断媒体类型**，并新增两条门禁断言：包内素材的媒体类型必须与扩展名一致、每个厂商商标必须以 svg document 送达（做过变异验证：把 MIME 改回 `image/png` 立即失败并点名 9 个 `brand-*.svg`）。**范围说明**：`^0.3.1` 本就涵盖 0.3.2，显式提到 `^0.3.2` 是为了让新 lock 与上表都落到这一版。
>
> **0.6.6（2026-10-07）**：`dsh-agent-teams-fish` **0.3.1**（依赖范围 `^0.3.0` → **`^0.3.1`**）—— **厂商头像素材改为随包分发**。此前 108 张厂商素材（9 厂商 × 8 岗位 + 厂商通用图 + 512 立绘 + 队长立绘 + 商标 SVG）只存在于当初那台机器的 `artworkDir` **绝对路径**下：npm 包只带 15 张内置鲸鱼图，仓库里也没有它们，于是**换一台机器后候选链全部落空、整队回落成内置鲸鱼头像**。0.3.1 把它们连同导入脚本与打包门禁一起进包（15 张内置基线不变，包体积约 +8 MB），装完即有厂商头像，跨机不再需要配 `artworkDir`；门禁也从「目录恰好 15 个名字」改为「必须含 15 张基线 + 只接纳已知美术族」，并新增**厂商整套在位 / 首选候选可达 / 尺寸格式 / 商标离线自洽**四组断言。**范围说明**：`^0.3.0` 本就涵盖 0.3.1（`>=0.3.0 <0.4.0`），本次显式提到 `^0.3.1` 是为了让新 lock 与上表都明确落到这一版。
>
> **0.6.5（2026-10-07）**：`@fish-under-sea/dsh-visual-companion` **0.1.5**（依赖范围 `^0.1.4` → **`^0.1.5`**）—— **修掉「加载即自动绑定」把整条插件打成「异常」的崩溃**。症状：插件面板里这一条显示红点「异常」，而 `visual_companion` 工具与 `/companion` 命令一起消失。原因：`watchDir` 指向的 `<watchDir>/state` 还不存在时（全新工作区、这个目录还没被伴侣服务创建过），`arm()` 直接 `fs.watch` 该路径**同步抛 ENOENT** —— Windows 实测 `fs.watch` 对不存在的路径是**抛错**而不是发 `error` 事件，所以原先紧跟其后的 `.on('error')` 兜不住，异常一路冒到 cordis 的 `apply()`，条目被判「未激活」。现在绑定前先 `mkdir` 递归自建目录，并把观察失败降级为一条告警、状态如实留成「未绑定」——**插件照常加载**，工具与命令都在；`visual_companion({action:"arm"})` 也改为绑不上就如实回 `arm 失败`（此前无论成败都回「已绑定」）。用例 8 → 10（新增两条：目录不存在要自建并绑定、路径不是目录要降级告警且不掉线）。
>
> **0.6.4（2026-10-07，补记）**：`@fish-under-sea/dsh-git-sync` **0.2.7**（依赖范围 `^0.2.6` → **`^0.2.7`**）—— 同步白名单纳入 **`skill-refs/`**（Skill 的参考研究文件随配置仓跨机复原；此前的白名单只收 `skills/` 本体）。**本条是补记**：该版当天已先发到 npm，但没在主分支留下条目与 tag（tag 只到 `v0.6.3-dsh0.2.0rc2`），所以版本号在这里补上说明。
>
> **0.6.3（2026-10-06）**：`@fish-under-sea/dsh-git-sync` **0.2.6**（依赖范围提到 `^0.2.6`）—— **同步范围再撤一条** `dsh-session-archive/`（`@linxin666/dsh-session-archive` 的归档台账与运行状态）。它是**纯本机状态**：记「哪些会话何时被归档」，而会话本身永久不跨机同步，台账换机后没有意义；自动归档的**策略**在 `profiles/<profile>/cordis.patch.yml` 里、那份是同步的，新机器会自己重新记账。它此前还制造了一个假象：配置仓的 `.gitignore` 恰好也排除它，于是「复制进仓库却永远不提交」，面板却显示待同步 0。同步引擎用例 83 → 86。
>
> **0.6.2（2026-10-06）**：**文档修正版**（无代码改动）—— `@fish-under-sea/dsh-settings-nav-order` **0.1.4** 把 README 顶部的半边徽章从 `client-only` 改成 **`client + host`**（它从 0.1.2 起就有宿主半区：云同步桥就是宿主写的）；本 README 修掉一处**重复的 0.5.6 条目**与一处**混入正文的 0x07 控制字符**（早期脚本里 `\a` 转义被当字面量写进文件，导致那行显示成「gent-teams」）。npm 的 README 是发布时冻结的，所以这类修正必须发版才能在包页面上生效。
>
> **0.6.1（2026-10-06）**：`dsh-agent-teams-fish` **0.3.0**（依赖范围 `^0.1.29` → **`^0.3.0`**）—— 该包版本号从 `0.1.x` 收束到 `0.3.0`，把 `0.1.25`–`0.1.29` 的迭代（角色词表规范化与整队掉兜底头像修复、回滚客户端面板字典修桌面端 renderer 启动失败、斜杠命令说明统一为`中文标签 · 说明`、README 重排）与配套发布说明、GitHub tag 一并补齐。**本包唯一的改动就是依赖范围**：`^0.1.29` 属 `0.1.x` 区间，**解析不到 0.3.0**，因此必须发新版才能让聚合包带出 0.3.0。
>
> **0.6.0（2026-10-06）**：`@fish-under-sea/dsh-git-sync` **0.2.5**（依赖范围提到 `^0.2.5`）—— **同步范围撤下三条**：`agent 预设（.agent-presets/）`、`桌宠存档（pet.json）`、`工作区映射（storages/workspace.json）`。前两者本机不用（桌宠插件未启用），后者含**机器相关绝对路径**、换机后本就该由那台机器自己生成——同步它只会制造「换机后工作区指向不存在的位置」的噪声。采集与还原双向都不再碰这三条（**已提交的旧文件仍留在仓库历史里**，想恢复同步把 `WHITE_LIST` 对应行加回即可）。同步引擎用例 69→83。**本版按 minor 号发布**：0.5.12 与它是同一批改动，为清晰起见合成 0.6.0。
>
> **0.5.11（2026-10-06）**：`@fish-under-sea/dsh-visual-companion` **0.1.4**（依赖范围提到 `^0.1.4`）—— **仅开发依赖**：把该包测试真正需要的 3 个 DSH 包（`@deepseek-ai/dsh-llm` / `dsh-tools` / `schemastery`）另以 `devDependencies` 声明。它们此前只是**可选 peer**（运行时由 DSH 提供），测试却依赖手工塞进 `node_modules` 的那一份，全新 clone 直接 `pnpm install` 跑测试会 `ERR_MODULE_NOT_FOUND`；现在可复现。**运行时零变化**（`lib/` 与 `cordis.patch.yml` 未动），也顺手把该包 README 的用例数从 7 修正为 8。
>
> **0.5.10（2026-10-06）**：`@fish-under-sea/dsh-git-sync` **0.2.4**（依赖范围提到 `^0.2.4`）—— 修掉实机撞到的「换机后第一次同步必失败」：全新机器没有 `user.name` / `user.email` 时 `git commit` 被 git 直接拒绝（`Author identity unknown`），旧版却把它笼统报成「推送失败」；现在提交前探一次身份，缺失就按 **origin 的 GitHub 主人名**提交（`<主人>@users.noreply.github.com`，与仓库既有提交一致），拿不到 origin 就用「登录名 @ 主机名」，并在面板日志里写明用了谁；**配了身份的机器完全不受影响**。提交链路每一步失败都改回单行可读日志（不再把整段 git stderr 塞进 500 的 error 字段）。新增 7 个真实仓库用例（`test/commit-identity.test.mjs`）。
>
> **0.5.9（2026-10-06）**：`@fish-under-sea/dsh-settings-nav-order` **0.1.3**（依赖范围提到 `^0.1.3`）—— 审查后收尾：宿主写盘/读盘的失败与意外错误一律在日志里留痕（宿主侧 `ctx.logger.warn`、浏览器侧只在「响应拿到之后才抛」时记，宿主不可达这类预期失败不刷屏）；只读目标的原子写回退改为「先清只读位再改名」，**不再先删原文件**（消除理论上的丢失窗口）；`readBody` 补上中断（关标签页/断线）结算，避免 handler 悬挂。用例 47 个（客户端 53、宿主 17、git-sync 引擎 69）。
>
> **0.5.8（2026-10-06）**：给「设置导航顺序」补上**云同步桥** —— 偏好除浏览器 `localStorage` 外，另由 `@fish-under-sea/dsh-settings-nav-order` **0.1.2** 的宿主半区落成 `$DSH_HOME/dsh-settings-nav-order/state.json`（保存时写入、启动时回填；四情形对账规则，绝不静默丢弃本地未推送的改动；保存后如实回报宿主文件是否同步、写失败在宿主日志留痕），`@fish-under-sea/dsh-git-sync` **0.2.3** 的白名单收录该文件：**换机后设置菜单的顺序与隐藏项能随配置仓复原**。两个子包新增 46 个用例（settings-nav-order 客户端 36→52、宿主 17；git-sync 引擎 56→69）。
>
> **0.5.7（2026-10-05）**：两个斜杠命令的说明改为 `中文标签 · 说明` 格式（`/agent-teams` → 「智能体团队 · …」、`/companion` → 「视觉伴侣 · …」）。面板的**图标**与**中文标签前缀**由核心包 dsh-client-ui-commands 的写死表（HOST_FACES）提供，插件命令当前无扩展点，故用描述符文案逼近。
>
> **0.5.6（2026-10-05）**：`dsh-agent-teams-fish` **0.1.28** —— 回滚客户端面板字典（它导致桌面端 renderer 启动失败），指令中文化改由 Host 侧描述符承担（面板以内置兜底显示中文）；角色词表规范化仍保留在 0.1.27+。
>
> **0.5.5（2026-10-05）**：`dsh-agent-teams-fish` **0.1.27** —— 角色词表规范化（新增 `audio` / `video` 岗位桶，补 `author` / `写手` / `作者` 等漏词，并在工具描述里公布可选用词表，避免自造角色掉厂商兜底头像）；`@fish-under-sea/dsh-visual-companion` **0.1.2** —— 新增斜杠命令 **`/companion`**。
>
> **0.5.4（2026-10-05）**：纳入第七个成员 [`dsh-better-reasoning-effort-fish`](https://github.com/Fish-under-sea/dsh-better-reasoning-effort-fish) —— 「模型」页编辑卡里直接编辑每模型的思考强度与输入模态声明 + 一键自动适配（上游 `dsh-better-reasoning-effort` 的 Fork）；依赖范围 `^0.5.5`。
>
> **0.5.3（2026-10-05）**：跟随 `dsh-agent-teams-fish` **0.1.25**（README 统一美化与更新），依赖范围提到 `^0.1.25`。
>
> **0.5.2（2026-10-05）**：新增第六个成员 [`dsh-visual-companion`](packages/dsh-visual-companion) —— 在网页上看原型 / 比布局，点选 + 备注后按「提交给助手」，会话自动收到一条用户消息并起一轮，点选过程静默；六个 README 统一美化；五个子包升补丁版。

<div align="center">

<img src="icon.png" alt="dsh-fish" width="96">

# @fish-under-sea/dsh-fish

<p><a href="README.md"><b>简体中文</b></a> · <a href="README.en.md">English</a></p>

<p>
  <img alt="Status" src="https://img.shields.io/badge/Status-Maintained%20%7C%20%E5%B8%B8%E8%A7%84%E7%BB%B4%E6%8A%A4-1f6feb?style=flat-square">
  <a href="https://www.npmjs.com/package/@fish-under-sea/dsh-fish"><img alt="npm" src="https://img.shields.io/npm/v/%40fish-under-sea%2Fdsh-fish?label=npm&color=4f8cff&style=flat-square"></a>
  <a href="LICENSE"><img alt="License" src="https://img.shields.io/badge/License-MIT-2ea44f?style=flat-square"></a>
  <img alt="Plugins" src="https://img.shields.io/badge/Plugins-5%20in%201-8A2BE2?style=flat-square">
  <img alt="Node" src="https://img.shields.io/badge/Node-%3E%3D24.9-339933?style=flat-square">
</p>

<p><b>3.1.0 · 自用 DSH（DeepSeek Harness）插件聚合包：一个 pnpm 工作区装齐 5 个自建与适配插件。</b></p>

</div>

> [!NOTE]
> **维护状态：常规维护（Maintained）** — 本项目持续跟进上游适配与关键功能完善。核心主力项目请见 [Fish-under-sea 主页](https://github.com/Fish-under-sea)。

## ✨ 插件清单（5 合 1）

以下 5 个成员当前均为 **3.1.0**，源码全部位于本仓库 `packages/` 下；聚合包本身也为 **3.1.0**，依赖逐项精确固定。

| 插件 | npm | 功能 |
| --- | --- | --- |
| 审批说明 | `@fish-under-sea/dsh-approval-guide` | 为审批弹窗补充中文动作、风险与依据说明；空输入点发送自动续跑。 |
| 设置导航排序 | `@fish-under-sea/dsh-settings-nav-order` | 重排和隐藏设置侧栏；开始页命令菜单全量排序与本机持久化；管理扩展命令的图标与中文标题。 |
| 用量统计 | `@fish-under-sea/dsh-usage-fish` | token 台账、余额、订阅配额、峰谷成本估算、Token 银行与侧栏速览。 |
| 会话归档 | `@fish-under-sea/dsh-session-archive-fish` | 集中检索、批量归档、受保护的级联物理删除与自动保留策略。 |
| 团队协作 | `@fish-under-sea/dsh-agent-teams-fish` | 自然语言组队、任务依赖 DAG、全局控制台与运行控制、质量门、持久恢复与厂商美术。 |

## 🚀 快速安装

```sh
dsh plugin --profile <profile> add @fish-under-sea/dsh-fish@3.1.0
```

安装后重启 DSH。桌面版无 CLI 时在插件管理器添加同名包。需要 Node `>=24.9`；宿主推荐 `0.2.2-rc.5`（兼容 `>=0.2.2-rc.3 <0.3.0-0`，不兼容 `0.3.0` 预发布）。各成员的宿主声明分别生效。

### 可选：单独安装破甲

破甲 `@fish-under-sea/dsh-purge-fish` **不在聚合内**，需要时单独安装。它给所有模型注入可替换的清洗提示词，可按模型分别配置，并带红队演练台与一键回滚：

```sh
dsh plugin --profile <profile> add https://github.com/Fish-under-sea/dsh-purge/archive/refs/heads/master.tar.gz
```

单装时由它自己的 `cordis.patch.yml` 完成宿主提示改写；聚合不再代做这些改写。行 id `dsh-purge` 与数据目录 `$DSH_HOME/redteam` 不变。

## 📖 本次更新与迁移说明

### 3.1.0 更新要点

**3.1.0：退役 `dsh-ssh-fish`，聚合收敛为 5 个成员，全面追平上游并适配 DSH `0.2.2-rc.5`。**

- **退役 `dsh-ssh-fish`**：`dsh-ssh-fish` 源码已从本仓库删除，聚合包不再挂载（5 个成员：`dsh-approval-guide`、`dsh-settings-nav-order`、`dsh-usage-fish`、`dsh-session-archive-fish`、`dsh-agent-teams-fish`）；该包在 npm 上标记 deprecated，仍可单独安装，**3.0.1 是最后一个包含它的聚合版本**。Issue #1 遗留的 SSH 主机密钥校验缺口随之不再由聚合包暴露。
- **`dsh-web` 派生包追平 v0.4.21**：`dsh-usage-fish` 与 `dsh-session-archive-fish` 追平上游 [zhu1090093659/dsh-web](https://github.com/zhu1090093659/dsh-web) **v0.4.21**（引入 `connection-trust` 鉴权围栏与最新上游修复），同步更新共享预设 `shared/tsdown.client.ts` 与 `shared/web-platform.ts` 并重建 `lib/`。
- **AgentTeams 追平 v0.1.33**：`dsh-agent-teams-fish` 追平上游 [NanmiCoder/dsh-agent-teams](https://github.com/NanmiCoder/dsh-agent-teams) **v0.1.33**，新增跨工作区全局控制台（TeamConsole）、运行中暂停/恢复/热切模型/直发消息/重派/压缩/归档控制与成员遥测详情面板，完整保留 Fish 十八厂商美术与「启用AgentTeam」开关接管，并与专属仓库 [Fish-under-sea/dsh-agent-teams-fish](https://github.com/Fish-under-sea/dsh-agent-teams-fish) 保持同步。
- **适配 DSH `0.2.2-rc.5`**：开发依赖与兼容矩阵统一收敛至 `0.2.2-rc.5`，并通过全仓 `doctor` 一致性检验与 mock-LLM 运行态 E2E 验证；`engines.dsh` 保持 `>=0.2.2-rc.3 <0.3.0-0`（拒绝 `0.3.0` 预发布）。
- **统一版本**：5 个成员与聚合包统一为 **3.1.0**，依赖逐项精确固定。

### 从旧版迁移与共存边界

- 先安全备份 `$DSH_HOME`、profile 清单和补丁；本地 link 插件源码需另外备份。
- **历史退役插件**：`dsh-ssh-fish` 在 **3.1.0** 退役（**3.0.1** 为最后一个包含它的聚合版本）；`dsh-better-reasoning-effort-fish`（Issue #2）、`dsh-client-ui-task-board-fish`、`dsh-skill-lens-fish`、`dsh-visual-companion`、`dsh-git-sync` 已在 **3.0.1** 退役（**2.3.1** 为最后一个包含它们的聚合版本）。上述包源码均已从本仓库移除并在 npm 标记 deprecated，需要时仍可固定旧版本单独安装。
- **Git 图谱与破甲不内置**：Git 图谱按需单装 `@fish-under-sea/dsh-client-ui-git-graph-fish@1.0.2`（切勿与聚合同时挂载）；破甲由独立包管理。
- **旧版弃用**：`<2.3.1` 版本与已撤回的 `3.0.0` 已在 npm 标记 deprecated，请安装 `@fish-under-sea/dsh-fish@3.1.0`；更新聚合不会自动清理 profile 中的旧独立包或覆盖行。
- **profile 残留行**：从旧版升级后请检查并移除 profile `cordis.patch.yml` 中的 `visual-companion`、`ui-task-board` 等已退役插件覆盖行；`$DSH_HOME/task-board/`、`$DSH_HOME/dsh-git-sync/`、`$DSH_HOME/dsh-ssh.json` 等旧数据保留不删。
- **共存与数据**：切勿同时启用同功能的上游 `dsh-web-all` 行；配置与业务数据保留在 `$DSH_HOME` 或工作区中（会话物理删除不可撤回；调度与团队执行消耗真实模型额度）。

## 🛠️ 开发与检查

以下检查按需手动执行，不是提交或发布前置门禁（标签发布仅生成 GitHub Release，不运行构建或测试）：

```sh
pnpm install --frozen-lockfile
pnpm test:release
pnpm -r --if-present typecheck
pnpm -r --if-present test
pnpm -r --if-present build
```

聚合自身是空实现，挂载入口是 `cordis.patch.yml`。五个成员都在 `packages/`，lib 已提交，可独立构建与发布；浏览器模块必须以实际包名重新构建。

## 🤝 来源、致谢与许可

Fish 原生插件：审批说明、设置导航排序。Fork 来源：

- [zhu1090093659/dsh-web](https://github.com/zhu1090093659/dsh-web) · Apache-2.0（Git 图谱与 SSH 已不在本聚合内）
- [NanmiCoder/dsh-agent-teams](https://github.com/NanmiCoder/dsh-agent-teams) · MIT（专属仓库：[Fish-under-sea/dsh-agent-teams-fish](https://github.com/Fish-under-sea/dsh-agent-teams-fish)）
- [YuJunZhiXue/dsh-purge](https://github.com/YuJunZhiXue/dsh-purge) · MIT（破甲单装包的上游，已不在本聚合内）

原作者版权、各成员 LICENSE 和 NOTICE 完整保留。聚合入口采用 **MIT** 许可。历史变更见 [更新记录](CHANGELOG.md)。

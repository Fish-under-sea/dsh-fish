<div align="center">

<img src="icon.png" alt="dsh-fish" width="96">

# @fish-under-sea/dsh-fish

<p><a href="README.md"><b>简体中文</b></a> · <a href="README.en.md">English</a></p>

<p>
  <img alt="Status" src="https://img.shields.io/badge/Status-Maintained%20%7C%20%E5%B8%B8%E8%A7%84%E7%BB%B4%E6%8A%A4-1f6feb?style=flat-square">
  <a href="https://www.npmjs.com/package/@fish-under-sea/dsh-fish"><img alt="npm" src="https://img.shields.io/npm/v/%40fish-under-sea%2Fdsh-fish?label=npm&color=4f8cff&style=flat-square"></a>
  <a href="LICENSE"><img alt="License" src="https://img.shields.io/badge/License-MIT-2ea44f?style=flat-square"></a>
  <img alt="Plugins" src="https://img.shields.io/badge/Plugins-6%20in%201-8A2BE2?style=flat-square">
  <img alt="Node" src="https://img.shields.io/badge/Node-%3E%3D24.9-339933?style=flat-square">
</p>

<p><b>3.0.1 · 自用 DSH（DeepSeek Harness）插件聚合包：一个 pnpm 工作区装齐 6 个自建与适配插件。</b></p>

</div>

> [!NOTE]
> **维护状态：常规维护（Maintained）** — 本项目持续跟进上游适配与关键功能完善。核心主力项目请见 [Fish-under-sea 主页](https://github.com/Fish-under-sea)。

## ✨ 插件清单（6 合 1）

以下 6 个成员当前均为 **3.0.1**，源码全部位于本仓库 `packages/` 下；聚合包本身也为 **3.0.1**，依赖逐项精确固定。

| 插件 | npm | 功能 |
| --- | --- | --- |
| 审批说明 | `@fish-under-sea/dsh-approval-guide` | 为审批弹窗补充中文动作、风险与依据说明；空输入点发送自动续跑。 |
| 设置导航排序 | `@fish-under-sea/dsh-settings-nav-order` | 重排和隐藏设置侧栏；开始页命令菜单全量排序、跨机恢复；管理扩展命令的图标与中文标题。 |
| SSH 运维 | `@fish-under-sea/dsh-ssh-fish` | 主机管理、持久连接池、Web PTY 终端、SFTP、端口转发与集群执行。 |
| 用量统计 | `@fish-under-sea/dsh-usage-fish` | token 台账、余额、订阅配额、峰谷成本估算与侧栏速览。 |
| 会话归档 | `@fish-under-sea/dsh-session-archive-fish` | 集中检索、批量归档、受保护的级联物理删除与自动保留策略。 |
| 团队协作 | `@fish-under-sea/dsh-agent-teams-fish` | 自然语言组队、任务依赖 DAG、信箱通信、质量门与修复轮次、持久恢复与厂商美术。 |

## 🚀 快速安装

```sh
dsh plugin --profile <profile> add @fish-under-sea/dsh-fish@3.0.1
```

安装后重启 DSH。桌面版无 CLI 时在插件管理器添加同名包。需要 Node `>=24.9`；宿主 `>=0.2.2-rc.3` 且不兼容 `0.3.0` 预发布。各成员的宿主声明分别生效。

### 可选：单独安装破甲

破甲 `@fish-under-sea/dsh-purge-fish` **不在聚合内**，需要时单独安装。它给所有模型注入可替换的清洗提示词，可按模型分别配置，并带红队演练台与一键回滚：

```sh
dsh plugin --profile <profile> add https://github.com/Fish-under-sea/dsh-purge/archive/refs/heads/master.tar.gz
```

单装时由它自己的 `cordis.patch.yml` 完成宿主提示改写；聚合不再代做这些改写。行 id `dsh-purge` 与数据目录 `$DSH_HOME/redteam` 不变。

## 📖 本次更新与迁移说明

### 3.0.1 更新要点

**3.0.1：退役 5 个插件，聚合收敛为 6 个成员（3.0.0 因发布事故撤回）。**

- **退役 5 个插件**：`dsh-better-reasoning-effort-fish`（Issue #2）、`dsh-client-ui-task-board-fish`、`dsh-skill-lens-fish`、`dsh-visual-companion`、`dsh-git-sync` 的源码已从本仓库删除，聚合包不再挂载它们；这 5 个包在 npm 上标记 deprecated，仍可单独安装。
- **聚合收敛为 6 个成员**：审批说明、设置导航排序、SSH 运维、用量统计、会话归档、团队协作；`cordis.patch.yml`、依赖固定、lockfile 与发布契约测试同步收敛。
- **设置导航排序连带清理**：出厂命令去掉已退役的 `companion`（视觉伴侣）；`state.json` 仍落盘，但不再有 Git 同步这条跨机通道（原先由已退役的 `dsh-git-sync` 采集），换机需自行搬运该文件。
- **安全收益**：Issue #1 中「技能中心接口无来源校验」与「Git 同步 `pull` 不跑密钥体检」两项随包退役消失；SSH 主机密钥校验缺口仍在。
- **3.0.0 已撤回**：3.0.0 发布过程中 `dsh-usage-fish` 的 tarball 损坏、版本卡在 registry 暂存队列，`dsh-agent-teams-fish` 上传了损坏产物；聚合包 3.0.0 精确依赖这两个版本，安装即失败。3.0.1 重新发布全部 7 个包，3.0.0 已在 npm 标记 deprecated。
- **统一版本**：6 个成员与聚合包统一为 **3.0.1**，依赖逐项精确固定。
### 从旧版迁移与共存边界

- 先安全备份 `$DSH_HOME`、profile 清单和补丁；本地 link 插件源码需另外备份。
- **5 个插件已在 3.0.1 退役**：思考强度、任务看板、技能中心、视觉伴侣、Git 同步不再随聚合安装，源码已从本仓库删除，npm 上标记 deprecated。需要时仍可单独安装对应 `@fish-under-sea/*` 包（`engines.dsh` 为 0.2.2 线）；**2.3.1 是最后一个包含它们的聚合版本**。
- **Git 图谱与破甲不内置**：Git 图谱按需单装 `@fish-under-sea/dsh-client-ui-git-graph-fish@1.0.2`（切勿与聚合同时挂载）；破甲由独立包管理。
- **旧版弃用**：`<2.3.1` 版本已在 npm 标记 deprecated（2.3.0 有 4 个子包缺 `lib/`），请安装 `@fish-under-sea/dsh-fish@3.0.1`；3.0.0 已撤回；更新聚合不会自动清理 profile 中的旧独立包或覆盖行。
- **profile 残留行**：升级后请从 profile 的 `cordis.patch.yml` 移除 `visual-companion` 与 `ui-task-board` 两行，它们已指向不在聚合内的包；`$DSH_HOME/task-board/` 与 `$DSH_HOME/dsh-git-sync/` 成为孤儿数据，保留不删。
- **共存与数据**：切勿同时启用同功能的上游 `dsh-web-all` 行；配置与业务数据保留在 `$DSH_HOME` 或工作区中（SSH 凭据可能明文保存且**不校验主机密钥**；会话物理删除不可撤回；调度与团队执行消耗真实模型额度）。

## 🛠️ 开发与检查

以下检查按需手动执行，不是提交或发布前置门禁（标签发布仅生成 GitHub Release，不运行构建或测试）：

```sh
pnpm install --frozen-lockfile
pnpm test:release
pnpm -r --if-present typecheck
pnpm -r --if-present test
pnpm -r --if-present build
```

聚合自身是空实现，挂载入口是 `cordis.patch.yml`。六个成员都在 `packages/`，lib 已提交，可独立构建与发布；浏览器模块必须以实际包名重新构建。

## 🤝 来源、致谢与许可

Fish 原生插件：审批说明、设置导航排序。Fork 来源：

- [zhu1090093659/dsh-web](https://github.com/zhu1090093659/dsh-web) · Apache-2.0（Git 图谱已跟随上游退役）
- [NanmiCoder/dsh-agent-teams](https://github.com/NanmiCoder/dsh-agent-teams) · MIT
- [YuJunZhiXue/dsh-purge](https://github.com/YuJunZhiXue/dsh-purge) · MIT（破甲单装包的上游，已不在本聚合内）

原作者版权、各成员 LICENSE 和 NOTICE 完整保留。聚合入口采用 **MIT** 许可。历史变更见 [更新记录](CHANGELOG.md)。

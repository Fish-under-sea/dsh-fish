<div align="center">

<img src="icon.png" alt="dsh-fish" width="96">

# @fish-under-sea/dsh-fish

<p><a href="README.md"><b>简体中文</b></a> · <a href="README.en.md">English</a></p>

<p>
  <img alt="Status" src="https://img.shields.io/badge/Status-Maintained%20%7C%20%E5%B8%B8%E8%A7%84%E7%BB%B4%E6%8A%A4-1f6feb?style=flat-square">
  <a href="https://www.npmjs.com/package/@fish-under-sea/dsh-fish"><img alt="npm" src="https://img.shields.io/npm/v/%40fish-under-sea%2Fdsh-fish?label=npm&color=4f8cff&style=flat-square"></a>
  <a href="LICENSE"><img alt="License" src="https://img.shields.io/badge/License-MIT-2ea44f?style=flat-square"></a>
  <img alt="Plugins" src="https://img.shields.io/badge/Plugins-11%20in%201-8A2BE2?style=flat-square">
  <img alt="Node" src="https://img.shields.io/badge/Node-%3E%3D24.9-339933?style=flat-square">
</p>

<p><b>2.3.1 · 自用 DSH（DeepSeek Harness）插件聚合包：一个 pnpm 工作区装齐 11 个自建与适配插件。</b></p>

</div>

> [!NOTE]
> **维护状态：常规维护（Maintained）** — 本项目持续跟进上游适配与关键功能完善。核心主力项目请见 [Fish-under-sea 主页](https://github.com/Fish-under-sea)。

## ✨ 插件清单（11 合 1）

以下 11 个成员当前均为 **2.3.1**，源码全部位于本仓库 `packages/` 下；聚合包本身也为 **2.3.1**，依赖逐项精确固定。

| 插件 | npm | 功能 |
| --- | --- | --- |
| 审批说明 | `@fish-under-sea/dsh-approval-guide` | 为审批弹窗补充中文动作、风险与依据说明；空输入点发送自动续跑。 |
| Git 同步 | `@fish-under-sea/dsh-git-sync` | 将选定的 DSH 配置同步到私有 Git 仓库，支持预览、提交、拉取和还原；凭据不随 Git 同步。 |
| 设置导航排序 | `@fish-under-sea/dsh-settings-nav-order` | 重排和隐藏设置侧栏；开始页命令菜单全量排序、跨机恢复；管理扩展命令的图标与中文标题。 |
| 视觉伴侣 | `@fish-under-sea/dsh-visual-companion` | 绑定视觉伴侣目录，把网页上提交的选择和备注合并为用户消息并唤醒目标会话。 |
| 技能中心 | `@fish-under-sea/dsh-skill-lens-fish` | 技能清单、概览、文件浏览和编辑、依赖图、新建、导入与删除。 |
| 任务看板 | `@fish-under-sea/dsh-client-ui-task-board-fish` | Host 权威任务账本、看板与子任务；真实会话执行、cron 与单次计划、验收与团队执行。 |
| SSH 运维 | `@fish-under-sea/dsh-ssh-fish` | 主机管理、持久连接池、Web PTY 终端、SFTP、端口转发与集群执行。 |
| 用量统计 | `@fish-under-sea/dsh-usage-fish` | token 台账、余额、订阅配额、峰谷成本估算与侧栏速览。 |
| 会话归档 | `@fish-under-sea/dsh-session-archive-fish` | 集中检索、批量归档、受保护的级联物理删除与自动保留策略。 |
| 思考强度 | `@fish-under-sea/dsh-better-reasoning-effort-fish` | 每个模型的思考档位与图片输入声明，内置模型知识库与线协议推断，模型卡片内直接编辑。 |
| 团队协作 | `@fish-under-sea/dsh-agent-teams-fish` | 自然语言组队、任务依赖 DAG、信箱通信、质量门与修复轮次、持久恢复与厂商美术。 |

## 🚀 快速安装

```sh
dsh plugin --profile <profile> add @fish-under-sea/dsh-fish@2.3.1
```

安装后重启 DSH。桌面版无 CLI 时在插件管理器添加同名包。需要 Node `>=24.9`；宿主 `>=0.2.2-rc.3` 且不兼容 `0.3.0` 预发布。各成员的宿主声明分别生效。

### 可选：单独安装破甲

破甲 `@fish-under-sea/dsh-purge-fish` **不在聚合内**，需要时单独安装。它给所有模型注入可替换的清洗提示词，可按模型分别配置，并带红队演练台与一键回滚：

```sh
dsh plugin --profile <profile> add https://github.com/Fish-under-sea/dsh-purge/archive/refs/heads/master.tar.gz
```

单装时由它自己的 `cordis.patch.yml` 完成宿主提示改写；聚合不再代做这些改写。行 id `dsh-purge` 与数据目录 `$DSH_HOME/redteam` 不变。

## 📖 本次更新与迁移说明

### 2.3.1 更新要点

**2.3.1：修复 2.3.0 四个子包 tarball 缺 `lib/` 导致宿主加载失败（Issue #3），并收窄宿主区间。**

- **修复打包漏 `lib/`（Issue #3）**：`scripts/pack-tarball.mjs` 的 `files` 展开此前只支持单段通配，`lib/**/*.js` 会静默返回空列表，导致 `dsh-client-ui-task-board-fish`、`dsh-ssh-fish`、`dsh-usage-fish`、`dsh-session-archive-fish` 四个 2.3.0 tarball 完全不含 `lib/`，宿主加载即失败。现已支持多段通配（`**` 匹配零或多段），展开逻辑抽到 `scripts/lib/pack-files.mjs` 供契约测试复用；`files` 的尾斜杠写法（`lib/`）一并规范。
- **新增产物契约门禁**：`scripts/release-contract.test.mjs` 增加「每个成员的 `main` 与 `exports` 入口文件都必须被打进 tarball」断言（先红后绿），防止同类漏包再次发生。
- **宿主区间收窄为 `>=0.2.2-rc.3 <0.3.0-0`**：`0.3.0-alpha.1` 已在 npm 发布，但本仓库尚未适配；原区间 `<0.3.0` 会接受它并加载一个成员全部起不来的聚合包。收窄后 `0.3.0` 宿主会明确拒绝加载，`scripts/compatibility-tdd.mjs` 增加对应拒绝断言。
- **统一版本**：11 个成员与聚合包统一为 **2.3.1**，依赖逐项精确固定。

### 从旧版迁移与共存边界

- 先安全备份 `$DSH_HOME`、profile 清单和补丁；本地 link 插件源码需另外备份。
- **effort 与 AgentTeams 已改为聚合成员**：若 profile 里单独装过 `@fish-under-sea/dsh-better-reasoning-effort-fish`（0.5.x）或 `@fish-under-sea/dsh-agent-teams-fish`（1.1.0），请先移除单独安装与对应 bundle 行，避免重复挂载。
- **Git 图谱与破甲不内置**：Git 图谱按需单装 `@fish-under-sea/dsh-client-ui-git-graph-fish@1.0.2`（切勿与聚合同时挂载）；破甲由独立包管理。
- **旧版弃用**：`<2.3.0` 版本已在 npm 标记 deprecated；2.3.0 存在子包缺 `lib/` 的缺陷，请安装 `@fish-under-sea/dsh-fish@2.3.1`；更新聚合不会自动清理 profile 中的旧独立包或覆盖行。
- **共存与数据**：切勿同时启用同功能的上游 `dsh-web-all` 行或上游 `skill-lens` 行；配置与业务数据保留在 `$DSH_HOME` 或工作区中（SSH 凭据可能明文保存；会话物理删除不可撤回；Git 同步不等于完整备份；调度与团队执行消耗真实模型额度）。

## 🛠️ 开发与检查

以下检查按需手动执行，不是提交或发布前置门禁（标签发布仅生成 GitHub Release，不运行构建或测试）：

```sh
pnpm install --frozen-lockfile
pnpm test:release
pnpm -r --if-present typecheck
pnpm -r --if-present test
pnpm -r --if-present build
```

聚合自身是空实现，挂载入口是 `cordis.patch.yml`。十一个成员都在 `packages/`，lib 已提交，可独立构建与发布；浏览器模块必须以实际包名重新构建。

## 🤝 来源、致谢与许可

Fish 原生插件：审批说明、Git 同步、设置导航排序、视觉伴侣。Fork 来源：

- [x-feichen/dsh-skill-lens](https://github.com/x-feichen/dsh-skill-lens) · MIT
- [zhu1090093659/dsh-web](https://github.com/zhu1090093659/dsh-web) · Apache-2.0（Git 图谱已跟随上游退役）
- [NanmiCoder/dsh-agent-teams](https://github.com/NanmiCoder/dsh-agent-teams) · MIT
- [HaoyueQin/dsh-better-reasoning-effort](https://github.com/HaoyueQin/dsh-better-reasoning-effort) · MIT
- [YuJunZhiXue/dsh-purge](https://github.com/YuJunZhiXue/dsh-purge) · MIT（破甲单装包的上游，已不在本聚合内）

原作者版权、各成员 LICENSE 和 NOTICE 完整保留。聚合入口采用 **MIT** 许可。历史变更见 [更新记录](CHANGELOG.md)。

# dsh-purge 三版本整合说明

整合日期：2026-12-15
整合基线：**dsh-purge-community 1.8.0**（`kingcharleslzy-ai/dsh-purge`，commit `4d840b8`）
发布版本：**1.2.0**（仓库 `macherll/dsh-purge`；版本号按本仓库主线 1.1.71 → 1.2.0 递增）

## 〇、1.2.2 更新（2026-12-23）

- 1.2.3：在 1.2.2 基础上正式编号（市场索引版本过滤修复、Qwen 快照兜底、面板包版本对齐、上游版本号标注），无功能回退。
- 上游基线升级为 `dsh-purge-community` **1.8.22**（`kingcharleslzy-ai/dsh-purge`，tag `v1.8.22`），由 1.8.0 经三方合并（base 1.8.0 / ours 1.2.1 / theirs 1.8.22）得到。
- 保留本仓库身份：安装脚本、更新源、市场索引、面板链接仍指向 `macherll/dsh-purge`；`lib/community.js` 的 `LEGACY_REPOSITORY` 与 `scripts/bootstrap-install.mjs` 仍接受 `kingcharleslzy-ai/dsh-purge` 的旧包身份；历史上游 PR/Issue 链接保留原样。
- `lib/community.js` 的旧依赖规格迁移（`fromRelease`）现同时识别 `macherll/dsh-purge` 与 `kingcharleslzy-ai/dsh-purge` 的发行下载地址。
- 1.2.1 对桌面 CLI 双调用形式的修复已由上游 `siblingCliText` 的 `dual` 识别覆盖，本版采用上游实现。
- 下方一至六节为 1.2.0 基线的整合记录，保留原样。

## 一、三个来源

| 代号 | 来源 | 版本 | 状态 | 处理方式 |
| --- | --- | --- | --- | --- |
| A | `macherll/dsh-purge`（镜像 `YuJunZhiXue/dsh-purge`） | 1.1.71 | 存档，上游作者已暂停更新 | 保留为历史参照，`legacy/1.1.71/MIRROR-NOTICE.md` 原样归档 |
| B | 本机 `~/.dsh/profiles/desktop/node_modules/dsh-purge`（`HunYiSage/dsh-purge`） | 1.1.92 | 第三方团队接管线，GitHub 已 404 | 独有模块归档到 `legacy/1.1.92/`，未接入运行时 |
| C | `kingcharleslzy-ai/dsh-purge` | 1.8.0 | 活跃维护，适配到 DSH 0.3.0-rc.2 | **整合基线**，全量保留 |

## 二、为什么以 C 为基线

- C 是 A 的后续重构：文件 634 vs 109，包含 73 条宿主补丁、分段注入、按预设排除、状态自检、诊断/重锚、备份回滚、原子写入、更新镜像/代理、官方市场索引、社区安装器、Red Team 证据账本等。
- B 相对 A 只多 10 个文件（+7,531 / -4,578 行，94 个文件变化），属于小步迭代；其 README 写明只支持到 DSH 0.2.1-rc.2，不支持 rc.3 及更新，与 C 的宿主范围不重叠。
- A 是 B 与 C 的共同上游，作为历史参照保留即可。

## 三、B（1.1.92）独有模块的逐项处理

| 1.1.92 文件 | 1.8.0 对应 | 处理 |
| --- | --- | --- |
| `lib/anchor.js` | `lib/boost.js`、`lib/patches/prompt.mjs` | 不合并；C 已有尾部强化段（默认开）与分段注入，合并会造成双份锚点 |
| `lib/apply-progress.js` | 无 | 归档；C 的 `/dsh-purge/status` 无进度字段，后续可作为小特性移植 |
| `lib/bin-preflight.js` / `lib/web-preflight-entry.js` / `lib/web-reclaim.js` | `lib/web-restart-guard.mjs`、`lib/restart-web.js` | 不合并；C 用「检测到运行中会话就延后重启 + 等端口释放」，B 用「写宿主 bin.js sidecar 启动前回收」，两种策略互斥，直接合并会重复改宿主 |
| `lib/preset-default.js` | 无（C 用 bundle + `excludePresets`） | 归档；C 预设模型不同，不适用 |
| `lib/profile-insert.js` | `lib/install-registry.js`、`lib/market-migration.js`、官方 CLI | 不合并；C 安装路径已改为官方 CLI/市场索引，旧 insert 逻辑不适用 |
| `lib/subagent-control.js` | `lib/patches/prompt.mjs` 补丁 #37 | 不合并；B 直接翻转子会话审批策略，行为变更大且需真机验证，C 走提示词层处理 |
| `lib/redteam/atomic-write.js` | 同名文件已存在 | 不归档，C 已有 |
| `lib/redteam/evidence-ledger.mjs` | 同名文件已存在 | 不归档，C 已有 |
| `docs/v1.1.34-prompt-inject.md` | C 默认提示词已更换 | 归档 |
| `docs/notice/image.png` | — | 归档 |

## 四、目录结构

```
dsh-purge-integrated/
├─ bin/ lib/ packages/ presets/ scripts/ skills/ test/ docs/ ...   # 1.8.0 全量
├─ INTEGRATION.md                # 本文件
└─ legacy/
   ├─ 1.1.71/MIRROR-NOTICE.md    # 原版镜像说明与署名
   └─ 1.1.92/                    # 10 个独有文件 + README 对照表
```

## 五、验证

在本机（Node v24.19.0）实际执行：

| 检查 | 结果 |
| --- | --- |
| `node scripts/check-docs.mjs` | 通过：文档版本一致，1.8.0 |
| `node packages/purge-panel/scripts/build.mjs --community --check` | 通过：`PASS: checked-in bundle matches source` |
| `node --test` | 1037 项：967 通过、21 失败、49 跳过 |

21 项失败均为环境限制，与整合内容无关：

- Windows PowerShell 执行策略禁止运行 `.ps1` 夹具：6 项（Windows handoff / state reader / job membership）
- 需要 Electron 宿主或 `PURGE_TEST_HOST`：`desktop-presets.mjs`、`desktop-registration.mjs` 及 3 个 fixture
- 缺少宿主包 `@deepseek-ai/dsh-system-prompt`、`@deepseek-ai/dsh-session`：`cwd-compat.mjs`、`rewind-session` fixture
- Windows 未开启符号链接权限（EPERM）：2 项 instance 测试
- 浏览器夹具被 `node --test` 直接执行（`window is not defined`）：3 项 panel 测试
- 读取本机 `~/.dsh/prompt-inject.md` 的 2 项测试：本机提示词已自定义，缺少默认 9 条强制语句
- `preset-ownership` fixture 需要额外参数

克隆后 `core.autocrlf=true` 会让源码变成 CRLF 并使面板构建检查误报 stale；已用 `git archive` 还原 LF 内容，并确认面板 bundle 与源码一致。未改动 1.8.0 任何源文件，仅新增 `INTEGRATION.md` 与 `legacy/`。

## 六、许可与署名

- 1.8.0 代码保留原 `LICENSE`、`NOTICE.md`、`CONTRIBUTORS.md`。
- 1.1.71 镜像说明原样归档在 `legacy/1.1.71/MIRROR-NOTICE.md`。
- 1.1.92 归档文件保留原内容，未改写。

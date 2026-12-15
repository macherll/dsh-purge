# legacy/1.1.92

本目录存放本机已安装的 `dsh-purge 1.1.92`（package.json 指向 `HunYiSage/dsh-purge`，该仓库当前 GitHub 返回 404）相对 `1.1.71` 镜像新增的 10 个文件，作为参考归档，**未接入 1.8.0 运行时代码**。

| 文件 | 作用 | 1.8.0 对应实现 |
| --- | --- | --- |
| `lib/anchor.js` | 尾部锚点 section（order 10150）与子会话锚点 context（order 235） | `lib/boost.js`（opt-in 尾部强化段）、`lib/patches/prompt.mjs` 分段注入 |
| `lib/apply-progress.js` | Apply / 还原 / 卸载的内存进度，供 `/dsh-purge/status` 轮询 | 1.8.0 状态接口无进度字段 |
| `lib/bin-preflight.js` | 宿主 `bin.js` 顶部挂回收钩子 | `lib/hide-console.js` 的 sidecar 注入方式；1.8.0 用 `lib/web-restart-guard.mjs` + `lib/restart-web.js` 延后重启 |
| `lib/web-preflight-entry.js` | 启动前回收残留 `dsh web` 进程 | 同上 |
| `lib/web-reclaim.js` | pid 记录、按端口反查、只回收 `dsh web` | 同上 |
| `lib/preset-default.js` | 停用/卸载时清理指向本插件预设的 `selectedDefault` | 1.8.0 预设走 bundle + `excludePresets`，无该清理逻辑 |
| `lib/profile-insert.js` | 用户层 profile `cordis.patch.yml` 本体 insert | 1.8.0 走官方 CLI / 市场索引 / `install-registry.js` |
| `lib/subagent-control.js` | 子会话审批策略翻转为 `ask` 并在 waterfall 放行 | 1.8.0 用补丁 #37 做提示词层处理，原生 delegation 保留 |
| `docs/v1.1.34-prompt-inject.md` | 旧提示词注入说明 | 1.8.0 默认提示词已更换（1.8.0 发行说明） |
| `docs/notice/image.png` | 公示截图 | — |

另外 `lib/redteam/atomic-write.js` 与 `lib/redteam/evidence-ledger.mjs` 虽然也是 1.1.92 新增文件，但 1.8.0 已有同名实现，未归档。

## 1.1.92 相对 1.1.71 的规模

- 文件数 114 vs 109
- 94 个文件变化，+7,531 / -4,578 行
- 删除：`release-notes.md`、`scripts/redteam-setup.sh`、`skills/redteam/unauth-exploit.md`
- 许可证由 MIT 变为 Apache-2.0；README 标注「维护团队接管」
- `package.json`：`dshTarget` 0.2.1-rc.5，README 写明不支持 DSH 0.2.1-rc.3 及更新

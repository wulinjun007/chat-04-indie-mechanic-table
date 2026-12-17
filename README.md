# 机制周期表 · Mechanic Atlas（对话 04）

线上：https://wulinjun007.github.io/chat-04-indie-mechanic-table/

把 36 个抽象游戏机制排成 7 个家族。像翻幻灯片一样挑 1–6 个，实时看到需求覆盖、协同、冲突、玩家可能的抱怨与结构缺口，并导出 Markdown 简报 / JSON。

## 这次重做

- **视觉方向**：参考 `appleslides.com` 的近黑 Bento 画廊、左侧场景导航、玻璃标签栏与大幅视觉缩略图；深色底 + 7 个机制家族色，零外部字体 / 图片 / 脚本请求。
- **图片化与可扫读**：36 个机制全部有原创 24×24 矢量图标；选中态用家族色高亮 + 勾选徽章；化合物可视化用动态关系图（节点 / 协同线 / 未化解冲突线 / 已化解线 / 中心评分）替代纯文字列表。
- **去 AI 味**：首页不再铺「第一性原理 7 问 / 20 个心智模型 / 100 倍放大 / 20 项风险」等模板化长文，改为短句、具体数字、可操作的三步工作流与明确的「需要试玩 / 不适合」边界；原始调研保留在 `report.md`。
- **世界图谱**：19 个 GitHub 项目（星标、许可证、最近提交、适配分、能借什么）按用途筛选；12 个全球设计 / 无障碍 / game jam / 动效资源可直接切换查看。
- **制作参考**：参考了 50 个 GitHub 设计系统、组件库、图标、动效与无障碍项目，清单与落地说明见 [docs/design-references.md](docs/design-references.md)。

## 页面结构

1. **概览**：价值主张、36 节点机制星座图、示例配方「风险与保底」（Pl + Pt + Rn + Sh）。
2. **机制图谱 `#atlas`**：7 个家族列；家族筛选、需求筛选、关键词搜索、随机配方（可复现种子）、4 个标准配方、悬停/聚焦说明栏。
3. **配方工作台 `#studio`**：实时化合物关系图、评分环、10 项需求覆盖、协同 / 冲突 / 抱怨 / 缺口 / 核心循环、配方命名、导出 `.md` / `.json`、复制链接、本机收藏。
4. **世界图谱 `#world`**：GitHub 项目与全球灵感双标签。
5. **验证室 `#lab`**：boardgame.io 500 vs 500 局模拟对比图、15 分钟工作流、使用边界、制作参考。

## 文件

- `index.html` / `styles.css` / `app.js`：手写静态站点（无构建步骤、无运行时依赖）。
- `lib/mech-core.js`：规则核心（36 机制 / 10 需求 / 20 规则 / 4 标准配方；权重与阈值为建议值，规则为编者整理的推断）。
- `docs/design-references.md`：50 个 GitHub 设计参考与落地说明。
- `report.md`：原始调研与验证记录；`iterations/ROUND_LOG.md`：迭代记录。
- `assets/favicon.svg`、`assets/og.png`：站点图标与分享图。
- `trials/`：测试脚本与结果（t1 端到端、t5 可访问性/移动端、t3 规则模拟）。

## 本地预览与测试

```bash
python3 -m http.server 8735
# 另开终端，在仓库根目录：
BASE=http://127.0.0.1:8735/ CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" OUT=trials/t1_result.json node trials/t1_app.mjs
BASE=http://127.0.0.1:8735/ CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" OUT=trials/t5_result.json node trials/t5_page.mjs
```

- t1：36/36（规则核心 + 页面端到端 + 世界图谱 / 图标 / 关系图交互）
- t5：axe WCAG 2.1 AA 0 违规；390px 无横向溢出；0 脚本错误；0 对外请求

## 数据与部署

- GitHub 项目的星标 / 最近提交：GitHub API，2026-12-17 刷新；评分只用于本站筛选，是建议值。
- 部署：GitHub Pages 只读取 `gh-pages` 分支，不使用 Actions；`main` 与 `gh-pages` 同步更新。
- 不包含任何游戏的素材、角色或完整设计；代码 MIT 许可。

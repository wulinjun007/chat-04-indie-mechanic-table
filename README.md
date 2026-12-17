# 机制周期表（对话 04）

线上：https://wulinjun007.github.io/chat-04-indie-mechanic-table/

36 个抽象游戏机制按 7 个家族排成周期表。选 1–6 个，得到需求覆盖、协同、冲突、玩家可能的抱怨（以及是否已被化解）、缺口、评分和单局时长；可随机配方、导出 Markdown 简报 / JSON、链接分享、本机收藏。

- 规则核心：lib/mech-core.js（零依赖，36 机制 / 10 需求 / 20 规则 / 4 标准配方；权重为建议值，规则为编者整理的推断）
- 报告：report.md；去 AI 味记录：iterations/ROUND_LOG.md
- 测试：trials/run_local.sh（t1 端到端、t5 axe / 390px / 对外请求）；trials/t3_bgio.mjs（boardgame.io 推运 ± 保底模拟）；trials/t3_loopy.mjs

不包含任何游戏的素材、角色或完整设计。部署：只用 gh-pages 分支提供 Pages，不用 Actions。

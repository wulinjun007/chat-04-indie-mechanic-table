# -*- coding: utf-8 -*-
import sys, json, os, re
sys.path.insert(0, '/workspace/chat-sites/_shared03_04')
from common import *
LIC_NOTE['love2d/love'] = 'zlib（主体）+ 第三方库各自许可（读 license.txt 原文）'
ROOT = '/workspace/chat-sites/04-indie-mechanic-table'
REPOS = [
 ('boardgameio/boardgame.io', 30, 24, 16, 8, '实测通过', '规则写成纯函数 moves + endIf，可无界面批量模拟', 't3：推运 ± 保底各 500 局，全部正常结束'),
 ('ncase/loopy', 32, 24, 14, 6, '实测通过', '画因果回路图并模拟正 / 负反馈', 't3：Chromium 打开 v1.1，2 个画布、0 脚本错误；最近提交 2019-04，CC0'),
 ('Ludeme/Ludii', 36, 22, 12, 3, '实测受限', '把规则拆成 ludeme 原子，用语法组合出上千种游戏', '本机无 Java，未运行；CC BY-NC-ND，只借思路'),
 ('google-deepmind/open_spiel', 24, 22, 16, 9, '源码或文档可见', '自对弈 AI 评估规则平衡', '规则复杂时可替代手写模拟'),
 ('increpare/PuzzleScript', 26, 20, 12, 8, '源码或文档可见', '规则即重写语法，几十行定义一个解谜游戏', '「机制可文本化」的好例子'),
 ('ondras/rot.js', 22, 22, 14, 7, '源码或文档可见', '可设种子的随机数 + 地牢生成', 't3 模拟用它做可复现随机'),
 ('YarnSpinnerTool/YarnSpinner', 20, 22, 14, 10, '源码或文档可见', '对话树脚本语言', '「失败推进叙事」可用它落地'),
 ('inkle/ink', 20, 22, 14, 9, '源码或文档可见', '分支叙事脚本语言', '同上'),
 ('godotengine/godot', 18, 22, 14, 10, '源码或文档可见', '开源引擎，原型到发行', '配方验证后的实现载体'),
 ('phaserjs/phaser', 16, 22, 14, 10, '源码或文档可见', '网页 2D 引擎', '适合 game jam 快速原型'),
 ('nesbox/TIC-80', 18, 20, 12, 10, '源码或文档可见', '幻想主机：限制分辨率和代码量逼出小而完整的原型', ''),
 ('klembot/twinejs', 18, 20, 12, 8, '源码或文档可见', '可视化分支叙事', 'GPL-3.0'),
 ('bevyengine/bevy', 14, 20, 14, 10, '源码或文档可见', 'ECS：机制即组件 + 系统', 'ECS 思路与「机制可组合」相通'),
 ('mxgmn/WaveFunctionCollapse', 22, 18, 10, 7, '源码或文档可见', '按局部约束生成关卡', '单局重开类的内容生成'),
 ('deepnight/ldtk', 16, 20, 12, 9, '源码或文档可见', '关卡编辑器，实体带自定义字段', ''),
 ('munificent/game-programming-patterns', 26, 16, 8, 5, '源码或文档可见', '状态机、命令、观察者等游戏编程模式', '书稿与代码分开授权；最近提交 2021-06'),
 ('mapeditor/tiled', 14, 20, 12, 9, '源码或文档可见', '通用瓦片地图编辑器', ''),
 ('love2d/love', 14, 20, 12, 8, '源码或文档可见', 'Lua 2D 框架，原型极快', ''),
 ('le-doux/bitsy', 18, 18, 8, 3, '源码或文档可见', '极简叙事小游戏编辑器', '已归档'),
]
P = dict(bg='#f3ead8', ink='#161412', ink2='#4d463c', accent='#c4472d', soft='#e0d4bb', soft2='#5b5346', ok='#2f7f73', warn='#b07d10', font='PingFang SC, Noto Sans CJK SC, sans-serif', stroke=3)
rs = rows(REPOS)
os.makedirs(ROOT + '/media/repos', exist_ok=True)
for x in rs: open(ROOT + '/media/repos/%02d.svg' % x['rank'], 'w').write(repo_svg(x, P))
open(ROOT + '/media/branches.svg', 'w').write(branches_svg('一个配方从拼出到定稿的三条分支', dict(start='在周期表上拼出一个配方',
  normal=['冲突全部化解', '导出简报', '纸面试玩 3 问', '定稿进原型'],
  timeout=['试玩 7 天没约到人', '先跑模拟（bgio）', '标「未试玩」保留', '下次 jam 再测'],
  back=['试玩推翻某条规则', '退回周期表', '改 mech-core 规则', '重新评估后再试']), P))
json.dump(rs, open(ROOT + '/samples/ranked-repos.json', 'w'), ensure_ascii=False, indent=1)
json.dump({k: RAW[k] for k in [r[0] for r in REPOS]}, open(ROOT + '/samples/raw-info.json', 'w'), ensure_ascii=False, indent=1)
def J(p):
    try: return json.load(open(ROOT + '/trials/' + p))
    except Exception: return None
bg = J('t3_bgio_result.json'); lp = J('t3_loopy_result.json'); t1 = J('t1_result.json'); t1l = J('t1_live_result.json'); t5 = J('t5_result.json'); t5l = J('t5_live_result.json')
top3 = []
if bg:
    a, b = bg['no_pity'], bg['with_pity']
    top3.append('1. **boardgame.io — 实测通过**。命令：cd trials && npm i boardgame.io rot-js && node t3_bgio.mjs。同一个「推运」机制（每抽 25%% 爆牌，攒到 6 分落袋，10 轮结束），无保底 vs 有保底（连爆 2 次后下一抽必不爆），各 %d 局，种子 1000–1499：平均得分 %.2f → %.2f；平均爆牌 %.2f → %.2f 次；零分局 %d → %d。纯模拟，数值为示例。' % (a['games'], a['avgScore'], b['avgScore'], a['avgBusts'], b['avgBusts'], a['zeroScoreGames'], b['zeroScoreGames']))
if lp:
    top3.append('2. **ncase/loopy — 实测通过**。命令：git clone --depth 1 https://github.com/ncase/loopy.git && cd loopy && python3 -m http.server 8734，然后 node trials/t3_loopy.mjs。Chromium 打开 v1.1：标题「%s」，%d 个画布，脚本错误 %d 个。截图 trials/t3_loopy.png。' % (lp['title'], lp['canvases'], lp['pageErrors']))
top3.append('3. **Ludeme/Ludii — 实测受限**。原因：这台机器没有 Java 运行环境。可复制命令（在有 Java 17+ 的电脑上）：java -version；从 https://ludii.games/download.php 下载 Ludii-1.3.x.jar；java -jar Ludii-1.3.x.jar。许可 CC BY-NC-ND 4.0，只借「ludeme 原子 + 语法组合」的思路，不复制代码或游戏定义。')
md = open(ROOT + '/_content.md').read()
rounds = ''
if os.path.exists(ROOT + '/iterations/ROUND_LOG.md'):
    rl = open(ROOT + '/iterations/ROUND_LOG.md').read()
    rounds = '\n'.join('- ' + m.group(1) + '：' + m.group(2) for m in re.finditer(r'## (R\d)｜[^\n]*\n\n- 问题：([^\n]+)', rl))
V = ['| 检查 | 结果 | 记录 |', '|---|---|---|']
if t1: V.append('| t1 规则核心 + 页面端到端（本地 Chromium） | %d/%d | trials/t1_result.json |' % (t1['passed'], t1['total']))
if t1l: V.append('| t1 页面端到端（线上 GitHub Pages） | %d/%d | trials/t1_live_result.json |' % (t1l['passed'], t1l['total']))
V.append('| t3 Top 3 实测 | boardgame.io 实测通过 / loopy 实测通过 / Ludii 实测受限 | trials/t3_bgio_result.json、trials/t3_loopy_result.json |')
for nm, t in (('本地', t5), ('线上', t5l)):
    if t: V.append('| t5 页面检查（%s）：axe WCAG 2.1 AA 违规 %s；390px 横向溢出 %s；脚本错误 %s；对外请求 %s | %s | trials/t5_%sresult.json |' % (nm, t['axeViolations'], t['overflow'], t['pageErrors'], t['external'], '通过' if t['pass'] else '未通过', 'live_' if nm == '线上' else ''))
if os.path.exists(ROOT + '/trials/head_check.txt'):
    hc = [l for l in open(ROOT + '/trials/head_check.txt').read().split('\n') if l.strip()]
    V.append('| curl HEAD 全部文件 | %d/%d 返回 200 | trials/head_check.txt |' % (sum(1 for l in hc if l.startswith('200 ')), len(hc)))
md = md.replace('{{REPOS_TABLE}}', table_md(rs)).replace('{{TOP3}}', '\n'.join(top3)).replace('{{ROUNDS}}', rounds or '（进行中）').replace('{{VERIFY}}', '\n'.join(V))
open(ROOT + '/report.md', 'w').write(md)
body = md2html(md.split('\n', 2)[2])
body = re.sub(r'<h2>10 验证 ?</h2>', '<h2 id="verify">10 验证</h2>', body)
body = re.sub(r'<h2>(\d\d) ', lambda m: '<h2 id="s%s">%s ' % (m.group(1), m.group(1)), body)
body = body.replace('<img alt="三分支图" src="media/branches.svg" />', '<figure class="fig"><img alt="三分支图：正常、超时、人工退回" src="media/branches.svg" width="680" height="470" loading="lazy"><figcaption>一个配方从拼出到定稿的三条分支（SVG 示意图）</figcaption></figure>')
figs = ''.join('<figure><img src="media/repos/%02d.svg" alt="%s 评分卡" width="560" height="260" loading="lazy"></figure>' % (x['rank'], esc(x['name'])) for x in rs)
body = body.replace('<h3>Top 3 实测</h3>', '<details class="rcards"><summary>展开 %d 张仓库评分卡（SVG）</summary><div class="rgrid">%s</div></details><h3>Top 3 实测</h3>' % (len(rs), figs))
doc = open(ROOT + '/_shell.html').read().replace('{{TOOL}}', open(ROOT + '/_tool.html').read()).replace('{{BODY}}', body)
open(ROOT + '/index.html', 'w').write(doc)
print('ok', len(doc), [x['name'] for x in rs[:3]])

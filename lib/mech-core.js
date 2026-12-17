/* mech-core.js — 机制周期表核心（零依赖，浏览器与 Node 通用）
 * 36 个抽象机制 × 10 类玩家需求 × 配对规则。全部是编者从公开设计讨论里抽象出来的通用机制，
 * 不含任何具体游戏的素材、角色或完整设计。权重和阈值都是「建议值」。 */
(function (root) {
  'use strict';
  var FAM = [
    { id: 'loop', cn: '循环', color: '#c4472d' }, { id: 'dec', cn: '决策', color: '#2f7f73' },
    { id: 'fb', cn: '反馈', color: '#d9a521' }, { id: 'grow', cn: '成长', color: '#6b7a2a' },
    { id: 'diff', cn: '难度', color: '#8a4b2a' }, { id: 'rec', cn: '失败恢复', color: '#3d5a5b' }, { id: 'len', cn: '时长', color: '#5b5346' }
  ];
  var NEEDS = { ctl: '掌控感', grw: '成长感', sur: '惊喜', mst: '精通', exp: '创造表达', rlx: '放松', cur: '探索好奇', soc: '分享谈资', mng: '故事意义', flw: '心流节奏' };
  var COMPLAINTS = { rng: 'RNG 感过强', late: '后期混乱 / 重复', gate: '技能门槛挡住内容', perf: '完美主义压力', stale: '缺乏新颖性', frus: '挫败感过高', grind: '刷子感', over: '信息过载' };
  // [符号, 名称, 家族, 需求, 常见抱怨, 一句话, 参照类型]
  var RAW = [
    ['Rn', '单局重开', 'loop', ['sur', 'mst'], ['late'], '每局从零开始，内容随机组合', 'roguelike / roguelite'],
    ['Mt', '元进度', 'loop', ['grw'], ['grind'], '局外永久解锁，失败也有积累', 'roguelite'],
    ['Dy', '日循环', 'loop', ['rlx', 'flw'], ['late'], '按天推进：计划 → 执行 → 结算', '生活模拟'],
    ['Au', '自动化产线', 'loop', ['exp', 'mst'], ['over'], '把重复劳动交给机器，玩家设计系统', '工厂 / 自动化'],
    ['Gx', '能力门探索', 'loop', ['cur', 'grw'], ['gate'], '新能力打开旧区域', '类银河战士'],
    ['Wv', '波次生存', 'loop', ['flw', 'grw'], ['late'], '一波比一波强，撑到结束', '幸存者类'],
    ['Dr', '三选一构筑', 'dec', ['exp', 'sur'], ['rng'], '每次从少量选项里挑一个，逐步成型', '卡牌构筑'],
    ['Pl', '推运', 'dec', ['sur', 'ctl'], ['rng', 'frus'], '继续赌还是落袋为安', '骰子 / 推运'],
    ['Ra', '资源分配', 'dec', ['ctl', 'mst'], ['over'], '有限资源在多个需求间取舍', '殖民地 / 经营'],
    ['Sp', '空间摆放', 'dec', ['exp', 'ctl'], ['perf'], '位置和相邻关系产生效果', '背包整理 / 拼图'],
    ['Tm', '时机判定', 'dec', ['flw', 'mst'], ['gate'], '在正确的时刻按下', '平台跳跃 / 节奏'],
    ['Rt', '路线选择', 'dec', ['ctl', 'cur'], [], '在地图上选风险与收益不同的路', 'roguelite 地图'],
    ['Ju', '打击反馈', 'fb', ['flw'], [], '停顿、震屏、音效让动作有分量', '动作'],
    ['Bn', '数字爆发', 'fb', ['sur', 'grw'], ['late', 'over'], '数值成倍跳涨的爽感', '幸存者类 / 放置'],
    ['Ch', '连锁加成', 'fb', ['mst', 'exp'], ['over'], '多个效果互相触发、叠乘', '卡牌构筑'],
    ['Rv', '揭示惊喜', 'fb', ['sur', 'cur'], [], '翻开、开箱、新区域首次出现', '探索'],
    ['Sc', '记分倍率', 'fb', ['mst', 'soc'], ['perf'], '分数与倍率让结果可比较', '街机'],
    ['St', '状态可读', 'fb', ['ctl'], [], '敌人意图、剩余资源一眼可见', '回合制'],
    ['Tr', '技能树', 'grow', ['grw', 'exp'], ['grind'], '按分支点亮能力', 'RPG'],
    ['Rc', '遗物装备', 'grow', ['sur', 'exp'], ['rng'], '获得改变规则的物件', 'roguelite'],
    ['Bf', '关系好感', 'grow', ['mng', 'rlx'], ['grind'], '与角色互动推进关系', '生活模拟'],
    ['Ba', '基地建造', 'grow', ['exp', 'grw'], ['late'], '经营一个持续成长的据点', '殖民地 / 生存'],
    ['Cl', '收集图鉴', 'grow', ['grw', 'cur'], ['grind', 'perf'], '填满图鉴的完成感', '收集'],
    ['Ad', '动态难度', 'diff', ['flw'], [], '根据表现悄悄调难度', '多类型'],
    ['Hx', '自选加难', 'diff', ['mst'], ['perf'], '通关后玩家自己加限制', 'roguelite'],
    ['Pt', '保底', 'diff', ['ctl'], [], '连续倒霉后必出好结果', '抽取 / 推运'],
    ['As', '辅助模式', 'diff', ['rlx', 'mng'], [], '可调速度、无敌、跳过', '平台 / 动作'],
    ['Sk', '技巧门槛', 'diff', ['mst'], ['gate', 'frus'], '必须练会操作才能前进', '平台 / 动作'],
    ['Pd', '永久死亡', 'rec', ['mst', 'sur'], ['frus'], '失败即本局结束', 'roguelike'],
    ['Cp', '检查点', 'rec', ['ctl', 'flw'], [], '失败后从附近重来', '平台 / 动作'],
    ['Kp', '失败保留部分进度', 'rec', ['grw'], [], '死了也留下货币或解锁', 'roguelite'],
    ['Nf', '失败推进叙事', 'rec', ['mng'], [], '每次失败都解锁新对话或剧情', '叙事 roguelite'],
    ['Un', '撤销回溯', 'rec', ['ctl', 'rlx'], [], '可以退回上一步', '解谜'],
    ['Sh', '短局', 'len', ['flw'], [], '5–15 分钟一局', '多类型'],
    ['Lg', '长局', 'len', ['mng', 'mst'], ['frus'], '一局 60 分钟以上', '策略 / 殖民地'],
    ['Id', '离线收益', 'len', ['rlx', 'grw'], ['grind'], '不在线也在产出', '放置']
  ];
  var MECHS = RAW.map(function (r) { return { sym: r[0], name: r[1], fam: r[2], needs: r[3], comp: r[4], desc: r[5], ref: r[6] }; });
  var BY = {}; MECHS.forEach(function (m) { BY[m.sym] = m; });
  // 配对规则：kind = syn（协同）/ con（冲突）/ fix（某机制能消掉某抱怨）
  var RULES = [
    { kind: 'syn', a: 'Rn', b: 'Mt', text: '单局重开 + 元进度：失败也有积累，愿意再来一局' },
    { kind: 'syn', a: 'Dr', b: 'Ch', text: '三选一构筑 + 连锁加成：每局拼出不同的组合引擎' },
    { kind: 'syn', a: 'Pd', b: 'Nf', text: '永久死亡 + 失败推进叙事：死亡变成看新剧情的理由' },
    { kind: 'syn', a: 'Wv', b: 'Bn', text: '波次生存 + 数字爆发：强度曲线和爽感一起上升' },
    { kind: 'syn', a: 'Dy', b: 'Bf', text: '日循环 + 关系好感：每天都有想见的人' },
    { kind: 'syn', a: 'Au', b: 'Lg', text: '自动化产线 + 长局：系统有时间长大' },
    { kind: 'syn', a: 'Cl', b: 'Rv', text: '收集图鉴 + 揭示惊喜：每次揭示都可能填上一格' },
    { kind: 'syn', a: 'Sp', b: 'Dr', text: '空间摆放 + 三选一构筑：选什么和放哪儿两层决策' },
    { kind: 'syn', a: 'Gx', b: 'Cp', text: '能力门探索 + 检查点：放心回头探索' },
    { kind: 'syn', a: 'Rt', b: 'St', text: '路线选择 + 状态可读：风险看得见，选择才有意义' },
    { kind: 'syn', a: 'Tm', b: 'Ju', text: '时机判定 + 打击反馈：按准了有回报感' },
    { kind: 'syn', a: 'Sh', b: 'Rn', text: '短局 + 单局重开：碎片时间也能完整玩一局' },
    { kind: 'con', a: 'Pd', b: 'Lg', text: '永久死亡 + 长局：一次失误丢掉一小时，挫败峰值高', fixBy: ['Kp', 'Cp', 'Nf'] },
    { kind: 'con', a: 'Un', b: 'Pd', text: '撤销回溯 + 永久死亡：规则互相矛盾' },
    { kind: 'con', a: 'Ad', b: 'Hx', text: '动态难度 + 自选加难：玩家加的难度被系统悄悄抵消' },
    { kind: 'con', a: 'Au', b: 'Sh', text: '自动化产线 + 短局：产线还没搭起来局就结束了' },
    { kind: 'con', a: 'Sh', b: 'Lg', text: '短局 + 长局：时长定位冲突' },
    { kind: 'con', a: 'Id', b: 'Sk', text: '离线收益 + 技巧门槛：挂机玩家和操作玩家要的东西相反' },
    { kind: 'con', a: 'Gx', b: 'Pd', text: '能力门探索 + 永久死亡：探索进度一死全清，回头路变成惩罚', fixBy: ['Kp', 'Cp'] },
    { kind: 'con', a: 'Bn', b: 'St', text: '数字爆发 + 状态可读：后期满屏数字，状态反而看不清', fixBy: [] }
  ];
  var FIXES = { rng: ['Pt', 'St'], frus: ['Cp', 'Kp', 'As', 'Nf', 'Un'], gate: ['As', 'Ad'], late: ['St', 'Ad'], over: ['St'], grind: ['Kp', 'Id'], perf: ['As', 'Un'] };
  var TEMPLATES = [
    { name: '构筑类 roguelite 标准配方', set: ['Rn', 'Dr', 'Mt', 'Pd'] },
    { name: '幸存者类标准配方', set: ['Wv', 'Bn', 'Rc', 'Sh'] },
    { name: '田园生活模拟标准配方', set: ['Dy', 'Bf', 'Ba', 'Cl'] },
    { name: '类银河战士标准配方', set: ['Gx', 'Tm', 'Cp', 'Tr'] }
  ];
  var W = { need: 6, syn: 8, con: 12, comp: 4, stale: 10 }; // 权重：建议值
  function has(sel, s) { return sel.indexOf(s) >= 0; }
  function evaluate(sel) {
    sel = (sel || []).filter(function (s) { return BY[s]; }).filter(function (s, i, a) { return a.indexOf(s) === i; });
    var needs = {}, comp = {}, syn = [], con = [], tips = [];
    sel.forEach(function (s) { BY[s].needs.forEach(function (n) { needs[n] = (needs[n] || 0) + 1; }); BY[s].comp.forEach(function (c) { comp[c] = (comp[c] || 0) + 1; }); });
    RULES.forEach(function (r) {
      if (!(has(sel, r.a) && has(sel, r.b))) return;
      if (r.kind === 'syn') syn.push(r.text);
      else { var fixed = (r.fixBy || []).filter(function (f) { return has(sel, f); }); con.push({ text: r.text, fixedBy: fixed.map(function (f) { return BY[f].name; }), open: !fixed.length }); }
    });
    // 抱怨被机制化解
    var compList = Object.keys(comp).map(function (c) {
      var by = (FIXES[c] || []).filter(function (f) { return has(sel, f); });
      return { key: c, cn: COMPLAINTS[c], from: sel.filter(function (s) { return BY[s].comp.indexOf(c) >= 0; }).map(function (s) { return BY[s].name; }), fixedBy: by.map(function (f) { return BY[f].name; }), open: !by.length };
    });
    var stale = TEMPLATES.filter(function (t) { return t.set.every(function (s) { return has(sel, s); }); }).map(function (t) { return t.name; });
    if (stale.length) compList.push({ key: 'stale', cn: COMPLAINTS.stale, from: stale, fixedBy: [], open: true });
    var fams = {}; sel.forEach(function (s) { fams[BY[s].fam] = 1; });
    if (!fams.loop && sel.length) tips.push('没有「循环」类机制：说不清玩家每 5 分钟在重复做什么');
    if (!fams.rec && sel.length >= 3) tips.push('没有「失败恢复」类机制：失败后玩家从哪里回来？');
    if (!fams.len && sel.length >= 3) tips.push('没有定「时长」：先决定一局多长，再调其它机制');
    var openComp = compList.filter(function (c) { return c.open; }).length, openCon = con.filter(function (c) { return c.open; }).length;
    var nNeeds = Object.keys(needs).length;
    var score = sel.length ? Math.max(0, Math.min(100, 40 + nNeeds * W.need + syn.length * W.syn - openCon * W.con - openComp * W.comp - (stale.length ? W.stale : 0) - tips.length * 4)) : 0;
    var session = has(sel, 'Sh') ? '5–15 分钟 / 局' : has(sel, 'Lg') ? '60 分钟以上 / 局' : has(sel, 'Id') ? '碎片化，多次短上线' : has(sel, 'Dy') ? '按「天」切分，每天约 10–20 分钟（推断）' : '未定';
    return { sel: sel, formula: sel.join('·'), needs: needs, needsCovered: nNeeds, syn: syn, con: con, complaints: compList, stale: stale, tips: tips, score: score, session: session };
  }
  function brief(sel, title) {
    var r = evaluate(sel); var L = [];
    L.push('# ' + (title || '原创机制配方') + '：' + r.formula, '');
    L.push('> 由「机制周期表」生成。机制是通用抽象，不对应任何具体游戏；评分权重为建议值。', '');
    L.push('## 机制', ''); r.sel.forEach(function (s) { var m = BY[s]; L.push('- **' + s + ' ' + m.name + '**（' + FAM.filter(function (f) { return f.id === m.fam; })[0].cn + '）：' + m.desc); });
    L.push('', '## 核心循环（一句话）', '', loopLine(r.sel), '');
    L.push('## 覆盖的玩家需求（' + r.needsCovered + ' / 10）', '', Object.keys(r.needs).map(function (n) { return NEEDS[n] + ' ×' + r.needs[n]; }).join('、') || '无', '');
    L.push('## 协同', ''); (r.syn.length ? r.syn : ['（无）']).forEach(function (t) { L.push('- ' + t); });
    L.push('', '## 冲突', ''); (r.con.length ? r.con.map(function (c) { return c.text + (c.open ? '（未化解）' : '（已由 ' + c.fixedBy.join('、') + ' 化解）'); }) : ['（无）']).forEach(function (t) { L.push('- ' + t); });
    L.push('', '## 玩家可能抱怨', ''); (r.complaints.length ? r.complaints.map(function (c) { return c.cn + '：来自 ' + c.from.join('、') + (c.open ? '（未化解）' : '（已由 ' + c.fixedBy.join('、') + ' 化解）'); }) : ['（无）']).forEach(function (t) { L.push('- ' + t); });
    if (r.tips.length) { L.push('', '## 缺口', ''); r.tips.forEach(function (t) { L.push('- ' + t); }); }
    L.push('', '## 试玩时要问的 3 个问题', '', '1. 第一局结束时，玩家能说出自己下一局想试什么吗？', '2. 玩家第一次失败后，是立刻再来，还是停下来？', '3. 第 3 局和第 1 局相比，玩家做的决定有没有变？', '');
    L.push('## 建议观测指标（建议值）', '', '- 首局完成率 ≥ 70%', '- 首局后 5 分钟内开第二局的比例 ≥ 50%', '- 第 3 局平均决策用时比第 1 局下降', '', '评分：' + r.score + ' / 100（' + r.session + '）');
    return L.join('\n') + '\n';
  }
  function loopLine(sel) {
    var acts = sel.filter(function (s) { return BY[s].fam === 'loop' || BY[s].fam === 'dec'; }).map(function (s) { return BY[s].name; });
    var rew = sel.filter(function (s) { return BY[s].fam === 'fb' || BY[s].fam === 'grow'; }).map(function (s) { return BY[s].name; });
    return '行动（' + (acts.join(' / ') || '待定') + '）→ 奖励（' + (rew.join(' / ') || '待定') + '）→ 变强 → 遇到新的需求 → 再行动';
  }
  // 可种子化随机（mulberry32），保证「随机配方」可复现
  function rng(seed) { var a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  /** 随机配方：保留 keep，补足到 size 个，每个家族最多 2 个；尝试 tries 次取最高分 */
  function randomCombo(opts) {
    opts = opts || {}; var size = opts.size || 4, keep = (opts.keep || []).slice(0, size), need = opts.need, R = rng(opts.seed || 1), best = null;
    for (var t = 0; t < (opts.tries || 60); t++) {
      var sel = keep.slice(), pool = MECHS.map(function (m) { return m.sym; }).filter(function (s) { return !has(sel, s); }), guard = 0;
      while (sel.length < size && guard++ < 200) {
        var s = pool[Math.floor(R() * pool.length)];
        var famN = sel.filter(function (x) { return BY[x].fam === BY[s].fam; }).length;
        if (!has(sel, s) && famN < 2) sel.push(s);
      }
      var e = evaluate(sel);
      if (need && !e.needs[need]) continue;
      if (!best || e.score > best.score) best = e;
    }
    return best;
  }
  function encode(sel) { return sel.join('-'); }
  function decode(h) { return String(h || '').replace(/^#?c=/, '').split('-').filter(function (s) { return BY[s]; }); }
  var api = { FAM: FAM, NEEDS: NEEDS, COMPLAINTS: COMPLAINTS, MECHS: MECHS, BY: BY, RULES: RULES, TEMPLATES: TEMPLATES, W: W, evaluate: evaluate, brief: brief, randomCombo: randomCombo, encode: encode, decode: decode };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.MechCore = api;
})(this);

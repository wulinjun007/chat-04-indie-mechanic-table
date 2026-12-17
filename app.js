/* 机制周期表 —— 页面交互与视觉渲染
 * 规则和计算全部在 lib/mech-core.js；这里只负责把结果画出来。 */
(function () {
  'use strict';
  var M = window.MechCore;
  var MAX = 6, LS = 'mech04.saved.v1';
  var $ = function (s, root) { return (root || document).querySelector(s); };
  var $$ = function (s, root) { return Array.prototype.slice.call((root || document).querySelectorAll(s)); };
  var reducedMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  document.documentElement.classList.add('js');

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ---------- 家族视觉令牌 ---------- */
  var FAMILY_UI = {
    loop: { color: '#ff7a66', rgb: '255,122,102' },
    dec:  { color: '#5eead4', rgb: '94,234,212' },
    fb:   { color: '#f5c451', rgb: '245,196,81' },
    grow: { color: '#a3e635', rgb: '163,230,53' },
    diff: { color: '#ffab66', rgb: '255,171,102' },
    rec:  { color: '#86b9ff', rgb: '134,185,255' },
    len:  { color: '#c4b5fd', rgb: '196,181,253' }
  };
  function famOf(id) { return M.FAM.filter(function (f) { return f.id === id; })[0]; }
  function uiOf(id) { return FAMILY_UI[id] || { color: '#f5f5f7', rgb: '245,245,247' }; }
  function famVars(id) { var u = uiOf(id); return '--fc:' + u.color + ';--fr:' + u.rgb; }

  /* ---------- 36 个原创机制图标（24×24 线性图标） ---------- */
  var ICONS = {
    Rn: '<path d="M20 12a8 8 0 1 1-2.34-5.66"/><path d="M20 4v5h-5"/><path d="M10.5 9.5l5 2.5-5 2.5z" fill="currentColor" stroke="none"/>',
    Mt: '<path d="M12 3l8 4.5-8 4.5-8-4.5z"/><path d="M4 12l8 4.5 8-4.5"/><path d="M4 16.5l8 4.5 8-4.5"/>',
    Dy: '<path d="M4 18h16"/><path d="M7 18a5 5 0 0 1 10 0"/><path d="M12 5v3M5.6 9.6l1.8 1.8M18.4 9.6l-1.8 1.8M2.5 14.5h2M19.5 14.5h2"/>',
    Au: '<circle cx="9" cy="9" r="3"/><path d="M9 3v2M9 13v2M3 9h2M13 9h2M4.8 4.8l1.4 1.4M11.8 11.8l1.4 1.4M13.2 4.8l-1.4 1.4M6.2 11.8l-1.4 1.4"/><circle cx="5" cy="18.5" r="1.3" fill="currentColor" stroke="none"/><circle cx="10" cy="18.5" r="1.3" fill="currentColor" stroke="none"/><circle cx="15" cy="18.5" r="1.3" fill="currentColor" stroke="none"/><path d="M18 18.5h3M19.5 16.5l2 2-2 2"/>',
    Gx: '<path d="M6 20V8a6 6 0 0 1 12 0v12"/><path d="M4 20h16"/><circle cx="12" cy="12" r="2"/><path d="M12 14v4"/>',
    Wv: '<path d="M3 9c2.2 0 2.2-2 4.5-2s2.3 2 4.5 2 2.2-2 4.5-2 2.3 2 4.5 2"/><path d="M3 14c2.2 0 2.2-2 4.5-2s2.3 2 4.5 2 2.2-2 4.5-2 2.3 2 4.5 2"/><path d="M3 19c2.2 0 2.2-2 4.5-2s2.3 2 4.5 2 2.2-2 4.5-2 2.3 2 4.5 2"/>',
    Dr: '<rect x="8" y="5" width="8" height="14" rx="2"/><path d="M12 9.5v5M9.5 12h5"/><path d="M5.5 7.5L3 9v7l2.5 1.5M18.5 7.5L21 9v7l-2.5 1.5"/>',
    Pl: '<rect x="4" y="4" width="16" height="16" rx="4"/><circle cx="8.5" cy="8.5" r="1.2" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="15.5" cy="15.5" r="1.2" fill="currentColor" stroke="none"/><circle cx="15.5" cy="8.5" r="1.2" fill="currentColor" stroke="none"/><circle cx="8.5" cy="15.5" r="1.2" fill="currentColor" stroke="none"/>',
    Ra: '<circle cx="12" cy="12" r="8"/><path d="M12 4v8h8"/><path d="M12 12l5.6 5.6"/>',
    Sp: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.6" fill="currentColor" stroke="none"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.6" fill="currentColor" stroke="none"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.6"/>',
    Tm: '<circle cx="12" cy="13" r="7"/><path d="M12 9v4l2.5 2"/><path d="M9 2h6M12 2v2M18 5l1.5 1.5"/>',
    Rt: '<circle cx="5" cy="19" r="2"/><path d="M7 18c4-1 6-4 6-7V6"/><path d="M13 10c2 2 4 3 6 3"/><circle cx="19" cy="13" r="1.7" fill="currentColor" stroke="none"/><circle cx="13" cy="5" r="1.7" fill="currentColor" stroke="none"/>',
    Ju: '<path d="M12 2v4M12 18v4M2 12h4M18 12h4M4.9 4.9l2.8 2.8M16.3 16.3l2.8 2.8M19.1 4.9l-2.8 2.8M7.7 16.3l-2.8 2.8"/><circle cx="12" cy="12" r="3.2" fill="currentColor" stroke="none"/>',
    Bn: '<path d="M4 19V5"/><path d="M4 19h16"/><path d="M7 16l4-5 3 2 5-7"/><path d="M15 6h4v4"/>',
    Ch: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1.2 1.2"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1.2-1.2"/>',
    Rv: '<path d="M4 11l8-4 8 4-8 4z"/><path d="M4 11v7l8 4 8-4v-7"/><path d="M12 15v7"/><path d="M18 3v4M16 5h4"/>',
    Sc: '<rect x="3.5" y="4" width="17" height="12" rx="3"/><path d="M8 8h8M8 11.5h4.5"/><path d="M12 16v3.5M8 19.5h8"/>',
    St: '<path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z"/><circle cx="12" cy="12" r="3"/>',
    Tr: '<path d="M12 6v3M6 12h12M6 12v3M18 12v3"/><circle cx="12" cy="4.5" r="1.8"/><circle cx="6" cy="17" r="1.8"/><circle cx="18" cy="17" r="1.8"/>',
    Rc: '<path d="M7 4h10l4 5-9 11L3 9z"/><path d="M3 9h18M9 4l-2 5 5 11 5-11-2-5"/>',
    Bf: '<path d="M12 20.2s-7.2-4.3-7.2-9.8A4.2 4.2 0 0 1 12 7.8a4.2 4.2 0 0 1 7.2 2.6c0 5.5-7.2 9.8-7.2 9.8z"/>',
    Ba: '<path d="M3 20h18"/><path d="M5 20V10l7-6 7 6v10"/><path d="M9 20v-6h6v6"/><path d="M12 4V2h4l-1 2"/>',
    Cl: '<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 3v18"/><rect x="11" y="7" width="5" height="5" rx="1"/><path d="M11.5 15.5l1.5 1.5 2.5-3"/>',
    Ad: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/><path d="M5 12c2-1.6 3.5 1.6 5.5 0s3.5 1.6 5.5 0 3 1.2 3.5.5" opacity=".65"/>',
    Hx: '<path d="M12 22c4 0 7-2.7 7-6.5 0-3.2-2.4-5-3.6-7.8-.4 2-1.6 3-2.4 3.3C13 8.5 11.5 5.5 9 3c.3 3-4 5.8-4 11.5C5 19 8 22 12 22z"/><path d="M12 14v5M9.5 16.5h5"/>',
    Pt: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M8.5 12l2.4 2.4 4.6-5"/>',
    As: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.5"/><path d="M6 6l3.5 3.5M18 6l-3.5 3.5M6 18l3.5-3.5M18 18l-3.5-3.5"/>',
    Sk: '<path d="M3 20l6-11 4 6 2.5-4L21 20z"/><path d="M9 9V5h4l-1 2"/>',
    Pd: '<path d="M6 13a6 6 0 1 1 12 0c0 2-1 3-2 3.8V20H8v-3.2C7 16 6 15 6 13z"/><circle cx="9.5" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="14.5" cy="12" r="1.2" fill="currentColor" stroke="none"/><path d="M10.5 20v-2M13.5 20v-2"/>',
    Cp: '<path d="M12 21s6-5.2 6-10a6 6 0 1 0-12 0c0 4.8 6 10 6 10z"/><path d="M9.5 11l1.8 1.8 3.4-3.6"/>',
    Kp: '<rect x="4" y="4" width="16" height="16" rx="3"/><rect x="8" y="4" width="8" height="5" rx="1"/><rect x="7" y="13" width="10" height="7" rx="1"/>',
    Nf: '<path d="M12 6c-2-1.5-4.5-2-8-1.5V19c3.5-.5 6 0 8 1.5 2-1.5 4.5-2 8-1.5V4.5C16.5 4 14 4.5 12 6z"/><path d="M12 6v14.5"/><path d="M15.5 9.5H18M15.5 13H18"/>',
    Un: '<path d="M9 7L4 12l5 5"/><path d="M4 12h9a6 6 0 0 1 6 6v1"/>',
    Sh: '<path d="M5 8h12v6a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5z"/><path d="M17 9h1.5a2.5 2.5 0 0 1 0 5H17"/><path d="M8 3v2M12 3v2"/>',
    Lg: '<path d="M6 3h12M6 21h12"/><path d="M7 3c0 4.5 5 5.5 5 9s-5 4.5-5 9M17 3c0 4.5-5 5.5-5 9s5 4.5 5 9"/>',
    Id: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/><circle cx="17" cy="7" r="3"/><path d="M17 5.8v2.4M16 7h2"/>'
  };
  function injectSprite() {
    var sprite = $('#icon-sprite');
    if (!sprite) return;
    sprite.innerHTML = Object.keys(ICONS).map(function (k) {
      return '<symbol id="ic-' + k + '" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + ICONS[k] + '</g></symbol>';
    }).join('');
  }

  /* ---------- GitHub 项目（星标 / 日期 2026-12-17 刷新） ---------- */
  var REPO_CATS = {
    sim: { cn: '规则模拟', rgb: '124,140,255' },
    narrative: { cn: '叙事', rgb: '196,181,253' },
    engine: { cn: '引擎原型', rgb: '255,171,102' },
    gen: { cn: '内容生成', rgb: '94,234,212' },
    ref: { cn: '设计参考', rgb: '245,196,81' }
  };
  var REPO_ICONS = {
    sim: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3"/><path d="M8 15h8"/>',
    narrative: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5A2.5 2.5 0 0 1 4 20.5z"/><path d="M8 7.5h7M8 11h5"/>',
    engine: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/>',
    gen: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><path d="M16.5 13v7M13 16.5h7"/>',
    ref: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5.5 1.1.5 2.1h6c0-1-.1-1.6.5-2.1A6 6 0 0 0 12 3z"/>'
  };
  var REPOS = [
    { rank: 1, name: 'boardgameio/boardgame.io', stars: 12513, lic: 'MIT', date: '2026-10-26', score: 78, status: '实测通过', cat: 'sim', mech: '规则写成纯函数 moves + endIf，可无界面批量模拟', tags: ['纯函数规则', '无界面模拟'] },
    { rank: 2, name: 'ncase/loopy', stars: 1801, lic: 'CC0-1.0', date: '2019-04-17', score: 76, status: '实测通过', cat: 'sim', mech: '把核心循环画成因果回路图，正 / 负反馈一眼看见', tags: ['因果回路', 'CC0'] },
    { rank: 3, name: 'Ludeme/Ludii', stars: 176, lic: 'CC BY-NC-ND 4.0', date: '2025-02-21', score: 73, status: '实测受限', cat: 'sim', mech: '把规则拆成 ludeme 原子，再用语法组合出成千上万种游戏', tags: ['规则原子', '只借思路'] },
    { rank: 4, name: 'google-deepmind/open_spiel', stars: 5672, lic: 'Apache-2.0', date: '2026-11-13', score: 71, status: '可参考', cat: 'sim', mech: '用自对弈 AI 评估规则平衡，适合复杂规则组合', tags: ['自对弈', '平衡评估'] },
    { rank: 5, name: 'increpare/PuzzleScript', stars: 1123, lic: 'MIT', date: '2026-12-08', score: 66, status: '可参考', cat: 'ref', mech: '规则即重写语法，几十行文本定义一个完整解谜游戏', tags: ['规则语言', '解谜'] },
    { rank: 6, name: 'YarnSpinnerTool/YarnSpinner', stars: 2897, lic: 'MIT', date: '2026-12-15', score: 66, status: '可参考', cat: 'narrative', mech: '对话树脚本语言：分支、变量、条件对白都能文本化', tags: ['对话树', '分支'] },
    { rank: 7, name: 'ondras/rot.js', stars: 2740, lic: 'BSD-3-Clause', date: '2024-11-13', score: 65, status: '可参考', cat: 'gen', mech: '可设种子的随机数 + 地牢生成，让每一局都能复现', tags: ['可复现随机', '地牢'] },
    { rank: 8, name: 'inkle/ink', stars: 5149, lic: 'MIT', date: '2026-11-16', score: 65, status: '可参考', cat: 'narrative', mech: '分支叙事脚本语言：把故事状态与选择写成可运行文本', tags: ['分支叙事', '脚本语言'] },
    { rank: 9, name: 'godotengine/godot', stars: 122329, lic: 'MIT', date: '2026-12-17', score: 64, status: '可参考', cat: 'engine', mech: '开源 2D / 3D 引擎：从纸面原型一路做到发行', tags: ['开源引擎', '完整工具链'] },
    { rank: 10, name: 'phaserjs/phaser', stars: 41086, lic: 'MIT', date: '2026-12-10', score: 62, status: '可参考', cat: 'engine', mech: '网页 2D 引擎，打开浏览器就能跑原型', tags: ['HTML5', '快速原型'] },
    { rank: 11, name: 'nesbox/TIC-80', stars: 6245, lic: 'MIT', date: '2026-12-13', score: 60, status: '可参考', cat: 'engine', mech: '幻想主机：用分辨率和体积限制逼出小而完整的原型', tags: ['幻想主机', '限制'] },
    { rank: 12, name: 'klembot/twinejs', stars: 2989, lic: 'GPL-3.0', date: '2026-12-06', score: 58, status: '可参考', cat: 'narrative', mech: '可视化分支叙事编辑器，节点连线就是故事结构', tags: ['可视化叙事', 'GPL'] },
    { rank: 13, name: 'bevyengine/bevy', stars: 50545, lic: 'Apache-2.0', date: '2026-12-17', score: 58, status: '可参考', cat: 'engine', mech: 'ECS 架构：机制就是组件 + 系统，天然可组合', tags: ['ECS', '组合式架构'] },
    { rank: 14, name: 'mxgmn/WaveFunctionCollapse', stars: 25614, lic: 'MIT', date: '2026-03-22', score: 57, status: '可参考', cat: 'gen', mech: '按局部约束生成关卡，把「相邻关系」变成玩法', tags: ['关卡生成', '局部约束'] },
    { rank: 15, name: 'deepnight/ldtk', stars: 5189, lic: 'MIT', date: '2026-10-06', score: 57, status: '可参考', cat: 'gen', mech: '现代关卡编辑器，实体带自定义字段，方便快速搭原型', tags: ['关卡编辑', '实体字段'] },
    { rank: 16, name: 'munificent/game-programming-patterns', stars: 4592, lic: '书稿与代码分开授权', date: '2021-06-10', score: 55, status: '可参考', cat: 'ref', mech: '状态机、命令、观察者等游戏编程模式的免费在线书', tags: ['设计模式', '免费书'] },
    { rank: 17, name: 'mapeditor/tiled', stars: 13171, lic: 'GPL-2.0 + BSD', date: '2026-12-04', score: 55, status: '可参考', cat: 'gen', mech: '通用瓦片地图编辑器，几乎所有 2D 引擎都能接', tags: ['瓦片地图', '通用格式'] },
    { rank: 18, name: 'love2d/love', stars: 9082, lic: 'zlib + 第三方', date: '2026-12-16', score: 54, status: '可参考', cat: 'engine', mech: 'Lua 2D 框架，几百行就能跑起一个可玩原型', tags: ['Lua', '轻量 2D'] },
    { rank: 19, name: 'le-doux/bitsy', stars: 1066, lic: 'MIT', date: '2026-07-22', score: 47, status: '已归档', cat: 'narrative', mech: '极简叙事小游戏编辑器，限制多但上手极快', tags: ['极简', '已归档'] }
  ];

  /* ---------- 全球灵感资源 ---------- */
  var GICONS = {
    framework: '<circle cx="12" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/><path d="M11 7l-5 10M13 7l5 10M7 19h10"/>',
    model: '<rect x="3" y="4" width="6" height="6" rx="2"/><rect x="15" y="14" width="6" height="6" rx="2"/><circle cx="18" cy="6" r="2.5"/><path d="M9 7h6.5M6 10v7a3 3 0 0 0 3 3h6"/>',
    ui: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 9h18M9 9v11"/><path d="M12 13h6M12 16.5h4"/>',
    a11y: '<circle cx="12" cy="4.5" r="2"/><path d="M5 9h14M12 9v5.5M8.5 20l3.5-5.5 3.5 5.5"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5A2.5 2.5 0 0 1 4 20.5z"/><path d="M8 7.5h7M8 11h5"/>',
    video: '<circle cx="12" cy="12" r="9"/><path d="M10 8.5l6 3.5-6 3.5z" fill="currentColor" stroke="none"/>',
    spark: '<path d="M13 2L5 13h6l-1 9 8-11h-6z" fill="currentColor" stroke="none"/>',
    jam: '<circle cx="12" cy="13" r="7"/><path d="M12 9v4l2.5 2M9 2h6M12 2v2M18 5l1.5 1.5"/>',
    asset: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/>'
  };
  var GLOBALS = [
    { name: 'MDA Framework', kind: '框架 · 2004', rgb: '255,122,102', icon: 'framework', desc: 'Mechanics → Dynamics → Aesthetics：先分清「规则怎么运作」和「玩家感受到什么」。', meta: 'Hunicke / LeBlanc / Zubek', url: 'https://users.cs.northwestern.edu/~hunicke/MDA.pdf' },
    { name: 'Machinations', kind: '系统建模', rgb: '94,234,212', icon: 'model', desc: '用节点和资源流画出游戏经济与反馈回路，在写代码前先跑平衡。', meta: 'machinations.io', url: 'https://machinations.io/' },
    { name: 'Game UI Database', kind: '界面参考', rgb: '100,181,255', icon: 'ui', desc: '上千款游戏的 HUD、菜单、背包和结算界面截图，按类型和组件检索。', meta: 'gameuidatabase.com', url: 'https://www.gameuidatabase.com/' },
    { name: 'Interface In Game', kind: '界面参考', rgb: '196,181,253', icon: 'ui', desc: '按游戏与界面类型整理的截图库，看「状态可读」和「记分倍率」怎么呈现。', meta: 'interfaceingame.com', url: 'https://interfaceingame.com/' },
    { name: 'Game Accessibility Guidelines', kind: '无障碍', rgb: '163,230,53', icon: 'a11y', desc: '从基础到进阶的无障碍清单：难度选项、辅助模式、可读性与输入适配。', meta: 'gameaccessibilityguidelines.com', url: 'https://gameaccessibilityguidelines.com/' },
    { name: 'Game Programming Patterns', kind: '免费书', rgb: '245,196,81', icon: 'book', desc: '状态机、命令、观察者、组件等模式，对应「机制如何落到代码结构」。', meta: 'Robert Nystrom', url: 'https://gameprogrammingpatterns.com/' },
    { name: "Game Maker's Toolkit", kind: '视频拆解', rgb: '255,171,102', icon: 'video', desc: '每期用十分钟拆一个具体机制：关卡、引导、难度、叙事与反馈。', meta: 'YouTube · GMTK', url: 'https://www.youtube.com/@GMTK' },
    { name: 'Juice it or lose it', kind: '动效演讲', rgb: '255,122,102', icon: 'spark', desc: '同一套打砖块，只加反馈与动效就完全不同：理解「打击反馈」的经典演讲。', meta: 'Martin Jonasson & Petri Purho', url: 'https://www.youtube.com/watch?v=Fy0aCDmgnxg' },
    { name: 'The Art of Screenshake', kind: '动效演讲', rgb: '245,196,81', icon: 'spark', desc: '用几十个细节把普通射击游戏做出手感：停顿、震屏、粒子与声音。', meta: 'Jan Willem Nijman', url: 'https://www.youtube.com/watch?v=AJdEqssNZ-U' },
    { name: 'Global Game Jam', kind: 'Game Jam', rgb: '94,234,212', icon: 'jam', desc: '全球同步的 48 小时 game jam，适合把刚拼好的配方压成可玩切片。', meta: 'globalgamejam.org', url: 'https://globalgamejam.org/' },
    { name: 'Ludum Dare', kind: 'Game Jam', rgb: '124,140,255', icon: 'jam', desc: '历史悠久的周末 game jam，主题公布后 48 或 72 小时完成作品。', meta: 'ldjam.com', url: 'https://ldjam.com/' },
    { name: 'Kenney Assets', kind: 'CC0 素材', rgb: '196,181,253', icon: 'asset', desc: '免费 CC0 的 2D / 3D / UI / 音效素材包，够快做出能试玩的原型。', meta: 'kenney.nl', url: 'https://www.kenney.nl/' }
  ];

  /* ---------- 状态 ---------- */
  var sel = M.decode(location.hash);
  var activeFamily = 'all';
  var searchQuery = '';
  var activeRepoCat = 'all';
  var toastTimer = null;

  /* ---------- 小工具 ---------- */
  function setMsg(text) { var el = $('#msg'); if (el) el.textContent = text || ''; }
  function toast(text) {
    var el = $('#toast');
    if (!el) return;
    el.textContent = text;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2400);
  }
  function scrollToSection(id) {
    var el = document.getElementById(id);
    if (!el) return;
    var top = el.getBoundingClientRect().top + window.pageYOffset - 78;
    window.scrollTo({ top: top, behavior: reducedMotion ? 'auto' : 'smooth' });
  }
  function savedList() {
    try { var v = JSON.parse(localStorage.getItem(LS) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; }
  }
  function saveList(list) {
    try { localStorage.setItem(LS, JSON.stringify(list.slice(0, 30))); } catch (e) { /* storage unavailable */ }
  }

  /* ---------- 机制图谱 ---------- */
  function buildFamilyPills() {
    var wrap = $('#family-filter');
    if (!wrap) return;
    var html = '<button type="button" class="pill is-active" data-family="all" aria-pressed="true"><span class="pill-dot" style="--c:#f5f5f7"></span>全部<span class="pill-n">' + M.MECHS.length + '</span></button>';
    M.FAM.forEach(function (f) {
      var n = M.MECHS.filter(function (m) { return m.fam === f.id; }).length;
      html += '<button type="button" class="pill" data-family="' + f.id + '" aria-pressed="false"><span class="pill-dot" style="--c:' + uiOf(f.id).color + '"></span>' + esc(f.cn) + '<span class="pill-n">' + n + '</span></button>';
    });
    wrap.innerHTML = html;
  }

  function buildTable() {
    var box = $('#ptable');
    if (!box) return;
    var html = '';
    M.FAM.forEach(function (f) {
      var list = M.MECHS.filter(function (m) { return m.fam === f.id; });
      html += '<div class="pcol" data-fam="' + f.id + '" role="group" aria-label="' + esc(f.cn) + '家族">';
      html += '<div class="phead" style="' + famVars(f.id) + '"><span>' + esc(f.cn) + '</span><span class="pcount">' + list.length + '</span></div>';
      list.forEach(function (m) {
        var no = M.MECHS.indexOf(m) + 1;
        html += '<button type="button" class="el" data-sym="' + m.sym + '" data-fam="' + m.fam + '" style="' + famVars(m.fam) + '" aria-pressed="false" aria-label="' + esc(m.sym + ' ' + m.name + '：' + m.desc) + '">' +
          '<span class="el-top"><span class="el-ico"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#ic-' + m.sym + '"></use></svg></span><span class="no">' + (no < 10 ? '0' + no : no) + '</span></span>' +
          '<span class="sym">' + m.sym + '</span><span class="nm">' + esc(m.name) + '</span></button>';
      });
      html += '</div>';
    });
    box.innerHTML = html;

    var nf = $('#need-filter');
    if (nf) {
      nf.innerHTML = '<option value="">不限</option>' + Object.keys(M.NEEDS).map(function (k) {
        return '<option value="' + k + '">' + esc(M.NEEDS[k]) + '</option>';
      }).join('');
    }
  }

  var DEFAULT_INFO = '指向任意机制，这里会显示它的一句话说明与参照类型。';
  function showInfo(sym) {
    var m = M.BY[sym], info = $('#mech-info');
    if (!m || !info) return;
    var f = famOf(m.fam), u = uiOf(m.fam);
    info.innerHTML = '<span class="info-mark" style="background:' + u.color + ';box-shadow:0 0 0 4px rgba(' + u.rgb + ',.13)"></span>' +
      '<span class="info-text"><b>' + m.sym + ' ' + esc(m.name) + '</b> · ' + esc(m.desc) + '<em>' + esc(f.cn) + ' · 参照：' + esc(m.ref) + '</em></span>';
  }
  function resetInfo() {
    var info = $('#mech-info');
    if (info) info.innerHTML = '<span class="info-mark" aria-hidden="true"></span><span class="info-text">' + DEFAULT_INFO + '</span>';
  }

  function paintAtlas() {
    var nf = $('#need-filter');
    var need = nf ? nf.value : '';
    var q = searchQuery.trim().toLowerCase();
    var visible = 0;

    $$('#ptable .pcol').forEach(function (col) {
      var famId = col.getAttribute('data-fam');
      var famShow = activeFamily === 'all' || activeFamily === famId;
      col.hidden = !famShow;
      $$('.el', col).forEach(function (el) {
        var sym = el.getAttribute('data-sym'), m = M.BY[sym];
        var on = sel.indexOf(sym) >= 0;
        el.classList.toggle('on', on);
        el.setAttribute('aria-pressed', on ? 'true' : 'false');
        var matchNeed = !need || m.needs.indexOf(need) >= 0;
        var hay = (m.sym + ' ' + m.name + ' ' + m.desc + ' ' + m.ref + ' ' + famOf(m.fam).cn).toLowerCase();
        var matchSearch = !q || hay.indexOf(q) >= 0;
        var dim = !(matchNeed && matchSearch);
        el.classList.toggle('dim', dim);
        if (famShow && !dim) visible++;
      });
    });

    var count = $('#atlas-count');
    if (count) count.textContent = '显示 ' + visible + ' / ' + M.MECHS.length;
    $$('.pill', $('#family-filter')).forEach(function (p) {
      var on = p.getAttribute('data-family') === activeFamily;
      p.classList.toggle('is-active', on);
      p.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  /* ---------- 化合物图 ---------- */
  function pairRelation(a, b, selected) {
    var found = null;
    M.RULES.forEach(function (r) {
      if (found) return;
      if ((r.a === a && r.b === b) || (r.a === b && r.b === a)) {
        if (r.kind === 'syn') found = { type: 'syn', text: r.text };
        else {
          var fixed = (r.fixBy || []).some(function (f) { return selected.indexOf(f) >= 0; });
          found = { type: fixed ? 'fixed' : 'con', text: r.text };
        }
      }
    });
    return found;
  }

  function renderMolecule(r) {
    var box = $('#molecule');
    if (!box) return;
    if (!r.sel.length) {
      box.setAttribute('aria-label', '尚未选择机制');
      box.innerHTML = '<svg viewBox="0 0 420 300" aria-hidden="true">' +
        '<circle cx="210" cy="150" r="112" fill="none" stroke="rgba(255,255,255,.05)"/>' +
        '<circle cx="210" cy="150" r="78" fill="none" stroke="rgba(255,255,255,.06)" stroke-dasharray="3 8"/>' +
        '<circle cx="210" cy="150" r="40" fill="#151519" stroke="rgba(255,255,255,.12)"/>' +
        '<circle cx="210" cy="150" r="7" fill="#3a3a43"/>' +
        '<g fill="#17171b" stroke-width="1.3">' +
        '<circle cx="116" cy="88" r="20" stroke="rgba(255,122,102,.32)"/><circle cx="304" cy="88" r="20" stroke="rgba(94,234,212,.32)"/>' +
        '<circle cx="304" cy="212" r="20" stroke="rgba(245,196,81,.32)"/><circle cx="116" cy="212" r="20" stroke="rgba(196,181,253,.32)"/>' +
        '</g>' +
        '<g stroke="rgba(255,255,255,.09)" stroke-dasharray="2 6" fill="none"><path d="M134 102l42 28M286 102l-42 28M286 198l-42-28M134 198l42-28"/></g>' +
        '<circle cx="116" cy="88" r="4" fill="rgba(255,122,102,.55)"/><circle cx="304" cy="88" r="4" fill="rgba(94,234,212,.55)"/>' +
        '<circle cx="304" cy="212" r="4" fill="rgba(245,196,81,.55)"/><circle cx="116" cy="212" r="4" fill="rgba(196,181,253,.55)"/>' +
        '<text x="210" y="252" text-anchor="middle" class="mol-empty-text">从上面选 1–6 个机制，这里会长出你的化合物</text>' +
        '</svg>';
      return;
    }

    var n = r.sel.length, cx = 210, cy = 150;
    var radius = n === 1 ? 68 : n === 2 ? 72 : 84;
    var pos = r.sel.map(function (s, i) {
      var angle = -Math.PI / 2 + i * (2 * Math.PI / n);
      return { x: cx + Math.cos(angle) * radius, y: cy + Math.sin(angle) * radius };
    });

    var svg = '<svg viewBox="0 0 420 300" role="img" aria-label="' + esc('配方关系图：' + r.sel.map(function (s) { return M.BY[s].name; }).join('、') + '，评分 ' + r.score + ' 分') + '">';
    svg += '<circle cx="210" cy="150" r="126" fill="none" stroke="rgba(255,255,255,.045)"/>';
    svg += '<circle cx="210" cy="150" r="84" fill="none" stroke="rgba(255,255,255,.055)" stroke-dasharray="2 8"/>';
    // 中心到各节点的细线
    pos.forEach(function (p) {
      svg += '<line x1="210" y1="150" x2="' + p.x.toFixed(1) + '" y2="' + p.y.toFixed(1) + '" class="mol-edge none"/>';
    });
    // 机制之间的关系线
    for (var i = 0; i < n; i++) {
      for (var j = i + 1; j < n; j++) {
        var rel = pairRelation(r.sel[i], r.sel[j], r.sel);
        if (!rel) continue;
        svg += '<line x1="' + pos[i].x.toFixed(1) + '" y1="' + pos[i].y.toFixed(1) + '" x2="' + pos[j].x.toFixed(1) + '" y2="' + pos[j].y.toFixed(1) + '" class="mol-edge ' + rel.type + ' anim"/>';
      }
    }
    // 节点
    r.sel.forEach(function (s, i) {
      var m = M.BY[s], u = uiOf(m.fam), p = pos[i];
      svg += '<g class="mol-node" style="--fc:' + u.color + ';color:' + u.color + '" transform="translate(' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ')">' +
        '<circle r="25" class="node-bg"/><circle r="25" class="node-tint"/><circle r="25" class="node-ring"/>' +
        '<use href="#ic-' + s + '" x="-10" y="-14" width="20" height="20" class="node-use"/>' +
        '<text y="15" text-anchor="middle" class="node-sym">' + s + '</text></g>';
    });
    // 中心评分
    svg += '<g class="mol-center" transform="translate(210 150)">' +
      '<circle r="39" class="center-bg"/><circle r="33" class="center-ring"/>' +
      '<text y="4" text-anchor="middle" class="center-score">' + r.score + '</text>' +
      '<text y="18" text-anchor="middle" class="center-label">SCORE</text></g>';
    svg += '</svg>';
    box.innerHTML = svg;
    box.setAttribute('aria-label', '配方关系图：' + r.sel.map(function (s) { return M.BY[s].name; }).join('、') + '，评分 ' + r.score + ' 分');
  }

  /* ---------- 诊断面板 ---------- */
  function listBlock(title, mark, cls, items, emptyText, tagText) {
    var body;
    if (items.length) {
      body = '<ul class="diag-list ' + cls + '">' + items.map(function (it) {
        return '<li><span class="li-ico" aria-hidden="true">' + it.ico + '</span><p>' + it.html + '</p></li>';
      }).join('') + '</ul>';
    } else {
      body = '<p class="none-text">' + emptyText + '</p>';
    }
    return '<section class="diag-block"><div class="diag-head"><h4><span class="diag-mark ' + mark + '"></span>' + title + '</h4><span class="diag-tag">' + tagText + '</span></div>' + body + '</section>';
  }

  function renderResult(r) {
    var out = $('#result');
    if (!out) return;
    if (!r.sel.length) {
      out.innerHTML = '<div class="empty-state">' +
        '<div class="empty-art" aria-hidden="true"><svg viewBox="0 0 160 120"><circle cx="80" cy="60" r="38" fill="none" stroke="#2b2b33" stroke-width="1.5" stroke-dasharray="4 6"/><circle cx="80" cy="60" r="20" fill="#1b1b21" stroke="#33333c"/><circle cx="80" cy="60" r="5" fill="#5b5b66"/><circle cx="40" cy="34" r="9" fill="#1d1819" stroke="#ff7a66" stroke-opacity=".5"/><circle cx="126" cy="42" r="8" fill="#141d1e" stroke="#5eead4" stroke-opacity=".5"/><circle cx="120" cy="92" r="9" fill="#1e1a12" stroke="#f5c451" stroke-opacity=".5"/><circle cx="38" cy="88" r="8" fill="#181621" stroke="#c4b5fd" stroke-opacity=".5"/><path d="M49 38l17 12M118 48l-22 6M112 86l-18-14M46 82l18-12" stroke="#3a3a43" stroke-width="1.3"/></svg></div>' +
        '<strong>还没有选机制</strong><p>回到上面的周期表点 1–6 个元素，或按「随机配方」快速开始。</p></div>';
      return;
    }

    var html = '';
    if (r.stale.length) {
      html += '<div class="result-stale"><span aria-hidden="true">!</span><div><b>缺乏新颖性：</b>命中标准配方「' + esc(r.stale.join('、')) + '」。这套组合很成熟，也意味着很难让人一眼觉得新。</div></div>';
    }

    // 需求覆盖
    var needItems = Object.keys(M.NEEDS).map(function (k, i) {
      var v = r.needs[k] || 0;
      var pct = Math.min(v, 3) / 3 * 100;
      return '<li class="' + (v ? '' : 'zero') + '"><span>' + esc(M.NEEDS[k]) + '</span><span class="bar"><b style="width:' + pct + '%;animation-delay:' + (i * 22) + 'ms"></b></span><em>' + v + '</em></li>';
    }).join('');
    html += '<section class="diag-block"><div class="diag-head"><h4>玩家需求覆盖</h4><span class="diag-tag">' + r.needsCovered + ' / 10 项</span></div><ul class="needs-grid">' + needItems + '</ul></section>';

    // 协同
    var synItems = r.syn.map(function (t) { return { ico: '+', html: esc(t) }; });
    html += listBlock('协同', 'syn', 'syn', synItems, '选中的机制之间还没有触发协同规则。', r.syn.length + ' 条');

    // 冲突
    var conItems = r.con.map(function (c) {
      var badge = c.open ? '<span class="badge open">未化解</span>' : '<span class="badge fixed">已由 ' + esc(c.fixedBy.join('、')) + ' 化解</span>';
      return { ico: c.open ? '!' : '✓', html: esc(c.text) + badge };
    });
    html += listBlock('冲突', 'con', 'con', conItems, '没有触发已知的机制冲突。', r.con.length + ' 条');

    // 玩家可能抱怨
    var compItems = r.complaints.map(function (c) {
      var badge = c.open ? '<span class="badge open">未化解</span>' : '<span class="badge fixed">已由 ' + esc(c.fixedBy.join('、')) + ' 化解</span>';
      return { ico: c.open ? '!' : '✓', html: esc(c.cn) + badge + '<small>来自 ' + esc(c.from.join('、')) + '</small>' };
    });
    html += listBlock('玩家可能抱怨', 'comp', 'comp', compItems, '暂时没有预判到明显抱怨。', r.complaints.length + ' 条');

    // 缺口
    if (r.tips.length) {
      var tipItems = r.tips.map(function (t) { return { ico: '?', html: esc(t) }; });
      html += listBlock('结构缺口', 'tip', 'tip', tipItems, '', r.tips.length + ' 条');
    }

    // 核心循环一句话
    var loop = M.brief(r.sel).split('## 核心循环（一句话）\n\n')[1].split('\n')[0];
    html += '<section class="diag-block"><div class="diag-head"><h4><span class="diag-mark loop"></span>核心循环</h4><span class="diag-tag">一句话</span></div><p class="loop-line">' + esc(loop) + '</p></section>';

    out.innerHTML = html;
  }

  /* ---------- 工作台整体刷新 ---------- */
  function paintBuilder() {
    var r = M.evaluate(sel);
    var formula = $('#formula'), score = $('#score'), ring = $('#ring-fg');
    var title = $('#molecule-title');

    if (formula) {
      formula.innerHTML = sel.length
        ? sel.map(function (s) { return '<span class="fchip" style="' + famVars(M.BY[s].fam) + '">' + s + '</span>'; }).join('<i>·</i>')
        : '<span class="muted">点周期表里的元素，最多 ' + MAX + ' 个</span>';
    }
    if (title) {
      title.textContent = !sel.length ? '等待你的配方' : sel.length === 1 ? '单元素 · ' + M.BY[sel[0]].name : sel.length + ' 个机制组成的化合物';
    }
    if (score) score.textContent = sel.length ? r.score : '—';
    if (ring) {
      var C = 2 * Math.PI * 35;
      var pct = sel.length ? r.score / 100 : 0;
      ring.style.strokeDashoffset = (C * (1 - pct)).toFixed(2);
      ring.style.stroke = r.score >= 70 ? '#5eead4' : r.score >= 45 ? '#f5c451' : '#ff7a66';
    }

    var label = $('#score-label');
    if (label) {
      label.textContent = !sel.length ? '还没开始' : r.score >= 85 ? '组合成熟，记得查重' : r.score >= 70 ? '结构不错，可以试玩' : r.score >= 45 ? '有骨架，还能更稳' : '冲突偏多，先拆招';
    }
    var factNeeds = $('#fact-needs'), factSession = $('#fact-session'), factStale = $('#fact-stale');
    if (factNeeds) factNeeds.textContent = r.needsCovered + ' / 10';
    if (factSession) factSession.textContent = sel.length ? r.session : '未定';
    if (factStale) {
      factStale.textContent = r.stale.length ? '命中标准配方' : '未触发';
      factStale.style.color = r.stale.length ? '#f5d283' : '';
    }

    renderMolecule(r);
    renderResult(r);

    var has = sel.length > 0;
    ['#btn-md', '#btn-json'].forEach(function (id) {
      var b = $(id);
      if (b) { b.disabled = !has; b.setAttribute('aria-disabled', has ? 'false' : 'true'); }
    });

    $$('.tpl').forEach(function (b) {
      var set = b.getAttribute('data-set').split(',');
      var on = set.length === sel.length && set.every(function (s) { return sel.indexOf(s) >= 0; });
      b.classList.toggle('is-active', on);
    });
  }

  function updateHash() {
    try {
      if (sel.length) history.replaceState(null, '', '#c=' + M.encode(sel));
      else history.replaceState(null, '', location.pathname + location.search);
    } catch (e) { /* file protocol or sandboxed iframe */ }
  }

  function paintAll() {
    paintAtlas();
    paintBuilder();
    updateHash();
  }

  /* ---------- 配方操作 ---------- */
  function toggleMechanic(sym) {
    if (!M.BY[sym]) return;
    var i = sel.indexOf(sym);
    if (i >= 0) sel.splice(i, 1);
    else if (sel.length < MAX) sel.push(sym);
    else { setMsg('最多 ' + MAX + ' 个机制。先去掉一个。'); toast('最多 6 个机制，先去掉一个'); return; }
    setMsg('');
    paintAll();
  }

  function applyRandom(opts) {
    opts = opts || {};
    var sizeEl = $('#rand-size');
    var size = opts.size || (sizeEl ? +sizeEl.value : 4) || 4;
    var seed = opts.seed != null ? opts.seed : Math.floor(Math.random() * 1e9);
    var needEl = $('#need-filter');
    var need = needEl ? needEl.value : '';
    var keep = opts.keep ? sel.slice(0, 2) : [];
    var r = M.randomCombo({ size: size, keep: keep, need: need, seed: seed });
    if (!r) {
      setMsg('这个条件下没找到配方，换个需求试试。');
      toast('没找到合适的配方');
      return;
    }
    sel = r.sel.slice();
    setMsg('随机配方（种子 ' + seed + '，保留了你先选的前 2 个）');
    paintAll();
    if (opts.scroll) scrollToSection('studio');
    if (opts.toast !== false) toast('已生成随机配方 · 种子 ' + seed);
  }

  function applyTemplate(set, title, scroll) {
    sel = set.filter(function (s) { return M.BY[s]; }).slice(0, MAX);
    if (title) { var t = $('#title'); if (t) t.value = title; }
    setMsg('');
    paintAll();
    if (scroll) scrollToSection('studio');
    toast('已载入配方：' + (title || sel.join(' · ')));
  }

  function download(name, text, type) {
    var a = document.createElement('a');
    var url = URL.createObjectURL(new Blob([text], { type: type }));
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 500);
  }

  /* ---------- 收藏 ---------- */
  function paintSaved() {
    var list = savedList();
    var ul = $('#saved'), count = $('#saved-count');
    if (count) count.textContent = list.length;
    if (!ul) return;
    if (!list.length) {
      ul.innerHTML = '<li class="muted saved-empty">还没有收藏。拼出满意的配方后点「收藏到本机」。</li>';
      return;
    }
    ul.innerHTML = list.map(function (x, i) {
      return '<li><button type="button" class="load-btn" data-load="' + i + '"><span>' + esc(x.title) + '</span><code>' + esc(x.sel.join('·')) + '</code></button>' +
        '<button type="button" class="x" data-del="' + i + '" aria-label="删除 ' + esc(x.title) + '">×</button></li>';
    }).join('');
  }

  /* ---------- 世界图谱 ---------- */
  function buildRepoFilters() {
    var wrap = $('#repo-filter');
    if (!wrap) return;
    var counts = { all: REPOS.length };
    Object.keys(REPO_CATS).forEach(function (k) { counts[k] = REPOS.filter(function (r) { return r.cat === k; }).length; });
    var html = '<button type="button" class="pill is-active" data-cat="all" aria-pressed="true"><span class="pill-dot" style="--c:#f5f5f7"></span>全部<span class="pill-n">' + counts.all + '</span></button>';
    Object.keys(REPO_CATS).forEach(function (k) {
      var c = REPO_CATS[k];
      html += '<button type="button" class="pill" data-cat="' + k + '" aria-pressed="false"><span class="pill-dot" style="--c:rgb(' + c.rgb + ')"></span>' + c.cn + '<span class="pill-n">' + counts[k] + '</span></button>';
    });
    wrap.innerHTML = html;
  }

  function starIcon() {
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.7 5.7 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 3 1.2-6.2L3 9.5l6.3-.8z"/></svg>';
  }

  function buildRepos() {
    var grid = $('#repo-grid');
    if (!grid) return;
    grid.innerHTML = REPOS.map(function (r, i) {
      var parts = r.name.split('/');
      var cat = REPO_CATS[r.cat];
      var statusClass = r.status === '实测通过' ? 'pass' : (r.status === '实测受限' || r.status === '已归档') ? 'limited' : '';
      var rank = r.rank < 10 ? '0' + r.rank : String(r.rank);
      return '<a class="repo-card" href="https://github.com/' + esc(r.name) + '" target="_blank" rel="noopener" data-cat="' + r.cat + '" style="--rc:' + cat.rgb + ';--d:' + (i * 28) + 'ms">' +
        '<div class="repo-visual">' +
          '<span class="repo-rank" aria-hidden="true">#' + rank + '</span>' +
          '<span class="repo-cat-ico" aria-hidden="true"><svg viewBox="0 0 24 24">' + REPO_ICONS[r.cat] + '</svg></span>' +
          '<span class="repo-score"><b>' + r.score + '</b><span>/100 适配分</span></span>' +
          '<span class="repo-status ' + statusClass + '"><i></i>' + esc(r.status) + '</span>' +
        '</div>' +
        '<div class="repo-body">' +
          '<span class="repo-owner">' + esc(parts[0]) + ' / GitHub</span>' +
          '<h3 class="repo-name"><span>' + esc(parts[1]) + '</span><span class="arrow" aria-hidden="true">↗</span></h3>' +
          '<p class="repo-mech">' + esc(r.mech) + '</p>' +
          '<div class="repo-meta">' +
            '<span>' + starIcon() + r.stars.toLocaleString('en-US') + '</span>' +
            '<span>' + esc(r.lic) + '</span>' +
            '<span>' + esc(r.date) + '</span>' +
          '</div>' +
          '<div class="repo-tags"><span class="repo-tag">' + cat.cn + '</span>' + r.tags.map(function (t) { return '<span class="repo-tag">' + esc(t) + '</span>'; }).join('') + '</div>' +
        '</div></a>';
    }).join('');
  }

  function paintRepos(animate) {
    var grid = $('#repo-grid');
    if (!grid) return;
    var n = 0;
    $$('.repo-card', grid).forEach(function (card) {
      var show = activeRepoCat === 'all' || card.getAttribute('data-cat') === activeRepoCat;
      card.hidden = !show;
      if (show) {
        n++;
        if (animate) {
          card.classList.remove('appear');
          void card.offsetWidth;
          card.classList.add('appear');
          card.style.animationDelay = Math.min(n - 1, 8) * 28 + 'ms';
        }
      }
    });
    var count = $('#repo-count');
    if (count) count.textContent = (activeRepoCat === 'all' ? '' : '显示 ') + n + ' / ' + REPOS.length + ' 个项目';
    $$('.pill', $('#repo-filter')).forEach(function (p) {
      var on = p.getAttribute('data-cat') === activeRepoCat;
      p.classList.toggle('is-active', on);
      p.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function buildGlobals() {
    var grid = $('#global-grid');
    if (!grid) return;
    grid.innerHTML = GLOBALS.map(function (g, i) {
      return '<a class="global-card" href="' + esc(g.url) + '" target="_blank" rel="noopener" style="--gc:' + g.rgb + ';--d:' + (i * 32) + 'ms">' +
        '<div class="global-top">' +
          '<span class="global-ico" aria-hidden="true"><svg viewBox="0 0 24 24">' + GICONS[g.icon] + '</svg></span>' +
          '<span class="global-kind">' + esc(g.kind) + '</span>' +
        '</div>' +
        '<h4>' + esc(g.name) + '</h4>' +
        '<p>' + esc(g.desc) + '</p>' +
        '<div class="global-foot"><span>' + esc(g.meta) + '</span><span class="go" aria-hidden="true">↗</span></div>' +
      '</a>';
    }).join('');
  }

  /* ---------- 导航与滚动 ---------- */
  function initNav() {
    var sidebar = $('#sidebar'), scrim = $('#scrim'), toggle = $('#nav-toggle'), closeBtn = $('#sidebar-close');
    function openNav() {
      if (!sidebar) return;
      sidebar.classList.add('is-open');
      if (scrim) scrim.hidden = false;
      if (toggle) toggle.setAttribute('aria-expanded', 'true');
      document.documentElement.style.overflow = 'hidden';
      if (closeBtn) closeBtn.focus();
    }
    function closeNav(returnFocus) {
      if (!sidebar) return;
      sidebar.classList.remove('is-open');
      if (scrim) scrim.hidden = true;
      if (toggle) toggle.setAttribute('aria-expanded', 'false');
      document.documentElement.style.overflow = '';
      if (returnFocus && toggle) toggle.focus();
    }
    if (toggle) toggle.addEventListener('click', openNav);
    if (closeBtn) closeBtn.addEventListener('click', function () { closeNav(true); });
    if (scrim) scrim.addEventListener('click', function () { closeNav(true); });
    $$('.side-link').forEach(function (a) { a.addEventListener('click', function () { closeNav(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeNav(true); });

    var sections = [
      { id: 'hero', spy: 'top' }, { id: 'atlas', spy: 'atlas' }, { id: 'studio', spy: 'studio' },
      { id: 'world', spy: 'world' }, { id: 'lab', spy: 'lab' }
    ];
    var ticking = false;
    function spy() {
      ticking = false;
      var y = window.pageYOffset + 160, current = 'top';
      sections.forEach(function (s) {
        var el = document.getElementById(s.id);
        if (el && el.offsetTop <= y) current = s.spy;
      });
      if (window.innerHeight + window.pageYOffset >= document.documentElement.scrollHeight - 40) current = 'lab';
      $$('[data-spy]').forEach(function (a) {
        var on = a.getAttribute('data-spy') === current;
        if (a.classList.contains('side-link')) a.classList.toggle('is-active', on);
        else a.classList.toggle('is-active', on);
      });
    }
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      window.setTimeout(spy, 40);
    }, { passive: true });
    spy();
  }

  function initReveal() {
    var pending = $$('.reveal');
    if (reducedMotion) {
      pending.forEach(function (el) { el.classList.add('in-view'); });
      return;
    }
    function check() {
      var vh = window.innerHeight || document.documentElement.clientHeight;
      pending = pending.filter(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < vh - 28 && r.bottom > 40) {
          el.classList.add('in-view');
          return false;
        }
        return true;
      });
    }
    function onScroll() { check(); }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    check();
    window.setTimeout(check, 320);
  }

  function initWorldTabs() {
    var tabs = $$('.world-tab');
    if (!tabs.length) return;
    function activate(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        var panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel) panel.hidden = !on;
      });
      if (focus) tab.focus();
    }
    tabs.forEach(function (tab, idx) {
      tab.addEventListener('click', function () { activate(tab, false); });
      tab.addEventListener('keydown', function (e) {
        var dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (!dir) return;
        e.preventDefault();
        activate(tabs[(idx + dir + tabs.length) % tabs.length], true);
      });
    });
  }

  /* ---------- 初始化 ---------- */
  function init() {
    injectSprite();
    buildFamilyPills();
    buildTable();
    buildRepoFilters();
    buildRepos();
    buildGlobals();
    paintRepos(false);
    paintSaved();
    paintAll();
    initNav();
    initReveal();
    initWorldTabs();

    // 家族筛选
    var familyFilter = $('#family-filter');
    if (familyFilter) familyFilter.addEventListener('click', function (e) {
      var b = e.target.closest('.pill'); if (!b) return;
      activeFamily = b.getAttribute('data-family') || 'all';
      $$('#ptable .pcol').forEach(function (col) {
        if (!col.hidden) { col.classList.remove('appear'); void col.offsetWidth; col.classList.add('appear'); }
      });
      paintAtlas();
    });

    // 需求 / 搜索
    var needFilter = $('#need-filter');
    if (needFilter) needFilter.addEventListener('change', paintAtlas);
    var search = $('#mech-search');
    if (search) search.addEventListener('input', function () { searchQuery = search.value; paintAtlas(); });

    // 周期表交互
    var ptable = $('#ptable');
    if (ptable) {
      ptable.addEventListener('click', function (e) {
        var b = e.target.closest('.el'); if (b) toggleMechanic(b.getAttribute('data-sym'));
      });
      ptable.addEventListener('mouseover', function (e) { var b = e.target.closest('.el'); if (b) showInfo(b.getAttribute('data-sym')); });
      ptable.addEventListener('mouseleave', resetInfo);
      ptable.addEventListener('focusin', function (e) { var b = e.target.closest('.el'); if (b) showInfo(b.getAttribute('data-sym')); });
      ptable.addEventListener('focusout', function (e) { if (!ptable.contains(e.relatedTarget)) resetInfo(); });
    }

    var btnClear = $('#btn-clear');
    if (btnClear) btnClear.addEventListener('click', function () { sel = []; setMsg(''); paintAll(); toast('已清空配方'); });
    var btnRand = $('#btn-rand');
    if (btnRand) btnRand.addEventListener('click', function () { applyRandom({ keep: true }); });
    var heroRandom = $('#hero-random');
    if (heroRandom) heroRandom.addEventListener('click', function () { applyRandom({ size: 4, scroll: true }); });

    // 标准配方 & 今日示例
    $$('.tpl').forEach(function (b) {
      b.addEventListener('click', function () {
        applyTemplate(b.getAttribute('data-set').split(','), b.textContent.trim(), false);
      });
    });
    $$('[data-template]').forEach(function (b) {
      b.addEventListener('click', function () {
        var set = b.getAttribute('data-template').split(',');
        var name = b.getAttribute('data-name') || (set.join(',') === 'Pl,Pt,Rn,Sh' ? '风险与保底' : '');
        applyTemplate(set, name, b.getAttribute('data-scroll') === 'studio');
      });
    });

    // 导出
    var btnMd = $('#btn-md');
    if (btnMd) btnMd.addEventListener('click', function () {
      if (!sel.length) { setMsg('先选至少一个机制再导出。'); return; }
      download('mechanic-' + M.encode(sel) + '.md', M.brief(sel, ($('#title').value || '').trim() || undefined), 'text/markdown;charset=utf-8');
      toast('已导出 Markdown 简报');
    });
    var btnJson = $('#btn-json');
    if (btnJson) btnJson.addEventListener('click', function () {
      if (!sel.length) { setMsg('先选至少一个机制再导出。'); return; }
      download('mechanic-' + M.encode(sel) + '.json', JSON.stringify(M.evaluate(sel), null, 1), 'application/json');
      toast('已导出 JSON');
    });
    var btnLink = $('#btn-link');
    if (btnLink) btnLink.addEventListener('click', function () {
      var u = location.href;
      var done = function () { setMsg('链接已复制：' + u); toast('链接已复制'); };
      var fail = function () { setMsg('复制失败，地址栏里的链接就是这个配方'); toast('复制失败，请手动复制地址栏'); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(done, fail);
      else fail();
    });
    var btnSave = $('#btn-save');
    if (btnSave) btnSave.addEventListener('click', function () {
      if (!sel.length) { setMsg('先选至少一个机制再收藏。'); toast('先选机制再收藏'); return; }
      var list = savedList();
      var title = ($('#title').value || '').trim() || ('配方 ' + (list.length + 1));
      list.unshift({ title: title, sel: sel.slice() });
      saveList(list);
      paintSaved();
      setMsg('已收藏到本机浏览器');
      toast('已收藏：' + title);
    });

    var savedUl = $('#saved');
    if (savedUl) savedUl.addEventListener('click', function (e) {
      var loadBtn = e.target.closest('[data-load]');
      var delBtn = e.target.closest('[data-del]');
      var list = savedList();
      if (loadBtn) {
        var item = list[+loadBtn.getAttribute('data-load')];
        if (!item) return;
        sel = item.sel.filter(function (s) { return M.BY[s]; }).slice(0, MAX);
        var t = $('#title'); if (t) t.value = item.title;
        setMsg('已载入收藏：' + item.title);
        paintAll();
        scrollToSection('studio');
        toast('已载入：' + item.title);
      }
      if (delBtn) {
        var idx = +delBtn.getAttribute('data-del');
        list.splice(idx, 1);
        saveList(list);
        paintSaved();
        toast('已删除收藏');
      }
    });

    // 世界图谱：GitHub 筛选
    var repoFilter = $('#repo-filter');
    if (repoFilter) repoFilter.addEventListener('click', function (e) {
      var b = e.target.closest('.pill'); if (!b) return;
      activeRepoCat = b.getAttribute('data-cat') || 'all';
      paintRepos(true);
    });

    // 标题输入回车不提交
    var titleInput = $('#title');
    if (titleInput) titleInput.addEventListener('keydown', function (e) { if (e.key === 'Enter') e.preventDefault(); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

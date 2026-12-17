/* app.js — 机制周期表页面交互。规则和计算全部在 lib/mech-core.js */
(function () {
  'use strict';
  var M = window.MechCore, MAX = 6, LS = 'mech04.saved.v1';
  var sel = M.decode(location.hash);
  var $ = function (s) { return document.querySelector(s); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function tcol(f) { return f.id === 'fb' ? '#161412' : '#fff'; }
  function famOf(id) { return M.FAM.filter(function (f) { return f.id === id; })[0]; }
  function buildTable() {
    var t = $('#ptable'), html = '';
    M.FAM.forEach(function (f, ci) {
      html += '<div class="pcol" role="group" aria-label="' + f.cn + '"><div class="phead" style="--c:' + f.color + ';--t:' + tcol(f) + '">' + f.cn + '</div>';
      M.MECHS.filter(function (m) { return m.fam === f.id; }).forEach(function (m) {
        var no = M.MECHS.indexOf(m) + 1;
        html += '<button type="button" class="el" data-sym="' + m.sym + '" style="--c:' + f.color + ';--t:' + tcol(f) + '" aria-pressed="false" title="' + esc(m.desc + '（参照：' + m.ref + '）') + '"><span class="no">' + no + '</span><span class="sym">' + m.sym + '</span><span class="nm">' + esc(m.name) + '</span></button>';
      });
      html += '</div>';
    });
    t.innerHTML = html;
    var nf = $('#need-filter'); nf.innerHTML = '<option value="">不限</option>' + Object.keys(M.NEEDS).map(function (k) { return '<option value="' + k + '">' + M.NEEDS[k] + '</option>'; }).join('');
  }
  function paint() {
    var need = $('#need-filter').value;
    document.querySelectorAll('.el').forEach(function (b) {
      var s = b.dataset.sym, on = sel.indexOf(s) >= 0; b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.classList.toggle('on', on);
      b.classList.toggle('dim', !!need && M.BY[s].needs.indexOf(need) < 0);
    });
    var r = M.evaluate(sel), out = $('#result');
    history.replaceState(null, '', sel.length ? '#c=' + M.encode(sel) : location.pathname + location.search);
    $('#formula').innerHTML = sel.length ? sel.map(function (s) { return '<span class="fchip" style="--c:' + famOf(M.BY[s].fam).color + ';--t:' + tcol(famOf(M.BY[s].fam)) + '">' + s + '</span>'; }).join('<i>·</i>') : '<span class="muted">点左边的元素，最多 ' + MAX + ' 个</span>';
    $('#score').textContent = sel.length ? r.score : '—';
    $('#score').parentNode.style.setProperty('--p', (sel.length ? r.score : 0) + '%');
    if (!sel.length) { out.innerHTML = '<p class="muted">还没有选机制。也可以点「随机配方」。</p>'; return; }
    var needBars = Object.keys(M.NEEDS).map(function (k) { var v = r.needs[k] || 0; return '<li class="' + (v ? '' : 'zero') + '"><span>' + M.NEEDS[k] + '</span><b style="width:' + Math.min(v, 3) / 3 * 100 + '%"></b><em>' + v + '</em></li>'; }).join('');
    out.innerHTML = '<p class="sess">时长：' + esc(r.session) + '　需求覆盖 ' + r.needsCovered + ' / 10</p><ul class="needs">' + needBars + '</ul>' +
      block('协同', r.syn.map(esc), 'syn') +
      block('冲突', r.con.map(function (c) { return esc(c.text) + (c.open ? ' <strong>未化解</strong>' : ' <span class="fixed">已由 ' + esc(c.fixedBy.join('、')) + ' 化解</span>'); }), 'con') +
      block('玩家可能抱怨', r.complaints.map(function (c) { return esc(c.cn) + '　<small>来自 ' + esc(c.from.join('、')) + '</small>' + (c.open ? ' <strong>未化解</strong>' : ' <span class="fixed">已由 ' + esc(c.fixedBy.join('、')) + ' 化解</span>'); }), 'comp') +
      (r.tips.length ? block('缺口', r.tips.map(esc), 'tip') : '') +
      '<details class="loop"><summary>核心循环一句话</summary><p>' + esc(M.brief(sel).split('## 核心循环（一句话）\n\n')[1].split('\n')[0]) + '</p></details>';
  }
  function block(title, items, cls) { return '<h4>' + title + '（' + items.length + '）</h4>' + (items.length ? '<ul class="' + cls + '">' + items.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul>' : '<p class="muted none">无</p>'); }
  function toggle(s) {
    var i = sel.indexOf(s);
    if (i >= 0) sel.splice(i, 1); else if (sel.length < MAX) sel.push(s); else { $('#msg').textContent = '最多 ' + MAX + ' 个机制。先去掉一个。'; return; }
    $('#msg').textContent = ''; paint();
  }
  function download(name, text, type) { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: type })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
  function saved() { try { return JSON.parse(localStorage.getItem(LS) || '[]'); } catch (e) { return []; } }
  function paintSaved() {
    var s = saved(); $('#saved').innerHTML = s.length ? s.map(function (x, i) { return '<li><button type="button" class="linkish" data-load="' + i + '">' + esc(x.title) + '</button> <code>' + esc(x.sel.join('·')) + '</code> <button type="button" class="x" data-del="' + i + '" aria-label="删除 ' + esc(x.title) + '">×</button></li>'; }).join('') : '<li class="muted">还没有收藏。</li>';
  }
  function init() {
    buildTable();
    $('#ptable').addEventListener('click', function (e) { var b = e.target.closest('.el'); if (b) toggle(b.dataset.sym); });
    $('#need-filter').addEventListener('change', paint);
    $('#btn-clear').onclick = function () { sel = []; paint(); };
    $('#btn-rand').onclick = function () {
      var seed = Math.floor(Math.random() * 1e9), r = M.randomCombo({ size: +$('#rand-size').value, keep: sel.slice(0, 2), need: $('#need-filter').value, seed: seed });
      if (!r) { $('#msg').textContent = '这个条件下没找到配方，换个需求试试。'; return; }
      sel = r.sel.slice(); $('#msg').textContent = '随机配方（种子 ' + seed + '，保留了你先选的前 2 个）'; paint();
    };
    $('#btn-md').onclick = function () { if (sel.length) download('mechanic-' + M.encode(sel) + '.md', M.brief(sel, $('#title').value.trim() || undefined), 'text/markdown;charset=utf-8'); };
    $('#btn-json').onclick = function () { if (sel.length) download('mechanic-' + M.encode(sel) + '.json', JSON.stringify(M.evaluate(sel), null, 1), 'application/json'); };
    $('#btn-link').onclick = function () { var u = location.href; (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { $('#msg').textContent = '链接已复制：' + u; }, function () { $('#msg').textContent = '复制失败，地址栏里的链接就是这个配方'; }); };
    $('#btn-save').onclick = function () { if (!sel.length) return; var s = saved(); s.unshift({ title: $('#title').value.trim() || ('配方 ' + (s.length + 1)), sel: sel.slice() }); localStorage.setItem(LS, JSON.stringify(s.slice(0, 30))); paintSaved(); $('#msg').textContent = '已收藏到本机浏览器'; };
    $('#saved').addEventListener('click', function (e) { var l = e.target.dataset.load, d = e.target.dataset.del, s = saved(); if (l != null) { sel = s[+l].sel.slice(); $('#title').value = s[+l].title; paint(); } if (d != null) { s.splice(+d, 1); localStorage.setItem(LS, JSON.stringify(s)); paintSaved(); } });
    document.querySelectorAll('.tpl').forEach(function (b) { b.onclick = function () { sel = b.dataset.set.split(','); $('#title').value = b.textContent; paint(); }; });
    paint(); paintSaved();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

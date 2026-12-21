/* =========================================================
   主程序：知识地图、讲解、实验室、题库、特效
   ========================================================= */
const SHORT = { m1: '整数运算', m2: '小数', m3: '因数倍数', m4: '分数', m5: '比和百分数', m6: '方程和负数', m7: '平面图形', m8: '立体图形', m9: '统计与广角' };
const modOf = id => MODS.find(m => m.id === id);
const questionBank = MODS.flatMap(m => m.qs.map(q => { q.mod = m.id; return q; }));
questionBank.forEach(q => { q.hints = Math.min(q.hints ?? q.steps.length - 1, q.steps.length - 1); });

/* ---------- 存储 ---------- */
const lsGet = (k, d) => { try { const v = localStorage.getItem(SLUG + '-' + k); return v === null ? d : v; } catch (e) { return d; } };
const lsSet = (k, v) => { try { localStorage.setItem(SLUG + '-' + k, v); } catch (e) { } };
const LS_KEY = SLUG + '-quiz-v1';
const store = {
  warn() { $('#storageNote').textContent = '浏览器无法保存记录，本次进度仅在当前页面有效。'; },
  load() {
    try { const data = JSON.parse(localStorage.getItem(LS_KEY)); return Object.fromEntries(questionBank.filter(q => ['ok', 'redo'].includes(data?.[q.id])).map(q => [q.id, data[q.id]])); }
    catch (e) { this.warn(); return {}; }
  },
  save(r) { try { localStorage.setItem(LS_KEY, JSON.stringify(r)); } catch (e) { this.warn(); } }
};
let rec = store.load();
const modStat = id => { const qs = questionBank.filter(q => q.mod === id); return { ok: qs.filter(q => rec[q.id] === 'ok').length, all: qs.length }; };

/* ---------- 年级写全称、难度星级、学习进度（讲解小节 + 实验卡片 + 题目都完成才点亮） ---------- */
const DIFF = { m1: 1, m2: 1, m3: 2, m4: 3, m5: 3, m6: 3, m7: 2, m8: 2, m9: 2 };   // 难度：1 星最容易，3 星最抽象
const GN = { 四: '四年级', 五: '五年级', 六: '六年级' };
const gradeFull = s => s.replace(/([四五六])([上下])/g, (_, g, t) => GN[g] + (t === '上' ? '上册' : '下册')).replace(/册 (\d+) /, '册 第$1单元：');
const lessonN = id => modOf(id).lesson.length;
/* 读取并校验学习记录：缺字段补上，编号去重、去掉越界的，防止旧数据或手工改动导致页面出错/错误点亮 */
function cleanLearn(raw) {
  const out = {};
  MODS.forEach(m => {
    const r = (raw && typeof raw === 'object' && raw[m.id]) || {}, n = Number.isInteger(r.n) && r.n > 0 ? Math.min(r.n, 20) : 0;
    const uniq = (arr, max) => [...new Set((Array.isArray(arr) ? arr : []).filter(x => Number.isInteger(x) && x >= 0 && x < max))];
    out[m.id] = { s: uniq(r.s, m.lesson.length), l: uniq(r.l, n || 20), n };
  });
  return out;
}
const readLearn = () => { try { return cleanLearn(JSON.parse(lsGet('learn', '{}'))); } catch (e) { return cleanLearn({}); } };
let learn = readLearn();
const LK = id => learn[id];
/* 保存前先和最新记录合并（取并集），避免两个标签页互相覆盖 */
const saveLearn = () => {
  const cur = readLearn();
  MODS.forEach(m => { const a = cur[m.id], b = learn[m.id]; b.s = [...new Set([...a.s, ...b.s])]; b.l = [...new Set([...a.l, ...b.l])]; });
  lsSet('learn', JSON.stringify(learn));
};
window.addEventListener('storage', e => { if (e.key === SLUG + '-learn') { learn = readLearn(); renderMap(); } });
const learnedAll = id => { const L = LK(id); return L.s.length >= lessonN(id) && L.n > 0 && L.l.filter(x => x < L.n).length >= L.n; };
const isLit = id => { const s = modStat(id); return learnedAll(id) && s.ok === s.all; };
const litStars = () => MODS.reduce((n, m) => n + (isLit(m.id) ? DIFF[m.id] : 0), 0);
const starsHtml = (id, cls = '') => { const lit = isLit(id), d = DIFF[id]; return `<span class="star${lit ? ' lit' : ''} ${cls}" title="难度 ${d} 星${lit ? '，已点亮' : '，学完并做对全部题目才会点亮'}">${(lit ? '★' : '☆').repeat(d)}</span>`; };
const stateText = id => { const L = LK(id), s = modStat(id); return isLit(id) ? '✅ 已点亮' : (L.s.length || L.l.length || s.ok || questionBank.some(q => q.mod === id && rec[q.id] === 'redo')) ? '学习中' : '未学习'; };

/* ---------- Tabs ---------- */
let currentView = 'lab';
function setView(v) {
  currentView = v;
  $$('.tab').forEach(x => x.classList.toggle('on', x.dataset.view === v));
  $('#v-lab').hidden = v !== 'lab'; $('#v-quiz').hidden = v !== 'quiz'; $('#v-game').hidden = v !== 'game'; $('#v-exam').hidden = v !== 'exam';
  if (window.GAME_UI) { if (v === 'game') GAME_UI.list(); else GAME_UI.stop(); }  // 离开游戏页时停掉计时器
  window.scrollTo(0, 0);
}
$$('.tab').forEach(b => b.addEventListener('click', () => setView(b.dataset.view)));

/* ---------- 知识地图 + 模块切换 ---------- */
let curMod = modOf(lsGet('mod', 'm1')) ? lsGet('mod', 'm1') : 'm1';
let labActs = {};
const HUE = { m1: 210, m2: 172, m3: 285, m4: 28, m5: 338, m6: 140, m7: 50, m8: 248, m9: 90 };
function renderMap() {
  const nx = nextMod().id;
  $('#mods').innerHTML = MODS.map((m, i) => `<button class="mod${m.id === curMod ? ' on' : ''}${isLit(m.id) ? ' lit' : ''}" data-m="${m.id}" style="--mh:${HUE[m.id]}"><span class="mi">${m.ico}</span><span class="mn"><em>${i + 1}</em>${m.name}</span><span class="mg">${gradeFull(m.grades)}</span><span class="mst">难度 ${starsHtml(m.id)}<span>${stateText(m.id)}</span></span>${m.id === nx ? '<span class="rec">👈 今天从这里</span>' : ''}</button>`).join('')
    + `<button class="mod exam" id="examTile"><span class="mi">📝</span><span class="mn">期末考试</span><span class="mg">每个模块抽 2 题，共 ${MODS.length * 2} 题</span><span class="mst"><span>${window.EX && !EX.done ? '👉 有一份没考完的卷子，点这里继续' : '先学完再来，也可以随时试试'}</span></span></button>`;
  $$('#mods .mod[data-m]').forEach(b => b.addEventListener('click', () => { selectModule(b.dataset.m); $('#modHead').scrollIntoView({ behavior: 'smooth', block: 'start' }); }));
  $('#examTile').addEventListener('click', () => window.startExam && startExam(false));
  renderToday(); renderCheck();
}
/* 下一个还没点亮的模块；都亮了就回到第一个 */
const nextMod = () => MODS.find(m => !isLit(m.id)) || MODS[0];
/* 当前模块的“点亮小清单”：看完讲解 + 玩过实验 + 做对题目 */
function renderCheck() {
  const box = $('#mhCheck'); if (!box) return;
  const id = curMod, m = modOf(id), L = LK(id), s = modStat(id);
  const item = (done, t, a, b) => `<span class="ck${done ? ' ok' : ''}">${done ? '✅' : '⬜'} ${t} ${a}/${b}</span>`;
  box.innerHTML = item(L.s.length >= m.lesson.length, '看完讲解', Math.min(L.s.length, m.lesson.length), m.lesson.length) + item(L.n > 0 && L.l.length >= L.n, '玩过实验', L.l.length, L.n || '?') + item(s.ok === s.all, '做对题目', s.ok, s.all)
    + `<span>难度 ${starsHtml(id)} ${isLit(id) ? '🎉 已点亮！' : '三项都完成就点亮'}</span>`;
}
/* 首页的“今天只学一小步”：一次只给三个轻松的选择 */
function renderToday() {
  const box = $('#today'); if (!box) return;
  const ok = litStars(), all = MODS.every(m => isLit(m.id)), m = nextMod();
  box.innerHTML = all
    ? `<div class="t-h">🎉 ${NAME}，所有的星星都点亮啦！</div><p class="t-s">想复习哪个，从下面的地图里挑一个就行。</p><div class="t-opts"><button class="btn primary" data-go="game">🎮 玩个小游戏放松一下</button></div>`
    : `<div class="t-h">🌱 ${NAME}，今天只学<b>一小步</b>就很棒</div>
       <p class="t-s">不用一次学完，也不用赶进度。想先做哪件事，点一个就好：</p>
       <div class="t-opts"><button class="btn primary" data-go="learn">▶ 看看「${SHORT[m.id]}」的小实验</button><button class="btn" data-go="quiz">✏️ 做 5 道「${SHORT[m.id]}」小题</button><button class="btn" data-go="game">🎮 先玩个小游戏</button></div>
       <div class="t-star">${ok ? `⭐ 你已经点亮 ${ok} 颗星啦，继续一个一个来～` : '每个模块的星星有多有少（越难越多）：看完讲解、玩过实验、做对全部题目，才会点亮 ⭐'}</div>`;
  $$('#today [data-go]').forEach(b => b.onclick = () => {
    const g = b.dataset.go;
    if (g === 'game') return setView('game');
    if (g === 'quiz') { setFilter(m.id); return setView('quiz'); }
    selectModule(m.id); const d = $('#labStack details'); if (d) d.open = true; $('#modHead').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}
function selectModule(id) {
  curMod = id; lsSet('mod', id);
  const m = modOf(id), idx = MODS.indexOf(m);
  renderMap();
  $('#modHead').innerHTML = `<div class="mh-t"><span>${m.ico}</span><div><h2>模块 ${idx + 1}　${m.name}</h2><div class="units">${m.units.map(u => `<i>${gradeFull(u)}</i>`).join('')}</div></div></div>
    <div class="modnav"><button class="btn" id="bPrev" ${idx === 0 ? 'disabled' : ''}>← 上一模块</button><button class="btn" id="bNext" ${idx === MODS.length - 1 ? 'disabled' : ''}>下一模块 →</button></div>
    <div class="mhcheck" id="mhCheck"></div>
    <details class="why"><summary>${(m.why.match(/^<b>(.*?)<\/b>/) || [0, '和初一的关系：'])[1].replace(/[：:]$/, '')}</summary><div>${m.why.replace(/^<b>.*?<\/b>/, '')}</div></details>`;
  $('#v-lab').style.setProperty('--mh', HUE[id]);
  $('#bPrev').onclick = () => selectModule(MODS[idx - 1].id);
  $('#bNext').onclick = () => selectModule(MODS[idx + 1].id);
  buildLesson(m);
  $('#rules').innerHTML = m.rules;
  labActs = m.lab.build($('#labStack'), $('#labSide')) || {};
  foldLab();
  $('#principle').open = false; $('#lesson').open = false;   // 切到哪个模块都先收起，想看再点开
  $('#bGoQ').textContent = `去做「${SHORT[id]}」闯关题 →`;
  renderMap();   // 实验卡数量校正后再统一刷新，地图和清单保持一致
  if (window.renderVideo) renderVideo(id);
  paintCards(id);
}
/* 给本模块页里的每张卡片分配不同的色相：相邻两张差 53°，一眼能分开 */
function paintCards(id) {
  const base = HUE[id] || 210, list = [$('#modHead'), $('#lesson'), ...$$('#videoBox .videocard'), ...$$('#labStack > .card, #labStack > details'), $('#principle'), $('#v-lab .gotoq')].filter(Boolean);
  [...new Set(list.filter(Boolean))].forEach((el, i) => { el.classList.add('pc'); el.style.setProperty('--ch', (base + i * 53) % 360); });
}
const NARROW = matchMedia('(max-width:1060px)');
/* 调节面板不再单独成一块：按模块把它拆开，放进各自的实验卡里（卡片一打开，数字框就在眼前） */
const PANEL_MAP = { m1: [0], m2: [0, 1], m3: [0], m4: [0, 0], m5: [0, 1], m6: [0, 1], m7: [0], m8: [0], m9: [0, 1] };
function dockPanels() {
  const side = $('#labSide'), bodies = $$('#labStack > details.foldcard > .labbody'); if (!side || !bodies.length) return;
  const map = PANEL_MAP[curMod] || [0], groups = [];
  [...side.children].forEach(el => {
    if (el.classList.contains('sep')) { el.remove(); return; }
    if (el.classList.contains('card-h') || !groups.length) groups.push([]);
    groups[groups.length - 1].push(el);
  });
  const panels = new Map();
  groups.forEach((g, gi) => {
    const ci = Math.min(map[Math.min(gi, map.length - 1)], bodies.length - 1), body = bodies[ci];
    let pn = panels.get(ci);
    if (!pn) {
      pn = document.createElement('div'); pn.className = 'labpanel'; pn.innerHTML = '<div class="lp-t">🎛 在这里改数字、点按钮，下面的图就跟着变</div>';
      const sub = body.querySelector('.sub2'); if (sub) sub.after(pn); else body.prepend(pn);
      panels.set(ci, pn);
    }
    g.forEach(el => pn.append(el));
  });
  numify($('#labStack'));
  if (!dockPanels.mo) { dockPanels.mo = new MutationObserver(() => numify($('#labStack'))); dockPanels.mo.observe($('#labStack'), { childList: true, subtree: true }); }
}
/* 数字输入框：左右各一个 − ＋ 按钮，直接输入也行；输入到一半不合法时先不刷新，输完（回车/点别处）再自动改成最近的合法数 */
function numify(root) {
  $$('input.numin:not([data-nf])', root).forEach(inp => {
    inp.dataset.nf = '1'; inp._last = inp.value;
    const box = document.createElement('span'); box.className = 'numbox';
    const mk = (t, d) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'nb'; b.textContent = t; b.dataset.d = d; b.setAttribute('aria-label', d > 0 ? '加一点' : '减一点'); return b; };
    inp.before(box); box.append(mk('−', -1), inp, mk('＋', 1));
    if (+inp.min < 0) inp.removeAttribute('inputmode'); else inp.setAttribute('inputmode', +inp.step && +inp.step % 1 ? 'decimal' : 'numeric');
  });
}
const decOf = x => (String(x).split('.')[1] || '').length;
function snapNum(inp, n) {
  const st = +inp.step || 1, mn = +inp.min, mx = +inp.max;
  const v = Math.min(mx, Math.max(mn, Math.round((n - mn) / st) * st + mn));
  return +v.toFixed(Math.max(decOf(inp.step || 1), decOf(inp.min)));
}
document.addEventListener('input', e => {
  const el = e.target; if (!el.classList || !el.classList.contains('numin')) return;
  const n = +el.value, st = +el.step || 1, mn = +el.min, mx = +el.max, q = (n - mn) / st;
  const ok = el.value.trim() !== '' && isFinite(n) && n >= mn && n <= mx && Math.abs(q - Math.round(q)) < 1e-6;
  el.classList.toggle('bad', !ok);
  if (ok) el._last = el.value; else { e.stopImmediatePropagation(); }
}, true);
document.addEventListener('change', e => {
  const el = e.target; if (!el.classList || !el.classList.contains('numin')) return;
  const n = +el.value, v = el.value.trim() === '' || !isFinite(n) ? (el._last ?? el.min) : snapNum(el, n);
  if (String(v) !== el.value || el.classList.contains('bad')) { el.value = v; el.classList.remove('bad'); el.dispatchEvent(new Event('input', { bubbles: true })); }
});
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('.numbox .nb'); if (!b) return;
  const inp = b.parentNode.querySelector('input'), st = +inp.step || 1;
  inp.value = snapNum(inp, (+inp.value || +inp.min) + st * +b.dataset.d); inp.classList.remove('bad');
  inp.dispatchEvent(new Event('input', { bubbles: true }));
});
/* 把每个实验卡片做成可折叠的：电脑上默认全开，手机上默认全收起 */
function foldLab() {
  const narrow = NARROW.matches, owner = curMod;
  $$('#labStack > .labcard').forEach((c, ci) => {
    const h = c.querySelector(':scope > h3'); if (!h) return;
    const d = document.createElement('details'), sm = document.createElement('summary'), body = document.createElement('div');
    d.className = c.className + ' foldcard'; sm.className = 'card-h'; sm.appendChild(h); body.className = 'labbody';
    while (c.firstChild) body.appendChild(c.firstChild);
    d.append(sm, body); c.replaceWith(d);
    d.open = false;   // 打开页面时所有卡片都先收起，想看哪个点哪个
    d.addEventListener('toggle', () => {
      if (d._skip) { d._skip = false; return; }   // 点“试一试”一键全开时不算“逐张看过”
      if (!d.open || !d.isConnected || curMod !== owner) return;   // 旧模块残留的事件直接忽略
      const L = LK(owner); if (!L.l.includes(ci)) { L.l.push(ci); saveLearn(); renderMap(); }   // 记下这张实验卡看过了
    });
  });
  const cards = $$('#labStack > details.foldcard').length;
  { const L = LK(owner); L.n = cards; L.l = L.l.filter(x => x < cards); saveLearn(); }
  dockPanels();
}
const openLab = () => $$('#labStack details.foldcard').forEach(d => { if (!d.open) { d._skip = true; d.open = true; } });
function buildLesson(m) {
  $('#lessonTitle').textContent = '课程讲解：' + m.name;
  $('#lessonSub').innerHTML = `${m.lesson.length} 个小节 · 每节先看生活例子，再学知识点<span class="lesson-more">　看不懂实验时先点开这里，带 ▶ 的按钮能一键到下面的实验里试一试</span>`;
  const body = $('#lessonBody');
  body.innerHTML = `<div class="lesson-nav">${m.lesson.map((l, i) => `<button data-i="${i}">${i + 1}. ${l.t}</button>`).join('')}</div>` +
    m.lesson.map((l, i) => `<details class="sec" id="sec${i}">
      <summary><span class="no">${i + 1}</span>${l.t}<span class="sub">${l.sub}</span></summary>
      <div class="sec-body"><div><div class="life"><span>🏠 生活里见过吗？</span>${l.life}</div>${l.html}${l.btn ? `<button class="btn try" data-act="${l.btn[0]}">${l.btn[1]}</button>` : ''}</div><div class="fig">${l.fig()}</div></div>
    </details>`).join('');
  $$('details.sec', body).forEach((d, i) => d.addEventListener('toggle', () => {   // 记下这一小节看过了
    if (!d.open || !d.isConnected || curMod !== m.id) return;
    const L = LK(m.id); if (!L.s.includes(i)) { L.s.push(i); saveLearn(); renderMap(); }
  }));
  $$('.lesson-nav button', body).forEach(b => b.addEventListener('click', () => { const d = $('#sec' + b.dataset.i); d.open = true; d.scrollIntoView({ behavior: 'smooth', block: 'start' }); }));
  $$('.try', body).forEach(b => b.addEventListener('click', () => { const f = labActs[b.dataset.act]; openLab(); if (f) f(); }));
}
$('#bGoQ').addEventListener('click', () => { setFilter(curMod); setView('quiz'); });

/* =========================================================
   答对特效：凑成整体（饼）/ 方块拼满（面积）/ 天平平衡（等式）
   ========================================================= */
const FX = (() => {
  const reduce = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  let cv = null, cx = null, W = 0, H = 0, R = 1, effects = [], running = false, last = 0;
  function ensure() {
    if (!cv) { cv = document.createElement('canvas'); cv.id = 'fx'; document.body.appendChild(cv); cx = cv.getContext('2d'); }
    R = Math.min(window.devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * R; cv.height = H * R;
  }
  const c01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = k => 1 - Math.pow(1 - k, 3);
  function label(text, x, y, color, k) {
    const sc = k < 1 ? 0.6 + 0.4 * ease(k) + Math.sin(k * PI) * 0.12 : 1;
    cx.save(); cx.translate(x, y); cx.scale(sc, sc);
    cx.font = '700 17px "PingFang SC","Microsoft YaHei",sans-serif';
    const w = cx.measureText(text).width + 28;
    cx.fillStyle = TC.labelBg; cx.beginPath(); cx.roundRect(-w / 2, -17, w, 34, 17); cx.fill();
    cx.strokeStyle = color; cx.lineWidth = 1.5; cx.stroke();
    cx.fillStyle = color; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(text, 0, 1);
    cx.restore();
  }
  const fills = () => [TC.fill1, TC.fill2, TC.fill3];
  // 饼：n 块扇形从四面八方飞来，拼成一个完整的圆（= 1 / 100%）
  function pie(x, y, o) {
    const n = o.n, Rr = o.R, T = o.T, parts = Array.from({ length: n }, (_, i) => ({ a: Math.random() * TAU, d: Rr * (2 + Math.random()), rot: (Math.random() - .5) * 3, delay: i * (o.gap || .07) }));
    return {
      t: 0,
      step(dt) {
        const t = (this.t += dt); if (t > T) return false;
        const fade = t < T - .4 ? 1 : c01((T - t) / .4), fl = fills();
        cx.globalAlpha = fade;
        parts.forEach((p, i) => {
          const k = ease(c01((t - p.delay) / .45)); if (k <= 0) return;
          const ox = x + Math.cos(p.a) * p.d * (1 - k), oy = y + Math.sin(p.a) * p.d * (1 - k), a0 = -PI / 2 + TAU * i / n + p.rot * (1 - k), a1 = a0 + TAU / n;
          cx.beginPath(); cx.moveTo(ox, oy); cx.arc(ox, oy, Rr, a0, a1); cx.closePath();
          cx.fillStyle = fl[i % 3]; cx.fill(); cx.strokeStyle = TC.panel; cx.lineWidth = 2; cx.stroke();
        });
        const doneAt = parts[n - 1].delay + .45;
        if (t > doneAt) { const g = c01((t - doneAt) / .5); cx.strokeStyle = TC.green; cx.lineWidth = 3; cx.globalAlpha = fade * (1 - g * .6); cx.beginPath(); cx.arc(x, y, Rr + 4 + g * 18, 0, TAU); cx.stroke(); }
        cx.globalAlpha = 1;
        if (t > doneAt) label(o.text, x, y + Rr + 30, TC.green, c01((t - doneAt) / .3));
        return true;
      }
    };
  }
  // 方块：小方块一行行落下，拼满一个长方形（面积 / 体积 / 百格）
  function blocks(x, y, o) {
    const r = o.r, c = o.c, s = o.s, T = o.T, W0 = c * s, H0 = r * s;
    return {
      t: 0,
      step(dt) {
        const t = (this.t += dt); if (t > T) return false;
        const fade = t < T - .4 ? 1 : c01((T - t) / .4), fl = fills();
        cx.globalAlpha = fade;
        for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) {
          const delay = ((r - 1 - i) * c + j) * (o.gap || .025), k = c01((t - delay) / .35); if (k <= 0) continue;
          const bx = x - W0 / 2 + j * s, by = y - H0 / 2 + i * s - (1 - ease(k)) * 160;
          cx.fillStyle = fl[(i + j) % 2 ? 0 : 2]; cx.fillRect(bx + 1, by + 1, s - 2, s - 2);
        }
        const doneAt = (r * c - 1) * (o.gap || .025) + .35;
        if (t > doneAt) { const g = c01((t - doneAt) / .4); cx.strokeStyle = TC.green; cx.lineWidth = 3; cx.globalAlpha = fade * (1 - g * .5); cx.strokeRect(x - W0 / 2 - 3 - g * 8, y - H0 / 2 - 3 - g * 8, W0 + 6 + g * 16, H0 + 6 + g * 16); }
        cx.globalAlpha = 1;
        if (t > doneAt) label(o.text, x, y + H0 / 2 + 30, TC.green, c01((t - doneAt) / .3));
        return true;
      }
    };
  }
  // 天平：从倾斜晃到水平（= 两边相等）；wrong=true 时从水平歪下去（≠）
  function scale(x, y, o) {
    const L = o.L, T = o.T;
    return {
      t: 0,
      step(dt) {
        const t = (this.t += dt); if (t > T) return false;
        const fade = t < T - .35 ? 1 : c01((T - t) / .35);
        const ang = o.wrong ? .32 * (1 - Math.exp(-6 * t) * Math.cos(10 * t)) : .38 * Math.exp(-3.2 * t) * Math.cos(8 * t);
        cx.globalAlpha = fade;
        cx.fillStyle = TC.line; cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x - 18, y + 62); cx.lineTo(x + 18, y + 62); cx.closePath(); cx.fill();
        const dx = Math.cos(ang) * L / 2, dy = Math.sin(ang) * L / 2;
        cx.strokeStyle = TC.text; cx.lineWidth = 3.5; cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(x - dx, y - dy); cx.lineTo(x + dx, y + dy); cx.stroke();
        [[-1, TC.fill1, o.wrong ? 1 : 2], [1, TC.fill2, o.wrong ? 3 : 2]].forEach(([sd, col, nb]) => {
          const px = x + sd * dx, py = y + sd * dy;
          cx.strokeStyle = TC.muted; cx.lineWidth = 1.5; cx.beginPath(); cx.moveTo(px, py); cx.lineTo(px - 24, py + 26); cx.moveTo(px, py); cx.lineTo(px + 24, py + 26); cx.stroke();
          cx.fillStyle = TC.line; cx.fillRect(px - 32, py + 26, 64, 5);
          cx.fillStyle = col; for (let k = 0; k < nb; k++) cx.fillRect(px - 26 + k * 18, py + 10, 15, 15);
        });
        cx.fillStyle = TC.gold; cx.beginPath(); cx.arc(x, y, 5, 0, TAU); cx.fill();
        cx.globalAlpha = 1;
        const lt = o.wrong ? .45 : .5;
        if (t > lt) label(o.text, x, y + 92, o.wrong ? TC.coral : TC.green, c01((t - lt) / .3));
        return true;
      }
    };
  }
  function loop(now) {
    const dt = Math.min(.05, (now - last) / 1000 || 1 / 60); last = now;
    cx.setTransform(R, 0, 0, R, 0, 0); cx.clearRect(0, 0, W, H);
    effects = effects.filter(e => e.step(dt));
    if (effects.length) requestAnimationFrame(loop); else { running = false; cx.clearRect(0, 0, W, H); }
  }
  function add(e) { effects.push(e); if (!running) { running = true; last = performance.now(); requestAnimationFrame(loop); } }
  let actx = null;
  function tone(freqs, gap, dur, vol, type = 'sine') {
    if (!soundOn()) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const now = actx.currentTime;
      freqs.forEach((f, i) => {
        const o = actx.createOscillator(), g = actx.createGain(), t0 = now + i * gap;
        o.type = type; o.frequency.value = f;
        g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + .015); g.gain.exponentialRampToValueAtTime(.0008, t0 + dur);
        o.connect(g).connect(actx.destination); o.start(t0); o.stop(t0 + dur + .05);
      });
    } catch (e) { }
  }
  const SND_KEY = SLUG + '-sound';
  function soundOn() { try { return localStorage.getItem(SND_KEY) !== 'off'; } catch (e) { return true; } }
  function setSound(on) { try { localStorage.setItem(SND_KEY, on ? 'on' : 'off'); } catch (e) { } }
  return {
    soundOn, setSound,
    beep(ok) { ok ? tone([659.25, 987.77], .08, .28, .05) : tone([311.13, 329.63], 0, .35, .04, 'triangle'); },
    correct(optEl, kind, text) {
      // 音效：和谐的大三和弦 = “两边相等”的和谐感；方块落下是一串上行音
      if (kind === 'blocks') tone([523.25, 587.33, 659.25, 783.99], .07, .35, .06); else if (kind === 'pie') tone([523.25, 659.25, 783.99, 1046.5], .09, .45, .06); else tone([392, 523.25, 659.25], 0, .7, .06);
      if (reduce()) return;
      ensure();
      const o = optEl.getBoundingClientRect(), small = W < 600, x = o.left + o.width / 2, y = Math.max(90, o.top + o.height / 2 - 40);
      if (kind === 'pie') add(pie(x, y, { n: 6, R: small ? 36 : 46, T: 1.9, text }));
      else if (kind === 'blocks') { const r = 3, c = 4; add(blocks(x, y, { r, c, s: small ? 17 : 22, T: 1.9, text })); }
      else add(scale(x, y - 10, { L: small ? 150 : 190, T: 1.8, text }));
    },
    wrong(optEl) {
      tone([311.13, 329.63], 0, .5, .045, 'triangle');            // 两个挨得很近的音 → 不和谐的“嗡”
      if (reduce()) return;
      ensure();
      const o = optEl.getBoundingClientRect();
      add(scale(o.left + o.width / 2, Math.max(70, o.top + o.height / 2 - 50), { L: 150, T: 1.3, wrong: true, text: '≠ 两边不相等 · 再想想' }));
    },
    finale(text) {
      tone([523.25, 659.25, 783.99, 1046.5, 1318.5], .11, 1.2, .07);
      if (reduce()) return;
      ensure();
      const m = Math.min(W, H);
      add(pie(W / 2, H / 2 - m * .08, { n: 12, R: m * .2, T: 3.4, gap: .1, text }));
    }
  };
})();
let streak = 0;

/* =========================================================
   题库
   ========================================================= */
let qFilter = (() => { const f = lsGet('filter', 'all'); return f === 'all' || modOf(f) ? f : 'all'; })();
const scopeQs = () => questionBank.filter(q => qFilter === 'all' || q.mod === qFilter);
const LV = { 1: ['基础', 'l1'], 2: ['中档', 'l2'], 3: ['提高', 'l3'] };
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };

function renderFilter() {
  $('#qFilter').innerHTML = `<button class="btn${qFilter === 'all' ? ' on' : ''}" data-f="all">全部模块</button>` +
    MODS.map((m, i) => { const s = modStat(m.id); return `<button class="btn${qFilter === m.id ? ' on' : ''}" data-f="${m.id}">${m.ico} ${SHORT[m.id]}${s.ok === s.all ? ' ✅' : ''}</button>`; }).join('');
  $$('#qFilter .btn').forEach(b => b.addEventListener('click', () => setFilter(b.dataset.f)));
}
function setFilter(f) { qFilter = f; lsSet('filter', f); renderFilter(); drawSet(); }
function updateProgress() {
  const qs = scopeQs(), ok = qs.filter(q => rec[q.id] === 'ok').length, re = qs.filter(q => rec[q.id] === 'redo').length;
  $('#qOk').textContent = ok; $('#qAll').textContent = qs.length;
  $('#qScope').textContent = qFilter === 'all' ? '' : `（${modOf(qFilter).name}：${ok}/${qs.length}）`;
  $('#sOk').textContent = ok; $('#sRe').textContent = re; $('#sNo').textContent = qs.length - ok - re;
  $('#qBar').style.width = (ok / qs.length * 100) + '%';
  renderFilter(); renderMap();
}
function statusText(id) { const s = rec[id]; return s === 'ok' ? ['已做对', 'ok'] : s === 'redo' ? ['待重做', 'redo'] : ['未做', '']; }
function showDone() {
  const m = qFilter === 'all' ? null : modOf(qFilter), idx = m ? MODS.indexOf(m) : -1, next = m && MODS[idx + 1];
  $('#qList').innerHTML = `<div class="card done"><h2>🎉 ${NAME}太厉害了！${m ? `「${m.name}」${m.qs.length} 题` : `全部 ${questionBank.length} 题`}全部攻克！</h2><p class="note">${next ? `接着学下一个模块：${next.ico} ${next.name}。` : '可以点“重置全部做题记录”再刷一遍，或者回到学习实验室复习。'}</p>${next ? `<p><button class="btn primary" id="bNextMod">去学「${SHORT[next.id]}」→</button></p>` : ''}</div>`;
  if (next) $('#bNextMod').onclick = () => { selectModule(next.id); setView('lab'); };
  qShow(0);
  window.scrollTo(0, 0);
}
function drawSet() {
  const pool = scopeQs().filter(q => rec[q.id] !== 'ok');
  const previous = new Set($$('.q').map(el => el.dataset.id));
  const candidates = status => shuffle(pool.filter(q => rec[q.id] === status)).sort((a, b) => Number(previous.has(a.id)) - Number(previous.has(b.id)));
  const pick = candidates('redo').concat(candidates(undefined)).slice(0, 5);
  updateProgress();
  if (!pick.length) return showDone();
  const box = $('#qList'); box.innerHTML = '';
  pick.forEach((q, i) => box.appendChild(renderQ(q, i + 1)));
  qShow(0); $('#qRest').hidden = true;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
/* 手机上一次只显示一道题，底部翻页条切换（电脑上仍是整组题一起排开） */
const ONE_Q = matchMedia('(max-width:720px)');
let qi = 0;
function qDots() {
  const qs = $$('#qList .q');
  $('#qDots').innerHTML = qs.map((q, k) => { const s = $('.qst', q).classList; return `<i class="${k === qi ? 'cur ' : ''}${s.contains('ok') ? 'ok' : s.contains('redo') ? 'redo' : ''}"></i>`; }).join('');
}
function qShow(i, scroll) {
  const qs = $$('#qList .q'), on = ONE_Q.matches && qs.length > 0;
  qi = Math.max(0, Math.min(qs.length - 1, i));
  document.body.classList.toggle('qone', on);
  qs.forEach((q, k) => q.classList.toggle('qcur', k === qi));
  $('#qPager').hidden = !on;
  if (!on) return;
  $('#qPrev').disabled = qi === 0;
  $('#qNextQ').textContent = qi === qs.length - 1 ? '换一组 ›' : '下一题 ›';
  qDots();
  if (scroll) window.scrollTo({ top: Math.max(0, $('#qList').getBoundingClientRect().top + scrollY - 56), behavior: 'smooth' });
}
$('#qPrev').addEventListener('click', () => qShow(qi - 1, true));
$('#qNextQ').addEventListener('click', () => { if (qi >= $$('#qList .q').length - 1) drawSet(); else qShow(qi + 1, true); });
ONE_Q.addEventListener('change', () => qShow(qi));
/* 一组 5 题都答过后，轻轻提醒可以休息，不催着继续 */
function qRestCheck() {
  const qs = $$('#qList .q'), box = $('#qRest');
  const done = qs.length > 0 && qs.every(q => q.dataset.t === '1');   // 只算这一组里亲手做过的，上次留下的“待重做”不算
  if (!done) { box.hidden = true; return; }
  if (!box.hidden) return;
  box.innerHTML = `<b>🎉 ${NAME}，这一组做完啦！</b><p>休息一下，喝口水 🍵 想继续就换一组，想放松就去玩个游戏，都可以～</p><div class="row"><button class="btn primary" id="qRestNext">换一组</button><button class="btn" id="qRestGame">🎮 玩个游戏</button></div>`;
  box.hidden = false;
  $('#qRestNext').onclick = drawSet; $('#qRestGame').onclick = () => setView('game');
}
new MutationObserver(() => { if (ONE_Q.matches) qDots(); qRestCheck(); }).observe($('#qList'), { subtree: true, attributes: true, attributeFilter: ['class'] });

function renderQ(q, no) {
  const m = modOf(q.mod);
  const el = document.createElement('article');
  el.className = 'card q'; el.dataset.id = q.id;
  const order = shuffle([0, 1, 2, 3]);
  const [st0, sc] = statusText(q.id);
  const correctKey = 'ABCD'[order.indexOf(q.ans)];
  el.innerHTML = `
    <div class="q-h"><span class="qno">第 ${no} 题</span><span class="tag">${m.ico} ${q.tag}</span><span class="lv ${LV[q.lv][1]}">${LV[q.lv][0]}</span><span class="qst ${sc}">${st0}</span></div>
    <div class="qbody">
      <div>
        <div class="stem">${q.stem}</div>
        <div class="opts">${order.map((o, k) => `<button class="opt" data-o="${o}"><span class="k">${'ABCD'[k]}</span><span>${q.opts[o]}</span></button>`).join('')}</div>
        <div class="qact"><button class="btn primary sub" disabled>提交答案</button><button class="btn peek">没思路？给点提示</button><span class="fb"></span></div>
      </div>
      <div class="fig">${q.fig()}</div>
    </div>
    <div class="exp" hidden>
      <div class="hl life" hidden><span>🏠 提示 1 · 生活联想</span>${q.life || q.plain}</div>
      <div class="hl plain" hidden><span>提示 2 · 一句话看懂</span>${q.plain}</div>
      <div class="hl hl3" hidden><div class="formula"><span>提示 3 · 核心方法</span>${q.formula}</div>
        ${q.tip ? `<details class="tip" open><summary>💡 解题技巧</summary><div class="tip-c">${q.tip}</div></details>` : ''}</div>
      <h4 class="hint-h" hidden>推导</h4>
      <ol class="steps">${q.steps.map((s, i) => `<li class="${i < q.hints ? 'hint' : 'final'}" hidden>${s}</li>`).join('')}</ol>
      <button class="btn nexthint"></button>
      <div class="ansbox"><span class="ans-hint">想好了可以重新选择作答；实在想不出来，再看答案。</span><button class="btn showans">👁 查看正确答案和完整推导</button><div class="ans" hidden>正确答案：<b>${correctKey}</b>　${q.opts[q.ans]}</div></div>
    </div>`;
  let chosen = null, locked = false, peeked = false, wrongs = 0;
  const opts = $$('.opt', el), sub = $('.sub', el), peek = $('.peek', el), fb = $('.fb', el), exp = $('.exp', el), qst = $('.qst', el),
    showAns = $('.showans', el), ansEl = $('.ans', el), ansHint = $('.ans-hint', el), stepLis = $$('.steps li', el), nextHint = $('.nexthint', el), hintH = $('.hint-h', el);
  // 提示层级：生活联想 → 一句话看懂 → 方法与技巧 → 推导第 1 步 → …（结论那步和答案一起给）
  const levels = [$('.hl.life', el), $('.hl.plain', el), $('.hl3', el), ...stepLis.slice(0, q.hints)];
  let level = 0;
  const syncHint = () => {
    const left = levels.length - level;
    nextHint.hidden = level === 0 || left <= 0 || !ansEl.hidden;
    nextHint.textContent = `💡 还是没思路？再给一点提示（还剩 ${left} 条）`;
    if (ansEl.hidden) ansHint.textContent = left <= 0 ? '提示都给完了，最后一步自己推一推；想好了重新作答，或者查看答案。' : '想好了就重新选择作答；实在想不出来，再看答案。';
  };
  const showLevel = n => { level = Math.min(Math.max(level, n), levels.length); levels.forEach((x, i) => { if (i < level) x.hidden = false; }); hintH.hidden = level <= 3; syncHint(); };
  nextHint.addEventListener('click', () => showLevel(level + 1));
  syncHint();
  const setStatus = s => { el.dataset.t = '1'; rec[q.id] = s; store.save(rec); const [t, c] = statusText(q.id); qst.textContent = t; qst.className = 'qst ' + c; updateProgress(); };
  const openExp = () => { exp.hidden = false; if (locked) peek.textContent = '收起解析'; };
  const revealAns = () => { ansEl.hidden = false; showAns.hidden = true; ansHint.hidden = true; levels.forEach(x => x.hidden = false); stepLis.forEach(li => li.hidden = false); level = levels.length; nextHint.hidden = true; hintH.hidden = false; hintH.textContent = '完整推导'; };
  const lock = () => { locked = true; opts.forEach(b => { b.disabled = true; if (+b.dataset.o === q.ans) b.classList.add('right'); }); sub.disabled = true; peek.textContent = exp.hidden ? '查看解析' : '收起解析'; };
  opts.forEach(b => b.addEventListener('click', () => { if (locked || b.disabled) return; chosen = +b.dataset.o; opts.forEach(x => x.classList.toggle('sel', x === b)); sub.disabled = false; }));
  sub.addEventListener('click', () => {
    if (locked || chosen === null) return;
    const ok = chosen === q.ans, first = !peeked;
    opts.forEach(b => b.classList.remove('sel'));
    if (ok) {
      lock(); revealAns();
      if (first) setStatus('ok');
      const allDone = first && scopeQs().every(item => rec[item.id] === 'ok');
      if (allDone) { showDone(); $('#qList').append(el); }
      if (first) { streak++; fb.innerHTML = `✓ ${STREAK_CHEER[streak] || cheer()}` + (streak >= 2 ? `<span class="streak">🔥 连对 ×${streak}</span>` : ''); }
      else fb.innerHTML = `✓ ${NAME}改对啦！提示只是扶了你一把，路是你自己走完的 👍 这题先记为“待重做”，下次独立做对就算攻克`;
      const right = opts.find(b => +b.dataset.o === q.ans);
      right.classList.add('pop'); el.classList.remove('win'); void el.offsetWidth; el.classList.add('win');
      if (first) { const bar = $('#qBar'); bar.classList.remove('shine'); void bar.offsetWidth; bar.classList.add('shine'); }
      const fxText = { balance: '✓ 两边相等', blocks: '✓ 正好拼满', pie: '✓ 凑成整体 1' }[m.fx];
      if (allDone) FX.finale(qFilter === 'all' ? `🎉 ${NAME}把 ${questionBank.length} 题全部攻克啦！` : `🎉 ${NAME}把「${SHORT[q.mod]}」全部攻克啦！`); else FX.correct(right, m.fx, fxText);
      fb.className = 'fb ok';
    } else {
      const bad = opts.find(b => +b.dataset.o === chosen);
      bad.classList.add('wrong'); bad.disabled = true;
      chosen = null; sub.disabled = true; sub.textContent = '重新提交';
      wrongs++; peeked = true; streak = 0; setStatus('redo');
      FX.wrong(bad);
      openExp(); showLevel(wrongs);
      fb.textContent = wrongs === 1 ? `✗ ${NAME}，这题偷偷挖了个小坑，没关系！先看看下面的生活联想，再选一次` : `✗ 还差一点点！又给${NAME}多送了一条提示，再想想 💪`;
      fb.className = 'fb bad';
      if (opts.filter(b => !b.disabled).length <= 1) { lock(); revealAns(); fb.textContent = `✗ 错的选项都被${NAME}排除光了，正确答案在下面，对照推导再看一遍就懂了`; }
    }
  });
  peek.addEventListener('click', () => {
    if (!locked) {
      if (!peeked) { peeked = true; streak = 0; setStatus('redo'); fb.textContent = '用了提示，本题记为“待重做”；看完仍可作答'; fb.className = 'fb peek'; }
      openExp(); showLevel(level + 1); return;
    }
    if (exp.hidden) openExp(); else { exp.hidden = true; peek.textContent = '查看解析'; }
  });
  showAns.addEventListener('click', () => {
    revealAns();
    if (!locked) { lock(); opts.forEach(b => b.classList.remove('sel')); if (!peeked) { peeked = true; streak = 0; setStatus('redo'); } fb.textContent = '已查看正确答案，本题记为“待重做”，下次再独立做一遍'; fb.className = 'fb peek'; }
  });
  return el;
}

/* ---------- 按钮与初始化 ---------- */
$('#bNew').addEventListener('click', drawSet);
const syncTheme = () => { $('#bTheme').textContent = themeName === 'dark' ? '☀️ 白色' : '🌙 深色'; };
$('#bTheme').addEventListener('click', () => {
  themeName = themeName === 'dark' ? 'light' : 'dark'; TC = THEMES[themeName];
  document.documentElement.dataset.theme = themeName;
  try { localStorage.setItem(THEME_KEY, themeName); } catch (e) { }
  syncTheme();
});
syncTheme();
const syncSnd = () => { $('#bSnd').textContent = FX.soundOn() ? '🔊 音效开' : '🔇 音效关'; };
$('#bSnd').addEventListener('click', () => { FX.setSound(!FX.soundOn()); syncSnd(); });
syncSnd();
$('#bClear').addEventListener('click', () => {
  if (!confirm('确定要清空全部做题记录吗？清空后所有题目都会重新变为“未做”。')) return;
  rec = {}; store.save(rec); drawSet();
});

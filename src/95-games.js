/* ================= 数学游戏：5 个小游戏，各练一个容易卡住的知识点 ================= */
(() => {
const GKEY = SLUG + '-games-v1';
let best = {}; try { best = JSON.parse(localStorage.getItem(GKEY)) || {}; } catch (e) { }
const saveBest = (id, s) => { if (!(id in best) || s > best[id]) { best[id] = s; try { localStorage.setItem(GKEY, JSON.stringify(best)); } catch (e) { } return true; } return false; };
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.random() * a.length | 0];
const reduceMotion = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const N = v => (v < 0 ? MINUS : '') + fmt(Math.abs(v), 2);
const OOPS = ['差一点点！' + NAME + '别灰心，看看下面就明白了 👇', '这题有个小陷阱，掉进去不丢人，爬出来就是经验 💪', '哎呀，被这题骗了一下！看看为什么 👇', '没关系，错一次，下次' + NAME + '就不会再上当了 😉'];

const GAMES = [];
let cur = null, timers = [];
const later = (f, ms) => { const t = setTimeout(f, ms); timers.push(t); return t; };
const every = (f, ms) => { const t = setInterval(f, ms); timers.push(t); return t; };
const stop = () => { timers.forEach(t => { clearTimeout(t); clearInterval(t); }); timers = []; cur = null; };

/* ---------- 外壳：游戏列表、每题反馈、结算 ---------- */
function list() {
  stop();
  $('#gStage').hidden = true; $('#gList').hidden = false;
  $('#gList').innerHTML = GAMES.map(g => `<button class="card gcard" data-g="${g.id}">
      <span class="gico">${g.ico}</span><b class="gname">${g.name}</b>
      <span class="gtag">${modOf(g.mod).ico} 练「${SHORT[g.mod]}」</span>
      <span class="gdesc">${g.desc}</span>
      <span class="gfoot"><span class="gbest">${g.id in best ? `最好成绩 ${best[g.id]} 分` : '还没玩过'}</span><span class="gplay">开始玩 ▶</span></span></button>`).join('');
  $$('#gList .gcard').forEach(b => b.onclick = () => start(b.dataset.g));
}
function start(id) {
  stop();
  const g = GAMES.find(x => x.id === id), st = $('#gStage');
  $('#gList').hidden = true; st.hidden = false;
  st.innerHTML = `<div class="gbar"><span class="gico">${g.ico}</span><b>${g.name}</b><span class="gprog" id="gProg"></span><button class="btn" id="gQuit">← 换个游戏</button></div>
    <p class="ghow">🎯 <b>怎么玩：</b>${g.how}</p>
    <div class="gbody" id="gBody"></div>
    <div class="gfb" id="gFb" role="status"></div>
    <div class="row gnext"><button class="btn primary" id="gNext" hidden>下一题 →</button></div>`;
  $('#gQuit').onclick = list;
  window.scrollTo(0, 0);
  cur = { g, i: 0, score: 0, streak: 0 };
  if (g.timed) g.run($('#gBody'), { finish: sum => finish(sum), setScore: s => { cur.score = s; } });
  else nextRound();
}
const progHtml = () => `第 ${cur.i} / ${cur.g.rounds} 题　得分 <b>${cur.score}</b>${cur.streak >= 2 ? `<span class="streak">🔥 连对 ×${cur.streak}</span>` : ''}`;
function nextRound() {
  if (!cur) return;
  if (cur.i >= cur.g.rounds) return finish();
  cur.i++; cur.answered = false;
  $('#gProg').innerHTML = progHtml();
  $('#gFb').innerHTML = ''; $('#gFb').className = 'gfb';
  $('#gNext').hidden = true;
  cur.g.round($('#gBody'), answer, cur.i);
}
function answer(ok, explain) {
  if (!cur || cur.answered) return; cur.answered = true;
  if (ok) { cur.score++; cur.streak++; } else cur.streak = 0;
  FX.beep(ok);
  const fb = $('#gFb');
  fb.className = 'gfb ' + (ok ? 'ok' : 'bad');
  fb.innerHTML = `<div class="gfb-h">${ok ? '✓ ' + (STREAK_CHEER[cur.streak] || cheer()) : '✗ ' + pick(OOPS)}</div><div class="gfb-x">${explain}</div>`;
  $('#gProg').innerHTML = progHtml();
  const nx = $('#gNext'); nx.hidden = false; nx.textContent = cur.i >= cur.g.rounds ? '看看成绩 🏁' : '下一题 →'; nx.onclick = nextRound;
  fb.scrollIntoView({ block: 'nearest', behavior: reduceMotion() ? 'auto' : 'smooth' });
}
function finish(summary = '') {
  if (!cur) return;
  const { g, score } = cur, total = g.rounds || 0;
  stop();
  const nb = saveBest(g.id, score);
  const lv = g.timed ? [14, 9, 4] : [total * .9, total * .6, total * .3];
  const stars = score >= lv[0] ? 3 : score >= lv[1] ? 2 : score >= lv[2] ? 1 : 0;
  const msg = [`热身结束！${NAME}先去看看讲解，回来再报仇 😤`, `${NAME}已经入门啦，多玩两局就熟了 💪`, `不错哦${NAME}！再来一局，冲三颗星 ⭐`, `${NAME}太强了！这个游戏已经难不倒你了 🏆`][stars];
  $('#gBody').innerHTML = `<div class="gend">
      <div class="gstars">${'⭐'.repeat(stars)}${'<span class="dimstar">☆</span>'.repeat(3 - stars)}</div>
      <h3>本局得分：${score}${total ? ` / ${total}` : ''} 分</h3><p>${msg}</p>
      ${nb ? '<p class="gnew">🎉 新纪录！</p>' : `<p class="note">最好成绩：${best[g.id]} 分</p>`}
      ${summary}
      <div class="row gend-btns"><button class="btn primary" id="gAgain">再玩一局</button><button class="btn" id="gBack">换个游戏</button><button class="btn" id="gLearn">去学「${SHORT[g.mod]}」</button></div></div>`;
  $('#gFb').innerHTML = ''; $('#gFb').className = 'gfb'; $('#gNext').hidden = true; $('#gProg').innerHTML = '';
  $('#gAgain').onclick = () => start(g.id); $('#gBack').onclick = list;
  $('#gLearn').onclick = () => { stop(); selectModule(g.mod); setView('lab'); };
  if (stars === 3) FX.finale(`🏆 ${NAME}拿到三颗星！`);
}

/* ================= 游戏 1：符号侦探（运算顺序） ================= */
const OPS = ['+', '−', '×', '÷'], isMD = o => o === '×' || o === '÷';
const ap = (a, o, b) => o === '+' ? a + b : o === '−' ? a - b : o === '×' ? a * b : a / b;
/* 分步讲解用精确分数，避免出现“1.33 × 3 = 4”这样看起来不成立的等式 */
const gcdI = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
const Fq = (n, d = 1) => { if (d < 0) { n = -n; d = -d; } const g = gcdI(n, d); return [n / g, d / g]; };
const fap = (a, o, b) => o === '+' ? Fq(a[0] * b[1] + b[0] * a[1], a[1] * b[1]) : o === '−' ? Fq(a[0] * b[1] - b[0] * a[1], a[1] * b[1]) : o === '×' ? Fq(a[0] * b[0], a[1] * b[1]) : Fq(a[0] * b[1], a[1] * b[0]);
const Nf = f => f[1] === 1 ? N(f[0]) : (f[0] < 0 ? MINUS : '') + Math.abs(f[0]) + '/' + f[1];
function evalSteps(nums, ops) { // 先乘除、后加减，同级从左往右
  const n = nums.map(v => Fq(v)), o = ops.slice(), steps = []; let exact = true, neg = false;
  const doAt = k => {
    const v = fap(n[k], o[k], n[k + 1]);
    if (o[k] === '÷' && v[1] !== 1) exact = false;
    if (v[0] < 0) neg = true;
    steps.push(`${Nf(n[k])} ${o[k]} ${Nf(n[k + 1])} = ${Nf(v)}`);
    n.splice(k, 2, v); o.splice(k, 1);
  };
  let k; while ((k = o.findIndex(isMD)) >= 0) doAt(k);
  while (o.length) doAt(0);
  return { v: n[0][0] / n[0][1], vf: n[0], steps, exact, neg };
}
const leftToRight = (nums, ops) => ops.reduce((v, o, i) => ap(v, o, nums[i + 1]), nums[0]);
function genOps(k) {
  for (let t = 0; t < 2000; t++) {
    const nums = Array.from({ length: k }, () => R(1, 9)), ops = Array.from({ length: k - 1 }, () => pick(OPS));
    if (!ops.some(isMD) || ops.every(isMD)) continue;                 // 乘除和加减都要有，顺序才有意思
    if (ops.some((o, i) => o === '÷' && nums[i + 1] === 1)) continue;
    const r = evalSteps(nums, ops);
    if (!r.exact || r.neg || r.v > 81) continue;
    if (Math.abs(leftToRight(nums, ops) - r.v) < 1e-9) continue;      // 从左往右硬算会错，才考得到“先乘除”
    return { nums, ops, target: r.v };
  }
  return { nums: [3, 4, 2], ops: ['+', '×'], target: 11 };
}
const exprText = (nums, ops) => nums.map((v, j) => v + (j < ops.length ? ` ${ops[j] || '□'} ` : '')).join('');
GAMES.push({
  id: 'ops', ico: '🔣', name: '符号侦探', mod: 'm1', rounds: 8,
  desc: '在方框里填 + − × ÷，让等式成立。专治“先算哪个”。',
  how: '点<b>方框</b>换符号（每点一下换一个：+ → − → × → ÷），全部填好后点“算一算”。记住：<b>先算 × ÷，再算 + −</b>，同一级从左往右。',
  round(el, done, i) {
    const k = i <= 4 ? 3 : 4, P = genOps(k), sel = Array(k - 1).fill(null);
    el.innerHTML = `<div class="opsq">${P.nums.map((v, j) => `<span class="onum">${v}</span>` + (j < k - 1 ? `<button class="obox" data-j="${j}" aria-label="第 ${j + 1} 个方框，点一下换符号">?</button>` : '')).join('')}<span class="onum">=</span><span class="onum tgt">${P.target}</span></div>
      <div class="row gcenter"><button class="btn primary" id="oGo" disabled>算一算</button></div>`;
    $$('.obox', el).forEach(b => b.onclick = () => {
      const j = +b.dataset.j; sel[j] = OPS[(OPS.indexOf(sel[j]) + 1) % 4];
      b.textContent = sel[j]; b.classList.add('set'); $('#oGo', el).disabled = sel.includes(null);
    });
    $('#oGo', el).onclick = () => {
      $$('.obox', el).forEach(b => b.disabled = true); $('#oGo', el).disabled = true;
      const r = evalSteps(P.nums, sel), ok = Math.abs(r.v - P.target) < 1e-9;
      $$('.obox', el).forEach(b => b.classList.add(ok ? 'good' : 'nope'));
      let x = `你填的是 <b>${exprText(P.nums, sel)}</b><br>按顺序算：${r.steps.join('　→　')}，${ok ? '正好等于' : '得到'} <b>${Nf(r.vf)}</b>${ok ? ' ✓' : `，不是 ${P.target}`}。`;
      if (!ok && Math.abs(leftToRight(P.nums, sel) - P.target) < 1e-9) x += `<br>💡 如果从左往右硬算，确实会得到 ${P.target}。可是<b>要先算 × ÷</b>，所以不对哦，这就是这题的陷阱！`;
      if (!ok) x += `<br>一种正确填法：<b>${exprText(P.nums, P.ops)} = ${P.target}</b>（${evalSteps(P.nums, P.ops).steps.join(' → ')}）`;
      done(ok, x);
    };
  }
});

/* ================= 游戏 2：青蛙跳数轴（正负数） ================= */
const FX0 = v => 28 + (v + 8) * 24;           // −8 … 8 映射到 28 … 412
function lineSVG(frog, flag) {
  let g = ln(16, 84, 426, 84, 'lnb') + `<path d="M426,84 l-9,-5 v10 z" class="mk-ax"/>`;
  for (let v = -8; v <= 8; v++) {
    g += `<g class="gtick${v === 0 ? ' zero' : ''}" data-v="${v}" role="button" tabindex="0" aria-label="${N(v)}"><rect x="${FX0(v) - 12}" y="62" width="24" height="56" class="hit"/><circle cx="${FX0(v)}" cy="84" r="${v === 0 ? 8 : 6.5}"/><text x="${FX0(v)}" y="108" class="t sm" text-anchor="middle">${N(v)}</text></g>`;
  }
  if (flag != null) g += emo(FX0(flag) + 6, 64, '🚩', 20);
  g += `<g id="frog" transform="translate(${FX0(frog)},0)">${emo(0, 70, '🐸', 26)}</g>`;
  return sv(440, 124, g, '数轴', 'qsvg labsvg gline');
}
function hop(svg, from, to, cb) {
  const f = $('#frog', svg);
  if (!f || reduceMotion() || from === to) { if (f) f.setAttribute('transform', `translate(${FX0(to)},0)`); if (cb) cb(); return; }
  const dir = Math.sign(to - from), steps = Math.abs(to - from), dur = 190; let t0 = null;
  const tick = now => {
    if (!f.isConnected) return;
    if (t0 == null) t0 = now;
    const k = (now - t0) / dur;
    if (k >= steps) { f.setAttribute('transform', `translate(${FX0(to)},0)`); if (cb) cb(); return; }
    const s = Math.floor(k), p = k - s;
    f.setAttribute('transform', `translate(${FX0(from + dir * (s + p))},${-Math.sin(p * PI) * 18})`);
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
function frogQ() {
  const type = pick(['right', 'left', 'left', 'temp', 'between', 'between']);
  for (let t = 0; t < 500; t++) {
    const a = R(-7, 7), n = R(2, 9), b = type === 'right' ? a + n : a - n;
    if (type === 'between') { const c = R(-8, 8); if (c === a || Math.abs(c - a) < 2) continue; if (a * c >= 0 && Math.random() < .7) continue; return { type, a, b: c }; }
    if (b < -8 || b > 8) continue;
    if (a * b >= 0 && Math.random() < .65) continue;                  // 多出“跨过 0”的题，这才是难点
    return { type, a, n, b };
  }
  return { type: 'left', a: 3, n: 5, b: -2 };
}
GAMES.push({
  id: 'frog', ico: '🐸', name: '青蛙跳数轴', mod: 'm6', rounds: 10,
  desc: '帮小青蛙在数轴上跳来跳去，搞懂负数和“跨过 0”。',
  how: '读题，想一想小青蛙会落在哪，<b>点数轴上的那个点</b>。往右是加，往左是减；降温也是往左走。',
  round(el, done) {
    const Q = frogQ();
    const stem = Q.type === 'right' ? `小青蛙在 <b>${N(Q.a)}</b>，向右跳 <b>${Q.n}</b> 格（${N(Q.a)} + ${Q.n}），会落在哪里？`
      : Q.type === 'left' ? `小青蛙在 <b>${N(Q.a)}</b>，向左跳 <b>${Q.n}</b> 格（${N(Q.a)} − ${Q.n}），会落在哪里？`
      : Q.type === 'temp' ? `🌡️ 早上气温 <b>${N(Q.a)}℃</b>，到了晚上降了 <b>${Q.n}℃</b>。晚上是多少℃？（降温就是往左走）`
      : `小青蛙从 <b>${N(Q.a)}</b> 跳到了 🚩 <b>${N(Q.b)}</b>，它是怎么跳的？`;
    el.innerHTML = `<p class="gq">${stem}</p><div id="fLine">${lineSVG(Q.a, Q.type === 'between' ? Q.b : null)}</div><div class="row gcenter" id="fOpts"></div>`;
    const svg = $('#fLine svg', el);
    const crossTxt = (a, b) => a * b < 0 ? `：先跳 <b>${Math.abs(a)}</b> 格到 0，再跳 <b>${Math.abs(b)}</b> 格` : '';
    if (Q.type === 'between') {
      const d = Math.abs(Q.b - Q.a), dir = Q.b > Q.a ? '右' : '左', other = dir === '右' ? '左' : '右', trap = Math.abs(Math.abs(Q.b) - Math.abs(Q.a));
      const opts = [[`向${dir}跳 ${d} 格`, true], [`向${other}跳 ${d} 格`, false]];
      if (trap && trap !== d) opts.push([`向${dir}跳 ${trap} 格`, false]); else opts.push([`向${dir}跳 ${d + 2} 格`, false]);
      opts.sort(() => Math.random() - .5);
      $('#fOpts', el).innerHTML = opts.map(([t], j) => `<button class="btn gopt" data-j="${j}">${t}</button>`).join('');
      $$('.gopt', el).forEach(b => b.onclick = () => {
        if (b.disabled) return;
        const ok = opts[+b.dataset.j][1];
        $$('.gopt', el).forEach((x, j) => { x.disabled = true; if (opts[j][1]) x.classList.add('good'); });
        if (!ok) b.classList.add('nope');
        hop(svg, Q.a, Q.b);
        done(ok, `从 ${N(Q.a)} 到 ${N(Q.b)}：往<b>${dir}</b>跳，一共 <b>${d}</b> 格${Q.a * Q.b < 0 ? `（${N(Q.a)} 到 0 是 ${Math.abs(Q.a)} 格，0 到 ${N(Q.b)} 是 ${Math.abs(Q.b)} 格，合起来 ${Math.abs(Q.a)} + ${Math.abs(Q.b)} = ${d} 格）` : ''}。${Q.a * Q.b < 0 ? '跨过 0 的时候，两边的格数要<b>加起来</b>，不是相减哦。' : ''}`);
      });
      return;
    }
    const ticks = $$('.gtick', svg);
    const choose = v => {
      if (svg.dataset.done) return; svg.dataset.done = 1; $('#fOpts', el).textContent = '';
      const ok = v === Q.b;
      ticks.forEach(t => { const tv = +t.dataset.v; if (tv === Q.b) t.classList.add('good'); else if (tv === v) t.classList.add('nope'); });
      hop(svg, Q.a, Q.b);
      const op = Q.type === 'right' ? '+' : '−', way = Q.type === 'right' ? '右' : '左';
      let x = `${N(Q.a)} ${op} ${Q.n}：从 ${N(Q.a)} 往<b>${way}</b>跳 ${Q.n} 格${crossTxt(Q.a, Q.b)} → 落在 <b>${N(Q.b)}</b>。`;
      if (Q.type === 'temp') x = `从 ${N(Q.a)}℃ 降 ${Q.n}℃，就是往左走 ${Q.n} 格${crossTxt(Q.a, Q.b)}，所以是 <b>${N(Q.b)}℃</b>（读作“零下 ${Math.abs(Q.b)} 摄氏度”${Q.b >= 0 ? '，这次没到零下' : ''}）。`.replace('（读作“零下 0 摄氏度”，这次没到零下）', '');
      if (Q.b >= 0 && Q.type === 'temp') x = `从 ${N(Q.a)}℃ 降 ${Q.n}℃，就是往左走 ${Q.n} 格，是 <b>${N(Q.b)}℃</b>。`;
      if (!ok) {
        const want = Math.sign(Q.b - Q.a), got = Math.sign(v - Q.a);
        if (got === 0) x += '<br>💡 你选的是青蛙原来的位置，它还没跳呢。';
        else if (got !== want) x += `<br>💡 你选的点在青蛙的${got > 0 ? '右' : '左'}边，方向反了：这题要往<b>${way}</b>跳。往右越来越大，往左越来越小。`;
        else x += `<br>💡 方向是对的（往${way}），但你跳了 ${Math.abs(v - Q.a)} 格，题目要求跳 <b>${Q.n}</b> 格。跨过 0 的时候要把 0 两边的格数加起来数。`;
      }
      done(ok, x);
    };
    const twoStep = matchMedia('(max-width:720px), (pointer:coarse)').matches;   // 手机上刻度很挤：先点选、再确认，避免点歪
    let sel = null;
    const pickTick = v => {
      if (svg.dataset.done) return;
      if (!twoStep) return choose(v);
      sel = v; ticks.forEach(t => t.classList.toggle('sel', +t.dataset.v === v));
      $('#fOpts', el).innerHTML = `<button class="btn primary" id="fOk">就落在 ${N(v)} ✓</button>`;
      $('#fOk', el).onclick = () => choose(sel);
    };
    ticks.forEach(t => { t.onclick = () => pickTick(+t.dataset.v); t.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pickTick(+t.dataset.v); } }; });
  }
});

/* ================= 游戏 3：分数大比拼 ================= */
function fracPair() {
  const type = pick(['sameD', 'sameN', 'sameN', 'equal', 'cross', 'cross']);
  for (let t = 0; t < 1000; t++) {
    let a, b, c, d;
    if (type === 'sameD') { b = d = R(3, 12); a = R(1, b - 1); c = R(1, b - 1); if (a === c) continue; }
    else if (type === 'sameN') { a = c = R(1, 4); b = R(a + 1, 12); d = R(a + 1, 12); if (b === d) continue; }
    else if (type === 'equal') { const q = R(2, 6), p = R(1, q - 1); if (gcd(p, q) !== 1) continue; const k1 = R(1, 4), k2 = R(1, 4); if (k1 === k2) continue; a = p * k1; b = q * k1; c = p * k2; d = q * k2; }
    else { b = R(2, 10); d = R(2, 10); a = R(1, b - 1); c = R(1, d - 1); if (b === d || a === c || a * d === b * c || Math.abs(a / b - c / d) > .2) continue; }
    return Math.random() < .5 ? { type, a, b, c, d } : { type, a: c, b: d, c: a, d: b };
  }
  return { type: 'sameN', a: 1, b: 3, c: 1, d: 5 };
}
GAMES.push({
  id: 'frac', ico: '🍕', name: '分数大比拼', mod: 'm4', rounds: 10,
  desc: '两块披萨哪块大？比一比分数，专治“分母大的反而小”。',
  how: '看两个分数，<b>点更大的那一个</b>；如果一样大就点“一样大”。答完会画出来给你看。',
  round(el, done) {
    const F = fracPair(), v1 = F.a / F.b, v2 = F.c / F.d, ans = Math.abs(v1 - v2) < 1e-9 ? 'E' : v1 > v2 ? 'L' : 'R';
    el.innerHTML = `<p class="gq">哪个分数更大？</p>
      <div class="fduel"><button class="fbig" data-c="L">${fr(F.a, F.b)}</button><button class="btn fsame" data-c="E">一样大</button><button class="fbig" data-c="R">${fr(F.c, F.d)}</button></div>
      <div id="fBars"></div>`;
    $$('[data-c]', el).forEach(b => b.onclick = () => {
      if (b.disabled) return;
      const ok = b.dataset.c === ans;
      $$('[data-c]', el).forEach(x => { x.disabled = true; if (x.dataset.c === ans) x.classList.add('good'); });
      if (!ok) b.classList.add('nope');
      const W = 300, bar = (y, n, d, c) => barF(110, y, W, 34, d, n, c) + `<text x="60" y="${y + 24}" class="t b" text-anchor="middle">${n}/${d}</text>`;
      $('#fBars', el).innerHTML = sv(440, 100, bar(8, F.a, F.b, 'f1') + bar(56, F.c, F.d, 'f2'), '两个分数的分数条', 'qsvg labsvg');
      const big = ans === 'L' ? fr(F.a, F.b) : fr(F.c, F.d);
      let x;
      if (F.type === 'sameD') x = `分母一样，都是把披萨切成 ${F.b} 份；分子大的拿得多，所以 ${big} 更大。`;
      else if (F.type === 'sameN') { const dm = Math.min(F.b, F.d), dM = Math.max(F.b, F.d); x = `分子一样，都拿 ${F.a} 份。可是<b>分母越大，切得越碎，每一份越小</b>！切成 ${dM} 份的一小块，比切成 ${dm} 份的一小块小。所以分母小的 ${fr(F.a, dm)} 反而更大。`; }
      else if (ans === 'E') { const g1 = gcd(F.a, F.b); x = `约分一下：${fr(F.a, F.b)} = ${fr(F.a / g1, F.b / g1)}，${fr(F.c, F.d)} = ${fr(F.c / gcd(F.c, F.d), F.d / gcd(F.c, F.d))}，其实是同一块披萨，<b>一样大</b>！`; }
      else { const L = lcm(F.b, F.d); x = `分母不同，先<b>通分</b>（公分母 ${L}）：${fr(F.a, F.b)} = ${fr(F.a * L / F.b, L)}，${fr(F.c, F.d)} = ${fr(F.c * L / F.d, L)}，再比分子，所以 ${big} 更大。`; }
      done(ok, x);
    });
  }
});

/* ================= 游戏 5：折扣小超市（百分数） ================= */
const GOODS = [['🎒', '书包'], ['👟', '运动鞋'], ['🧸', '毛绒熊'], ['📚', '一套漫画书'], ['🎧', '耳机'], ['⚽', '足球'], ['🛴', '滑板车'], ['⌚', '电话手表']];
function offer(P) {
  const kinds = ['zhe', 'zhe', 'jian'].concat(P >= 100 ? ['man'] : []), k = pick(kinds);
  if (k === 'zhe') { const z = pick([9, 8.5, 8, 7.5, 7, 6]); const v = +(P * z / 10).toFixed(2); return { tag: `打 ${z} 折`, v, calc: `${P} × ${z * 10}% = <b>${fmt(v, 2)}</b> 元（打 ${z} 折就是只付原价的 ${z * 10}%）` }; }
  if (k === 'jian') { const y = pick([10, 15, 20, 25, 30]); return { tag: `直降 ${y} 元`, v: P - y, calc: `${P} − ${y} = <b>${P - y}</b> 元` }; }
  const m = pick([15, 20, 25, 30]); return { tag: `满 100 减 ${m}`, v: P - m, calc: `${P} 满 100 了，可以减 ${m}：${P} − ${m} = <b>${P - m}</b> 元` };
}
GAMES.push({
  id: 'shop', ico: '🛒', name: '折扣小超市', mod: 'm5', rounds: 10,
  desc: '两家店搞活动，帮妈妈算算哪家更便宜。练百分数和折扣。',
  how: '比一比两家店<b>最后要付多少钱</b>，点更便宜的那家；如果一样就点“一样便宜”。先在草稿纸上算一算哦。',
  round(el, done) {
    let P1, P2, A, B;
    for (let t = 0; t < 500; t++) {
      P1 = R(6, 20) * 10; P2 = P1 + pick([0, 0, 10, -10, 20, -20]); if (P2 < 50) continue;
      A = offer(P1); B = offer(P2);
      if (A.tag === B.tag && P1 === P2) continue;
      const diff = Math.abs(A.v - B.v); if (diff > 12) continue; if (diff < 1e-9 && Math.random() < .6) continue;
      break;
    }
    const ans = Math.abs(A.v - B.v) < 1e-9 ? 'E' : A.v < B.v ? 'A' : 'B', [ico, name] = pick(GOODS);
    const shop = (id, nm, P, O) => `<div class="shop"><div class="shop-h">${id === 'A' ? '🏪' : '🏬'} ${nm}</div><div class="shop-i">${ico} ${name}</div><div class="shop-p">原价 <b>${P}</b> 元</div><div class="shop-tag">${O.tag}</div><div class="shop-c" hidden>${O.calc}</div><button class="btn" data-c="${id}">${nm}更便宜</button></div>`;
    el.innerHTML = `<p class="gq">同样的 ${ico} ${name}，去哪家买更划算？</p><div class="shops">${shop('A', 'A 店', P1, A)}${shop('B', 'B 店', P2, B)}</div><div class="row gcenter"><button class="btn" data-c="E">两家一样便宜</button></div>`;
    $$('[data-c]', el).forEach(b => b.onclick = () => {
      if (b.disabled) return;
      const ok = b.dataset.c === ans;
      $$('[data-c]', el).forEach(x => { x.disabled = true; if (x.dataset.c === ans) x.classList.add('good'); });
      if (!ok) b.classList.add('nope');
      $$('.shop-c', el).forEach(c => c.hidden = false);
      const d = Math.abs(A.v - B.v);
      done(ok, `A 店：${A.calc}<br>B 店：${B.calc}<br>${ans === 'E' ? '两家<b>一样</b>！' : `<b>${ans} 店</b>便宜 ${fmt(d, 2)} 元。`}${A.tag.includes('折') || B.tag.includes('折') ? ' 记住：几折就是原价的百分之几十，打的折数越小越便宜，但还要看原价。' : ''}`);
    });
  }
});

window.GAME_UI = { list, stop };
})();

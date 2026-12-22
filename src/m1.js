/* ================= 模块 1：整数运算与运算定律 ================= */
(() => {
/* 面积图：a×(b+c) */
function areaModel(a, b, c, W = 440, H = 250, nums = true) {
  const cell = Math.min(330 / (b + c), 150 / a, 34), x0 = (W - cell * (b + c)) / 2 + 10, y0 = 52;
  let g = '';
  for (let i = 0; i < a; i++) for (let j = 0; j < b + c; j++) g += rc(x0 + j * cell, y0 + i * cell, cell, cell, j < b ? 'f1' : 'f2');
  g += rc(x0, y0, cell * (b + c), cell * a, 'ln');
  g += dim(x0, y0, x0 + b * cell, y0, nums ? `b = ${b}` : 'b', -16) + dim(x0 + b * cell, y0, x0 + (b + c) * cell, y0, nums ? `c = ${c}` : 'c', -16);
  g += dim(x0, y0 + a * cell, x0, y0, nums ? `a = ${a}` : 'a', -18);
  g += tx(x0 + b * cell / 2, y0 + a * cell / 2 + 6, nums ? `${a}×${b}` : 'a×b', 't b') + tx(x0 + (b + c / 2) * cell, y0 + a * cell / 2 + 6, nums ? `${a}×${c}` : 'a×c', 't b');
  return g;
}
/* 运算顺序：分词 + 逐步计算（用精确分数计算，避免 0.3333×3 这类误差） */
const gcdB = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
const FR = (n, d = 1n) => { if (d < 0n) { n = -n; d = -d; } const g = gcdB(n, d) || 1n; return { n: n / g, d: d / g, fr: 1 }; };
const isN = x => !!(x && x.fr);
const dec = str => { const [a, b = ''] = str.split('.'); return FR(BigInt(a + b), 10n ** BigInt(b.length)); };
const isZero = x => x.n === 0n;
const isInt = x => x.d === 1n;
const terminating = x => { let d = x.d; while (d % 2n === 0n) d /= 2n; while (d % 5n === 0n) d /= 5n; return d === 1n; };
function tokenize(s) {
  s = s.replace(/[*xX]/g, '×').replace(/[\/]/g, '÷').replace(/[-–—]/g, '−').replace(/[（]/g, '(').replace(/[）]/g, ')').replace(/\s+/g, '');
  const out = []; let i = 0;
  while (i < s.length) {
    const m = s.slice(i).match(/^\d+(\.\d+)?/);
    if (m) { if (m[0].replace('.', '').length > 12) throw new Error('数字太长啦，最多 12 位'); out.push(dec(m[0])); i += m[0].length; continue; }
    if ('+−×÷()'.includes(s[i])) { out.push(s[i]); i++; continue; }
    throw new Error('只能输入数字、+ − × ÷ 和括号');
  }
  // 语法检查：递归下降
  let p = 0;
  const operand = () => { if (out[p] === '(') { p++; expr(); if (out[p] !== ')') throw new Error('括号没有配对'); p++; } else if (isN(out[p])) p++; else throw new Error('算式不完整'); };
  const expr = () => { operand(); while ('+−×÷'.includes(out[p]) && out[p] !== undefined) { p++; operand(); } };
  expr(); if (p !== out.length) throw new Error('算式写法有误');
  if (out.length < 3) throw new Error('至少要有一个运算符');
  return out;
}
function normalize(t) { // 去掉只包着一个数的括号
  for (let i = 0; i + 2 < t.length; i++) if (t[i] === '(' && isN(t[i + 1]) && t[i + 2] === ')') { t.splice(i, 3, t[i + 1]); i = -1; }
  return t;
}
/* 所有“最里面的括号”（彼此独立，可以任意先算哪个）；没有括号就是整条算式 */
function groupsOf(t) {
  const G = [];
  for (let c = 0; c < t.length; c++) if (t[c] === ')') { const l = t.lastIndexOf('(', c); if (l >= 0 && !t.slice(l + 1, c).includes('(') && !t.slice(l + 1, c).includes(')')) G.push({ l: l + 1, r: c, par: true }); }
  return G.length ? G : [{ l: 0, r: t.length, par: false }];
}
function targetIn(t, g) {
  for (let k = g.l; k < g.r; k++) if (t[k] === '×' || t[k] === '÷') return k;
  for (let k = g.l; k < g.r; k++) if (t[k] === '+' || t[k] === '−') return k;
  return -1;
}
const nextOp = t => targetIn(t, groupsOf(t)[0]);
const okOps = t => groupsOf(t).map(g => targetIn(t, g));
function showN(x) { // 能写成有限小数就写小数，否则写分数
  const neg = x.n < 0n, n = neg ? -x.n : x.n, sg = neg ? MINUS : '';
  if (isInt(x)) return sg + n;
  if (terminating(x)) {
    let dd = 1; while ((10n ** BigInt(dd)) % x.d !== 0n) dd++;
    const str = String((10n ** BigInt(dd)) / x.d * n).padStart(dd + 1, '0');
    return sg + (str.slice(0, -dd) + '.' + str.slice(-dd)).replace(/0+$/, '');
  }
  return sg + n + '/' + x.d;
}
const approx = x => { const v = Math.abs(Number(x.n) / Number(x.d)); return v < 0.001 ? String(+v.toPrecision(3)) : fmt(v, 4); };
function calc(a, op, b) { return op === '+' ? FR(a.n * b.d + b.n * a.d, a.d * b.d) : op === '−' ? FR(a.n * b.d - b.n * a.d, a.d * b.d) : op === '×' ? FR(a.n * b.n, a.d * b.d) : FR(a.n * b.d, a.d * b.n); }
const PRESETS = ['48 − 16 ÷ 4 × 2', '(48 − 16) ÷ 4 × 2', '120 − (30 + 15 × 2)', '36 + 64 ÷ 8 − 5 × 3', '25 × (8 + 4)'];

MODS.push({
  id: 'm1', ico: '🧮', name: '整数运算与运算定律', grades: '四上 · 四下',
  units: ['四上 1 大数的认识', '四上 4 三位数乘两位数', '四上 6 除数是两位数的除法', '四下 1 四则运算', '四下 3 运算定律'],
  fx: 'balance', praise: ['左右相等，算对了！', '运算顺序清清楚楚', '巧用定律，又快又准', '凑整高手，满分！', '一步一步，稳稳当当'],
  rules: `<div class="law"><div class="t">运算顺序</div><div class="f">有括号先算<em>括号里</em> → 再算<em>乘除</em> → 最后算<em>加减</em>；同一级从左往右</div>${eg('48 − (6 + 2) × 5', '= 48 − {8} × 5|先算括号里：6 + 2 = 8', '= 48 − {40}|再算乘法：8 × 5 = 40', '= {8}|最后算减法')}</div>
    <div class="law"><div class="t">加法</div><div class="f">交换律 a + b = b + a<br>结合律 (a + b) + c = a + (b + c)</div>${eg('38 + 75 + 62', '= 38 + {62 + 75}|38 和 62 能凑成 100，把 62 换到前面（交换律）', '= {(38 + 62)} + 75|先把它俩加起来（结合律）', '= {100} + 75', '= {175}')}</div>
    <div class="law"><div class="t">乘法</div><div class="f">交换律 a × b = b × a<br>结合律 (a × b) × c = a × (b × c)<br>分配律 <em>a × (b + c) = a × b + a × c</em></div>${eg('25 × 7 × 4', '= 25 × {4 × 7}|25 和 4 能凑成 100，把 4 换到前面', '= {100} × 7|先算 25 × 4 = 100', '= {700}')}${eg('102 × 5', '= {(100 + 2)} × 5|把 102 拆成 100 和 2', '= {100 × 5 + 2 × 5}|两个数都要乘 5（分配律）', '= {500 + 10}', '= {510}')}</div>
    <div class="law"><div class="t">减法、除法的性质</div><div class="f">a − b − c = a − (b + c)<br>a ÷ b ÷ c = a ÷ (b × c)</div>${eg('300 − 74 − 26', '= 300 − {(74 + 26)}|先减 74，再减 26，就是一共减去它们的和', '= 300 − {100}|正好凑成 100', '= {200}')}${eg('800 ÷ 25 ÷ 4', '= 800 ÷ {(25 × 4)}|连着除以两个数，就是除以它们的积', '= 800 ÷ {100}|正好凑成 100', '= {8}')}</div>
    <div class="law"><div class="t">商不变规律</div><div class="f">被除数和除数同时乘或除以相同的数（0 除外），商不变</div>${eg('600 ÷ 50', '= {60 ÷ 5}|两个数都除以 10，商不变', '= {12}')}</div>
    <div class="warn">凑整好朋友：25 × 4 = 100，125 × 8 = 1000，99 + 1 = 100</div>`,
  lesson: [
    { t: '大数的读写', sub: '四位一级，从右往左分',
      life: '刷视频时常看到“播放量 1.2 亿”，新闻里说“我国人口约 14 亿”。这么长的数，大家都是先“分段”再读的。',
      html: `<p>从右往左，<b>每四位分成一级</b>：个级、万级、亿级。读的时候先读亿级，再读万级，最后读个级；每一级末尾的 0 不读，中间连着几个 0 都只读一个“零”。</p>
        <div class="key"><b>例：</b>3 0500 0000 读作 <b>三亿零五百万</b>。<br><b>改写成用“万”作单位：</b>去掉末尾 4 个 0，添上“万”字。例如 1200000 = 120万。<br><b>省略“亿”后面的尾数：</b>看千万位，四舍五入。例如 14 1178 0000 ≈ 14 亿。</div>
        <div class="warn2">易错：改写是“相等”，用“=”；求近似数是“约等于”，用“≈”。</div>`,
      fig: () => sv(440, 200, (() => { const names = ['千亿', '百亿', '十亿', '亿', '千万', '百万', '十万', '万', '千', '百', '十', '个'], d = '14 1178 0000'.replace(/ /g, '').padStart(12, ' '); let g = ''; const w = 34, x0 = 16;
        [['亿级', 0], ['万级', 4], ['个级', 8]].forEach(([n, i], k) => { g += rc(x0 + i * w, 22, w * 4, 26, ['f1', 'f2', 'f3'][k], 6) + tx(x0 + (i + 2) * w, 41, n, 't b'); });
        names.forEach((n, i) => { g += tx(x0 + i * w + w / 2, 72, n, 't sm') + rc(x0 + i * w, 82, w, 40, 'f0') + (d[i] !== ' ' ? tx(x0 + i * w + w / 2, 110, d[i], 't big') : ''); });
        return g + tx(220, 160, '14 1178 0000 读作：十四亿一千一百七十八万', 't') + tx(220, 186, '每四位一级，读完一级加上“亿”或“万”', 't sm'); })(), '数位顺序表') },
    { t: '四则运算的顺序', sub: '先算谁，后算谁', btn: ['order', '在实验室里一步步算'],
      life: '早上出门要先穿袜子再穿鞋，顺序反了就穿不上。算式也一样：顺序不同，结果就不同。',
      html: `<div class="key">① 有括号，<b>先算括号里面</b>（小括号 → 中括号）；<br>② 没有括号，<b>先算乘除，后算加减</b>；<br>③ 同一级运算（只有加减，或只有乘除），<b>从左往右</b>依次算。</div>
        <p>例：48 − 16 ÷ 4 × 2：先算 16 ÷ 4 = 4，再算 4 × 2 = 8，最后 48 − 8 = 40。</p>
        <div class="warn2">易错：看到 “16 ÷ 4 × 2” 就先算 4 × 2——不对！乘除是同一级，要从左往右。</div>`,
      fig: () => sv(440, 210, tx(220, 40, '48 − 16 ÷ 4 × 2', 't huge') + ln(150, 52, 238, 52, 'lng') + tx(194, 72, '① 16 ÷ 4 = 4', 't sm go') +
        ln(150, 86, 286, 86, 'lnc') + tx(218, 106, '② 4 × 2 = 8', 't sm cy') + ln(70, 120, 286, 120, 'lnr') + tx(178, 140, '③ 48 − 8 = 40', 't sm co') +
        tx(220, 186, '乘除是同一级：从左往右，先除后乘', 't'), '运算顺序示例') },
    { t: '运算定律', sub: '交换律、结合律、分配律', btn: ['dist', '改数字看分配律'],
      life: '买 3 件 T 恤（每件 25 元）和 3 条短裤（每条 75 元）。可以分开算 3×25 + 3×75，也可以先把一套凑起来算 3×(25+75)。两种算法花的钱一样多。',
      html: `<ul><li><b>交换律：</b>交换两个数的位置，和（积）不变。</li><li><b>结合律：</b>三个数相加（相乘），先把哪两个结合起来都行。</li><li><b>乘法分配律：</b>a × (b + c) = a × b + a × c。一个数乘两个数的和，可以先分别乘，再相加。</li></ul>
        <div class="key">看右图：大长方形的面积 = 宽 × 总长 = 3 × (6 + 4)；也等于两块小长方形面积之和 = 3 × 6 + 3 × 4。<b>分配律就是这个面积图。</b></div>
        <div class="warn2">易错：(4 × 8) × 25 不能“分配”成 4 × 25 × 8 × 25。分配律只对“乘一个和（或差）”有效。</div>`,
      fig: () => sv(440, 250, areaModel(3, 6, 4) + tx(220, 228, '3 × (6 + 4) = 3 × 6 + 3 × 4 = 30', 't b'), '乘法分配律面积图') },
    { t: '简便计算', sub: '凑整是第一法宝',
      life: '去超市买 99 元的东西，收银员常说“给 100，找你 1 块”。先凑成整百，再把多的减回来，心算就快了。',
      html: `<table><tr><th>方法</th><th>例子</th></tr><tr><td>凑整“好朋友”</td><td>25 × 4 = 100，125 × 8 = 1000</td></tr><tr><td>拆数</td><td>99 × 37 = (100 − 1) × 37 = 3700 − 37</td></tr><tr><td>提取相同因数</td><td>38 × 27 + 38 × 73 = 38 × (27 + 73)</td></tr><tr><td>连减</td><td>500 − 73 − 27 = 500 − (73 + 27)</td></tr><tr><td>连除</td><td>3600 ÷ 25 ÷ 4 = 3600 ÷ (25 × 4)</td></tr></table>
        <div class="warn2">易错：(100 + 1) × 37 拆开后，100 和 1 都要乘 37，写成 100 × 37 + 1 就错了。</div>`,
      fig: () => sv(440, 200, [['25 × 4', '100'], ['125 × 8', '1000'], ['99 + 1', '100'], ['75 + 25', '100']].map(([a, b], i) => { const x = 20 + (i % 2) * 210, y = 24 + Math.floor(i / 2) * 82; return rc(x, y, 190, 64, 'f3', 12) + tx(x + 95, y + 28, a, 't big') + tx(x + 95, y + 52, '= ' + b, 't b go'); }).join(''), '凑整好朋友') },
    { t: '积和商的变化规律', sub: '让计算又快又准',
      life: '一盒饼干 12 块，买 10 盒就是 10 倍的饼干。把 120 块饼干分给 10 个人，和把 12 块分给 1 个人，每人拿到的一样多。',
      html: `<div class="key"><b>积的变化规律：</b>一个因数不变，另一个因数乘几，积也乘几。<br><b>商不变规律：</b>被除数和除数<b>同时</b>乘或除以相同的数（0 除外），商不变。</div>
        <p>例：360 ÷ 24 = 15，那么 3600 ÷ 240 = 15（两个数同时乘 10），36 ÷ 2.4 = 15（同时除以 10）。</p>
        <div class="warn2">到了五年级，小数除法“除数先变成整数”，用的就是商不变规律。</div>`,
      fig: () => sv(440, 200, tx(110, 50, '360 ÷ 24 = 15', 't big') + arrow(80, 64, 80, 118, 'lnc', 'ahc') + arrow(160, 64, 160, 118, 'lnc', 'ahc') + tx(64, 96, '×10', 't sm cy', 'end') + tx(176, 96, '×10', 't sm cy', 'start') +
        tx(110, 146, '3600 ÷ 240 = 15', 't big') + tx(330, 70, '同时乘（或除以）', 't') + tx(330, 96, '同一个数', 't') + tx(330, 130, '商不变', 't big go'), '商不变规律') },
  ],
  lab: {
    build(stack, side) {
      stack.innerHTML = `<div class="card labcard"><h3>① 乘法分配律：面积图</h3><p class="sub2">长方形宽 a，长分成 b、c 两段。改下面「面积图参数」里的数字（也可以点 − ＋），看两种算法是不是永远相等。</p><div id="m1Area"></div><div class="eqn" id="m1Eq"></div></div>
        <div class="card labcard"><h3>② 运算顺序：像作业本上那样一行一行算</h3>
          <p class="sub2">这就是课本上的<b>脱式计算</b>。在最下面一行里，<b>点一个符号</b>（+ − × ÷），选你觉得<b>应该先算</b>的那一步。选对了就自动往下写一行，选错了会告诉你为什么。不会选就点“告诉我”。</p>
          <div class="tuo-rule" id="m1Rule"><span>① 有括号，先算括号里</span><i>→</i><span>② 再算 × ÷</span><i>→</i><span>③ 最后算 + −</span><span>同一级：从左往右</span></div>
          <div class="tuo" id="m1Expr"></div>
          <div class="tuo-msg" id="m1Msg"></div>
          <div class="row" style="margin-top:6px"><button class="btn primary" id="m1Next">告诉我下一步</button><button class="btn" id="m1Restart">重来</button></div>
          <div class="sub2" style="margin:14px 0 6px">换一道算式：</div>
          <div class="seg" id="m1Pre">${PRESETS.map((p, i) => `<button class="btn" data-i="${i}">${p}</button>`).join('')}</div>
          <div class="row" style="margin:8px 0 0"><input class="txtin" id="m1In" inputmode="none" autocomplete="off" placeholder="点下面的按键输入，如 (36 + 64) ÷ 4 × 3" style="flex:1;min-width:180px"><button class="btn" id="m1Go">用这个算式</button></div>
          <div class="keypad" id="m1Keys">${['7', '8', '9', '÷', '(', '4', '5', '6', '×', ')', '1', '2', '3', '−', '⌫', '0', '.', '清空', '+', '算这个'].map(k => `<button type="button" class="btn key${'÷×−+()'.includes(k) ? ' op' : ''}${k === '算这个' ? ' primary' : ''}" data-k="${k}">${k}</button>`).join('')}</div></div>`;
      side.innerHTML = `<div class="card-h"><h3>面积图参数</h3></div>
        <div class="ctl"><label class="ctl-h" for="m1a"><span>宽 a</span><b id="m1oa"></b></label><input type="number" class="numin" id="m1a" min="1" max="8" step="1" value="3"></div>
        <div class="ctl"><label class="ctl-h" for="m1b"><span>第一段 b</span><b id="m1ob"></b></label><input type="number" class="numin" id="m1b" min="1" max="12" step="1" value="6"></div>
        <div class="ctl"><label class="ctl-h" for="m1c"><span>第二段 c</span><b id="m1oc"></b></label><input type="number" class="numin" id="m1c" min="1" max="9" step="1" value="4"></div>
        <p class="note">青色块 = a × b，橙色块 = a × c。合起来就是整个长方形 a × (b + c)。</p>`;
      const A = $('#m1a'), B = $('#m1b'), C = $('#m1c');
      const draw = () => {
        const a = +A.value, b = +B.value, c = +C.value;
        $('#m1oa').textContent = a; $('#m1ob').textContent = b; $('#m1oc').textContent = c;
        $('#m1Area').innerHTML = sv(440, 230, areaModel(a, b, c, 440, 230), '分配律面积图', 'qsvg labsvg');
        $('#m1Eq').innerHTML = `${a} × (<span class="c1">${b}</span> + <span class="c2">${c}</span>) = ${a} × ${b + c} = <b>${a * (b + c)}</b><small>${a} × <span class="c1">${b}</span> + ${a} × <span class="c2">${c}</span> = ${a * b} + ${a * c} = <b>${a * b + a * c}</b>　✓ 两边相等</small>`;
      };
      [A, B, C].forEach(r => r.addEventListener('input', draw)); draw();
      let toks = null, src = '', hist = [];
      const isMD = o => o === '×' || o === '÷';
      const scopeAt = (t, k) => groupsOf(t).find(g => k >= g.l && k < g.r) || null;
      const lit = ids => $$('#m1Rule span').forEach((s, j) => s.classList.toggle('on', ids.includes(j)));
      const msg = (s, c = '') => { const m = $('#m1Msg'); m.className = 'tuo-msg ' + c; m.innerHTML = s; };
      const reason = (t, i) => {
        const { l, r, par } = scopeAt(t, i), op = t[i], ops = t.slice(l, r).filter(x => typeof x === 'string');
        const parts = [], ids = [];
        if (par) { parts.push('有括号，先算括号里面的'); ids.push(0); }
        if (isMD(op)) { if (ops.some(o => !isMD(o))) parts.push('先算乘除，后算加减'); ids.push(1); } else ids.push(2);
        if (ops.filter(o => isMD(o) === isMD(op)).length > 1) { parts.push('同一级，从左往右'); ids.push(3); }
        if (!parts.length) parts.push(t.length === 3 ? '只剩最后一步' : isMD(op) ? '只有乘除，直接算' : '只剩加减，直接算');
        return { text: parts.join('；'), ids };
      };
      const wrong = (t, k) => {
        const g = scopeAt(t, k);
        if (!g) {
          let d = 0; for (let j = 0; j < k; j++) d += t[j] === '(' ? 1 : t[j] === ')' ? -1 : 0;
          return d > 0 ? { text: '它也在括号里，但里面还套着括号：要先算<b>最里面</b>的那个括号。', ids: [0] } : { text: '有括号！要先算<b>括号里面的</b>，括号外面的先等一等。', ids: [0] };
        }
        const i = targetIn(t, g);
        if (isMD(t[i]) && !isMD(t[k])) return { text: `${t[k]} 是加减，可是这里还有 × 或 ÷：要<b>先算乘除，后算加减</b>。`, ids: [1, 2] };
        return { text: '它们是同一级，要<b>从左往右</b>，先算左边的那个。', ids: [3] };
      };
      const tokHtml = (t, mark, cur) => {
        let s = '';
        t.forEach((x, k) => {
          let h = isN(x) ? showN(x) : x;
          if (cur && '+−×÷'.includes(x)) h = `<button class="opb" data-k="${k}" aria-label="先算这个 ${x}">${x}</button>`;
          s += k && x !== ')' && t[k - 1] !== '(' ? ' ' : '';
          if (mark && k === mark.i - 1) s += '<span class="tuo-u"><span>';
          s += h;
          if (mark && k === mark.i + 1) s += `</span><small>${showN(mark.v)}</small></span>`;
        });
        return s;
      };
      const line = (t, j, mark, note, cur) => `<div class="tuo-l${cur ? ' cur' : ''}"><div class="tuo-e"><span class="eqs">${j ? '=' : ''}</span>${tokHtml(t, mark, cur)}</div><div class="tuo-n">${note}</div></div>`;
      const show = fresh => {
        const box = $('#m1Expr');
        if (!toks) { box.textContent = '—'; return; }
        const done = toks.length === 1;
        box.innerHTML = hist.map((st, j) => line(st.t, j, st, `<b>第 ${j + 1} 步</b>　${st.why}：${showN(st.a)} ${st.op} ${showN(st.b)} = <b>${showN(st.v)}</b>${isInt(st.v) ? '' : terminating(st.v) ? '（不是整数，写成小数）' : `（除不尽，先写成分数，约等于 ${approx(st.v)}）`}`, false)).join('') +
          line(toks, hist.length, null, done ? `<b class="tuo-fin">✓ 算完了，结果是 ${showN(toks[0])}</b>` : '👆 点一个符号：下一步先算哪个？', !done);
        if (fresh) box.lastElementChild.classList.add('new');
        $('#m1Next').disabled = done;
        $$('#m1Expr .opb').forEach(b => b.addEventListener('click', () => pick(+b.dataset.k, b)));
      };
      const step = (at) => {
        const i = at === undefined ? nextOp(toks) : at, a = toks[i - 1], op = toks[i], b = toks[i + 1];
        if (op === '÷' && isZero(b)) { msg('⚠ 0 不能作除数，这道算式算不下去。', 'bad'); return null; }
        const v = calc(a, op, b), r = reason(toks, i);
        hist.push({ t: toks.slice(), i, v, a, op, b, why: r.text });
        lit(r.ids); toks.splice(i - 1, 3, v); normalize(toks); show(true);
        return hist[hist.length - 1];
      };
      const finish = () => toks.length === 1 ? `　🎉 全部算完，结果是 <b>${showN(toks[0])}</b>。${NAME}这脱式写得，老师看了都想盖个“优”章 💮` : '';
      const pick = (k, btn) => {
        if (okOps(toks).includes(k)) { const st = step(k); if (st) msg(`✓ ${NAME}选对了！${st.why}。${finish()}`, 'ok'); return; }
        const w = wrong(toks, k); lit(w.ids);
        msg(`✗ 先别算这个 ${toks[k]}。${w.text}`, 'bad');
        btn.classList.remove('no'); void btn.offsetWidth; btn.classList.add('no');
      };
      const load = s => {
        let t; try { t = normalize(tokenize(s)); } catch (e) { msg('⚠ ' + e.message, 'bad'); return; }
        toks = t; src = s; hist = []; lit([]); msg(''); show();
      };
      $('#m1Next').addEventListener('click', () => {
        if (!toks || toks.length === 1) return;
        const st = step(); if (st) msg(`下一步先算 ${showN(st.a)} ${st.op} ${showN(st.b)}，因为：${st.why}。${finish()}`);
      });
      $('#m1Restart').addEventListener('click', () => load(src));
      $$('#m1Pre .btn').forEach(b => b.addEventListener('click', () => { $$('#m1Pre .btn').forEach(x => x.classList.toggle('on', x === b)); load(PRESETS[b.dataset.i]); }));
      $('#m1Go').addEventListener('click', () => { $$('#m1Pre .btn').forEach(x => x.classList.remove('on')); load($('#m1In').value); });
      $('#m1In').addEventListener('keydown', e => { if (e.key === 'Enter') $('#m1Go').click(); });
      $$('#m1Keys .key').forEach(btn => btn.addEventListener('click', () => {
        const inp = $('#m1In'), k = btn.dataset.k;
        if (k === '算这个') { $('#m1Go').click(); return; }
        // 先去掉空格，按“第几个字符”插入或删除，再统一在运算符两边加空格
        const raw = inp.value.replace(/\s+/g, ''), cnt = s => s.replace(/\s+/g, '').length;
        let a = cnt(inp.value.slice(0, inp.selectionStart ?? inp.value.length)), z = cnt(inp.value.slice(0, inp.selectionEnd ?? inp.value.length));
        let s;
        if (k === '清空') { s = ''; a = 0; }
        else if (k === '⌫') { if (a === z && a > 0) a--; s = raw.slice(0, a) + raw.slice(z); }
        else { s = raw.slice(0, a) + k + raw.slice(z); a++; }
        inp.value = s.replace(/([÷×−+])/g, ' $1 ').replace(/ +/g, ' ').trim();
        let pos = 0; for (let n = 0; n < a; pos++) if (inp.value[pos] !== ' ') n++;
        if (inp.value[pos] === ' ' && '÷×−+'.includes(inp.value[pos - 1])) pos++;
        inp.setSelectionRange(pos, pos);
      }));
      $('#m1Pre .btn').click();
      return {
        order() { $('#m1Pre .btn').click(); $('#m1Expr').scrollIntoView({ behavior: 'smooth', block: 'center' }); },
        dist() { A.value = 3; B.value = 6; C.value = 4; draw(); $('#m1Area').scrollIntoView({ behavior: 'smooth', block: 'center' }); },
      };
    }
  },
  qs: [
    { id: 'm1q1', tag: '大数改写', lv: 1,
      stem: '某城市去年接待游客 305000000 人次。把这个数改写成用“万”作单位的数，正确的是（　）',
      opts: ['30500万', '3050万', '305万', '3.05万'], ans: 0,
      steps: ['用“万”作单位，就是看这个数里有多少个“万”。1 万 = 10000，末尾有 4 个 0。', '从右往左数出 4 位划掉：3 0500 | 0000，竖线左边是 30500，所以 305000000 = 30500万。', '3050万、305万都是去掉的 0 太多了，大小变了；改写只能换单位，大小不能变。'],
      hints: 1, formula: '改写成用“万”作单位：去掉末尾 4 个 0，添上“万”字（用“=”，不是“≈”）',
      plain: '“改写成用万作单位”只是换个说法，数的大小不能变；关键是数清楚末尾要去掉几个 0。',
      tip: '<b>四位一级画竖线：</b>从右往左每 4 位画一道竖线。第一道竖线左边的数就是“万”的个数，第二道竖线左边的数就是“亿”的个数。',
      life: '10000 元也可以说成“1 万元”。换单位就像把末尾的 0“收起来”，钱一分没少。本题要收起几个 0 呢？',
      fig: () => sv(440, 200, (() => { const names = ['亿', '千万', '百万', '十万', '万', '千', '百', '十', '个'], d = '305000000'; let g = ''; const w = 44, x0 = 22;
        names.forEach((n, i) => { g += tx(x0 + i * w + w / 2, 40, n, 't sm') + rc(x0 + i * w, 50, w, 46, i < 5 ? 'f1t' : 'f0') + tx(x0 + i * w + w / 2, 82, d[i], 't big'); });
        return g + tx(x0 + 2.5 * w, 122, '← 万级及以上 →', 't sm cy') + tx(x0 + 7 * w, 122, '个级（4 位）', 't sm') + tx(220, 170, '305000000 = （　　）万', 't big'); })(), '数位表') },
    { id: 'm1q2', tag: '运算顺序', lv: 1,
      stem: '计算 48 − 16 ÷ 4 × 2，结果是（　）',
      opts: ['40', '16', '46', '88'], ans: 0,
      steps: ['这道题没有括号，有减法、除法、乘法：先算乘除，后算减法。', '乘除是同一级，从左往右：先算 16 ÷ 4 = 4，再算 4 × 2 = 8。', '最后算减法：48 − 8 = 40。得 16 是先算了减法；得 46 是先算了 4 × 2；得 88 是先算 48 − 4 再乘 2。'],
      hints: 1, formula: '没有括号：先乘除、后加减；同一级运算从左往右依次算',
      plain: '48 后面的减号把算式分成两块：后面那一串乘除要先算完，才轮到减法。',
      tip: '<b>画线法：</b>先在乘除连在一起的那一串下面画线，把它当成一个整体算出来，写回原式，再算加减。',
      life: '食堂打饭，老师说“高年级先打，同年级按排队顺序来”。乘除就是“高年级”，同年级里谁排在左边谁先。',
      fig: () => sv(440, 210, tx(220, 50, '48 − 16 ÷ 4 × 2', 't huge') + [['括号里', 'f3'], ['乘、除', 'f1'], ['加、减', 'f2']].map(([s, c], i) => rc(30 + i * 140, 100, 100, 50, c, 12) + tx(80 + i * 140, 131, `${'①②③'[i]} ${s}`, 't b')).join('') +
        arrow(132, 125, 168, 125) + arrow(272, 125, 308, 125) + tx(220, 186, '同一级：从左往右', 't sm'), '运算顺序路标') },
    { id: 'm1q3', tag: '运算定律', lv: 2,
      stem: '下面哪个算式运用了<b>乘法分配律</b>？（　）',
      opts: ['25 × (4 + 8) = 25 × 4 + 25 × 8', '25 × 4 × 8 = 25 × (4 × 8)', '25 × (4 × 8) = 25 × 4 × 25 × 8', '25 + 4 + 8 = 25 + (4 + 8)'], ans: 0,
      steps: ['乘法分配律：a × (b + c) = a × b + a × c，特点是“一个数乘两个数的和”，拆开后两个数都要乘它。', '“25 × 4 × 8 = 25 × (4 × 8)”是乘法结合律；“25 + 4 + 8 = 25 + (4 + 8)”是加法结合律。', '“25 × (4 × 8) = 25 × 4 × 25 × 8”是常见错误：括号里是乘法时不能“分配”，等号两边根本不相等。', '只有 25 × (4 + 8) = 25 × 4 + 25 × 8 是“乘两个数的和 = 分别乘再相加”，用的是分配律。'],
      hints: 2, formula: '乘法分配律：a × (b + c) = a × b + a × c（括号里必须是加或减）',
      plain: '分配律一定同时出现“乘”和“加（或减）”。只有乘法、或者只有加法的算式，用的是交换律或结合律。',
      tip: '<b>代数检验：</b>拿不准时，把等号两边都算出来，看是不是真的相等。不相等的那个一定是错的；相等的再看它属于哪种定律。',
      life: '老师给 25 个小组每组发 4 支红笔、8 支蓝笔。可以按组算“每组 12 支 × 25 组”，也可以分颜色算“红笔 25×4 + 蓝笔 25×8”。哪个选项说的是这件事？',
      fig: () => sv(440, 230, areaModel(2, 5, 3, 440, 200, false) + tx(220, 200, '面积：a × (b + c) 和 a × b + a × c', 't sm'), '分配律面积图') },
    { id: 'm1q4', tag: '简便计算', lv: 2,
      stem: '用简便方法计算 99 × 37 + 37，结果是（　）',
      opts: ['3700', '3663', '3737', '3626'], ans: 0,
      steps: ['把单独的 37 看成 1 × 37：99 × 37 + 37 = 99 × 37 + 1 × 37。', '用乘法分配律合起来：(99 + 1) × 37 = 100 × 37 = 3700。', '3663 是只算了 99 × 37 忘了加 37；3626 是把“+ 37”当成了“− 37”。'],
      hints: 1, formula: 'a × c + b × c = (a + b) × c（分配律反过来用：提出相同的因数）',
      plain: '“+ 37”可以看成“再加 1 个 37”。前面有 99 个 37，再加 1 个，一共是多少个 37？',
      tip: '<b>找公共因数：</b>加号两边都有 37，就把 37 提出来，剩下的数加起来正好凑整。常见的凑整组合：99+1、98+2、75+25。',
      life: '每天存 37 元，连着存了 99 天，后来又多存了 1 天。不用一天天加，先想想一共存了多少天。',
      fig: () => sv(440, 230, (() => { let g = ''; for (let i = 0; i < 100; i++) g += rc(120 + (i % 10) * 20, 20 + Math.floor(i / 10) * 17, 20, 17, i < 99 ? 'f1' : 'f2'); return g + tx(220, 210, '每一格都是一个 37：青色 99 个，橙色 1 个', 't sm'); })(), '99 个 37 加 1 个 37') },
    { id: 'm1q5', tag: '分配律应用', lv: 2,
      stem: '学校买了 32 套桌椅，每张桌子 125 元，每把椅子 75 元（一套 = 一张桌子 + 一把椅子）。一共要花多少元？（　）',
      opts: ['6400 元', '4075 元', '2525 元', '4000 元'], ans: 0,
      steps: ['先算一套多少钱：125 + 75 = 200（元）。', '32 套就是 32 个 200：32 × 200 = 6400（元）。', '也可以分开算：32 × 125 + 32 × 75 = 4000 + 2400 = 6400（元），这正是分配律。4000 元漏了椅子；4075 元是只给 1 把椅子付了钱。'],
      hints: 1, formula: '总价 = 单价 × 数量；(a + b) × n = a × n + b × n',
      plain: '每一套里，桌子和椅子都要付钱；32 套就要付 32 次“桌子 + 椅子”的钱。',
      tip: '<b>先合再乘更好算：</b>两个单价能凑成整百时，先合起来再乘套数，口算就能出结果。',
      life: '去早餐店买 3 份“包子 + 豆浆”套餐，老板按 3 份套餐收钱，不会只收 3 个包子的钱再加 1 杯豆浆的钱。',
      fig: () => sv(440, 210, (() => { const desk = (x, y) => rc(x, y, 90, 14, 'f1', 3) + ln(x + 8, y + 14, x + 8, y + 60, 'lnb') + ln(x + 82, y + 14, x + 82, y + 60, 'lnb');
        const chair = (x, y) => ln(x, y, x, y + 70, 'lnb') + rc(x, y + 34, 46, 10, 'f2', 3) + ln(x + 44, y + 44, x + 44, y + 70, 'lnb');
        return desk(60, 70) + chair(190, 60) + tx(105, 160, '桌子 125 元', 't b') + tx(215, 160, '椅子 75 元', 't b') + tx(340, 110, '× 32 套', 't huge') + tx(220, 40, '一套 = 1 张桌子 + 1 把椅子', 't sm'); })(), '桌椅价格') },
    { id: 'm1q6', tag: '连除的性质', lv: 3,
      stem: '下面哪个算式与 2700 ÷ 25 ÷ 4 的结果<b>相等</b>？（　）',
      opts: ['2700 ÷ (25 × 4)', '2700 ÷ (25 ÷ 4)', '2700 ÷ 25 × 4', '2700 ÷ 4 × 25'], ans: 0,
      steps: ['连续除以两个数，就是先平均分成 25 份，每份再平均分成 4 份。', '一共被平均分成了 25 × 4 = 100 份，所以 a ÷ b ÷ c = a ÷ (b × c)：2700 ÷ 25 ÷ 4 = 2700 ÷ (25 × 4) = 27。', '“÷ (25 ÷ 4)”和“÷ 25 × 4”是把除号的作用弄反了：添括号时，括号前是除号，括号里的运算符号要变（÷ 变 ×）。'],
      hints: 1, formula: '连除：a ÷ b ÷ c = a ÷ (b × c)；连减：a − b − c = a − (b + c)',
      plain: '连着除两次，相当于一共平均分成了“25 份里再各分 4 份”那么多份。',
      tip: '<b>凑 100：</b>25 × 4 = 100，125 × 8 = 1000。连除里如果两个除数能凑成整十、整百，先把除数乘起来再除，又快又不容易错。',
      life: '一箱 2700 张贴纸先平均分给 25 个班，每个班再平均分给 4 个小组。最后每个小组拿到的，等于把整箱贴纸平均分给多少个小组？',
      fig: () => sv(440, 220, (() => { let g = rc(170, 14, 100, 34, 'f3', 8) + tx(220, 37, '2700 张', 't b');
        [60, 160, 330].forEach((x, i) => { g += ln(220, 48, x + 20, 88, 'ln') + rc(x - 10, 88, 60, 30, 'f1', 6) + tx(x + 20, 108, i === 2 ? '第25班' : `第${i + 1}班`, 't sm');
          for (let k = 0; k < 4; k++) g += ln(x + 20, 118, x - 16 + k * 24 + 10, 152, 'guide') + rc(x - 16 + k * 24, 152, 20, 20, 'f2', 4); });
        return g + tx(260, 108, '……', 't b') + tx(220, 204, '先分给 25 个班，每班再分给 4 个小组', 't sm'); })(), '连续平均分') },
  ]
});
})();

'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const PI = Math.PI, TAU = 2 * Math.PI;
const SLUG = 'pm-lite4';
const MODS = [];

/* 主题：白色（默认）/ 深色。只有特效画布需要 JS 颜色，SVG 全部走 CSS class */
const THEMES = {
  dark: { cyan: '#3fe0ee', coral: '#ff8a65', gold: '#ffd166', green: '#4ade80', text: '#e7eef9', muted: '#8da1c1',
    labelBg: 'rgba(7,13,26,.9)', panel: '#152340', line: '#41567f', fill1: 'rgba(63,224,238,.55)', fill2: 'rgba(255,138,101,.55)', fill3: 'rgba(255,209,102,.6)' },
  light: { cyan: '#1a93a5', coral: '#d5643f', gold: '#b9820f', green: '#2e9b5f', text: '#1e2838', muted: '#5f6c80',
    labelBg: 'rgba(255,255,255,.96)', panel: '#ffffff', line: '#aab6c7', fill1: 'rgba(26,147,165,.45)', fill2: 'rgba(213,100,63,.42)', fill3: 'rgba(224,165,38,.5)' }
};
const THEME_KEY = SLUG + '-theme';
let themeName = (() => { try { return localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light'; } catch (e) { return 'light'; } })();
let TC = THEMES[themeName];
document.documentElement.dataset.theme = themeName;

/* ---------- 通用小工具 ---------- */
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
const lcm = (a, b) => a / gcd(a, b) * b;
const fr = (a, b) => `<span class="fr"><span>${a}</span><span>${b}</span></span>`;
// 公式卡例子：eg(题目, '算式|为什么', …)；[a/b] 是分数，{x} 标出这一步变了哪里
const eg = (q, ...steps) => {
  const f = s => s.replace(/\{(.+?)\}/g, '<mark>$1</mark>').replace(/\[([^\]/]+)\/([^\]]+)\]/g, (_, a, b) => fr(a, b));
  return `<div class="eg"><b>${f(q)}</b>${steps.map(s => { const [a, why] = s.split('|'); return `<p>${f(a)}${why ? `<small>${f(why)}</small>` : ''}</p>`; }).join('')}</div>`;
};
const mx = (w, a, b) => `${w}${fr(a, b)}`;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const fmt = (x, n = 4) => { const s = (+x).toFixed(n); return s.indexOf('.') < 0 ? s : s.replace(/0+$/, '').replace(/\.$/, ''); };
const MINUS = '−';
const sgn = n => n < 0 ? MINUS + Math.abs(n) : String(n);

/* ---------- SVG 小工具（颜色只写 class） ---------- */
const F = n => +(+n).toFixed(1);
const sv = (w, h, inner, label = '题图', cls = 'qsvg') => `<svg class="${cls}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}">${inner}</svg>`;
const tx = (x, y, s, c = 't', a = 'middle') => `<text x="${F(x)}" y="${F(y)}" class="${c}" text-anchor="${a}">${s}</text>`;
const ln = (x1, y1, x2, y2, c = 'ln', ex = '') => `<line x1="${F(x1)}" y1="${F(y1)}" x2="${F(x2)}" y2="${F(y2)}" class="${c}" ${ex}/>`;
const ci = (x, y, r, c) => `<circle cx="${F(x)}" cy="${F(y)}" r="${F(r)}" class="${c}"/>`;
const pa = (d, c, ex = '') => `<path d="${d}" class="${c}" ${ex}/>`;
const rc = (x, y, w, h, c = 'f0', rx = 0, ex = '') => `<rect x="${F(x)}" y="${F(y)}" width="${F(w)}" height="${F(h)}" rx="${rx}" class="${c}" ${ex}/>`;
const pg = (pts, c) => `<polygon points="${pts.map(p => F(p[0]) + ',' + F(p[1])).join(' ')}" class="${c}"/>`;
const arrow = (x1, y1, x2, y2, c = 'ax', m = 'ah') => ln(x1, y1, x2, y2, c, `marker-end="url(#${m})"`);
const emo = (x, y, e, size) => `<text x="${F(x)}" y="${F(y)}" class="emo" text-anchor="middle" ${size ? `style="font-size:${size}px"` : ''}>${e}</text>`;
function fnPath(fn, x0, x1, n = 120) { let d = ''; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; d += (i ? 'L' : 'M') + F(x) + ',' + F(fn(x)); } return d; }
/* 竖排分数 */
function frT(x, y, a, b, c = 't') {
  const w = Math.max(String(a).length, String(b).length) * 8 + 8;
  return tx(x, y - 5, a, c) + ln(x - w / 2, y, x + w / 2, y, 'ln') + tx(x, y + 15, b, c);
}
/* 尺寸标注：两端短竖线 + 文字 */
function dim(x1, y1, x2, y2, s, off = 14, c = 't sm') {
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
  const a = [x1 + nx * off, y1 + ny * off], b = [x2 + nx * off, y2 + ny * off];
  return ln(a[0], a[1], b[0], b[1], 'guide') + ln(a[0] - nx * 4, a[1] - ny * 4, a[0] + nx * 4, a[1] + ny * 4, 'ax') + ln(b[0] - nx * 4, b[1] - ny * 4, b[0] + nx * 4, b[1] + ny * 4, 'ax') +
    (() => { const vert = Math.abs(nx) > .7, gap = vert ? 26 : (off < 0 ? 9 : 15), sg = off < 0 ? -1 : 1; return tx((a[0] + b[0]) / 2 + nx * gap * sg, (a[1] + b[1]) / 2 + ny * gap * sg + 5, s, c); })();
}
/* 百格图：n 个百分之一格（按列涂色） */
function grid100(x, y, cell, n, c = 'f1s') {
  let g = '';
  for (let i = 0; i < 100; i++) { const col = Math.floor(i / 10), row = i % 10; g += rc(x + col * cell, y + row * cell, cell, cell, i < n ? c : 'f0'); }
  return g + rc(x, y, cell * 10, cell * 10, 'ln');
}
/* 分数条：d 等份，涂 n 份 */
function barF(x, y, w, h, d, n, c = 'f1', start = 0) {
  let g = '';
  for (let i = 0; i < d; i++) g += rc(x + w * i / d, y, w / d, h, i >= start && i < start + n ? c : 'f0');
  return g + rc(x, y, w, h, 'ln', 2);
}
/* 扇形 */
function sector(cx, cy, r, a0, a1, c) {
  const p = a => [cx + r * Math.cos(a), cy + r * Math.sin(a)], [x0, y0] = p(a0), [x1, y1] = p(a1);
  return pa(`M${F(cx)},${F(cy)} L${F(x0)},${F(y0)} A${F(r)},${F(r)} 0 ${a1 - a0 > PI ? 1 : 0} 1 ${F(x1)},${F(y1)} Z`, c);
}
function pieF(cx, cy, r, d, n, c = 'f1') {
  let g = '';
  for (let i = 0; i < d; i++) g += sector(cx, cy, r, -PI / 2 + TAU * i / d, -PI / 2 + TAU * (i + 1) / d, i < n ? c : 'f0');
  return g;
}
/* 数轴 */
function numLine(x0, x1, y, min, max, opt = {}) {
  const X = v => x0 + 12 + (x1 - x0 - 30) * (v - min) / (max - min);
  let g = arrow(x0, y, x1, y, 'ax');
  const step = opt.step || 1;
  for (let v = min; v <= max + 1e-9; v += step) {
    const big = opt.every ? Math.abs(Math.round(v / opt.every) * opt.every - v) < 1e-9 : true;
    g += ln(X(v), y - (big ? 6 : 3), X(v), y + (big ? 6 : 3), 'ax');
    if (big && opt.labels !== false) g += tx(X(v), y + 24, opt.fmt ? opt.fmt(v) : sgn(+fmt(v, 3)), 't sm');
  }
  return { g, X };
}
/* 钟面 */
function clockSVG(cx, cy, r, h, m) {
  let g = ci(cx, cy, r, 'fbox');
  for (let i = 1; i <= 12; i++) { const a = -PI / 2 + TAU * i / 12; g += ln(cx + Math.cos(a) * (r - 8), cy + Math.sin(a) * (r - 8), cx + Math.cos(a) * r, cy + Math.sin(a) * r, 'ax') + tx(cx + Math.cos(a) * (r - 20), cy + Math.sin(a) * (r - 20) + 5, i, 't sm'); }
  const ha = -PI / 2 + TAU * ((h % 12) + m / 60) / 12, ma = -PI / 2 + TAU * m / 60;
  g += ln(cx, cy, cx + Math.cos(ha) * r * .5, cy + Math.sin(ha) * r * .5, 'lnb') + ln(cx, cy, cx + Math.cos(ma) * r * .78, cy + Math.sin(ma) * r * .78, 'lnc') + ci(cx, cy, 4, 'pt');
  return g;
}
/* 等轴测长方体：可见面 x=l、y=w、z=h；grid=true 画出单位小方块 */
function isoBox(ox, oy, l, w, h, s, o = {}) {
  const c = Math.cos(PI / 6) * s, k = Math.sin(PI / 6) * s;
  const P = (x, y, z) => [ox + (x - y) * c, oy + (x + y) * k - z * s];
  const face = (pts, cl) => pg(pts, cl);
  let g = '';
  if (o.open) g += face([P(0, 0, h), P(l, 0, h), P(l, w, h), P(0, w, h)], 'f0') + face([P(0, 0, 0), P(l, 0, 0), P(l, w, 0), P(0, w, 0)], 'f1t');
  else g += face([P(0, 0, h), P(l, 0, h), P(l, w, h), P(0, w, h)], o.top || 'f1t');
  g += face([P(0, w, 0), P(l, w, 0), P(l, w, h), P(0, w, h)], o.front || 'f1d') + face([P(l, 0, 0), P(l, w, 0), P(l, w, h), P(l, 0, h)], o.right || 'f1');
  if (o.grid) {
    const L = (a, b) => ln(a[0], a[1], b[0], b[1], 'grid');
    for (let i = 1; i < l; i++) { if (!o.open) g += L(P(i, 0, h), P(i, w, h)); g += L(P(i, w, 0), P(i, w, h)); }
    for (let j = 1; j < w; j++) { if (!o.open) g += L(P(0, j, h), P(l, j, h)); g += L(P(l, j, 0), P(l, j, h)); }
    for (let z = 1; z < h; z++) { g += L(P(0, w, z), P(l, w, z)) + L(P(l, 0, z), P(l, w, z)); }
  }
  if (o.open) g += pa(`M${P(0, 0, h).map(F)}L${P(l, 0, h).map(F)}L${P(l, w, h).map(F)}L${P(0, w, h).map(F)}Z`, 'ln');
  return { g, P };
}
/* 圆柱、圆锥（正视略俯视） */
function cylSVG(cx, yTop, rx, ry, h, c = 'f1t') {
  return pa(`M${cx - rx},${yTop} L${cx - rx},${yTop + h} A${rx},${ry} 0 0 0 ${cx + rx},${yTop + h} L${cx + rx},${yTop} Z`, c) +
    `<ellipse cx="${cx}" cy="${yTop}" rx="${rx}" ry="${ry}" class="f1"/>` + pa(`M${cx - rx},${yTop + h} A${rx},${ry} 0 0 1 ${cx + rx},${yTop + h}`, 'dash');
}
function coneSVG(cx, yBase, rx, ry, h, c = 'f2') {
  return pa(`M${cx - rx},${yBase} L${cx},${yBase - h} L${cx + rx},${yBase} A${rx},${ry} 0 0 1 ${cx - rx},${yBase} Z`, c) + pa(`M${cx - rx},${yBase} A${rx},${ry} 0 0 1 ${cx + rx},${yBase}`, 'dash');
}
/* 天平：tilt 为弧度（正 = 右边低），items 为绘制函数 */
function balanceSVG(cx, cy, len, tilt, left = '', right = '') {
  const dx = Math.cos(tilt) * len / 2, dy = Math.sin(tilt) * len / 2;
  const lx = cx - dx, ly = cy - dy, rx = cx + dx, ry = cy + dy;
  const pan = (x, y) => ln(x - 34, y + 34, x, y, 'ln') + ln(x + 34, y + 34, x, y, 'ln') + pa(`M${F(x - 44)},${F(y + 34)} L${F(x + 44)},${F(y + 34)} L${F(x + 34)},${F(y + 42)} L${F(x - 34)},${F(y + 42)} Z`, 'fbox');
  return pg([[cx, cy], [cx - 26, cy + 96], [cx + 26, cy + 96]], 'fbox') + ln(lx, ly, rx, ry, 'lnb') + ci(cx, cy, 5, 'pt') +
    pan(lx, ly) + pan(rx, ry) + `<g transform="translate(${F(lx)},${F(ly + 34)})">${left}</g><g transform="translate(${F(rx)},${F(ry + 34)})">${right}</g>`;
}

/* ===== 给婷菲的鼓励语（只写名，不写姓：页面是公开的） ===== */
const NAME = '婷菲';
const CHEER = [
  NAME + '，答对啦！这题被你拿捏得死死的 😎',
  NAME + '一出手，题目连夜收拾行李跑路了 🏃',
  '答对！' + NAME + '的脑细胞今天集体加班，记得给它们发奖金 🧠',
  NAME + '：就这？　题目：呜呜呜我太难了 😭',
  '漂亮！' + NAME + '这一题做得比奶茶还丝滑 🧋',
  NAME + '答对了！计算器看了都说：要不你来当我吧 🧮',
  NAME + '，你是不是偷偷练过？这么快就对了 👀',
  '答对 +1！' + NAME + '离“数学小霸王”又近了一步 ⭐',
  '稳！' + NAME + '的数学雷达一扫，答案无处可藏 📡',
  '叮咚～' + NAME + '的正确答案已送达，请老师签收 📦',
  NAME + '又打败一道题！经验值 +10，等级蹭蹭往上涨 🎮',
  '这题在' + NAME + '面前，就像一块没设防的小蛋糕 🍰',
];
let lastCheer = -1;
const cheer = () => { let i; do i = Math.random() * CHEER.length | 0; while (i === lastCheer && CHEER.length > 1); lastCheer = i; return CHEER[i]; };
const STREAK_CHEER = { 3: NAME + '连对 3 题，手感火热，小心把题库烧穿 🔥', 5: '连对 5 题！' + NAME + '今天是开了挂吗 🚀', 8: '连对 8 题！建议数学课代表的位置给' + NAME + '留着 👑' };

const ANIMS = {};

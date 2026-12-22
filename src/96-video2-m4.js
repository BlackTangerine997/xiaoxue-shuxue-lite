/* =========================================================
   动画短片：分数「婷菲披萨店」（模块 4）
   思路参考真实课堂短片的做法：小故事开头 → 两个答案打架 → 旁白说到哪个词，画面就动到哪里
   → 暂停问“我们在数什么” → 先合并、后命名（分数单位）→ 再升级到异分母（通分）
   台词原创；画面用 SVG 现场画；暂停提问的数据放在 VIDEO_ASK.m4（播放器负责停下来等孩子回答）
   ========================================================= */
(() => {
  const CO = '#ff7a59', TE = '#1fa89a', GO = '#f5b700', PU = '#7b5cff', CH = '#ffd66b', RD = '#e5484d';
  const L = [
    '婷菲和收银猫开了一家披萨店！今天卖一整个披萨，平均切成九块，每一块，就是这个披萨的九分之一。',
    '开张啦！婷菲先尝了两块，也就是九分之二；小问号又吃了四块，也就是九分之四。一共吃了几分之几呢？',
    '小问号抢着说：分母加分母，分子加分子，是十八分之六！收银猫摇摇头：我觉得是九分之六。到底谁对呢？',
    '别急，我们数一数。九分之二，可以看作有两个这样的九分之一；九分之四，就是有四个这样的九分之一。算这两个分数相加，实际上是在数什么呢？',
    '我们一起来看：加法，就是把同一类的东西合起来。两个九分之一，加四个九分之一，一共六个九分之一，也就是九分之六。每一块的大小没变，分母还是九；要是分成十八份，每块就变小啦。',
    '悄悄告诉你，每一块九分之一，在数学里有个更高端、大气的名字，叫分数单位。所以同分母分数相加，分数单位不变，只把个数加起来，二加四等于六，分母九不用动。',
    '再来一单！有两个一样大的披萨：婷菲吃了半个，小问号吃了三分之一个。一共吃了多少呢？可是，半块和三分之一块，一个大一个小，能直接数吗？',
    '对，关键是让每块一样大！先把两个披萨都平均切成六块：半个披萨，是六块里的三块；三分之一个，是六块里的两块。现在每块一样大，就可以数啦：三块加两块，一共五块，也就是六分之五。',
    '这个“切成一样大”的办法，就叫通分：分数的大小不变，分母变得一样。口诀记牢：同分母，分子加；异分母，先通分。婷菲，你今天学得又开心又明白，披萨店老板当之无愧！'
  ];
  /* 关键词出现的位置（占本幕的比例）：旁白说到哪个词，画面就在那一刻动。念得快慢会有偏差，所以前后各留一点余地 */
  const K = (i, w) => { const p = L[i].indexOf(w); return p < 0 ? 0.5 : Math.min(0.97, 0.05 + 0.86 * (p + w.length * 0.35) / L[i].length); };
  const { vGirl, vCat, vHero2, vStar, vBurst, vConfetti } = window.VART;
  const INKC = '#2b2f3a';

  /* ---- 小工具 ---- */
  const tx = (x, y, s, size = 16, col = INKC, w = 800, anchor = 'middle', extra = '') => `<text x="${x}" y="${y}" text-anchor="${anchor}" style="font-size:${size}px;font-weight:${w};fill:${col};${extra}">${s}</text>`;
  const grp = (o, inner) => o <= 0.01 ? '' : `<g style="opacity:${o.toFixed(3)}">${inner}</g>`;
  const frW = (a, b, size) => Math.max(String(a).length, String(b).length) * size * 0.6 + size * 0.8;
  const vFr = (x, y, a, b, size = 20, col = INKC) => { const w = frW(a, b, size), st = `font-size:${size}px;font-weight:800;fill:${col}`;
    return `<text x="${x}" y="${y - size * 0.25}" text-anchor="middle" style="${st}">${a}</text><line x1="${x - w / 2}" x2="${x + w / 2}" y1="${y}" y2="${y}" style="stroke:${col};stroke-width:${Math.max(2, size / 8)};stroke-linecap:round"/><text x="${x}" y="${y + size * 0.95}" text-anchor="middle" style="${st}">${b}</text>`; };
  const pulse = (t, f = 14) => 1 + Math.sin(t * f) * 0.06;
  const arrow = (x1, y1, x2, y2, col = PU, o = 1) => { if (o <= 0.01) return ''; const a = Math.atan2(y2 - y1, x2 - x1), h = 8; return `<g style="opacity:${o}"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" style="stroke:${col};stroke-width:3.5;stroke-linecap:round"/><path d="M${x2} ${y2} L${x2 - h * Math.cos(a - 0.5)} ${y2 - h * Math.sin(a - 0.5)} L${x2 - h * Math.cos(a + 0.5)} ${y2 - h * Math.sin(a + 0.5)} Z" style="fill:${col}"/></g>`; };
  const chip = (x, y, txt, col, o = 1, k = 1, size = 16) => { if (o <= 0.01) return ''; const w = String(txt).replace(/<[^>]+>/g, '').length * size * 0.62 + 22; return `<g transform="translate(${x},${y}) scale(${k})" style="opacity:${o}"><rect x="${-w / 2}" y="${-size * 0.95}" width="${w}" height="${size * 1.9}" rx="${size}" style="fill:#fff;stroke:${col};stroke-width:3"/>${tx(0, size * 0.36, txt, size, col, 800)}</g>`; };
  const bub = (x, y, w, h, inner, o = 1) => { if (o <= 0.01) return ''; return `<g transform="translate(${x},${y}) scale(${0.85 + 0.15 * o})" style="opacity:${o}"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="14" style="fill:#fff;stroke:${INKC};stroke-width:2.5"/><path d="M-9 ${h / 2 - 1} L0 ${h / 2 + 12} L9 ${h / 2 - 1}" style="fill:#fff;stroke:${INKC};stroke-width:2.5;stroke-linejoin:round"/><line x1="-8" x2="8" y1="${h / 2}" y2="${h / 2}" style="stroke:#fff;stroke-width:3.5"/>${inner}</g>`; };

  /* ---- 背景：披萨店的桌子（红白格桌布） ---- */
  const bg = () => { let s = '<rect width="480" height="270" fill="#fff4e0"/><rect y="196" width="480" height="74" fill="#e9b97c"/>';
    for (let i = 0; i < 24; i++) s += `<rect x="${i * 20}" y="196" width="10" height="9" fill="#e5533d" opacity=".8"/><rect x="${i * 20 + 10}" y="205" width="10" height="9" fill="#e5533d" opacity=".8"/>`;
    return s + '<rect y="194" width="480" height="4" fill="#c98a3d" opacity=".55"/>'; };
  const sign = o => grp(o, `<rect x="140" y="8" width="200" height="34" rx="12" style="fill:#fff;stroke:#c9501c;stroke-width:3"/>${tx(240, 32, '🍕 婷菲披萨店', 19, '#b3411f', 900)}`);

  /* ---- 披萨：n 块，可上色、可抬起、可标字 ---- */
  const sec = (cx, cy, r, a0, a1) => { const f = v => v.toFixed(1); return `M${f(cx)} ${f(cy)} L${f(cx + r * Math.cos(a0))} ${f(cy + r * Math.sin(a0))} A${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${f(cx + r * Math.cos(a1))} ${f(cy + r * Math.sin(a1))} Z`; };
  const pep = (cx, cy, r, am) => `<circle cx="${(cx + Math.cos(am) * r * 0.58).toFixed(1)}" cy="${(cy + Math.sin(am) * r * 0.58).toFixed(1)}" r="${Math.max(3, r * 0.1).toFixed(1)}" style="fill:#d6453d"/>`;
  const pizza = (cx, cy, r, n, o = {}) => { const { fill = [], lift = [], label = [], size = 12 } = o; let s = '';
    for (let i = 0; i < n; i++) {
      const a0 = -Math.PI / 2 + i * 2 * Math.PI / n, a1 = -Math.PI / 2 + (i + 1) * 2 * Math.PI / n, am = (a0 + a1) / 2, lf = (lift[i] || 0) * r * 0.3, f = fill[i] || CH, col = !!fill[i];
      const f1 = v => v.toFixed(1), rr = r - 2.5;
      s += `<g transform="translate(${f1(Math.cos(am) * lf)} ${f1(Math.sin(am) * lf)})"><path d="${sec(cx, cy, r, a0, a1)}" style="fill:${f};stroke:#d9902f;stroke-width:1.6;stroke-linejoin:round"/>`
        + `<path d="M${f1(cx + rr * Math.cos(a0 + 0.04))} ${f1(cy + rr * Math.sin(a0 + 0.04))} A${rr} ${rr} 0 0 1 ${f1(cx + rr * Math.cos(a1 - 0.04))} ${f1(cy + rr * Math.sin(a1 - 0.04))}" style="fill:none;stroke:#e0953a;stroke-width:5;opacity:${col ? 0.5 : 1}"/>`
        + (col ? '' : pep(cx, cy, r, am))
        + (label[i] ? tx(cx + Math.cos(am) * r * 0.64, cy + Math.sin(am) * r * 0.64 + size * 0.36, label[i], size, '#fff', 900, 'middle', 'stroke:#0004;stroke-width:3;paint-order:stroke') : '') + '</g>';
    }
    return s; };
  /* 还没切的整块披萨：切线一条条画上去（cutN 条） */
  const wholePizza = (cx, cy, r, n, cutN) => { let s = `<circle cx="${cx}" cy="${cy}" r="${r}" style="fill:${CH};stroke:#d9902f;stroke-width:1.6"/><circle cx="${cx}" cy="${cy}" r="${r - 2.5}" style="fill:none;stroke:#e0953a;stroke-width:5"/>`;
    for (let i = 0; i < n; i++) s += pep(cx, cy, r, -Math.PI / 2 + (i + 0.5) * 2 * Math.PI / n);
    for (let i = 0; i < cutN; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / n; s += `<line x1="${cx}" y1="${cy}" x2="${(cx + r * Math.cos(a)).toFixed(1)}" y2="${(cy + r * Math.sin(a)).toFixed(1)}" style="stroke:#a8641c;stroke-width:2.4;stroke-linecap:round"/>`; }
    return s; };

  const newCuts = (cx, cy, r, idxs, cp) => { let s = ''; const k = Math.ceil(cp * idxs.length - 1e-9); for (let j = 0; j < k; j++) { const a = -Math.PI / 2 + idxs[j] * Math.PI / 3; s += `<line x1="${cx}" y1="${cy}" x2="${(cx + r * Math.cos(a)).toFixed(1)}" y2="${(cy + r * Math.sin(a)).toFixed(1)}" style="stroke:#8a3f10;stroke-width:2.6;stroke-linecap:round;stroke-dasharray:5 3"/>`; } return s; };
  /* ---- 算式板：放在桌面上，算式一块块出现；hl 给某一项画紫色虚线框（对应图里的哪几块） ---- */
  const board = () => '<rect x="60" y="205" width="360" height="58" rx="16" style="fill:#fff;stroke:#d9b98a;stroke-width:3"/>';
  const eqRow = (y, parts, t, o = {}) => { const size = o.size || 20, gap = 8;
    const W = p => p.k === 'fr' ? frW(p.a, p.b, size) : String(p.s).length * size * 0.85 + 10;
    const total = parts.reduce((s, p) => s + W(p) + gap, -gap); let x = 240 - total / 2, out = '';
    parts.forEach((p, i) => { const w = W(p), cx = x + w / 2, op = vSegSafe(t, p.at || 0, (p.at || 0) + 0.04);
      if (op > 0.01) out += grp(op, p.k === 'fr' ? vFr(cx, y, p.a, p.b, size, p.col || INKC) : tx(cx, y + size * 0.36, p.s, size * 1.1, p.col || INKC, 800));
      (o.hl || []).forEach(h => { if (h[0] === i && t >= h[1] && t <= h[2]) out += `<rect x="${x - 5}" y="${y - size * 1.15}" width="${w + 10}" height="${size * 2.35}" rx="8" style="fill:none;stroke:${PU};stroke-width:2.5;stroke-dasharray:5 4"/>`; });
      x += w + gap; });
    return out; };
  const vSegSafe = (t, a, b) => window.VART.vSeg(t, a, b);
  const EQ0 = [{ k: 'fr', a: 2, b: 9, col: CO }, { k: 'tx', s: '＋' }, { k: 'fr', a: 4, b: 9, col: TE }, { k: 'tx', s: '＝' }, { k: 'tx', s: '？', col: PU }];
  const sg = vSegSafe, lin = (t, a, b) => window.VART.vLin(t, a, b);

  const scenes = [
    /* 1 开店：整块披萨、九刀、一块就是 1/9 */
    t => { const kc = K(0, '九块'), kb = K(0, '每一块'), ku = K(0, '九分之一'), drop = sg(t, 0.02, 0.16), cx = 240, cy = 126 - (1 - drop) * 100;
      const cutN = Math.round(lin(t, K(0, '平均切成') - 0.02, kc) * 9), sp = sg(t, kb - 0.03, kb + 0.05) * 0.35, h = sg(t, ku - 0.05, ku + 0.04), done = cutN >= 9 && t > kc;
      let s = bg() + sign(1);
      s += grp(drop, done ? pizza(cx, cy, 58, 9, { lift: Array.from({ length: 9 }, (_, i) => i === 0 ? sp + h * 0.8 : sp), fill: h > 0.3 ? [GO] : [], label: h > 0.5 ? ['1/9'] : [], size: 15 }) : wholePizza(cx, cy, 58, 9, cutN));
      s += arrow(332, 92, 290, 98, PU, h) + grp(h, chip(372, 88, '一块 = 1/9', '#8a5a00', 1, 1, 15));
      s += vGirl(60, 150, { k: 1, mood: 'happy', arm: t < 0.18 ? Math.abs(Math.sin(t * 40)) : 0 }) + vCat(424, 162, { hat: true, k: 1.1 });
      s += board() + eqRow(233, [{ k: 'tx', s: '一块', at: ku }, { k: 'tx', s: '＝', at: ku }, { k: 'fr', a: 1, b: 9, col: '#b07a00', at: ku }], t);
      return s; },
    /* 2 点单：婷菲两块（2/9），小问号四块（4/9） */
    t => { const ka = K(1, '两块'), kb = K(1, '四块'), la = sg(t, ka - 0.02, ka + 0.06), lb = sg(t, kb - 0.02, kb + 0.06);
      const fill = [CO, CO, TE, TE, TE, TE], lift = [la, la, lb, lb, lb, lb];
      let s = bg() + pizza(240, 108, 58, 9, { fill: fill.map((f, i) => (i < 2 ? la : lb) > 0.3 ? f : null), lift });
      s += vGirl(58, 150, { k: 1, mood: 'happy', arm: la > 0.2 && la < 1 ? Math.abs(Math.sin(t * 36)) : 0 }) + vHero2(422, 150, '？', PU, { k: 1, face: 'smile', bounce: lb > 0.2 && lb < 1 ? Math.abs(Math.sin(t * 36)) * 5 : 0 });
      s += chip(70, 66, '2 块', CO, la) + chip(410, 66, '4 块', TE, lb);
      s += board() + eqRow(233, [{ k: 'fr', a: 2, b: 9, col: CO, at: K(1, '九分之二') }, { k: 'tx', s: '＋', at: K(1, '九分之二') }, { k: 'fr', a: 4, b: 9, col: TE, at: K(1, '九分之四') }, { k: 'tx', s: '＝', at: K(1, '一共') }, { k: 'tx', s: '？', col: PU, at: K(1, '一共') }], t);
      return s; },
    /* 3 两个答案：小问号 6/18，收银猫 6/9 */
    t => { const ka = K(2, '十八分之六'), kb = K(2, '九分之六'), kq = K(2, '到底谁对'), a = sg(t, ka - 0.03, ka + 0.05), b = sg(t, kb - 0.03, kb + 0.05), q = sg(t, kq - 0.03, kq + 0.04);
      let s = bg();
      s += vHero2(86, 152, '？', PU, { k: 1.1, face: b > 0.5 ? 'sad' : 'wow', bounce: a > 0.2 && a < 1 ? Math.abs(Math.sin(t * 34)) * 5 : 0 });
      s += vGirl(240, 152, { k: 1.1, mood: 'think' }) + `<g transform="rotate(${b > 0.05 && b < 1 && t < kq ? Math.sin(t * 60) * 9 : 0} 394 190)">${vCat(394, 162, { glasses: true, k: 1.15, mood: 'think' })}</g>`;
      s += bub(86, 72, 100, 84, tx(0, -22, '小问号说', 12, '#6a5a8a', 700) + vFr(0, 4, 6, 18, 22, PU), a);
      s += bub(394, 72, 100, 84, tx(0, -22, '收银猫说', 12, '#6a5a8a', 700) + vFr(0, 4, 6, 9, 22, TE), b);
      s += grp(q, tx(240, 70 - Math.abs(Math.sin(t * 14)) * 5, '？？', 28, PU, 900));
      s += board() + eqRow(233, EQ0, t);
      return s; },
    /* 4 拆开数：两个 1/9、四个 1/9（数完后暂停提问） */
    t => { const k1 = K(3, '两个这样'), k2 = K(3, '四个这样'), k3 = K(3, '算这两个'), k4 = K(3, '实际上');
      const lab = Array.from({ length: 6 }, (_, i) => i < 2 ? (t > k1 + i * 0.045 ? '1/9' : null) : (t > k2 + (i - 2) * 0.035 ? '1/9' : null));
      let s = bg() + pizza(240, 100, 62, 9, { fill: [CO, CO, TE, TE, TE, TE], label: lab, size: 11 });
      s += chip(412, 56, '2 个 1/9', CO, sg(t, k1 - 0.02, k1 + 0.05)) + arrow(366, 60, 296, 72, CO, sg(t, k1, k1 + 0.05));
      s += chip(412, 142, '4 个 1/9', TE, sg(t, k2 - 0.02, k2 + 0.05)) + arrow(366, 140, 300, 130, TE, sg(t, k2, k2 + 0.05));
      s += vGirl(40, 160, { k: 0.8, mood: t > k4 ? 'think' : 'happy' });
      s += grp(sg(t, k4, k4 + 0.04), tx(240, 40 - Math.abs(Math.sin(t * 14)) * 5, '？', 30, PU, 900));
      s += board() + eqRow(233, EQ0, t, { hl: [[0, k1 - 0.02, k2 - 0.03], [2, k2 - 0.02, k3 - 0.02]] });
      return s; },
    /* 5 揭晓：合起来 6 个 1/9 = 6/9；块的大小没变，分母不是 18 */
    t => { const km = K(4, '合起来'), kn = K(4, '一共六个'), kf = K(4, '也就是九分之六'), kx = K(4, '分成十八份'), cnt = Math.min(6, Math.round(lin(t, km, kn + 0.03) * 6)), gold = sg(t, kf - 0.05, kf);
      let s = bg() + pizza(240, 76, 40, 9, { fill: [CO, CO, TE, TE, TE, TE] });
      for (let i = 0; i < 9; i++) { const x = 87 + i * 34, on = i < cnt, c = gold > 0.5 ? GO : i < 2 ? CO : TE;
        s += `<rect x="${x}" y="148" width="32" height="32" rx="5" style="fill:${on ? c : '#fff'};stroke:${on ? '#7a5a00' : '#d9b98a'};stroke-width:2;stroke-dasharray:${on ? 0 : '4 3'}"/>` + (on ? tx(x + 16, 169, '1/9', 11, '#fff', 900, 'middle', 'stroke:#0004;stroke-width:2.5;paint-order:stroke') : ''); }
      s += chip(240, 130, '6 个 1/9', '#8a5a00', sg(t, kn - 0.02, kn + 0.05)) + arrow(240, 114, 240, 118, '#8a5a00', sg(t, kn, kn + 0.05));
      const bx = sg(t, kx - 0.03, kx + 0.04);
      s += grp(bx, chip(412, 70, '6/18', RD, 1, 1, 17) + `<line x1="384" y1="60" x2="440" y2="82" style="stroke:${RD};stroke-width:4;stroke-linecap:round"/>`);
      s += vHero2(46, 112, '？', PU, { k: 0.8, face: bx > 0.3 ? 'wow' : 'sad' }) + bub(124, 70, 132, 38, tx(0, 5, '每块还是 1/9', 14, INKC, 800), sg(t, kx, kx + 0.05));
      s += board() + eqRow(233, [...EQ0.slice(0, 4), { k: 'fr', a: 6, b: 9, col: '#b07a00', at: kf }], t);
      return s; },
    /* 6 命名：分数单位；同分母相加，分数单位不变，只加个数 */
    t => { const kn = K(5, '叫分数单位'), kt = K(5, '二加四') - 0.04, kv = K(5, '分母九'), ke = K(5, '等于六') + 0.05, pop = sg(t, kn - 0.04, kn + 0.04);
      let s = bg() + grp(pop, `<g transform="translate(240,42) scale(${0.85 + 0.15 * pop})"><rect x="-128" y="-30" width="256" height="60" rx="16" style="fill:#fff3b8;stroke:${GO};stroke-width:3.5"/>${vFr(-86, 3, 1, 9, 20, '#8a5a00')}${tx(26, 8, '＝ 分数单位', 24, '#8a5a00', 900)}</g>`);
      s += '<rect x="40" y="86" width="400" height="104" rx="16" style="fill:#fff;stroke:#d9b98a;stroke-width:3"/>';
      s += eqRow(138, [{ k: 'fr', a: 2, b: 9, col: CO }, { k: 'tx', s: '＋' }, { k: 'fr', a: 4, b: 9, col: TE }, { k: 'tx', s: '＝', at: kt }, { k: 'fr', a: '2＋4', b: 9, col: INKC, at: kt }, { k: 'tx', s: '＝', at: ke }, { k: 'fr', a: 6, b: 9, col: '#b07a00', at: ke }], t, { size: 24 });
      const nv = sg(t, kv - 0.03, kv + 0.04);
      s += grp(nv, tx(240, 176, '▲ 分母 9 不动，每块还是 1/9，只把分子 2＋4 加起来', 15, '#6a5a8a', 800));
      s += board() + grp(sg(t, K(5, '只把个数'), K(5, '只把个数') + 0.05), tx(240, 240, '同分母相加：分母不变，分子相加', 18, INKC, 900));
      s += vBurst(240, 42, lin(t, kn - 0.02, kn + 0.12), GO, 14, 90);
      return s; },
    /* 7 异分母：半个披萨和三分之一个，一块大一块小 */
    t => { const k1 = K(6, '半个'), k2 = K(6, '三分之一'), kb = K(6, '一个大一个小'), kq = K(6, '能直接数吗'), a = sg(t, k1 - 0.03, k1 + 0.05), b = sg(t, k2 - 0.03, k2 + 0.05), cmp = sg(t, kb - 0.02, kb + 0.05), q = sg(t, kq - 0.02, kq + 0.04);
      let s = bg() + pizza(120, 100, 46, 2, { fill: [a > 0.3 ? CO : null], lift: [a], label: a > 0.5 ? ['1/2'] : [], size: 15 }) + pizza(360, 100, 46, 3, { fill: [b > 0.3 ? TE : null], lift: [b], label: b > 0.5 ? ['1/3'] : [], size: 15 });
      s += chip(120, 166, '大块', CO, cmp, 1, 15) + chip(360, 166, '小块', TE, cmp, 1, 15);
      s += grp(q, tx(240, 96 - Math.abs(Math.sin(t * 14)) * 4, '一样大吗？', 19, PU, 900)) + vHero2(240, 142, '？', PU, { k: 0.7, face: 'wow', bounce: q > 0.2 ? Math.abs(Math.sin(t * 20)) * 3 : 0 });
      s += board() + eqRow(233, [{ k: 'fr', a: 1, b: 2, col: CO, at: k1 }, { k: 'tx', s: '＋', at: k1 }, { k: 'fr', a: 1, b: 3, col: TE, at: k2 }, { k: 'tx', s: '＝', at: K(6, '一共') }, { k: 'tx', s: '？', col: PU, at: K(6, '一共') }], t);
      return s; },
    /* 8 通分：都切成六块，三块加两块 = 五块 */
    t => { const kc = K(7, '平均切成六块'), ka = K(7, '三块'), kb = K(7, '两块'), kd = K(7, '一共五块'), k56 = K(7, '六分之五'), cut = t > kc, cp = lin(t, kc - 0.09, kc);
      const flash = lin(t, kc, kc + 0.12), a = sg(t, ka - 0.02, ka + 0.05), b = sg(t, kb - 0.02, kb + 0.05), d = sg(t, kd - 0.03, kd + 0.05);
      let s = bg();
      s += cut ? pizza(120, 100, 42, 6, { fill: [CO, CO, CO], label: a > 0.4 ? ['1/6', '1/6', '1/6'] : [], size: 11 }) + pizza(360, 100, 42, 6, { fill: [TE, TE], label: b > 0.4 ? ['1/6', '1/6'] : [], size: 11 })
        : pizza(120, 100, 42, 2, { fill: [CO] }) + pizza(360, 100, 42, 3, { fill: [TE] }) + newCuts(120, 100, 42, [1, 2, 4, 5], cp) + newCuts(360, 100, 42, [1, 3, 5], cp);
      s += vBurst(120, 100, flash, CO, 10, 56) + vBurst(360, 100, flash, TE, 10, 56);
      s += chip(120, 160, '1/2 ＝ 3/6', CO, a, 1, 15) + chip(360, 160, '1/3 ＝ 2/6', TE, b, 1, 15);
      s += grp(d, `<g transform="translate(240,100) scale(${0.9 + 0.1 * d})"><rect x="-46" y="-22" width="92" height="44" rx="16" style="fill:#fff3b8;stroke:${GO};stroke-width:3.5"/>${tx(0, 7, '5 个 1/6', 17, '#8a5a00', 900)}</g>`) + (d > 0 && d < 1 ? vStar(240, 62, 12, t * 120, 1 - d) : '');
      s += board() + eqRow(233, [{ k: 'fr', a: 1, b: 2, col: CO }, { k: 'tx', s: '＋' }, { k: 'fr', a: 1, b: 3, col: TE }, { k: 'tx', s: '＝', at: kb + 0.03 }, { k: 'fr', a: 3, b: 6, col: CO, at: kb + 0.03 }, { k: 'tx', s: '＋', at: kb + 0.03 }, { k: 'fr', a: 2, b: 6, col: TE, at: kb + 0.03 }, { k: 'tx', s: '＝', at: k56 }, { k: 'fr', a: 5, b: 6, col: '#b07a00', at: k56 }], t, { size: 18 });
      return s; },
    /* 9 收尾：通分口诀，婷菲当老板 */
    t => { const kt = K(8, '通分'), ks = K(8, '同分母，分子加'), ky = K(8, '异分母，先通分'), kl = K(8, '披萨店老板'), win = sg(t, kl - 0.04, kl + 0.04);
      let s = bg() + grp(sg(t, kt - 0.03, kt + 0.04), `<rect x="120" y="14" width="240" height="38" rx="14" style="fill:#fff3b8;stroke:${GO};stroke-width:3"/>${tx(240, 40, '通分：变成一样大的块', 20, '#8a5a00', 900)}`);
      s += grp(sg(t, ks - 0.02, ks + 0.05), `<rect x="110" y="66" width="260" height="46" rx="14" style="fill:#fff;stroke:${TE};stroke-width:3"/>${tx(240, 96, '同分母 → 分子加', 20, TE, 900)}`);
      s += grp(sg(t, ky - 0.02, ky + 0.05), `<rect x="110" y="122" width="260" height="46" rx="14" style="fill:#fff;stroke:${CO};stroke-width:3"/>${tx(240, 152, '异分母 → 先通分，再加', 20, CO, 900)}`);
      s += vGirl(56, 150, { k: 1.15, mood: 'happy', arm: win > 0.1 ? Math.abs(Math.sin(t * 34)) : 0, bounce: win > 0.1 ? Math.abs(Math.sin(t * 30)) * 8 : 0 })
        + grp(win, '<g transform="translate(56,92)"><rect x="-16" y="-8" width="32" height="14" rx="3" style="fill:#fff;stroke:#c9c9c9;stroke-width:2"/><circle cx="-12" cy="-12" r="8" style="fill:#fff;stroke:#c9c9c9;stroke-width:2"/><circle cx="0" cy="-16" r="10" style="fill:#fff;stroke:#c9c9c9;stroke-width:2"/><circle cx="12" cy="-12" r="8" style="fill:#fff;stroke:#c9c9c9;stroke-width:2"/></g>');
      s += vCat(424, 162, { hat: true, k: 1.15, mood: 'smile' });
      s += board() + tx(166, 240, '婷菲披萨店 · 老板', 18, INKC, 900);
      for (let i = 0; i < 5; i++) { const on = sg(t, kl - 0.02 + i * 0.025, kl + 0.02 + i * 0.025); s += vStar(318 + i * 20, 232, 9, 0, 0.25 + 0.75 * on); }
      if (win > 0) s += vConfetti(t, 22, win);
      return s; }
  ];

  /* ---- 接进播放器 ---- */
  VIDEO_LINES.m4 = L;
  VIDEO_SCENES.m4 = scenes;
  VIDEO_TITLE.m4 = ['婷菲披萨店：分数加法', '婷菲、收银猫和小问号的故事，约 2 分半钟，中间有两次小提问，答对答错都不扣分'];
  if (typeof VIDEO_ASK !== 'undefined') VIDEO_ASK.m4 = {
    3: {
      q: '我们现在，是在数什么呢？',
      opts: [`一共有几个 ${fr(1, 9)}`, '把两个分母加起来', '披萨变得更大了'],
      ans: 0,
      right: '对啦婷菲！我们数的是：一共有几个九分之一。',
      wrong: ['再看看每一块的大小，加起来以后，它有没有变大？', '分母表示“切成几份”，披萨还是切成九份，所以分母不会加哦。'],
      wrongBy: { 1: '分母 9 说的是“一个披萨平均分成 9 份”。合起来时，每一份还是 1/9，所以分母不用加。', 2: '披萨的大小没变，我们要数的是：一共吃了多少个 1/9。' },
      hint: '正确答案是第一个：数一数，一共有几个九分之一。'
    },
    6: {
      q: '大小不一样的块，怎么才能数在一起呢？',
      opts: ['把它们都切成一样大的小块', '直接把分母加起来，二加三', '把两块直接当成一样大的两份'],
      ans: 0,
      right: '没错婷菲！切成一样大的小块，就能数啦。',
      wrong: ['分母不能直接加，因为每一块的大小还不一样哦。', '半块和三分之一块大小不同，不能直接当成一样大的来数。'],
      wrongBy: { 1: '半个和三分之一个大小不同，不能把分母直接加。先把它们变成同样大的小份。', 2: '看看两个披萨：半块比三分之一块大，怎样再切几刀，才能让每一小块一样大呢？' },
      hint: '正确答案是第一个：先切成一样大的小块。'
    }
  };
})();

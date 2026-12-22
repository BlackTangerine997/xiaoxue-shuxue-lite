/* =========================================================
   动画短片：整数运算「运算小队的奶茶店」
   8 幕画面 + 旁白字幕；旁白用浏览器自带的中文朗读（免费、离线），没有中文声音时只放字幕
   台词由 Gemini 撰写（见 VIDEO_LINES）
   ========================================================= */
const VIDEO_LINES = {
  m1: [
    '今天请你看一部两分钟的小短片：一个算式里有加、减、乘、除四个小朋友，到底谁先出手呢？',
    '婷菲去奶茶店买两杯奶茶，每杯六元，再买一个四元的面包。收银员却从左往右乱算，算成三十六元，钱包都吓得发抖啦！',
    '别慌！乘法要先出手：两杯奶茶，二乘六等于十二元，再加上面包四元，一共十六元。口诀是先乘除，后加减。',
    '要是加减在一起，比如八减三加二，它们是同级的好朋友，就要从左往右，一个一个来，不许插队跳着算。',
    '括号呢，就是一个贵宾包间，里面的要先算。四加二放进括号，就是把面包和奶茶打成套餐，再买六份。',
    '再看乘法分配律：二十五乘括号四加八。一整块巧克力切成四列和八列，两块面积加起来，正好等于整块。',
    '凑整小窍门：二十五遇到四，就像好朋友见面先抱团，一抱就是一百。二十五乘十七乘四，先抱团，再乘十七，得一千七百。',
    '记住口诀：先乘除，后加减，有括号，先括号。别着急，婷菲，下面的实验室和题目，一点一点来，你一定可以！'
  ]
};

/* ---- 小工具 ---- */
const vEase = k => k < 0 ? 0 : k > 1 ? 1 : 1 - Math.pow(1 - k, 3);
const vSeg = (t, a, b) => vEase((t - a) / (b - a));
const vT = (x, y, s, size = 20, col = 'var(--text)', anchor = 'middle', w = 700) => `<text x="${x}" y="${y}" text-anchor="${anchor}" style="font-size:${size}px;font-weight:${w};fill:${col}">${s}</text>`;
const vBox = (x, y, w, h, fill, stroke = 'none', r = 10, o = 1) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" style="fill:${fill};stroke:${stroke};stroke-width:2;opacity:${o}"/>`;
const vHero = (x, y, sym, col, k = 1, bounce = 0) => `<g transform="translate(${x},${y - bounce}) scale(${k})"><circle r="30" style="fill:${col}"/><circle cx="-10" cy="-8" r="4" fill="#fff"/><circle cx="10" cy="-8" r="4" fill="#fff"/><circle cx="-10" cy="-8" r="1.8" fill="#234"/><circle cx="10" cy="-8" r="1.8" fill="#234"/><path d="M-9 6 Q0 15 9 6" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/><text y="-36" text-anchor="middle" style="font-size:26px;font-weight:800;fill:${col}">${sym}</text></g>`;
const vCup = (x, y, k, o) => `<g transform="translate(${x},${y + 4}) scale(${k})" style="opacity:${o}"><line x1="5" y1="-20" x2="11" y2="-40" style="stroke:#e5484d;stroke-width:3.5;stroke-linecap:round"/><path d="M-15 -20 L15 -20 L11 20 Q0 24 -11 20 Z" style="fill:#f0d9b5;stroke:#8a5a2b;stroke-width:2"/><rect x="-18" y="-25" width="36" height="7" rx="3.5" style="fill:#8a5a2b"/><circle cx="-5" cy="14" r="3.2" fill="#4a2c12"/><circle cx="3" cy="15" r="3.2" fill="#4a2c12"/><circle cx="-1" cy="9" r="3.2" fill="#4a2c12"/><circle cx="6" cy="9.5" r="3.2" fill="#4a2c12"/></g>`;   // Windows 10 没有奶茶表情，自己画
const vEmoji = (x, y, e, size = 34, rot = 0, o = 1) => e === '🧋' ? vCup(x, y - size * 0.18, size / 40, o) : `<text x="${x}" y="${y}" text-anchor="middle" transform="rotate(${rot} ${x} ${y})" style="font-size:${size}px;opacity:${o}">${e}</text>`;
const VW = 480, VH = 270;

/* ---- 8 幕画面：t 为本幕进度 0~1（每幕约 10~17 秒，节奏跟着旁白走） ---- */
const INK = '#2b2f3a';
const vLerp = (a, b, k) => a + (b - a) * k;
const vLin = (t, a, b) => t < a ? 0 : t > b ? 1 : (t - a) / (b - a);
const vRnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const vFade = (t, a, b, c, d) => vSeg(t, a, b) * (1 - vSeg(t, c, d));   // 先淡入后淡出
const vCoin = (x, y, k = 1, o = 1) => `<g transform="translate(${x},${y}) scale(${k})" style="opacity:${o}"><circle r="9" fill="#ffc933" stroke="#c98a00" stroke-width="2"/><circle r="5.5" fill="none" stroke="#e8a400" stroke-width="1.5"/></g>`;
const vBubble = (x, y, text, o = 1, w = 0) => { if (o <= 0.01) return ''; const W = w || text.length * 13 + 24; return `<g style="opacity:${o}" transform="translate(${x},${y}) scale(${0.8 + 0.2 * o})"><rect x="${-W / 2}" y="-26" width="${W}" height="26" rx="12" fill="#fff" stroke="${INK}" stroke-width="2"/><path d="M-6 -1 L0 9 L6 -1" fill="#fff" stroke="${INK}" stroke-width="2"/><rect x="-5" y="-3" width="10" height="4" fill="#fff"/><text y="-8" text-anchor="middle" style="font-size:13px;font-weight:700;fill:${INK}">${text}</text></g>`; };
const vChip = (x, y, txt, o = {}) => { const { col = INK, bg = '#fff', k = 1, op = 1, hl = false, size = 22 } = o; if (op <= 0.01) return ''; const w = Math.max(32, String(txt).length * size * 0.8 + 18); return `<g transform="translate(${x},${y}) scale(${k})" style="opacity:${op}"><rect x="${-w / 2}" y="-17" width="${w}" height="34" rx="10" fill="${hl ? '#fff3b0' : bg}" stroke="${hl ? '#f08c00' : INK}" stroke-width="${hl ? 3 : 2}"/><text y="${size * 0.36}" text-anchor="middle" style="font-size:${size}px;font-weight:800;fill:${col}">${txt}</text></g>`; };
const vConfetti = (t, n, o = 1) => { let s = ''; for (let i = 0; i < n; i++) { const x = vRnd(i) * 480, sp = 250 + vRnd(i + 50) * 400, y = ((t * sp + vRnd(i + 99) * 290) % 300) - 14; s += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="6" height="9" fill="${['#ff6b6b', '#ffd43b', '#51cf66', '#4dabf7', '#cc5de8'][i % 5]}" transform="rotate(${((t * 400 + i * 40) % 360).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" opacity="${o}"/>`; } return s; };
const vBurst = (cx, cy, k, col, n = 12, R = 52) => { if (k <= 0 || k >= 1) return ''; let s = ''; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + vRnd(i) * 0.3, r = R * vEase(k); s += `<circle cx="${(cx + Math.cos(a) * r).toFixed(1)}" cy="${(cy + Math.sin(a) * r + k * k * 14).toFixed(1)}" r="${(3.2 * (1 - k)).toFixed(2)}" fill="${col}"/>`; } return s; };
const vStar = (x, y, r, rot = 0, o = 1) => { let p = ''; for (let i = 0; i < 10; i++) { const rr = i % 2 ? r * 0.45 : r, a = i * 0.6283 - 1.5708; p += `${(x + Math.cos(a) * rr).toFixed(1)},${(y + Math.sin(a) * rr).toFixed(1)} `; } return `<polygon points="${p}" fill="#ffd43b" stroke="#e08a00" stroke-width="1.5" transform="rotate(${rot} ${x} ${y})" opacity="${o}"/>`; };

/* 四个运算小朋友：圆脸、胳膊腿会动 */
const vHero2 = (x, y, sym, col, o = {}) => { const { k = 1, bounce = 0, arm = 0, step = 0, face = 'smile', op = 1 } = o, sw = Math.sin(step) * 8;
  const mouth = face === 'wow' ? '<ellipse cy="2" rx="4" ry="5" fill="#fff"/>' : face === 'sad' ? '<path d="M-8 8 Q0 0 8 8" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/>' : '<path d="M-9 0 Q0 11 9 0" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
  return `<g transform="translate(${x},${y - bounce}) scale(${k})" style="opacity:${op}"><g stroke="${col}" stroke-width="6" stroke-linecap="round"><line x1="-9" y1="26" x2="${-9 + sw}" y2="46"/><line x1="9" y1="26" x2="${9 - sw}" y2="46"/><line x1="-27" y1="2" x2="-41" y2="${14 - arm * 30}"/><line x1="27" y1="2" x2="41" y2="${14 - arm * 30}"/></g><circle r="30" fill="${col}"/><circle cx="-10" cy="-12" r="4.5" fill="#fff"/><circle cx="10" cy="-12" r="4.5" fill="#fff"/><circle cx="-10" cy="-12" r="2" fill="#234"/><circle cx="10" cy="-12" r="2" fill="#234"/><g transform="translate(0,-2)">${mouth}</g><text y="25" text-anchor="middle" style="font-size:20px;font-weight:900;fill:#fff;opacity:.95">${sym}</text></g>`; };
/* 婷菲 */
const vGirl = (x, y, o = {}) => { const { k = 1, mood = 'happy', bounce = 0, arm = 0, step = 0, flip = 1, op = 1 } = o, sw = Math.sin(step) * 6;
  const mouth = mood === 'shock' ? '<ellipse cy="-11" rx="2.6" ry="3.6" fill="#c0392b"/>' : mood === 'think' ? '<path d="M-4 -12 H4" stroke="#7a3b2e" stroke-width="2" stroke-linecap="round"/>' : '<path d="M-5.5 -13 Q0 -7 5.5 -13" stroke="#7a3b2e" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
  const eye = mood === 'shock' ? '<circle cx="-5.5" cy="-20" r="3.4" fill="#fff" stroke="#4a2c2a" stroke-width="1.2"/><circle cx="5.5" cy="-20" r="3.4" fill="#fff" stroke="#4a2c2a" stroke-width="1.2"/><circle cx="-5.5" cy="-20" r="1.3" fill="#4a2c2a"/><circle cx="5.5" cy="-20" r="1.3" fill="#4a2c2a"/>' : '<circle cx="-5.5" cy="-20" r="2.2" fill="#4a2c2a"/><circle cx="5.5" cy="-20" r="2.2" fill="#4a2c2a"/>';
  return `<g transform="translate(${x},${y - bounce}) scale(${k * flip},${k})" style="opacity:${op}"><g stroke="#ffd2a8" stroke-width="5" stroke-linecap="round"><line x1="-5" y1="24" x2="${-5 + sw}" y2="46"/><line x1="5" y1="24" x2="${5 - sw}" y2="46"/><line x1="-9" y1="-3" x2="-21" y2="${9 - arm * 26}"/><line x1="9" y1="-3" x2="21" y2="${9 - arm * 26}"/></g><path d="M-17 26 L-9 -6 L9 -6 L17 26 Z" fill="#ff8fab"/><circle cy="-20" r="15" fill="#ffe0bd"/><path d="M-16 -21 Q-17 -40 0 -40 Q17 -40 16 -21 Q8 -31 0 -31 Q-8 -31 -16 -21 Z" fill="#4a2c2a"/><circle cx="-19" cy="-21" r="5" fill="#4a2c2a"/><circle cx="19" cy="-21" r="5" fill="#4a2c2a"/>${eye}${mouth}${mood === 'shock' ? '<path d="M17 -32 q-4 6 0 9 q4 -3 0 -9" fill="#6ec1ff"/>' : ''}</g>`; };
/* 收银猫 */
const vCat = (x, y, o = {}) => { const { k = 1, mood = 'smile', glasses = false, bounce = 0, hat = false } = o;
  const eyes = mood === 'think' ? '<circle cx="-7" cy="-18" r="2.4" fill="#2b2f3a"/><circle cx="7" cy="-18" r="2.4" fill="#2b2f3a"/><path d="M-12 -25 L-3 -23 M12 -25 L3 -23" stroke="#2b2f3a" stroke-width="2"/>' : '<path d="M-11 -17 Q-7 -22 -3 -17 M3 -17 Q7 -22 11 -17" stroke="#2b2f3a" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
  return `<g transform="translate(${x},${y - bounce}) scale(${k})"><rect x="-19" y="-4" width="38" height="36" rx="9" fill="#fff" stroke="#c9b79c" stroke-width="2"/><path d="M-19 -26 L-13 -46 L-4 -31 Z M19 -26 L13 -46 L4 -31 Z" fill="#c8b7e6"/><circle cy="-16" r="20" fill="#c8b7e6"/>${eyes}<path d="M-3 -10 L3 -10 L0 -6 Z" fill="#ff8fab"/><path d="M-20 -10 L-9 -9 M-20 -5 L-9 -7 M20 -10 L9 -9 M20 -5 L9 -7" stroke="#6b5b8a" stroke-width="1.4"/>${glasses ? '<circle cx="-7" cy="-18" r="7" fill="rgba(255,255,255,.4)" stroke="#2b2f3a" stroke-width="2"/><circle cx="7" cy="-18" r="7" fill="rgba(255,255,255,.4)" stroke="#2b2f3a" stroke-width="2"/><path d="M-1 -18 H1" stroke="#2b2f3a" stroke-width="2"/>' : ''}${hat ? '<rect x="-14" y="-52" width="28" height="12" rx="3" fill="#2b2f3a"/><rect x="-18" y="-42" width="36" height="4" rx="2" fill="#2b2f3a"/>' : ''}</g>`; };
const vBread = (x, y, k = 1, o = 1) => `<g transform="translate(${x},${y}) scale(${k})" style="opacity:${o}"><path d="M-17 6 Q-20 -10 -8 -14 Q0 -19 8 -14 Q20 -10 17 6 Z" fill="#e8a24a" stroke="#a8641c" stroke-width="2"/><path d="M-8 -12 L-5 4 M0 -15 L0 4 M8 -12 L5 4" stroke="#a8641c" stroke-width="1.6"/></g>`;
const vShop = () => { let s = `<rect width="480" height="270" fill="#fff4e0"/><rect y="196" width="480" height="74" fill="#ecd0a8"/>`; for (let i = 0; i < 12; i++) s += `<rect x="${i * 40}" y="0" width="40" height="24" fill="${i % 2 ? '#fff' : '#ff7b7b'}"/><circle cx="${i * 40 + 20}" cy="24" r="20" fill="${i % 2 ? '#fff' : '#ff7b7b'}"/>`; return s + `<rect x="182" y="40" width="116" height="24" rx="6" fill="#6b4226"/><text x="240" y="57" text-anchor="middle" style="font-size:14px;font-weight:800;fill:#ffe9b0">奶茶面包店</text>`; };
const vCounter = () => `<rect x="0" y="168" width="480" height="44" fill="#b8793b"/><rect x="0" y="162" width="480" height="9" fill="#dca468"/>`;
window.VART = { vGirl, vCat, vHero2, vBubble, vCoin, vStar, vBurst, vConfetti, vBread, vCup, vT, vBox, vSeg, vLerp, vRnd, vEase, vFade, vLin };   // 共用给原理动画 2.0 画角色

const VIDEO_SCENES = {
  m1: [
    // 1 开场：幕布拉开，四个小朋友跑上台，婷菲走来
    t => {
      let s = `<rect width="480" height="270" fill="#1d2142"/><path d="M120 0 L50 270 L190 270 Z" fill="#ffe9a0" opacity=".14"/><path d="M360 0 L290 270 L430 270 Z" fill="#a0d8ff" opacity=".14"/><rect y="214" width="480" height="56" fill="#3a2a5c"/><rect y="210" width="480" height="6" fill="#ffd43b"/>`;
      for (let i = 0; i < 14; i++) s += `<circle cx="${vRnd(i) * 480}" cy="${vRnd(i + 20) * 120}" r="1.6" fill="#fff" opacity="${0.4 + 0.5 * Math.abs(Math.sin(t * 8 + i))}"/>`;
      s += vT(240, -30 + vSeg(t, 0.02, 0.2) * 74, '运算小队', 36, '#ffd43b', 'middle', 900);
      const H = [['＋', '#e5484d', -60, '我是加！'], ['－', '#2f9e44', 540, '我是减！'], ['×', '#e08a00', -60, '我是乘！'], ['÷', '#7048e8', 540, '我是除！']];
      H.forEach((h, i) => { const a = 0.14 + i * 0.12, k = vSeg(t, a, a + 0.17), tx = [50, 140, 340, 430][i], run = k < 1, land = vSeg(t, a + 0.17, a + 0.24);
        s += vHero2(vLerp(h[2], tx, k), 176, h[0], h[1], { step: t * 45, bounce: run ? Math.abs(Math.sin(t * 45)) * 7 : Math.abs(Math.sin(t * 12 + i)) * 5 * land, arm: run ? 0 : land });
        s += vBubble(tx, 116, h[3], vFade(t, a + 0.18, a + 0.23, a + 0.33, a + 0.38)); });
      const g = vSeg(t, 0.66, 0.84), walking = g < 1;
      s += vGirl(vLerp(-40, 240, g), 210, { k: 1.15, step: t * 50, mood: walking ? 'happy' : 'think', bounce: walking ? Math.abs(Math.sin(t * 50)) * 4 : 0 });
      s += vBubble(240, 100, '算式里，谁先出手？', vSeg(t, 0.86, 0.92), 170);
      for (let i = 0; i < 4; i++) { const q = vSeg(t, 0.88 + i * 0.02, 0.95), a = t * 5 + i * 1.57, qx = [118, 146, 334, 362][i], qy = [92, 70, 70, 92][i] + Math.sin(a) * 4; s += `<text x="${qx}" y="${qy}" text-anchor="middle" style="font-size:${22 * q}px;opacity:${q};fill:#ffd43b;font-weight:900">?</text>`; }
      if (t > 0.9) s += vConfetti(t, 20, vSeg(t, 0.9, 0.95));
      const cur = 1 - vSeg(t, 0, 0.18); return `<rect x="${-cur * 240}" width="240" height="270" fill="#a8243a" opacity="${cur > 0 ? 1 : 0}"/><rect x="${240 + (1 - cur) * 240}" width="240" height="270" fill="#a8243a" opacity="${cur > 0 ? 1 : 0}"/>` .replace(/^/, s);
    },
    // 2 奶茶店：收银猫从左往右乱算
    t => {
      let s = vShop();
      s += vCat(392, 170, { mood: t > 0.22 && t < 0.6 ? 'think' : 'smile', k: 1.15 }) + vCounter();
      const a = vSeg(t, 0.04, 0.16);
      s += vBread(215, 150, a) + vCup(262, 150, 0.8 * a, a) + vCup(300, 150, 0.8 * a, a) + vT(215, 190, '4 元', 14, '#fff', 'middle', 800) + vT(281, 190, '每杯 6 元', 14, '#fff', 'middle', 800);
      s += vBox(130, 66, 220, 42, 'rgba(255,255,255,.85)', INK, 12, vSeg(t, 0.1, 0.2));
      const toks = [['4', 160], ['＋', 195], ['2', 230], ['×', 265], ['6', 300]];
      const m1 = vSeg(t, 0.4, 0.5), m2 = vSeg(t, 0.56, 0.64);
      toks.forEach((x, i) => { let px = x[1], op = vSeg(t, 0.12 + i * 0.012, 0.2);
        if (i < 3) { px = vLerp(x[1], 195, m1); if (m1 > 0.7) op *= 1 - vSeg(t, 0.46, 0.5); }
        if (i > 2) { px = vLerp(x[1], 282, m2); if (m2 > 0.7) op *= 1 - vSeg(t, 0.62, 0.66); }
        s += vChip(px, 87, x[0], { op, size: 20, col: i === 1 || i === 3 ? '#e5484d' : INK }); });
      s += vChip(vLerp(195, 240, m2), 87, '6', { op: vSeg(t, 0.46, 0.5) * (1 - vSeg(t, 0.62, 0.66)), size: 22, col: '#e5484d', hl: true });
      s += vChip(240, 87, '36', { op: vSeg(t, 0.62, 0.68), size: 26, col: '#e5484d', hl: true });
      if (t > 0.26 && t < 0.62) { const k = vLin(t, 0.3, 0.52); s += `<path d="M150 112 H${150 + 180 * k}" stroke="#e5484d" stroke-width="4" stroke-linecap="round"/>` + vT(150, 127, '从左往右 →', 13, '#e5484d', 'start', 800); }
      s += vBubble(403, 138, '先加再乘，三十六！', vFade(t, 0.5, 0.56, 0.78, 0.84), 150);
      s += vBox(118, 178, 66, 22, '#2b2f3a', 'none', 4, vSeg(t, 0.64, 0.7)) + vT(151, 195, '36 元', 16, vSeg(t, 0.64, 0.7) > 0 ? '#ff6b6b' : 'none', 'middle', 800);
      const shock = vSeg(t, 0.66, 0.74);
      s += vGirl(82, 214, { k: 1.15, mood: shock > 0.2 ? 'shock' : 'happy', arm: shock * Math.abs(Math.sin(t * 30)), bounce: shock > 0 ? Math.abs(Math.sin(t * 28)) * 3 : 0 });
      for (let i = 0; i < 7; i++) { const k = vLin(t, 0.7 + i * 0.025, 0.86 + i * 0.01); if (k > 0 && k < 1) s += vCoin(vLerp(125, 380, k), vLerp(160, 150, k) - Math.sin(k * 3.14) * 38, 1, 1); }
      s += vBubble(82, 142, '三十六元？！', vFade(t, 0.74, 0.8, 0.96, 1), 110);
      const st = vSeg(t, 0.86, 0.93); if (st > 0) s += `<g transform="translate(400,225) rotate(-14) scale(${0.5 + 0.5 * st})" style="opacity:${st}"><rect x="-52" y="-20" width="104" height="40" rx="8" fill="none" stroke="#e5484d" stroke-width="5"/><text y="9" text-anchor="middle" style="font-size:26px;font-weight:900;fill:#e5484d">算错啦!</text></g>`;
      return s;
    },
    // 3 正确算法：乘法英雄登场，金币列阵
    t => {
      let s = vShop() + vCat(440, 170, { glasses: true, k: 1.15 }) + vCounter();
      s += vBubble(420, 106, '重新算！先乘除！', vFade(t, 0.0, 0.05, 0.16, 0.22), 126);
      s += vBox(125, 68, 230, 38, 'rgba(255,255,255,.92)', INK, 12);
      const m = vSeg(t, 0.5, 0.62), hl = vSeg(t, 0.2, 0.3) > 0.5 && t < 0.62;
      const early = t < 0.74;   // 后半段 4 和 ＋ 并进同一个筹码，不再叠在一起
      s += vChip(148, 87, '4', { size: 20, op: early ? 1 : 0 }) + vChip(182, 87, '＋', { size: 20, col: '#e5484d', op: early ? 1 : 0 });
      if (early) s += vChip(252, 87, t > 0.6 ? '12' : '2 × 6', { size: 20, hl: hl || (t > 0.6 && t < 0.72), col: '#e08a00' });
      else s += vChip(240, 87, t > 0.8 ? '16' : '4 ＋ 12', { size: 20, hl: true, col: '#2f9e44' });
      const hk = vSeg(t, 0.08, 0.24); s += vHero2(vLerp(60, 78, hk), vLerp(-30, 84, hk), '×', '#e08a00', { k: 0.55, arm: 1, bounce: Math.sin(t * 20) * 3 });
      const cups = vSeg(t, 0.3, 0.42);
      s += vBread(292, 150, 1, 1) + vCup(vLerp(318, 332, cups), 150, 0.8, 1) + vCup(vLerp(380, 362, cups), 150, 0.8, 1);
      for (let i = 0; i < 12; i++) { const ap = vSeg(t, 0.36 + i * 0.012, 0.4 + i * 0.012), r = Math.floor(i / 6), c = i % 6; s += vCoin(140 + c * 20, 121 + r * 16, ap, ap); }
      if (t > 0.38 && t < 0.62) s += vT(250, 196, '2 个 6 ＝ 12', 15, '#ffe9b0', 'middle', 800);
      for (let i = 0; i < 4; i++) { const ap = vSeg(t, 0.62 + i * 0.03, 0.68 + i * 0.03); s += vCoin(140 + i * 20, 153, ap, ap); }
      if (t > 0.62 && t < 0.78) s += vT(250, 196, '再加面包 4 元', 15, '#ffe9b0', 'middle', 800);
      const rg = vSeg(t, 0.78, 0.84); s += vBox(160, 180, 90, 26, '#2b2f3a', 'none', 5, rg) + vT(205, 199, '16 元', 18, rg > 0 ? '#69db7c' : 'none', 'middle', 800);
      const jump = vSeg(t, 0.84, 0.9);
      s += vGirl(62, 214, { k: 1.15, mood: 'happy', arm: jump, bounce: jump > 0 ? Math.abs(Math.sin(t * 40)) * 10 : 0 });
      s += vBubble(62, 142, '十六元，对啦！', vSeg(t, 0.86, 0.92), 120);
      if (t > 0.86) s += vConfetti(t, 22, vSeg(t, 0.86, 0.92));
      return s;
    },
    // 4 同级运算：踩石头从左往右；插队君被拦下
    t => {
      let s = `<rect width="480" height="270" fill="#d7f0ff"/><rect y="150" width="480" height="120" fill="#bde7a6"/><path d="M0 205 Q120 180 240 205 T480 205 L480 235 Q360 255 240 235 T0 235 Z" fill="#e9d7a8"/>`;
      s += `<circle cx="450" cy="34" r="20" fill="#ffd43b"/>` + [0, 1, 2].map(i => `<ellipse cx="${(80 + i * 160 + t * 30) % 520}" cy="${46 + i * 12}" rx="30" ry="11" fill="#fff" opacity=".9"/>`).join('');
      const P = [70, 155, 240, 325, 410], tk = ['8', '－', '3', '＋', '2'];
      P.forEach((x, i) => { const a = vSeg(t, i * 0.02, 0.1 + i * 0.02); s += `<ellipse cx="${x}" cy="192" rx="${33 * a}" ry="${14 * a}" fill="#9aa5b5" stroke="#6b7685" stroke-width="2"/>` + vChip(x, 76, tk[i], { size: 22, op: a, col: i % 2 ? '#e5484d' : INK }); });
      s += vBox(90, 8, 300, 36, 'rgba(255,255,255,.92)', INK, 12);
      // 插队君
      const w = vLin(t, 0.12, 0.34), out = vSeg(t, 0.38, 0.5);
      if (t > 0.1 && out < 1) { const px = out > 0 ? vLerp(325, 560, out) : vLerp(520, 325, vEase(w)); const py = 150 - Math.sin(Math.min(1, w * 3) * 3.14) * 22 - (out > 0 ? Math.sin(out * 3.14) * 30 : 0);
        s += vHero2(px, py + 10, '插', '#d6336c', { k: 0.62, arm: w > 0.9 ? 1 : 0, face: out > 0 ? 'sad' : 'smile', step: t * 30 }); }
      s += vBubble(325, 124, '我先算 3＋2！', vFade(t, 0.24, 0.3, 0.37, 0.41), 112);
      s += t < 0.42 && t > 0.3 ? vT(240, 32, '3＋2＝5，8－5＝3 ❌', 16, '#e5484d', 'middle', 800) : '';
      if (t > 0.38 && t < 0.52) s += vT(205, 134, '✋ 不许插队！', 22 * vSeg(t, 0.38, 0.43), '#e5484d', 'middle', 900);
      // 婷菲踩石头
      const T = [0.5, 0.58, 0.66, 0.78, 0.88]; let gx = P[0], gy = 146, mood = 'think';
      for (let i = 0; i < 4; i++) if (t >= T[i] && t < T[i + 1]) { const k = vLin(t, T[i], T[i + 1]); gx = vLerp(P[i], P[i + 1], vEase(k)); gy = 146 - Math.sin(k * 3.14) * 18; mood = 'happy'; }
      if (t >= T[4]) { gx = P[4]; mood = 'happy'; } else if (t < T[0]) { gx = P[0]; }
      s += vGirl(gx, gy + 4, { k: 0.95, mood, step: 0, arm: t > 0.9 ? Math.abs(Math.sin(t * 30)) : 0 });
      if (t > 0.5 && t < 0.62) s += vT(240, 32, t > 0.6 ? '先算 8 － 3 ＝ 5' : '从左往右，一步一步', 17, '#e08a00', 'middle', 800);
      if (t >= 0.62 && t < 0.8) s += vT(240, 32, '先算 8 － 3 ＝ 5', 17, '#e08a00', 'middle', 800);
      if (t >= 0.8) s += vT(240, 32, '再算 5 ＋ 2 ＝ 7 ✅', 17, '#2f9e44', 'middle', 800);
      if (t > 0.9) s += vStar(28, 72, 12 * vSeg(t, 0.9, 0.95), t * 200) + vStar(452, 72, 12 * vSeg(t, 0.92, 0.97), -t * 200) + vBurst(P[4], 140, vLin(t, 0.9, 1), '#ffd43b');
      return s;
    },
    // 5 括号：贵宾包间
    t => {
      let s = `<rect width="480" height="270" fill="#fdf0e6"/><rect y="206" width="480" height="64" fill="#e6c9a8"/>`;
      s += `<rect x="40" y="62" width="214" height="142" rx="14" fill="#fff8e1" stroke="#e08a00" stroke-width="${3 + 2 * Math.abs(Math.sin(t * 6))}"/><rect x="60" y="40" width="174" height="26" rx="8" fill="#e08a00"/>` + vT(147, 59, '👑 VIP 贵宾包间', 15, '#fff', 'middle', 900);
      s += `<rect x="54" y="190" width="186" height="14" fill="#c0392b"/>`;
      s += vCat(280, 200, { hat: true, k: 0.95, mood: 'smile' }) + vBubble(312, 146, '里面先算哦！', vFade(t, 0.04, 0.1, 0.22, 0.28), 110);
      const walk = vSeg(t, 0.08, 0.32), meet = vSeg(t, 0.36, 0.46), pop = vSeg(t, 0.46, 0.52), ex = vSeg(t, 0.62, 0.76);
      if (meet < 1) {
        s += vHero2(vLerp(-30, vLerp(108, 147, meet), walk), 168, '4', '#4dabf7', { k: 0.62, step: t * 40, bounce: walk < 1 ? Math.abs(Math.sin(t * 40)) * 5 : 0 });
        s += vHero2(vLerp(-100, vLerp(190, 147, meet), walk), 168, '2', '#f783ac', { k: 0.62, step: t * 40, bounce: walk < 1 ? Math.abs(Math.sin(t * 40)) * 5 : 0 });
      }
      s += vBurst(147, 150, vLin(t, 0.45, 0.58), '#ffd43b', 14, 60);
      const six = vSeg(t, 0.46, 0.54);
      if (six > 0) s += vHero2(vLerp(147, 430, ex), 170 - Math.sin(ex * 3.1416) * 78, '6', '#e5484d', { k: 0.5 + 0.2 * six, arm: pop * (1 - ex), step: ex > 0 ? t * 40 : 0, bounce: ex > 0 && ex < 1 ? Math.abs(Math.sin(t * 40)) * 5 : Math.abs(Math.sin(t * 14)) * 3 });
      s += vBox(130, 8, 220, 30, 'rgba(255,255,255,.9)', INK, 10, vSeg(t, 0.02, 0.1)) + vChip(240, 23, '( 4 ＋ 2 ) × 6', { size: 17, op: vSeg(t, 0.02, 0.1), hl: t > 0.5 && t < 0.62 });
      if (t > 0.5) s += vT(147, 233, '4 ＋ 2 ＝ 6', 16, '#e08a00', 'middle', 800);
      // 套餐 × 6
      for (let i = 0; i < 6; i++) { const ap = vSeg(t, 0.68 + i * 0.04, 0.74 + i * 0.04); if (ap > 0) { const bx = 322 + i * 27; s += `<g transform="translate(${bx},${240 - 20 * (1 - ap)}) scale(${ap * 0.88})"><rect x="-15" y="-16" width="30" height="30" rx="6" fill="#fff" stroke="#e08a00" stroke-width="2"/><g transform="scale(.5)">${vBread(-14, -2)}</g><text y="13" text-anchor="middle" style="font-size:9px;fill:#e08a00;font-weight:800">套餐</text></g>`; } }
      if (t > 0.9) s += vBox(296, 84, 150, 40, '#2f9e44', 'none', 10, vSeg(t, 0.9, 0.95)) + vT(371, 112, '6 份 ＝ 36 元', 18, '#fff', 'middle', 900);
      return s;
    },
    // 6 分配律：巧克力刀切成两块
    t => {
      let s = `<rect width="480" height="270" fill="#ffe8d6"/><rect y="190" width="480" height="80" fill="#c98b57"/><rect y="186" width="480" height="8" fill="#e3b07e"/>`;
      s += vT(18, 34, '25 × ( 4 ＋ 8 )', 22, INK, 'start', 900);
      const cw = 26, ch = 15, x0 = 150, y0 = 84, sep = 16 * vSeg(t, 0.46, 0.56) * (1 - vSeg(t, 0.62, 0.72));
      for (let r = 0; r < 5; r++) for (let c = 0; c < 12; c++) { const ap = vSeg(t, 0.02 + c * 0.008 + r * 0.004, 0.12 + c * 0.008), left = c < 4, dx = left ? -sep : sep, tint = vSeg(t, 0.2, 0.3);
        const col = left ? `rgb(${130 + 40 * tint | 0},${74 - 20 * tint | 0},${42})` : `rgb(${100},${74 + 30 * tint | 0},${42})`;
        s += `<g style="opacity:${ap}"><rect x="${x0 + c * cw + dx + 1}" y="${y0 + r * ch + 1 - (1 - ap) * 20}" width="${cw - 2}" height="${ch - 2}" rx="3" fill="${col}"/><rect x="${x0 + c * cw + dx + 4}" y="${y0 + r * ch + 3 - (1 - ap) * 20}" width="${cw - 8}" height="3" rx="1.5" fill="rgba(255,255,255,.25)"/></g>`; }
      s += vT(x0 - 36, y0 + 42, '25 行', 13, INK, 'middle', 800);
      const br = vSeg(t, 0.2, 0.3);
      s += `<g style="opacity:${br}"><path d="M${x0} ${y0 - 10} v-6 h${4 * cw - sep} v6" stroke="#e5484d" stroke-width="3" fill="none"/><path d="M${x0 + 4 * cw + sep} ${y0 - 10} v-6 h${8 * cw - sep} v6" stroke="#2f9e44" stroke-width="3" fill="none"/></g>` + vT(x0 + 2 * cw, y0 - 22, '4 列', 14, '#e5484d', 'middle', 800).replace('<text', `<text opacity="${br}"`) + vT(x0 + 8 * cw, y0 - 22, '8 列', 14, '#2f9e44', 'middle', 800).replace('<text', `<text opacity="${br}"`);
      // 刀
      const kn = vLin(t, 0.34, 0.5), ky = vLerp(78, 167, vEase(kn)) * (t < 0.46 ? 1 : 1) - 0, kb = t > 0.5 ? 1 - vSeg(t, 0.5, 0.56) : 1;
      if (t > 0.32 && t < 0.58) s += `<g transform="translate(${x0 + 4 * cw},${t < 0.5 ? ky - 60 : 100 - 60 * vSeg(t, 0.5, 0.56)})" style="opacity:${kb}"><rect x="-3" y="-34" width="6" height="26" rx="2" fill="#6b4226"/><path d="M-6 -8 L6 -8 L2 52 L-2 52 Z" fill="#dfe6ee" stroke="#8795a6" stroke-width="2"/></g>`;
      if (sep > 4) s += vBox(x0 + 2 * cw - sep - 46, y0 + 26, 92, 24, 'rgba(43,47,58,.82)', 'none', 8) + vT(x0 + 2 * cw - sep, y0 + 43, '25×4＝100', 14, '#fff', 'middle', 900) + vBox(x0 + 8 * cw + sep - 46, y0 + 26, 92, 24, 'rgba(43,47,58,.82)', 'none', 8) + vT(x0 + 8 * cw + sep, y0 + 43, '25×8＝200', 14, '#fff', 'middle', 900);
      if (t > 0.74) s += vT(240, 181, '一整块 ＝ 两小块加起来：100 ＋ 200 ＝ 300', 15, INK, 'middle', 800).replace('<text', `<text opacity="${vSeg(t, 0.74, 0.8)}"`);
      s += vBox(70, 206, 340, 52, 'rgba(255,255,255,.92)', INK, 12, vSeg(t, 0.78, 0.86));
      if (t > 0.78) s += vT(240, 230, '25×(4＋8) ＝ 25×4 ＋ 25×8', 19, INK, 'middle', 900).replace('<text', `<text opacity="${vSeg(t, 0.78, 0.86)}"`) + vT(240, 250, '＝ 100 ＋ 200 ＝ 300 ✅', 17, '#2f9e44', 'middle', 900).replace('<text', `<text opacity="${vSeg(t, 0.86, 0.93)}"`);
      s += vGirl(440, 205, { k: 0.85, flip: -1, mood: t > 0.74 ? 'happy' : 'think', arm: t > 0.9 ? 1 : 0, bounce: t > 0.9 ? Math.abs(Math.sin(t * 40)) * 8 : 0 });
      return s;
    },
    // 7 凑整：磁铁吸 25 和 4，17 让路
    t => {
      let s = `<rect width="480" height="270" fill="#1e2a4a"/><rect y="226" width="480" height="44" fill="#2e3d66"/>`;
      s += vT(240, 30, '25 × 17 × 4', 26, '#ffd43b', 'middle', 900);
      const att = vSeg(t, 0.26, 0.46), snap = vSeg(t, 0.46, 0.52), x25 = vLerp(84, 218, att), x4 = vLerp(396, 262, att);
      if (t < 0.5) for (let i = 0; i < 3; i++) { const o = vSeg(t, 0.12, 0.2) * (1 - snap); s += `<path d="M${x25 + 28} ${150 - i * 10} Q240 ${70 - i * 18} ${x4 - 28} ${150 - i * 10}" stroke="#74c0fc" stroke-width="2" fill="none" stroke-dasharray="6 6" stroke-dashoffset="${-t * 120}" opacity="${o}"/>`; }
      const j = vSeg(t, 0.26, 0.46);
      s += vBubble(240, 66, '25 和 4 是好朋友！', vFade(t, 0.12, 0.2, 0.3, 0.36), 160) ;
      if (t < 0.5 || (t > 0.62 && t < 0.74)) { const fy = t < 0.5 ? 150 - Math.sin(j * 3.14) * 52 : 150, fx = t < 0.5 ? 240 : vLerp(240, 395, vSeg(t, 0.62, 0.74)); const vis = vSeg(t, 0.06, 0.14); s += `<g style="opacity:${vis}"><circle cx="${fx}" cy="${fy}" r="26" fill="#9aa5b5"/><circle cx="${fx - 8}" cy="${fy - 11}" r="2.6" fill="#fff"/><circle cx="${fx + 8}" cy="${fy - 11}" r="2.6" fill="#fff"/><path d="M${fx - 6} ${fy - 3} Q${fx} ${fy + ((t > 0.26 && t < 0.46) ? -1 : 4)} ${fx + 6} ${fy - 3}" stroke="#fff" stroke-width="2.2" fill="none"/><text x="${fx}" y="${fy + 19}" text-anchor="middle" style="font-size:15px;font-weight:900;fill:#fff">17</text></g>`; }
      if (t < 0.5) s += vHero2(x25, 168, '25', '#e5484d', { k: 0.75, arm: 0.3, bounce: Math.abs(Math.sin(t * 20)) * 3 }) + vHero2(x4, 168, '4', '#7048e8', { k: 0.75, arm: 0.3, bounce: Math.abs(Math.sin(t * 20 + 1)) * 3 });
      s += vBurst(240, 168, vLin(t, 0.46, 0.6), '#ffd43b', 16, 70);
      if (t >= 0.46) { const gb = vSeg(t, 0.46, 0.54), sc = (1 + 0.2 * Math.sin(Math.min(1, vLin(t, 0.46, 0.6)) * 9) * (1 - vLin(t, 0.46, 0.7))) * gb; s += `<g transform="translate(${vLerp(240, 150, vSeg(t, 0.62, 0.72))},168) scale(${sc})"><circle r="38" fill="#ffd43b" stroke="#e08a00" stroke-width="3"/><circle cx="-12" cy="-9" r="4" fill="#2b2f3a"/><circle cx="12" cy="-9" r="4" fill="#2b2f3a"/><path d="M-11 6 Q0 18 11 6" stroke="#2b2f3a" stroke-width="3" fill="none"/><text y="-44" text-anchor="middle" style="font-size:22px;font-weight:900;fill:#ffd43b">100</text></g>`; }
      if (t > 0.5 && t < 0.62) s += vT(240, 78, '❤ 25 × 4 ＝ 100', 20, '#ff8fab', 'middle', 900);
      // 17 袋 100
      for (let i = 0; i < 17; i++) { const ap = vSeg(t, 0.74 + i * 0.012, 0.78 + i * 0.012), r = Math.floor(i / 6), c = i % 6; if (ap > 0) s += `<g transform="translate(${236 + c * 40},${96 + r * 44 + (1 - ap) * -30}) scale(${ap})"><path d="M-12 12 Q-16 -4 -6 -10 L-8 -16 L8 -16 L6 -10 Q16 -4 12 12 Z" fill="#c9a26b" stroke="#8a6a3a" stroke-width="2"/><text y="8" text-anchor="middle" style="font-size:10px;font-weight:900;fill:#fff">100</text></g>`; }
      if (t > 0.74) { const n = Math.min(17, Math.floor(vLin(t, 0.74, 0.96) * 17 + 0.999)); s += vBox(14, 214, 120, 32, 'rgba(0,0,0,.35)', '#ffd43b', 8) + vT(74, 238, `${n * 100}`, 22, '#ffd43b', 'middle', 900); s += vT(74, 206, '× 17 袋', 13, '#fff', 'middle', 800); }
      if (t > 0.96) s += vT(240, 262, '＝ 1700 ✅', 18, '#69db7c', 'middle', 900);
      return s;
    },
    // 8 结尾：口诀卷轴、烟花、奖杯
    t => {
      let s = `<rect width="480" height="270" fill="#1d2142"/>`;
      for (let i = 0; i < 20; i++) s += `<circle cx="${vRnd(i) * 480}" cy="${vRnd(i + 30) * 150}" r="1.5" fill="#fff" opacity="${0.3 + 0.6 * Math.abs(Math.sin(t * 7 + i))}"/>`;
      s += `<rect y="224" width="480" height="46" fill="#3a2a5c"/><rect y="220" width="480" height="6" fill="#ffd43b"/>`;
      s += vT(240, 30, '🎤 记住口诀！', 24, '#ffd43b', 'middle', 900);
      const L = ['先乘除，后加减', '有括号，先括号', '25 遇 4，先抱团'];
      L.forEach((x, i) => { const k = vSeg(t, 0.08 + i * 0.16, 0.22 + i * 0.16); s += `<g transform="translate(240,${52 + i * 31})"><rect x="-130" y="-14" width="${260 * k}" height="28" rx="10" fill="#fff8e1" stroke="#e08a00" stroke-width="3"/><circle cx="-130" cy="0" r="9" fill="#e08a00"/><circle cx="${-130 + 260 * k}" cy="0" r="9" fill="#e08a00"/><text y="8" text-anchor="middle" style="font-size:20px;font-weight:900;fill:${INK};opacity:${vSeg(t, 0.14 + i * 0.16, 0.24 + i * 0.16)}">${x}</text></g>`; });
      [[0.56, 48, 84, '#ff6b6b'], [0.64, 432, 92, '#4dabf7'], [0.72, 56, 150, '#ffd43b'], [0.8, 424, 150, '#51cf66'], [0.86, 40, 40, '#cc5de8']].forEach(b => { s += vBurst(b[1], b[2], vLin(t, b[0], b[0] + 0.14), b[3], 16, 52); });
      const up = vSeg(t, 0.3, 0.5);
      [['＋', '#e5484d', 60], ['－', '#2f9e44', 150], ['×', '#e08a00', 330], ['÷', '#7048e8', 420]].forEach((h, i) => { s += vHero2(h[2], vLerp(300, 190, up), h[0], h[1], { k: 0.6, arm: up > 0.9 ? Math.abs(Math.sin(t * 16 + i)) : 0, bounce: up > 0.9 ? Math.abs(Math.sin(t * 14 + i)) * 6 : 0 }); });
      const jp = Math.abs(Math.sin(t * 18)) * 12 * vSeg(t, 0.5, 0.56);
      s += vGirl(240, 216, { k: 1.2, mood: 'happy', arm: vSeg(t, 0.5, 0.6), bounce: jp });
      s += `<g transform="translate(240,${166 - jp}) scale(${vSeg(t, 0.52, 0.6)})"><path d="M-14 -14 H14 Q14 6 0 8 Q-14 6 -14 -14 Z" fill="#ffd43b" stroke="#e08a00" stroke-width="2"/><rect x="-5" y="8" width="10" height="8" fill="#e08a00"/><rect x="-11" y="16" width="22" height="5" rx="2" fill="#e08a00"/></g>`;
      s += vT(220, 258, '一点一点来，', 17, '#fff', 'end', 900).replace('<text', `<text opacity="${vSeg(t, 0.7, 0.78)}"`) + vT(260, 258, '你一定可以！', 17, '#fff', 'start', 900).replace('<text', `<text opacity="${vSeg(t, 0.7, 0.78)}"`);
      if (t > 0.6) s += vConfetti(t, 26, vSeg(t, 0.6, 0.68)) ;
      return s;
    }
  ]
};
/* 放好真人配音后，在这里写上文件格式，例如 { m1: 'mp3' }（文件为 audio/m1-1.mp3 … m1-8.mp3）；留空就用浏览器朗读 */
const VIDEO_CLIPS = { m1: 'wav' };   // Google AI Studio 的 Gemini 语音（Algieba）生成
const VIDEO_DUR = { m1: [8.9, 13.1, 12.9, 10.2, 10.4, 11.0, 12.4, 10.6] };   // 每幕配音的秒数，画面节奏照这个走
const VIDEO_TITLE = { m1: ['运算小队的奶茶店', '婷菲、收银猫和加减乘除四个小朋友的故事，约 2 分钟，有配音和字幕'] };

const VIDEO_ASK = {};   // 按模块、从 0 数的幕序号配置幕末提问

/* ---- 播放器 ---- */
const Voice = (() => {
  let zh = null;
  const pick = () => { const vs = speechSynthesis.getVoices(); zh = vs.find(v => /zh[-_]CN/i.test(v.lang) && /xiaoxiao|huihui|yaoyao|xiaoyi|ting|mei|female/i.test(v.name)) || vs.find(v => /zh[-_]CN/i.test(v.lang)) || vs.find(v => /^zh/i.test(v.lang)) || null; };
  const ok = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  if (ok) { pick(); speechSynthesis.addEventListener('voiceschanged', pick); }
  let clip = null, epoch = 0;   // epoch：每次 stop() 加 1，让还没回来的旧请求（播放失败回调、加载中的音频）全部作废
  /* 优先播放 audio/ 文件夹里的真人配音（例如在 Google AI Studio 里用 Night Narrator 3 生成的），没有或放不出来就退回浏览器朗读 */
    const playClip = (id, k, text, onend) => {
    const exts = VIDEO_CLIPS[id] ? [VIDEO_CLIPS[id]] : [];
    let n = 0, done = false; const ep = epoch;
    const fin = () => { if (!done && ep === epoch) { done = true; onend && onend(); } };
    const tts = () => { if (ep !== epoch) return; if (!Voice.tts(text, fin)) fin(); };   // 没有中文朗读声音时也要放行，不能卡在这一幕
    const tryNext = () => {
      if (ep !== epoch) return;
      if (n >= exts.length) return tts();
      const a = new Audio(`audio/${id}-${k + 1}.${exts[n++]}`); clip = a; let failed = false;
      const fail = e => { if (failed || ep !== epoch) return; failed = true; if (e && e.name === 'NotAllowedError') tts(); else tryNext(); };   // 同一份音频的 error 事件和 play() 拒绝只处理一次
      a.onended = fin; a.onerror = () => fail();
      const pr = a.play(); if (pr && pr.catch) pr.catch(fail);
    };
    tryNext();
  };
  return {
    clip: playClip,
    tts(text, onend) { if (!ok || !zh) return false; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.voice = zh; u.lang = zh.lang; u.rate = 1.02; u.pitch = 1.15; u.onend = onend; u.onerror = onend; speechSynthesis.speak(u); return true; },
    available: () => ok && !!zh,
    stop() { epoch++; if (ok) speechSynthesis.cancel(); if (clip) { clip.onended = clip.onerror = null; clip.pause(); clip = null; } }
  };
})();

function renderVideo(id) {
  const box = $('#videoBox'); if (!box) return;
  Voice.stop();
  if (box._stop) { box._stop(); box._stop = null; }
  const sc = VIDEO_SCENES[id], lines = VIDEO_LINES[id];
  if (!sc || !lines) { box.innerHTML = ''; return; }
  const [ttl, sub] = VIDEO_TITLE[id];
  box.innerHTML = `<details class="card videocard"><summary class="lesson-h"><span class="lesson-ico">🎬</span><span class="lesson-tt"><b>动画短片：${ttl}</b><small>${sub}</small></span></summary>
    <div class="vbody"><div class="vframe"><div class="vstage"></div><div class="vsub" role="status" aria-live="polite"></div></div>
      <div class="vctl"><button class="btn primary vplay">▶ 播放</button><button class="btn vre">↺ 重播</button><span class="vdots"></span></div>
      <input type="range" class="vseek" min="0" max="1000" value="0" aria-label="拖动进度条：想看哪一幕就拖到哪里">
      <p class="vnote"></p></div></details>`;
  const det = $('details', box), stage = $('.vstage', box), subEl = $('.vsub', box), play = $('.vplay', box), dots = $('.vdots', box), seek = $('.vseek', box), snd = { checked: true }, note = $('.vnote', box);   // 配音一律开启，不提供关闭开关
  const N = sc.length, min = lines.map((l, k) => VIDEO_CLIPS[id] && VIDEO_DUR[id] ? VIDEO_DUR[id][k] * 1000 + 400 : Math.max(5200, l.length * 245));   // 没有声音时按阅读速度走
  const tot = [0]; min.forEach((m, k) => tot.push(tot[k] + m));   // 各幕起点（毫秒），用来换算进度条位置
  let i = 0, t = 0, run = false, last = 0, raf = 0, speaking = false, gen = 0, seeking = false;
  let panel = null, advanceTimer;
  note.textContent = VIDEO_CLIPS[id] ? '带配音和背景音乐，请把声音打开。拖动进度条可以跳到想看的地方，松手后那一幕从头播放。' : '旁白用浏览器朗读（有的设备没有中文声音，就看字幕），带背景音乐。中间有小提问，答错不扣分，慢慢想。拖动进度条可以跳到想看的地方。';
  let dotsFor = -1;
  const render = () => {
    stage.innerHTML = `<svg viewBox="0 0 ${VW} ${VH}" class="vsvg" role="img" aria-label="${ttl}：第 ${i + 1} 幕">${sc[i](Math.min(1, Math.max(0, t)))}</svg>`;
    if (subEl.textContent !== lines[i]) subEl.textContent = lines[i];
    if (dotsFor !== i) { dotsFor = i;   // 只在换幕时重建按钮：每帧重建会让手指按下→抬起之间按钮被换掉，点击就丢了
      dots.innerHTML = '<span class="vtip">点数字，跳到那一幕：</span>' + lines.map((_, k) => `<button type="button" class="vn${k === i ? ' cur' : k < i ? ' seen' : ''}" data-k="${k}" aria-label="跳到第 ${k + 1} 幕"${k === i ? ' aria-current="true"' : ''}>${k + 1}</button>`).join('');
    }
    if (!seeking) seek.value = Math.round(1000 * (tot[i] + Math.min(1, Math.max(0, t)) * min[i]) / tot[N]);
    play.textContent = run ? '⏸ 暂停' : (i === N - 1 && t >= 1) ? '▶ 再看一遍' : (i || t) ? '▶ 继续' : '▶ 播放';
  };
  const startScene = k => {
    i = k; t = 0; gen++; speaking = false;
    const g = gen;
    if (snd.checked) {
      Voice.stop(); speaking = true; BGM.duck(0.42);
      Voice.clip(id, i, lines[i], () => { if (g === gen) { speaking = false; BGM.duck(0.9); } });
    }
  };
  const clearAsk = () => {
    if (!panel) return;
    clearTimeout(advanceTimer);
    panel.onclick = null;
    panel.remove();
    panel = null;
  };
  const stop = (fadeMs) => {
    run = false; seeking = false; cancelAnimationFrame(raf); gen++;
    clearAsk(); Voice.stop(); speaking = false; BGM.stop(fadeMs);
  };
  // 提问仍属于本次播放，保留暂停和跳幕语义，但不再请求动画帧。
  const ask = data => {
    BGM.duck(0);
    subEl.textContent = data.q;
    const group = document.createElement('div');
    panel = group;
    group.className = 'vask';
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', data.q);
    const list = document.createElement('div');
    list.className = 'vchoices';
    group.append(list);
    const choices = data.opts.map((html, n) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'vopt';
      b.innerHTML = `<b>${'ABCD'[n]}</b><span>${html}</span>`;
      list.append(b);
      return b;
    });
    const more = document.createElement('button');
    more.type = 'button';
    more.className = 'btn primary vnext';
    more.textContent = '继续 ▶';
    const focusChoice = btn => {
      btn.focus({ preventScroll: true });
      group.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    };
    let errors = 0, lastWhy = '';
    const advance = () => {
      if (panel !== group) return;
      const focused = group.contains(document.activeElement);
      clearAsk();
      if (i + 1 < N) { startScene(i + 1); last = performance.now(); raf = requestAnimationFrame(loop); }
      else stop();
      render();
      if (focused) play.focus({ preventScroll: true });
    };
    group.onclick = e => {
      const b = e.target.closest('button');
      if (!b || b.disabled) return;
      if (b === more) return advance();
      const answer = choices[data.ans], correct = b === answer;
      if (!correct) {
        b.classList.add('wrong'); b.append('✗'); b.disabled = true;
        const why = (data.wrongBy && data.wrongBy[choices.indexOf(b)]) || data.wrong[errors % data.wrong.length];   // 优先按“选了哪一项”给针对性的话
        errors++; lastWhy = why; subEl.textContent = why;
        if (errors < 2) {
          focusChoice(choices.find(btn => !btn.disabled));
          return;
        }
      }
      answer.classList.add('right'); answer.append('✓');
      choices.forEach(btn => { btn.disabled = true; });
      subEl.textContent = correct ? data.right : `${lastWhy} ${data.hint}`;   // 连错两次：先说为什么不对，再亮出正确答案
      group.append(more);
      focusChoice(more);
      if (correct) advanceTimer = setTimeout(advance, 2500);
    };
    subEl.after(group);
    focusChoice(choices[0]);
  };
  const loop = now => {
    if (!run) return;
    if (!stage.isConnected) { stop(); return; }
    t += Math.max(0, now - last) / min[i]; last = now;
    // 有旁白时，画面等旁白念完再进入下一幕
    if (t >= 1) {
      const question = VIDEO_ASK[id]?.[i];
      if (speaking) t = 0.999;
      else if (question) { t = 1; render(); ask(question); return; }
      else if (i < N - 1) startScene(i + 1);
      else { t = 1; stop(); }
    }
    render(); if (run) raf = requestAnimationFrame(loop);
  };
  const go = () => {   // 暂停后继续=这一幕重新开始（旁白也从头念）
    if (!det.isConnected || !det.open || document.hidden) return;
    if (i === N - 1 && t >= 1) i = 0;
    BGM.start(); startScene(i); run = true; last = performance.now();
    cancelAnimationFrame(raf); render(); raf = requestAnimationFrame(loop);
  };
  play.onclick = () => { if (run) { stop(); render(); } else go(); };
  $('.vre', box).onclick = () => { stop(); i = 0; t = 0; go(); };
  dots.onclick = e => { const bt = e.target.closest && e.target.closest('[data-k]'); if (!bt) return; const k = bt.dataset.k; const was = run; stop(); i = +k; t = 0; if (was) go(); else render(); };
  // 拖进度条：边拖边看画面（不出声）；松手后从那一幕开头重新播，画面和配音对得上
  seek.oninput = () => {
    if (!seeking) { stop(0); seeking = true; }
    const x = seek.value / 1000 * tot[N];
    let k = 0; while (k < N - 1 && x >= tot[k + 1]) k++;
    i = k; t = Math.min(1, (x - tot[k]) / min[k]); render();
  };
  seek.onchange = () => { if (!seeking) return; seeking = false; t = 0; go(); };
  const leave = () => { stop(0); render(); };
  const visibility = () => { if (document.hidden) leave(); };
  document.addEventListener('visibilitychange', visibility);
  window.addEventListener('pagehide', leave);
  det.ontoggle = () => { if (!det.open) leave(); else if (!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) go(); };
  // 手机上滚到选项时画面可能已经移出屏幕，整块离开才停止。
  const observer = 'IntersectionObserver' in window && new IntersectionObserver(es => {
    if (!es[es.length - 1].isIntersecting && (run || seeking)) leave();
  });
  if (observer) observer.observe($('.vframe', box));
  box._stop = () => {
    stop(0);
    det.ontoggle = null;
    if (observer) observer.disconnect();
    document.removeEventListener('visibilitychange', visibility);
    window.removeEventListener('pagehide', leave);
  };
  render();
}

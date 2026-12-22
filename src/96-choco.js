/* =========================================================
   巧克力动画（实拍质感的短视频）：一张卡片里按运算切换
   视频放在 video/ 下；没点播放之前不下载，省流量
   ========================================================= */
const CALC = {
  add: { sign: '＋', rule: '先通分，再加分子，最后看能不能约分。', qs: [[1,4,1,3], [1,2,1,5], [1,6,3,4], [1,6,1,3]] },
  mul: { sign: '×', rule: '上乘上，下乘下，最后约分。', qs: [[3,4,2,3], [2,5,1,2], [3,5,2,7]] },
  div: { sign: '÷', rule: '前不变，除变乘，后颠倒，再按乘法算。', qs: [[2,3,1,6], [3,4,2,5], [1,2,3,4]] }
};
function calcQuestion(k, i = 0) {
  const [a,b,c,d] = CALC[k].qs[i];
  return `${fr(a, b)} ${CALC[k].sign} ${fr(c, d)}`;
}
const CLIPS = {
  m4: { title: '巧克力动画：分数怎么算', sub: '看巧克力怎么分，每段不到 1 分钟，有声音', list: [
    { k: 'add', tab: '加法', q: () => calcQuestion('add'), src: 'video/choco-add', tip: '一列 3 小块，一行 4 小块，放在一起数一数。' },
    { k: 'mul', tab: '乘法', q: () => calcQuestion('mul'), src: 'video/choco-mul', tip: '先拿出一部分，再从这部分里拿一部分。' },
    { k: 'div', tab: '除法', q: () => calcQuestion('div'), tip: '看看 2/3 里面装得下几个 1/6。' }
  ] }
};

function calcSteps(k, [a,b,c,d]) {
  // 等号跟着右边的式子换行。
  const eq = (...parts) => `<div class="calc-eq">${parts.map((x, i) => `<span>${i ? '＝' : ''}${x}</span>`).join('')}</div>`;
  const steps = [];
  const step = (name, ask, work, note) => steps.push({ name, ask, work, note });
  let n, m;
  if (k === 'add') {
    m = lcm(b, d);
    const u = a * (m / b), v = c * (m / d);
    n = u + v;
    const convert = (x, y) => {
      const t = m / y;
      return t === 1 ? eq(`${fr(x, y)} 不用变`) : eq(fr(x, y), fr(`${x}×${t}`, `${y}×${t}`), fr(x * t, m));
    };
    step('看分母', '两个分母一样吗？能直接加吗？', eq(`${b} 和 ${d} 不一样`), '每份大小不同，不能直接加。');
    step('找公分母', `${b} 和 ${d} 的最小公倍数是几？`, eq(`[${b}，${d}]`, m), `${m} 既是 ${b} 的倍数，也是 ${d} 的倍数，而且最小。`);
    step('通分', `分母变成 ${m}，分子要跟着乘几？`, convert(a, b) + convert(c, d), '分子分母同时乘一样的数，大小不变。');
    step('分子相加', `分母都是 ${m} 了，现在怎么加？`, eq(`${fr(u, m)}＋${fr(v, m)}`, fr(`${u}+${v}`, m), fr(n, m)), '只加分子，分母不变。');
  } else {
    if (k === 'div') {
      step('前面不变', `${fr(a, b)} 要不要变？`, eq(fr(a, b)), '前面的数照抄。');
      step('除号变乘号', '÷ 要变成什么？', eq(`${fr(a, b)} ×`), '除以一个数，等于乘它的倒数。');
      step('后面倒过来', `${fr(c, d)} 的分子分母交换位置，是几？`, eq(`${fr(c, d)} → ${fr(d, c)}`), '交换后的数叫倒数，只倒后面这个。');
      [c, d] = [d, c];
    }
    n = a * c;
    m = b * d;
    const product = `${fr(a, b)}×${fr(c, d)}`;
    const work = eq(product, fr(`${a}×${c}`, `${b}×${d}`), fr(n, m));
    if (k === 'mul') {
      step('分子乘分子', '两个分子相乘，得几？', eq(`${a}×${c}`, n), `${n} 写在上面，当新分子。`);
      step('分母乘分母', '两个分母相乘，得几？', eq(`${b}×${d}`, m), `${m} 写在下面，当新分母。`);
      step('写成分数', '把它们合起来，是几分之几？', work, '乘法不用通分。');
    } else step('按乘法算', `${product}，上乘上、下乘下，得几？`, work, '分子乘分子，分母乘分母。');
  }
  const g = gcd(n, m), ask = `${fr(n, m)} 还能再约吗？`;
  if (g === 1) {
    step('约分', ask, `${n} 和 ${m} 只有公因数 1，已经最简`, '保留这个分数就可以了。');
  } else {
    const parts = [fr(n, m), fr(`${n}÷${g}`, `${m}÷${g}`), fr(n / g, m / g)];
    if (m === g) parts.push(n / g);
    step('约分', ask, eq(...parts), `分子分母同时除以最大公因数 ${g}。`);
  }
  return steps;
}

function renderCalc(box, k) {
  const { qs, rule } = CALC[k];
  const board = $('ol', box), ask = $('.calc-ask', box), next = $('.primary', box), replay = $('.calc-replay', box);
  let i = 0, steps;
  function prompt() {
    const s = steps[board.children.length];
    ask.innerHTML = s ? '想一想：' + s.ask : '口诀：' + rule;
    next.textContent = s ? '写出这一步' : '换一题，再算一遍';
    replay.hidden = !!s;
  }
  function reset() {
    $('.calc-q', box).innerHTML = calcQuestion(k, i);
    steps = calcSteps(k, qs[i]);
    board.replaceChildren();
    prompt();
  }
  function restart() {
    reset();
    next.focus({ preventScroll: true });
    box.scrollIntoView({ block: 'nearest' });
  }
  next.onclick = () => {
    const s = steps[board.children.length];
    if (!s) { i = (i + 1) % qs.length; restart(); return; }
    board.insertAdjacentHTML('beforeend', `<li><b>${s.name}</b><div>${s.work}<small>${s.note}</small></div></li>`);
    prompt();
    next.focus({ preventScroll: true });
    next.scrollIntoView({ block: 'nearest' });
  };
  replay.onclick = restart;
  reset();
}

// 短片所有播放入口（含展开自动播放、拖动后续播）都在旁白前调用 BGM.start，
// 所有暂停都会调用 BGM.stop。即便设备不支持配乐，也要跟踪短片的播放状态。
function linkClipAudio(v) {
  const { start, stop } = BGM;
  let running = false;
  BGM.start = () => {
    if (!v.paused) v.pause();
    running = true;
    start();
  };
  BGM.stop = ms => { running = false; stop(ms); };
  return {
    pauseShort() {
      if (running) $('#videoBox .vplay')?.click();  // 走短片自身的暂停流程，保留进度
      stop(0);  // 立即结束配乐淡出
    },
    unlink() { BGM.start = start; BGM.stop = stop; }
  };
}

function renderClips(id) {
  const box = $('#clipBox'); if (!box) return;
  box._dispose?.();
  const c = CLIPS[id]; if (!c) { box.innerHTML = ''; return; }
  box.innerHTML = `<details class="card videocard clipcard"><summary class="lesson-h"><span class="lesson-ico">🍫</span><span class="lesson-tt"><b>${c.title}</b><small>${c.sub}</small></span></summary>
    <div class="vbody"><div class="cliptabs" data-count="${c.list.length}" role="group" aria-label="选一段动画">${c.list.map((x, i) => `<button type="button" class="cliptab" data-i="${i}" aria-pressed="false"><b>${x.tab}</b><span>${x.q()}</span></button>`).join('')}</div>
      <video class="clipv" controls playsinline webkit-playsinline preload="none"></video>
      <p class="vnote cliptip" role="status"></p>
      <section class="calc">
        <h3>✏️ 动笔算一算 <span class="calc-q"></span></h3>
        <ol aria-live="polite"></ol>
        <p class="calc-ask" role="status"></p>
        <div class="row"><button type="button" class="btn primary"></button><button type="button" class="btn calc-replay" hidden>从头再看</button></div>
      </section></div></details>`;
  const det = $('details', box), v = $('video', box), tip = $('.cliptip', box), tabs = [...box.querySelectorAll('.cliptab')];
  const audio = linkClipAudio(v);
  const pause = () => { if (!v.paused) v.pause(); };
  const pick = i => {
    const x = c.list[i];
    pause();
    v.hidden = tip.hidden = !x.src;
    if (x.src) {
      v.poster = x.src + '.jpg';
      v.src = x.src + '.mp4';
      v.setAttribute('aria-label', `${x.tab}动画`);
    } else {
      v.removeAttribute('poster');
      v.removeAttribute('src');
      v.removeAttribute('aria-label');
      v.load();
    }
    tip.textContent = x.src ? x.tip || '' : '';
    renderCalc($('.calc', box), x.k);
    tabs.forEach((b, k) => { b.classList.toggle('cur', k === i); b.setAttribute('aria-pressed', k === i); });
  };
  const failed = () => { tip.textContent = '动画没有加载出来，检查一下网络，再点一次上面的按钮。'; };
  let attempt = 0;
  tabs.forEach((b, i) => b.onclick = () => {
    const n = ++attempt;
    pick(i);
    if (v.hidden) return;
    audio.pauseShort();
    if (!fullscreen() && v.getBoundingClientRect().top >= innerHeight) v.scrollIntoView({ block: 'center' });
    v.play()?.catch(err => { if (n === attempt && err.name !== 'AbortError') failed(); });
  });
  v.onerror = () => { if (!v.hidden && v.error) failed(); };
  det.ontoggle = () => {
    if (!det.open) pause();
    else if (!$('.cliptab.cur', box)) pick(0);
  };
  // 原生播放键也要互斥，忽略已被另一个播放器取消的旧 play 事件。
  v.onplay = () => {
    if (!det.open || document.hidden || $('#v-lab').hidden) pause();
    else if (!v.paused) { checkView(); if (!v.paused) audio.pauseShort(); }
  };

  const visibility = () => { if (document.hidden) pause(); };
  const fullscreen = () => document.fullscreenElement === v || document.webkitFullscreenElement === v || v.webkitDisplayingFullscreen;
  const checkView = () => {
    if (v.paused || fullscreen()) return;
    const r = v.getBoundingClientRect();
    if (r.bottom <= 0 || r.top >= innerHeight || r.right <= 0 || r.left >= innerWidth) pause();
  };
  const observer = 'IntersectionObserver' in window && new IntersectionObserver(entries => {
    if (!entries[entries.length - 1].isIntersecting) checkView();
  });
  if (observer) observer.observe(v);
  else window.addEventListener('scroll', checkView, { passive: true });
  document.addEventListener('visibilitychange', visibility);
  window.addEventListener('pagehide', pause);
  document.addEventListener('fullscreenchange', checkView);
  v.addEventListener('webkitendfullscreen', checkView);
  box._dispose = () => {
    ++attempt;
    if (observer) observer.disconnect();
    else window.removeEventListener('scroll', checkView);
    document.removeEventListener('visibilitychange', visibility);
    window.removeEventListener('pagehide', pause);
    document.removeEventListener('fullscreenchange', checkView);
    v.removeEventListener('webkitendfullscreen', checkView);
    det.ontoggle = v.onplay = v.onerror = null;
    tabs.forEach(b => b.onclick = null);
    audio.pauseShort();
    audio.unlink();
    pause();
    v.removeAttribute('src');
    v.load();
    box._dispose = null;
  };
}

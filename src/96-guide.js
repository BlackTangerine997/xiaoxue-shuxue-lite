/* 手把手做一题：每次渲染建立独立的进度，折叠不重建。 */
function renderGuide(id) {
  const box = $('#guideBox'), problems = window.GUIDES?.[id];
  if (!problems?.length) { box.replaceChildren(); return; }

  // 题库提供可信 HTML。先排分数，再只在填空模板中替换空位。
  function format(html, template = false) {
    const parts = template ? /\[(-?\d+|\?\w+)\/(-?\d+|\?\w+)\]/g : /\[(-?\d+)\/(-?\d+)\]/g;
    const body = html.replace(parts, (_, a, b) => fr(a, b));
    if (!template) return body;
    let num = 0;
    return body.replace(/\?(\w+)/g, (_, key) =>
      `<input class="gin" name="${key}" aria-label="第 ${++num} 个空" inputmode="numeric" autocomplete="off">`);
  }
  const focus = el => el.focus({ preventScroll: true });
  box.innerHTML = `<details class="card guidecard">
    <summary class="lesson-h"><span class="lesson-ico">✍️</span><span class="lesson-tt"><b>手把手做一题</b><small>一步一步来，每步都有小提示。卡住了点 💡，答错不扣分。</small></span></summary>
    <div class="gmain">
      <p class="gtip">一步一步来，卡住了点 💡 拿提示，答错不扣分。</p>
      ${problems.length > 1 ? `<div class="row gpick">${problems.map((p, i) => `<button class="btn">第 ${i + 1} 题：${p.title}</button>`).join('')}</div>` : ''}
      <div class="gstory"></div>
      <div class="gboard"><b>我的解题过程</b><ol></ol></div>
      <div class="gstep"></div>
    </div></details>`;
  const card = $('.guidecard', box), picks = $$('.gpick button', card);
  const story = $('.gstory', card), board = $('.gboard ol', card), area = $('.gstep', card);
  picks.forEach((btn, i) => btn.onclick = () => { if (!btn.classList.contains('on')) start(i); });

  function start(index) {
    const problem = problems[index], { steps } = problem, n = steps.length;
    picks.forEach((btn, i) => {
      btn.classList.toggle('on', i === index);
      btn.setAttribute('aria-pressed', i === index);
    });
    story.innerHTML = format(problem.story) + (problem.fig ? '<div class="gfig"></div>' : '');
    board.replaceChildren();
    function draw(k, solved) {
      if (problem.fig) $('.gfig', story).innerHTML = problem.fig(k, solved);
    }

    function finish() {
      draw(n, true);
      area.innerHTML = `<div class="gcelebrate" aria-hidden="true">🎉</div>
        <strong tabindex="-1">${NAME}自己把这道题做出来啦！</strong>
        <div class="ganswer">${format(problem.answer)}</div>
        <b>这题用到的招数</b><ol class="grecap">${problem.recap.map(t => `<li>${format(t)}</li>`).join('')}</ol>
        <div class="row"><button class="btn gretry">再做一遍</button>
        ${index + 1 < problems.length ? '<button class="btn primary gmore">做下一题 →</button>' : ''}</div>`;
      $('.gretry', area).onclick = () => start(index);
      if (index + 1 < problems.length) $('.gmore', area).onclick = () => start(index + 1);
      focus($('strong', area));
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const party = $('.gcelebrate', area);
        for (let i = 0; i < 12; i++) {
          const petal = document.createElement('span');
          petal.textContent = '🌸';
          party.append(petal);
          petal.animate([{ transform: 'translate(-50%,0)' },
            { transform: `translate(${(i - 5.5) * 20}px,-45px) rotate(180deg)`, offset: .4 },
            { transform: `translate(${(i - 5.5) * 22}px,50px) rotate(360deg)`, opacity: 0 }],
          { duration: 900 + i * 40, fill: 'forwards' }).onfinish = () => petal.remove();
        }
      }
    }

    function showStep(k) {
      const s = steps[k], fill = s.kind === 'fill';
      let mistakes = 0, shown = 0;
      draw(k, false);
      area.innerHTML = `<div class="row"><b>第 ${k + 1} 步 / 共 ${n} 步</b>
        <span class="gdots" aria-hidden="true">${steps.map((_, i) => `<i class="${i < k ? 'ok' : i === k ? 'cur' : ''}"></i>`).join('')}</span></div>
        <div class="gsay">${format(s.say)}</div>
        ${fill ? `<div class="gtpl">${format(s.tpl, true)}</div>` :
          `<div class="row gchoices">${s.opts.map(o => `<button class="btn gchoice"><span class="gopt-text">${format(o)}</span></button>`).join('')}</div>`}
        <div class="row gactions">${fill ? '<button class="btn primary gcheck">✓ 我填好了</button>' : ''}
          <button class="btn ghint">💡 给我一点提示</button></div>
        <ol class="ghints" aria-live="polite"></ol><div class="gfb" role="status" aria-live="polite"></div>`;
      const opts = $$('.gchoice', area), inputs = $$('.gin', area);
      const fb = $('.gfb', area), hint = $('.ghint', area);
      function giveHint() {
        if (shown >= s.hints.length) return;
        $('.ghints', area).insertAdjacentHTML('beforeend', `<li>${format(s.hints[shown++])}</li>`);
        if (shown === s.hints.length) {
          hint.disabled = true;
          hint.textContent = '提示都拿到啦';
        }
      }
      function solve(revealed, said) {
        opts.forEach((btn, i) => {
          btn.disabled = true;
          btn.classList.toggle('ok', i === s.ans);
        });
        inputs.forEach(el => {
          el.value = s.ans[el.name];
          el.classList.remove('bad');
          el.classList.add('ok');
          el.removeAttribute('aria-invalid');
          el.readOnly = true;
        });
        const praise = ['对啦！这一步做得好！', '算对了，又前进了一步！', `${NAME}，你做对啦！`];
        // 亮答案时先保留针对这次错误的那句话，孩子才知道自己错在哪
        fb.innerHTML = revealed ? `${said ? `<p class="gsaid">${format(said)}</p>` : ''}<p class="gwhy"><b>这一步是这样的：</b>${format(s.why)}</p>`
          : praise[Math.floor(Math.random() * praise.length)];
        fb.classList.toggle('reveal', !!revealed); fb.classList.toggle('good', !revealed);
        $('.gdots .cur', area).className = 'ok';
        board.insertAdjacentHTML('beforeend', `<li class="new">${format(s.board)}</li>`);
        const line = board.lastElementChild;
        setTimeout(() => line.classList.remove('new'), 1500);
        draw(k, true);
        $('.gactions', area).innerHTML = `<button class="btn primary gnext">${revealed ? '懂了，' : ''}下一步 ▶</button>`;
        const next = $('.gnext', area);
        next.onclick = () => k + 1 === n ? finish() : showStep(k + 1);
        focus(next);
      }
      function wrong(message) {
        // 最后一条提示刚给出时仍有一次自己试的机会。
        const reveal = ++mistakes >= 3 || shown === s.hints.length;
        giveHint();
        if (reveal) return solve(true, message);
        fb.classList.remove('good', 'reveal');
        fb.innerHTML = format(message || (mistakes % 2 ? '差一点点，再看看提示吧 👇' : '没关系，我们再试一次。'));
      }
      function check() {
        const vals = {};
        for (const el of inputs) {
          const raw = el.value.trim().replace(/[０-９]/g, d => String.fromCharCode(d.charCodeAt(0) - 0xfee0));
          if (!raw) {
            fb.classList.remove('good', 'reveal');
            fb.textContent = '先把空填上再点哦';
            focus(el);
            return;
          }
          vals[el.name] = /^-?\d+$/.test(raw) ? Number(raw) : NaN;
        }
        for (const el of inputs) {
          const ok = vals[el.name] === s.ans[el.name];
          el.classList.toggle('ok', ok);
          el.classList.toggle('bad', !ok);
          el.setAttribute('aria-invalid', !ok);
          el.readOnly = ok;
        }
        const retry = inputs.find(el => !el.readOnly);
        if (!retry) return solve(false);
        focus(retry);
        wrong(s.wrongFn?.(vals));
      }
      hint.onclick = giveHint;
      opts.forEach((btn, i) => btn.onclick = () => {
        if (i === s.ans) return solve(false);
        btn.classList.add('bad');
        btn.disabled = true;
        wrong(s.wrongBy?.[i]);
      });
      if (fill) {
        $('.gcheck', area).onclick = check;
        inputs.forEach(el => el.onkeydown = e => {
          if (e.key === 'Enter' && !e.isComposing && !e.repeat && !el.readOnly) {
            e.preventDefault();
            check();
          }
        });
      }
      if (card.open) focus(inputs[0] || opts[0]);
    }
    showStep(0);
  }
  start(0);
}

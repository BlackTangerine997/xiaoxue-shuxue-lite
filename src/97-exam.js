/* =========================================================
   期末考试：每个模块随机抽 2 题，交卷后才看结果
   不改动“点亮”记录，只告诉婷菲哪几个模块还要再看看
   ========================================================= */
let EX = null;   // { qs, ans:[], i, done }
function startExam(fresh) {
  if (!fresh && EX && !EX.done) { setView('exam'); drawExam(); return; }   // 有没考完的卷子就接着考
  const qs = MODS.flatMap(m => shuffle(m.qs.slice()).slice(0, 2).map(q => ({ q, order: shuffle([0, 1, 2, 3]) })));
  EX = { qs, ans: qs.map(() => null), i: 0, done: false };
  setView('exam'); drawExam();
}
function drawExam() {
  const box = $('#examBox'); if (!EX) return;
  if (EX.done) return examResult(box);
  const { qs, ans, i } = EX, { q, order } = qs[i], m = modOf(q.mod), n = ans.filter(a => a !== null).length;
  box.innerHTML = `<h2>📝 期末考试</h2>
    <p class="ex-sub">共 ${qs.length} 题，每个模块 2 题。先不看解析，全部做完交卷后再一起对答案。不会的可以先跳过。</p>
    <div class="ex-bar"><i style="width:${n / qs.length * 100}%"></i></div>
    <div class="ex-dots">${qs.map((_, k) => `<i class="${ans[k] !== null ? 'done ' : ''}${k === i ? 'cur' : ''}" data-k="${k}">${k + 1}</i>`).join('')}</div>
    <div class="q-h"><span class="qno">第 ${i + 1} / ${qs.length} 题</span><span class="tag">${m.ico} ${q.tag}</span></div>
    <div class="qbody"><div><div class="stem">${q.stem}</div>
      <div class="ex-opts">${order.map((o, k) => `<button class="opt${ans[i] === o ? ' sel' : ''}" data-o="${o}"><span class="k">${'ABCD'[k]}</span><span>${q.opts[o]}</span></button>`).join('')}</div></div>
      <div class="fig">${q.fig()}</div></div>
    <div class="ex-nav"><button class="btn" id="exPrev" ${i === 0 ? 'disabled' : ''}>‹ 上一题</button>
      ${i < qs.length - 1 ? '<button class="btn primary" id="exNext">下一题 ›</button>' : `<button class="btn primary" id="exSubmit">交卷（已做 ${n}/${qs.length}）</button>`}</div>
    <div class="ex-nav"><button class="btn" id="exQuit">先不考了，回地图（答案会保留）</button><button class="btn" id="exFresh">换一套新卷</button></div>`;
  $$('.ex-opts .opt', box).forEach(b => b.onclick = () => { EX.ans[i] = +b.dataset.o; drawExam(); });
  $$('.ex-dots i', box).forEach(d => d.onclick = () => { EX.i = +d.dataset.k; drawExam(); });
  $('#exPrev', box).onclick = () => { EX.i--; drawExam(); window.scrollTo(0, 0); };
  const nx = $('#exNext', box); if (nx) nx.onclick = () => { EX.i++; drawExam(); window.scrollTo(0, 0); };
  const sb = $('#exSubmit', box);
  if (sb) sb.onclick = () => {
    const left = ans.filter(a => a === null).length;
    if (left && !confirm(`还有 ${left} 题没做，确定交卷吗？`)) return;
    EX.done = true; drawExam(); window.scrollTo(0, 0);
  };
  $('#exQuit', box).onclick = () => { setView('lab'); renderMap(); };
  $('#exFresh', box).onclick = () => { if (!n || confirm('换新卷会清掉现在已经做的答案，确定吗？')) startExam(true); };
}
function examResult(box) {
  const { qs, ans } = EX, ok = qs.filter((x, k) => ans[k] === x.q.ans);
  const per = MODS.map(m => { const own = qs.filter(x => x.q.mod === m.id); return { m, right: own.filter(x => ans[qs.indexOf(x)] === x.q.ans).length, all: own.length }; });
  const pct = Math.round(ok.length / qs.length * 100), weak = per.filter(p => p.right < p.all);
  const wrong = qs.map((x, k) => ({ x, k })).filter(({ x, k }) => ans[k] !== x.q.ans);
  const praise = pct === 100 ? `满分！${NAME}，数学老师看了都想给你鼓掌 👏` : pct >= 80 ? `${NAME}，考得真棒！只剩一点点小漏洞，补上就完美啦 ✨` : pct >= 60 ? `${NAME}，及格啦！下面几个模块再看一眼，就能再进一大步 💪` : `${NAME}，没关系，考试就是用来发现漏洞的。一个模块一个模块补，很快就好 🌱`;
  box.innerHTML = `<h2>📝 期末考试 · 成绩单</h2>
    <div class="ex-big">${ok.length} / ${qs.length} 题对</div><p class="ex-sub">${praise}</p>
    <div class="ex-res">${per.map(p => `<div class="ex-mod${p.right < p.all ? ' weak' : ''}"><span>${p.m.ico}</span><b style="flex:1">${p.m.name}</b><span>${p.right}/${p.all} ${p.right < p.all ? '👉 再看看' : '✅'}</span></div>`).join('')}</div>
    ${weak.length ? `<p class="ex-sub">建议回去复习：${weak.map(p => `<a href="#" data-go="${p.m.id}">${p.m.name}</a>`).join('、')}</p>` : ''}
    ${wrong.length ? '<h3>错题回看</h3>' : ''}
    ${wrong.map(({ x, k }) => `<div class="ex-wrong"><div><b>第 ${k + 1} 题 · ${x.q.tag}</b></div><div class="stem">${x.q.stem}</div>
      <div>你的答案：${ans[k] === null ? '（没做）' : x.q.opts[ans[k]]}　<b style="color:var(--green)">正确答案：${x.q.opts[x.q.ans]}</b></div>
      <div class="ex-sub" style="margin-top:6px">一句话看懂：${x.q.plain}</div></div>`).join('')}
    <div class="ex-nav"><button class="btn primary" id="exAgain">再考一次（题目会换）</button><button class="btn" id="exBack">回知识地图</button></div>`;
  $$('[data-go]', box).forEach(a => a.onclick = e => { e.preventDefault(); setView('lab'); selectModule(a.dataset.go); });
  $('#exAgain', box).onclick = () => startExam(true); $('#exBack', box).onclick = () => setView('lab');
}

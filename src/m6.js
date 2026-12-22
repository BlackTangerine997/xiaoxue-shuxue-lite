/* ================= 模块 6：用字母表示数、方程与负数 ================= */
(() => {
/* 天平上的物品：k 个 x 盒子 + n 个 1 克砝码，以盘中心为原点向上堆 */
function load(k, n, hide = false) {
  let g = ''; const items = [...Array(k).fill('x'), ...Array(n).fill('1')], per = 5;
  items.forEach((it, i) => {
    const col = i % per, row = Math.floor(i / per), x = -40 + col * 16, y = -14 - row * 15;
    g += it === 'x' ? rc(x, y - 2, 15, 15, 'f2', 3) + tx(x + 7.5, y + 10, hide ? 'x' : 'x', 't sm b') : rc(x + 1, y, 13, 13, 'f1', 2);
  });
  return g;
}

MODS.push({
  id: 'm6', ico: '🔤', name: '用字母表示数、方程与负数', grades: '五上 · 六下',
  units: ['五上 5 简易方程', '六下 1 负数'],
  fx: 'balance', praise: ['天平平衡，x 找到了！', '等式两边，稳稳相等', '方程列得漂亮', '数轴走得准，满分！', '正负分得清清楚楚'],
  rules: `<div class="law"><div class="t">字母的写法</div><div class="f">a × b 写作 ab，4 × a 写作 4a，a × a 写作 <em>a²</em>（a² ≠ 2a）</div>${eg('a = 3 时，a² 和 2a 一样吗？', 'a² = 3 × 3 = {9}|a² 是两个 a 相乘', '2a = 2 × 3 = {6}|2a 是两个 a 相加，所以不一样')}</div>
    <div class="law"><div class="t">等式的性质 1</div><div class="f">等式两边同时<em>加上或减去</em>同一个数，等式仍然成立</div>${eg('x + 5 = 12，x 是几？', 'x + 5 {− 5} = 12 {− 5}|两边都减 5，天平还是平的', 'x = {7}')}</div>
    <div class="law"><div class="t">等式的性质 2</div><div class="f">等式两边同时<em>乘或除以</em>同一个不为 0 的数，等式仍然成立</div>${eg('3x = 18，x 是几？', '3x {÷ 3} = 18 {÷ 3}|3x 就是 3 个 x，两边都除以 3', 'x = {6}')}</div>
    <div class="law"><div class="t">解方程四步</div><div class="f">设未知数 → 找等量关系列方程 → 解方程 → 检验并作答</div>${eg('买 3 支笔花了 18 元，一支几元？', '设一支 x 元|① 不知道的数，先叫它 x', '3x = 18|② 3 支笔的钱 = 18 元', 'x = {6}|③ 两边都除以 3', '3 × 6 = 18 ✓|④ 代回去检验。答：一支 6 元')}</div>
    <div class="law"><div class="t">负数</div><div class="f">表示相反意义的量；<em>0 既不是正数也不是负数</em>；数轴上右边的数总比左边的大</div>${eg('−3 ℃ 和 2 ℃，哪个更冷？', '−3 在 0 的左边|零下 3 ℃', '2 在 0 的右边|零上 2 ℃', '{−3 &lt; 2}|左边的数小，所以 −3 ℃ 更冷')}</div>
    <div class="warn">−5 &lt; −2：负号后面的数越大，这个负数反而越小</div>`,
  lesson: [
    { t: '用字母表示数', sub: 'a 可以是任何数',
      life: '你比妹妹大 3 岁：妹妹 5 岁时你 8 岁，妹妹 10 岁时你 13 岁……不管哪一年，都可以说“妹妹 a 岁时，我 a + 3 岁”。',
      html: `<p>字母可以表示任意的数，用字母能把数量关系和公式简明地写出来：长方形面积 S = ab，周长 C = 2(a + b)。</p>
        <div class="key"><b>书写规则：</b>数字和字母、字母和字母相乘，乘号可以写成“·”或省略：4 × a 写作 <b>4a</b>（数字写在前面），a × b 写作 <b>ab</b>；1 × a 写作 a。<br><b>a × a 写作 a²</b>，读作“a 的平方”。</div>
        <p><b>求式子的值：</b>把字母换成数，补回乘号再算。a = 3 时，2a + 1 = 2 × 3 + 1 = 7。</p>
        <div class="warn2">易错：a² 是 a × a，不是 2 × a。a = 3 时，a² = 9，2a = 6。</div>`,
      fig: () => sv(440, 200, rc(60, 40, 110, 110, 'f1') + dim(60, 150, 170, 150, 'a', 16) + tx(115, 102, 'a²', 't huge') + rc(240, 70, 160, 50, 'f2') + dim(240, 120, 400, 120, '2a', 16) + tx(320, 102, '2a', 't huge') + tx(220, 30, '正方形面积 a × a　　长 2a 的线段', 't sm'), 'a 的平方与 2a') },
    { t: '等式的性质', sub: '天平两边一起变', btn: ['bal', '用天平解方程'],
      life: '天平两边一样重时，两边同时放上（或拿走）一样重的东西，天平仍然平衡。',
      html: `<div class="key"><b>性质 1：</b>等式两边同时加上或减去同一个数，等式仍然成立。<br><b>性质 2：</b>等式两边同时乘或除以同一个不为 0 的数，等式仍然成立。</div>
        <p>含有未知数的<b>等式</b>叫<b>方程</b>。使方程左右两边相等的未知数的值叫<b>方程的解</b>；求方程的解的过程叫<b>解方程</b>。</p>
        <div class="warn2">方程一定是等式，但等式不一定是方程（比如 3 + 2 = 5 没有未知数）。</div>`,
      fig: () => sv(440, 220, balanceSVG(220, 60, 260, 0, load(1, 5), load(0, 12)) + tx(220, 210, 'x + 5 = 12：两边都拿走 5 个，还平衡', 't sm'), '天平表示方程') },
    { t: '解方程', sub: '倒着把 x “解放”出来',
      life: '猜数游戏：“我想的数加上 3.5 等于 10，我想的是几？”倒着想，就是把 3.5 减回去。',
      html: `<table><tr><th>方程</th><th>怎么做</th><th>解</th></tr><tr><td>x + 3.5 = 10</td><td>两边同时减 3.5</td><td>x = 6.5</td></tr><tr><td>x − 4 = 9</td><td>两边同时加 4</td><td>x = 13</td></tr><tr><td>3x = 18</td><td>两边同时除以 3</td><td>x = 6</td></tr><tr><td>4x − 3 = 21</td><td>先两边加 3，再两边除以 4</td><td>x = 6</td></tr></table>
        <div class="key"><b>检验：</b>把解代回原方程，看左右两边是否相等。4 × 6 − 3 = 21 ✓</div>`,
      fig: () => sv(440, 200, ['x', '× 4', '− 3', '21'].map((s, i) => rc(20 + i * 108, 50, 80, 50, i === 0 ? 'f2' : i === 3 ? 'f3' : 'f1', 12) + tx(60 + i * 108, 82, s, 't big')).join('') + arrow(102, 75, 126, 75) + arrow(210, 75, 234, 75) + arrow(318, 75, 342, 75) +
        arrow(342, 140, 102, 140, 'lnr', 'ahr') + tx(222, 170, '倒回去：21 先 + 3，再 ÷ 4', 't sm co'), '倒推解方程') },
    { t: '列方程解应用题', sub: '找等量关系',
      life: '买 3 本同样的笔记本和 1 支 6 元的笔，一共付了 27 元。笔记本多少钱一本？',
      html: `<div class="key">① <b>设</b>：设每本笔记本 x 元；<br>② <b>找等量关系</b>：笔记本的钱 + 笔的钱 = 总钱数；<br>③ <b>列方程</b>：3x + 6 = 27；<br>④ <b>解</b>：3x = 21，x = 7；<br>⑤ <b>检验、作答</b>：3 × 7 + 6 = 27 ✓，每本 7 元。</div>
        <div class="warn2">设未知数时要写单位；最后要写“答”。初一解应用题也是这几步。</div>`,
      fig: () => sv(440, 210, rc(110, 20, 220, 170, 'fbox', 8) + tx(220, 50, '购物小票', 't b') + tx(130, 86, '笔记本 × 3', 't', 'start') + tx(310, 86, '? 元', 't', 'end') + tx(130, 116, '笔 × 1', 't', 'start') + tx(310, 116, '6 元', 't', 'end') + ln(130, 132, 310, 132, 'dash') + tx(130, 162, '合计', 't b', 'start') + tx(310, 162, '27 元', 't b', 'end'), '购物小票') },
    { t: '负数和数轴', sub: '0 的左边还有数', btn: ['line', '在数轴上走一走'],
      life: '冬天天气预报说“哈尔滨 −15℃”，读作“零下 15 摄氏度”；电梯里的 −1 层是地下一层。',
      html: `<p>为了表示<b>相反意义的量</b>（零上与零下、收入与支出、高于海平面与低于海平面），我们用正数和负数：+5 读作“正五”，−5 读作“负五”。</p>
        <div class="key"><b>0 既不是正数，也不是负数</b>，它是正数和负数的分界。<br>规定了原点、正方向和单位长度的直线叫<b>数轴</b>。数轴上<b>右边的数总比左边的大</b>：负数 &lt; 0 &lt; 正数，−5 &lt; −2。</div>
        <div class="warn2">两个负数比大小：离 0 越远越小。−5 离 0 有 5 格，−2 只有 2 格，所以 −5 更小。</div>`,
      fig: () => { const { g, X } = numLine(10, 430, 100, -5, 5); return sv(440, 180, g + ci(X(-2), 100, 6, 'ptc') + tx(X(-2), 76, '−2', 't b co') + ci(X(-5), 100, 6, 'ptc') + tx(X(-5), 76, '−5', 't b co') + ci(X(3), 100, 6, 'ptb') + tx(X(3), 76, '3', 't b cy') + tx(220, 160, '越往右越大：−5 < −2 < 0 < 3', 't'), '数轴'); } },
  ],
  lab: {
    build(stack, side) {
      stack.innerHTML = `<div class="card labcard"><h3>① 天平解方程</h3><p class="sub2">橙色盒子里装着 x 克，青色小块每个 1 克。用下面的按钮对<b>两边同时</b>操作，让左边只剩一个 x。</p><div id="m6Bal"></div><div class="eqn" id="m6Eq"></div><ol class="steplog" id="m6Log"></ol></div>
        <div class="card labcard"><h3>② 数轴：正数和负数</h3><p class="sub2">改下面「数轴」里的数字，移动 A、B 两点，看谁大、相距多远。</p><div id="m6Line"></div><div class="eqn" id="m6LineEq"></div></div>`;
      side.innerHTML = `<div class="card-h"><h3>选一个方程</h3></div><div class="seg" id="m6Pre"></div>
        <div class="seg"><button class="btn" id="m6Sub">两边各拿走 1 克</button><button class="btn" id="m6Div">两边平均分，只留 1 份</button></div>
        <div class="seg"><button class="btn" id="m6Bad">只拿左边 1 克（试试会怎样）</button><button class="btn" id="m6Reset">重来</button></div><div class="sep"></div>
        <div class="card-h"><h3>数轴</h3></div>
        <div class="ctl"><label class="ctl-h" for="m6A"><span>A 点（青色）</span><b id="m6oA"></b></label><input type="number" class="numin" id="m6A" min="-10" max="10" value="-2"></div>
        <div class="ctl"><label class="ctl-h" for="m6B"><span>B 点（橙色）</span><b id="m6oB"></b></label><input type="number" class="numin" id="m6B" min="-10" max="10" value="3"></div>`;
      const PRE = [{ k: 1, a: 5, b: 12, x: 7 }, { k: 3, a: 0, b: 18, x: 6 }, { k: 2, a: 4, b: 16, x: 6 }, { k: 3, a: 2, b: 14, x: 4 }];
      let eq, st, wrong = false;
      const txt = s => `${s.k === 1 ? '' : s.k}x${s.a ? ` + ${s.a}` : ''} = ${s.b}`;
      $('#m6Pre').innerHTML = PRE.map((p, i) => `<button class="btn" data-i="${i}">${txt(p)}</button>`).join('');
      function draw() {
        const L = st.k * eq.x + st.a + (wrong ? -1 : 0), R = st.b, tilt = clamp((R - L) * .06, -.3, .3);
        $('#m6Bal').innerHTML = sv(440, 250, balanceSVG(220, 80, 280, tilt, load(st.k, st.a - (wrong ? 1 : 0)), load(0, st.b)), '天平', 'qsvg labsvg');
        const solved = st.k === 1 && st.a === 0;
        $('#m6Eq').innerHTML = wrong ? `<span class="c2">只动一边，天平就歪了！</span><small>等式两边必须做同样的操作。点“重来”或再试一次。</small>` : solved ? `x = <b class="c3">${st.b}</b> 🎉<small>检验：${txt(eq).replace(/x/, `×${eq.x}`).replace(/^×/, '').replace(/^(\d)×/, '$1 × ')}　→　左边 = ${eq.k * eq.x + eq.a}，右边 = ${eq.b} ✓</small>` : `${txt(st)}<small>左边还有 ${st.a ? `${st.a} 个砝码` : ''}${st.a && st.k > 1 ? '和' : ''}${st.k > 1 ? `${st.k} 个 x` : ''}，继续让左边只剩一个 x</small>`;
        $('#m6Sub').disabled = wrong || st.a === 0;
        $('#m6Div').disabled = wrong || st.a > 0 || st.k === 1;
        $('#m6Bad').disabled = wrong || st.a === 0;
      }
      const log = s => $('#m6Log').insertAdjacentHTML('beforeend', `<li>${s}</li>`);
      const pick = i => { eq = PRE[i]; st = { ...eq }; wrong = false; $('#m6Log').innerHTML = ''; $$('#m6Pre .btn').forEach(b => b.classList.toggle('on', +b.dataset.i === i)); draw(); };
      $$('#m6Pre .btn').forEach(b => b.addEventListener('click', () => pick(+b.dataset.i)));
      $('#m6Sub').onclick = () => { st.a--; st.b--; log(`两边同时减 1：<b>${txt(st)}</b>`); draw(); };
      $('#m6Div').onclick = () => { const k = st.k; st.b /= k; st.k = 1; log(`两边同时除以 ${k}：<b>${txt(st)}</b>`); draw(); };
      $('#m6Bad').onclick = () => { wrong = true; draw(); setTimeout(() => { if (!$('#m6Bal')) return; wrong = false; draw(); }, 1800); };
      $('#m6Reset').onclick = () => pick(PRE.indexOf(eq));
      pick(0);
      function line() {
        const a = +$('#m6A').value, b = +$('#m6B').value, { g, X } = numLine(10, 430, 80, -10, 10, { step: 1, every: 2 });
        $('#m6oA').textContent = sgn(a); $('#m6oB').textContent = sgn(b);
        $('#m6Line').innerHTML = sv(440, 130, g + ln(X(Math.min(a, b)), 60, X(Math.max(a, b)), 60, 'lng') + ci(X(a), 80, 7, 'ptb') + tx(X(a), a === b ? 44 : 50, 'A', 't b cy') + ci(X(b), 80, 7, 'ptc') + tx(X(b), a === b ? 30 : 50, 'B', 't b co'), '数轴', 'qsvg labsvg');
        const cmp = a > b ? '>' : a < b ? '<' : '=';
        $('#m6LineEq').innerHTML = `<span class="c1">${sgn(a)}</span> ${cmp} <span class="c2">${sgn(b)}</span><small>A、B 相距 ${Math.abs(a - b)} 个单位长度　｜　A ${a > 0 ? '是正数' : a < 0 ? '是负数' : '是 0，既不是正数也不是负数'}，B ${b > 0 ? '是正数' : b < 0 ? '是负数' : '是 0，既不是正数也不是负数'}</small>`;
      }
      ['#m6A', '#m6B'].forEach(s => $(s).addEventListener('input', line)); line();
      return { bal() { pick(0); $('#m6Bal').scrollIntoView({ behavior: 'smooth', block: 'center' }); }, line() { $('#m6A').value = -5; $('#m6B').value = -2; line(); $('#m6Line').scrollIntoView({ behavior: 'smooth', block: 'center' }); } };
    }
  },
  qs: [
    { id: 'm6q1', tag: '求式子的值', lv: 1,
      stem: '当 a = 3 时，式子 2a + a² 的值是（　）',
      opts: ['15', '12', '36', '18'], ans: 0,
      steps: ['2a 表示 2 × a，a² 表示 a × a（不是 2 × a）。', '把 a = 3 代入：2a = 2 × 3 = 6，a² = 3 × 3 = 9。', '2a + a² = 6 + 9 = 15。把 a² 当成 2a 会得到 12。'],
      hints: 1, formula: '代入求值：把字母换成数，补回省略的乘号再计算；a² = a × a',
      plain: '先把式子里省略的乘号补回去，再把 a 换成 3。注意 a² 是“两个 a 相乘”。',
      tip: '<b>写回乘号：</b>2a → 2 × a，a² → a × a，ab → a × b。代入之前先改写，最不容易错。',
      life: '正方形边长是 a，面积是 a × a，写成 a²；周长是 4 × a，写成 4a。边长 3 厘米时，面积是 9 平方厘米，可不是 6。',
      fig: () => sv(440, 200, rc(60, 30, 120, 120, 'f1') + dim(60, 150, 180, 150, 'a = 3', 16) + tx(120, 98, 'a²', 't huge') + rc(240, 30, 60, 120, 'f2') + rc(300, 30, 60, 120, 'f2') + tx(300, 98, '2a', 't huge'), 'a 的平方和 2a') },
    { id: 'm6q2', tag: '方程的意义', lv: 1,
      stem: '下面各式中，是<b>方程</b>的是（　）',
      opts: ['3x + 2 = 11', '3x + 2', '3 + 2 = 5', '3x + 2 > 11'], ans: 0,
      steps: ['方程要同时满足两个条件：① 是等式（有等号）；② 含有未知数。', '“3x + 2”只是一个式子，没有等号；“3 + 2 = 5”是等式，但没有未知数；“3x + 2 > 11”是不等式。'],
      hints: 0, formula: '方程 = 含有未知数的等式',
      plain: '检查两点：有没有“=”，有没有像 x 这样的未知数。两样都有才是方程。',
      tip: '<b>记住一句话：</b>方程一定是等式，等式不一定是方程。判断题、选择题都能用。',
      life: '天平两边放好、而且平衡了，才能说“左边 = 右边”。如果有一边装着一个不知道多重的盒子，这就成了一道“方程”。',
      fig: () => sv(440, 210, balanceSVG(220, 50, 240, 0, load(1, 3), load(0, 8)) + tx(220, 200, '平衡的天平上有一个未知的盒子', 't sm'), '天平') },
    { id: 'm6q3', tag: '解方程', lv: 2,
      stem: '方程 4x − 3 = 21 的解是（　）',
      opts: ['x = 6', 'x = 4.5', 'x = 24', 'x = 7'], ans: 0,
      steps: ['先把 4x 看成一个整体：4x − 3 = 21，两边同时加 3，得 4x = 24。', '两边同时除以 4：x = 6。', '检验：4 × 6 − 3 = 21 ✓。x = 4.5 是把“− 3”错当成“两边减 3”；x = 24 是忘了除以 4。'],
      hints: 1, formula: '等式两边同时加、减同一个数，或同时乘、除以同一个不为 0 的数，等式仍然成立',
      plain: '一步一步“拆”：先去掉“减 3”（用加 3 抵消），再去掉“乘 4”（用除以 4 抵消）。',
      tip: '<b>倒着做：</b>x 先乘 4、再减 3 得到 21；倒回去就是 21 先加 3、再除以 4。解完一定代回原方程检验。',
      life: '你有一些钱，花掉 3 元后还剩 21 元，原来有多少？要把花掉的加回来。本题再多一步：原来的钱是 4 份一样多的。',
      fig: () => sv(440, 160, ['x', '× 4', '− 3', '21'].map((s, i) => rc(20 + i * 108, 50, 80, 50, i === 0 ? 'f2' : i === 3 ? 'f3' : 'f1', 12) + tx(60 + i * 108, 82, s, 't big')).join('') + arrow(102, 75, 126, 75) + arrow(210, 75, 234, 75) + arrow(318, 75, 342, 75) + tx(220, 140, 'x 经过两步变成了 21', 't sm'), '数字机器') },
    { id: 'm6q4', tag: '列方程', lv: 2,
      stem: '买 3 本同样的笔记本和 1 支 6 元的笔，一共付了 27 元。设每本笔记本 x 元，下面方程正确的是（　）',
      opts: ['3x + 6 = 27', '3 + 6x = 27', '3x = 27 + 6', 'x + 6 = 27 × 3'], ans: 0,
      steps: ['每本 x 元，3 本就是 3x 元。', '等量关系：笔记本的钱 + 笔的钱 = 一共付的钱，所以方程是 3x + 6 = 27（解得 x = 7）。“3 + 6x”把笔记本和笔的数量弄反了；“3x = 27 + 6”应该是减 6。'],
      hints: 1, formula: '列方程的关键：找等量关系（总价 = 各部分的价钱之和）',
      plain: '先用 x 把每一部分的钱表示出来，再按“部分 + 部分 = 总数”连上等号。',
      tip: '<b>代入检验：</b>每本 7 元说得通吗？把一个你猜的价钱代入各个方程，看哪个方程两边相等、哪个说的是题目的意思。',
      life: '收银小票上：笔记本 3 本、笔 1 支，最后一行是“合计 27 元”。合计 = 每样东西的钱加起来。',
      fig: () => sv(440, 210, rc(110, 20, 220, 170, 'fbox', 8) + tx(220, 50, '购物小票', 't b') + tx(130, 86, '笔记本 × 3', 't', 'start') + tx(310, 86, '每本 x 元', 't', 'end') + tx(130, 116, '笔 × 1', 't', 'start') + tx(310, 116, '6 元', 't', 'end') + ln(130, 132, 310, 132, 'dash') + tx(130, 162, '合计', 't b', 'start') + tx(310, 162, '27 元', 't b', 'end'), '购物小票') },
    { id: 'm6q5', tag: '负数的应用', lv: 2,
      stem: '某天的最低气温是 −8℃，最高气温是 5℃。这天的温差是（　）',
      opts: ['13℃', '3℃', '−3℃', '−13℃'], ans: 0,
      steps: ['温差 = 最高气温 − 最低气温，表示“相差多少度”，一定是正的。', '从 −8℃ 升到 0℃ 升了 8℃，从 0℃ 升到 5℃ 又升了 5℃，一共 8 + 5 = 13（℃）。3℃ 是把 8 和 5 相减了。'],
      hints: 1, formula: '温差 = 最高气温 − 最低气温；在数轴上就是两点之间的距离',
      plain: '看温度计：从最低的刻度升到最高的刻度，一共升了多少格？',
      tip: '<b>以 0 为中转站：</b>一个零下、一个零上时，先算到 0 的距离，再加上从 0 往上的距离。',
      life: '温度计里的红色液柱从 −8 的刻度升到 5 的刻度。先升到 0，再从 0 往上升，一共升了多少格？',
      fig: () => { let g = rc(200, 20, 40, 160, 'fbox', 20) + ci(220, 180, 18, 'f2'); for (let v = -10; v <= 10; v += 2) { const y = 100 - v * 7; g += ln(240, y, 252, y, 'ax') + tx(258, y + 5, sgn(v), 't sm', 'start'); }
        return sv(440, 210, g + ci(160, 100 + 8 * 7, 6, 'ptb') + tx(150, 100 + 8 * 7 + 5, '最低 −8℃', 't sm cy', 'end') + ci(160, 100 - 5 * 7, 6, 'ptc') + tx(150, 100 - 5 * 7 + 5, '最高 5℃', 't sm co', 'end'), '温度计'); } },
    { id: 'm6q6', tag: '数轴', lv: 3,
      stem: '在数轴上，与表示 −2 的点相距 5 个单位长度的点表示的数是（　）',
      opts: ['3 或 −7', '3', '−7', '7 或 −3'], ans: 0,
      steps: ['“相距 5 个单位长度”可以在 −2 的右边，也可以在左边，要考虑两种情况。', '向右数 5 格：−2 → 3；向左数 5 格：−2 → −7。只写一个是漏了另一种情况。'],
      hints: 1, formula: '数轴上一点向右移动 n 个单位：加 n；向左移动 n 个单位：减 n',
      plain: '“相距”没说方向，左右两边都有可能。',
      tip: '<b>画数轴别偷懒：</b>在数轴上标出 −2，向右、向左各数 5 格。只写出一个答案是最常见的丢分点。',
      life: '你站在操场上，同学说他“离你 5 步远”。他一定在你右边吗？',
      fig: () => { const { g, X } = numLine(10, 430, 100, -8, 8); return sv(440, 170, g + ci(X(-2), 100, 7, 'ptc') + tx(X(-2), 74, '−2', 't b co') + tx(220, 154, '相距 5 个单位长度的点在哪里？', 't sm'), '数轴'); } },
  ]
});
})();

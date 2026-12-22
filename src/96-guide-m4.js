/* 应用题复用计算题的通分、乘除和约分步骤。图上每个 rect 都是一份。 */
function dailyStory(type, numbers) {
  const [a,b,c,d] = numbers, left = `[${a}/${b}]`, right = `[${c}/${d}]`;
  const steps = [];
  let title, story, answer, recap, fig, work, result;
  function verify(label, tpl, value, rule, how) {
    const board = '检查：' + tpl.replace('?a',value);
    steps.push({kind:'fill',skill:'检查',say:label,tpl,ans:{a:value},board,
      hints:[rule,how],why:rule + board + '。和题目对上了。',wrongFn:()=>how});
  }
  function ask(say, correct, first, second, hints, why, board, skill = '读题') {
    const rows = shuffle([[correct], first, second]);
    steps.push({ kind:'choice', skill, say, opts:rows.map(r => r[0]), ans:rows.findIndex(r => !r[1]),
      wrongBy:rows.map(r => r[1]), hints, why, board });
  }
  function number(say, tpl, a, hints, why, board, wrongFn) {
    steps.push({ kind:'fill', skill:'口算', say, tpl, ans:{a}, hints, why, board, wrongFn });
  }
  function bar(total, color, label) {
    let cells = '';
    const w = 460 / total, gap = Math.min(2, w/5);
    for (let i = 0; i < total; i++) cells += rc(10+i*w,6,w-gap,36,color(i),2);
    return sv(480,48,cells,label) + `<div>${label}</div>`;
  }
  const fraction = (n,m) => `[${n/gcd(n,m)}/${m/gcd(n,m)}]`;
  if (type === 'book' || type === 'whole') {
    const whole = type === 'whole', unit = a/b, read = unit*c, rest = a-read;
    const f = `[${c}/${b}]`, pages = whole ? read : a, parts = whole ? c : b, take = whole ? b : c;
    title = whole ? '已知部分求全部' : '看书';
    story = whole ? `婷菲看了 ${read} 页，正好是全书的 ${f}。这本书一共有多少页？` :
      `一本故事书有 ${a} 页。婷菲第一天看了全书的 ${f}。第一天看了多少页？还剩多少页？`;
    const expr = `${pages} ${whole ? '÷' : '×'} ${f}`;
    ask(whole ? '求全书有多少页，怎么列式？' : '求第一天看了多少页，怎么列式？', expr,
      [`${pages} ${whole ? '×' : '÷'} ${f}`,whole ? '已知的是一部分，求全书要反过来算。' : `全书 ${a} 页已经知道啦，求其中一部分用乘法。`],
      [`${pages} − ${f}`,`${pages} 是页数，${f} 说的是占全书的几分之几，不能直接减哦。`],
      [whole ? '知道的是全书，还是其中一部分？' : '我们要求的是全书的一部分。',`全书的页数乘 ${f} 就是看过的页数。`],
      whole ? `全书页数乘 ${f} 得到 ${read} 页。反过来，用 ${expr} 求全书页数。` :
        `求一个数的几分之几，用乘法。求 ${a} 的 ${f}，列式 ${expr}。`, (whole ? '全书' : '第一天') + '用 ' + expr, '算理');
    number(`${pages} 页对应 ${parts} 份，先算一份有多少页。`, `${pages} ÷ ${parts} ＝ ?a（页）`, unit,
      [whole ? '看过的页数正好是分子那么多份，平均分开。' : '全书平均分成分母那么多份。',`想一想，几乘 ${parts} 等于 ${pages}？`],
      `把 ${pages} 页平均分成 ${parts} 份。${pages} ÷ ${parts} ＝ ${unit}，每份 ${unit} 页。`,
      `一份是 ${pages} ÷ ${parts} ＝ ${unit}（页）`,
      v => v.a === pages*parts ? '这里是平均分，用除法。' : v.a === read ? `这是 ${c} 份的页数，我们先算一份。` : `把填的数乘 ${parts}，看看能不能得到 ${pages}。`);
    number(whole ? `全书有 ${b} 份，一共有多少页？` : `第一天看了其中 ${c} 份。`, `${unit} × ${take} ＝ ?a（页）`, unit*take,
      ['看看要取几份。',`把 ${take} 个 ${unit} 加起来。`],
      `一份是 ${unit} 页，要取 ${take} 份。${unit} × ${take} ＝ ${unit*take}，就是 ${unit*take} 页。`,
      `${take} 份是 ${unit} × ${take} ＝ ${unit*take}（页）`, () => `每份 ${unit} 页，要乘 ${take} 份哦。`);
    if (!whole) {
      number('再算还剩多少页。', `${a} − ${read} ＝ ?a（页）`, rest, ['从全书里去掉看过的页数。',`${a} 减去 ${read}，还剩多少？`],
        `全书 ${a} 页，已经看了 ${read} 页。${a} − ${read} ＝ ${rest}，还剩 ${rest} 页。`, `还剩 ${a} − ${read} ＝ ${rest}（页）`,
        () => `剩下的页数加上 ${read} 页，应该是 ${a} 页。`);
    }
    result = String(whole ? a : rest);
    work = [whole ? [expr, `${pages} × [${b}/${c}]`, `${a}（页）`] : [expr, `${read}（页）`]];
    if (!whole) work.push([`${a} − ${read}`,`${rest}（页）`]);
    if (whole) verify('把算出的全书页数放回去，能得到看过的页数吗？',`${a} × ${f} ＝ ?a（页）`,read,
      '全书的页数乘看过的几分之几，应该得到看过的页数。',`先把 ${a} 页平均分成 ${b} 份，再取 ${c} 份。`);
    else verify('把看过的和剩下的加起来，能回到全书的页数吗？',`${read} ＋ ${rest} ＝ ?a（页）`,a,
      '看过的和剩下的合起来就是整本书。',`算算 ${read} 和 ${rest} 的和，再对照题目的总页数。`);
    answer = whole ? `答：全书有 ${a} 页。` : `答：第一天看了 ${read} 页，还剩 ${rest} 页。`;
    recap = ['先找单位「1」','先算一份有多少页','再乘要取的份数'];
    fig = done => bar(b,i => i<c ? 'f2' : done ? 'f4' : 'f0',
      `已看 ${c}/${b}${done ? ` ＝ ${read} 页，剩 ${b-c}/${b} ＝ ${rest} 页，全书 ${a} 页` : ''}`);
  } else if (type === 'ribbon' || type === 'juice') {
    const ribbon = type === 'ribbon', m = lcm(b,d), x = a*m/b, y = c*m/d, n = ribbon ? x+y : x-y;
    const expr = `${left} ${ribbon ? '＋' : '−'} ${right}`;
    result = fraction(n,m);
    title = ribbon ? '彩带' : '喝果汁';
    if (ribbon) {
      story = `婷菲第一天做手工用了一根彩带的 ${left}，第二天用了这根彩带的 ${right}。两天<b>一共</b>用了这根彩带的几分之几？<b>还剩</b>几分之几？`;
      ask('先求一共用了多少，该怎么列式？',expr,
        [x>y ? `${left} − ${right}` : `${right} − ${left}`,'减法算的是两天相差多少，这里要合起来。'],
        [`${left} × ${right}`,'乘法算几分之几的几分之几，这里是把两天用的合起来。'],
        ['「一共」就是把两天用的合起来。','想想两堆糖合起来用什么法。'],
        `两天用的都是同一根彩带的一部分。合起来用加法，列式 ${expr}。`, `一共用了 ${expr}`,'算理');
    } else {
      story = `壶里原有 ${left} 升果汁，婷菲喝掉了 ${right} 升。壶里还剩多少升？`;
      ask('求还剩多少升，怎么列式？',expr,[`${left} ＋ ${right}`,'喝掉后果汁变少了，加法会让它变多。'],
        [`${right} − ${left}`,'先写原有的量，再减去喝掉的量。'],['喝掉以后，壶里的果汁变多还是变少？','从原有的量中去掉喝掉的量。'],
        `原来有 ${left} 升。喝掉 ${right} 升要做减法，列式 ${expr}。`,`还剩 ${expr}（升）`);
    }
    steps.push(...dailyCalculation(ribbon ? 'add' : 'sub', numbers).steps.slice(1));
    const u = n/gcd(n,m), v = m/gcd(n,m), rest = fraction(m-n,m);
    if (ribbon) number('最后求还剩几分之几，整根彩带就是「1」。', `1 − ${result} ＝ [?a/${v}]`, v-u,
      ['整根彩带也可以写成分子分母相同的分数。',`[${v}/${v}] − ${result}，算 ${v} − ${u}。`],
      `整根彩带是 1 ＝ [${v}/${v}]。去掉 ${u} 份，${v} − ${u} ＝ ${v-u}，还剩 ${rest}。`,
      `还剩 1 − ${result} ＝ [${v}/${v}] − ${result} ＝ ${rest}`, () => `整根有 ${v} 份，1 ＝ [${v}/${v}]，再去掉 ${u} 份。`);
    const chain = [expr,`[${x}/${m}] ${ribbon ? '＋' : '−'} [${y}/${m}]`,`[${n}/${m}]`];
    if (n!==u) chain.push(result);
    if (!ribbon) chain[chain.length-1] += '（升）';
    work = [chain];
    if (ribbon) {
      work.push([`1 − ${result}`,`[${v}/${v}] − ${result}`,rest]);
      verify('用掉的和剩下的合起来，是一整根吗？',`${result} ＋ ${rest} ＝ ?a`,1,
        '用掉的和剩下的应该正好拼成整根。',`分母都是 ${v}，先把两个分子加起来，再写成整数。`);
    } else verify('把喝掉的加回去，能得到原来的量吗？',`${result} ＋ ${right} ＝ [?a/${b}]（升）`,a,
      '剩下的加上喝掉的就是原来的量。',`先通分到 ${m}，相加后再写成分母是 ${b} 的分数。`);
    answer = ribbon ? `答：两天一共用了这根彩带的 ${result}，还剩 ${rest}。` : `答：还剩 ${result} 升。`;
    recap = ['先看清楚问的是什么','分母不同，先通分成一样大的小块',ribbon ? `整个的「1」可以写成 [${v}/${v}]` : '从原有的量里减去喝掉的量'];
    fig = stage => {
      const done = stage === true;
      if (!stage) {
        if (ribbon) return sv(480,48,rc(10,6,460*a/b,36,'f2',2) + rc(10+460*a/b,6,460*c/d,36,'f1',2) +
          rc(10+460*n/m,6,460*(m-n)/m,36,'f0',2),'两天用的彩带') + `<div>第一天 ${a}/${b}，第二天 ${c}/${d}</div>`;
        return bar(b,i => i<a ? 'f2' : 'f0',`原有 ${a}/${b} 升`) +
          bar(d,i => i<c ? 'f1' : 'f0',`喝掉 ${c}/${d} 升`);
      }
      return ribbon ? bar(m,i => i<x ? 'f2' : i<n ? 'f1' : done ? 'f4' : 'f0',
      `第一天 ${a}/${b}，第二天 ${c}/${d}${done ? `，共用 ${u}/${v}，还剩 ${v-u}/${v}` : ''}`) :
      bar(m,i => i<y ? 'f1' : i<x ? 'f2' : 'f0',`整条是 1 升，前 ${x} 格里喝掉 ${y} 格${done ? `，还剩 ${u}/${v} 升` : ''}`);
    };
  } else {
    const cups = type === 'cups', expr = `${left} ${cups ? '÷' : '×'} ${right}`;
    title = cups ? '装果汁' : '分蛋糕';
    story = cups ? `把 ${left} 升果汁分装，每杯装 ${right} 升，正好装满几杯？` :
      `盘里还剩一块蛋糕的 ${left}，婷菲又吃了剩下部分的 ${right}。这次吃了整块蛋糕的几分之几？`;
    ask(cups ? '求杯数，怎样列式？' : '求这次吃的部分，怎样列式？',expr,
      [`${left} ${cups ? '×' : '÷'} ${right}`,cups ? '求杯数要看总量里有几个每杯的量。' : '这里求的是剩下部分中的一部分，用乘法。'],
      [`${left} ${cups ? '−' : '＋'} ${right}`,cups ? '减去一杯只能算出还剩多少升。' : '一个是整块蛋糕的几分之几，一个是剩下部分的几分之几，不能直接加。'],
      cups ? ['想想每杯装多少升。','总量里有几个每杯的量，就能装几杯。'] : ['看清「剩下部分的」这几个字。','求一个数的几分之几，用什么法？'],
      cups ? `杯数乘每杯的量等于总量。总量除以每杯的量，列式 ${expr}。` :
        `剩下的是整块的 ${left}。再取其中的 ${right}，列式 ${expr}。`, (cups ? '杯数用 ' : '这次吃了 ') + expr);
    steps.push(...dailyCalculation(cups ? 'div' : 'mul',numbers).steps);
    const m = lcm(b,d), count = a*d/(b*c);
    const n = a*(cups ? d : c), den = b*(cups ? c : d);
    result = cups ? String(count) : fraction(n,den);
    const chain = [expr];
    if (cups) chain.push(`${left} × [${d}/${c}]`);
    if (gcd(n,den)>1) chain.push(`[${n}/${den}]`);
    chain.push(result + (cups ? '（杯）' : ''));
    work = [chain];
    if (cups) verify('把杯数放回去，一共有多少升？',`${count} × ${right} ＝ [?a/${b}]（升）`,a,
      '杯数乘每杯的量应该得到总量。',`先算 ${count} × ${c}，再把分数写成分母为 ${b} 的形式。`);
    else verify('这次吃的量占原来剩下的几分之几？',`${result} ÷ ${left} ＝ [?a/${d}]`,c,
      '用这次吃的量除以原来剩下的量。',`先乘 [${b}/${a}]，再把结果约成最简分数。`);
    answer = cups ? `答：正好装满 ${count} 杯。` : `答：这次吃了整块的 ${fraction(a*c,b*d)}。`;
    recap = cups ? ['看清总量和每杯的量','总量除以每杯的量','除以分数就是乘它的倒数'] :
      ['看清每个分数说的是谁的几分之几','求一个数的几分之几，用乘法','能约分就约到最简'];
    fig = stage => {
      if (!stage) return cups ? bar(b,i => i<a ? 'f2' : 'f0',`一共 ${a}/${b} 升`) +
        bar(d,i => i<c ? 'f1' : 'f0',`每杯 ${c}/${d} 升`) :
        bar(b,i => i<a ? 'f2' : 'f0',`原来还剩整块的 ${a}/${b}`);
      return cups ? bar(m,i => i>=a*m/b ? 'f0' : Math.floor(i/(c*m/d))%2 ? 'f1' : 'f2',
      `整条是 1 升，每 ${c*m/d} 格装一杯，空白表示没有果汁${stage === true ? `，装满 ${count} 杯` : ''}`) :
      bar(b*d,i => i<a*c ? 'f1' : i<a*d ? 'f2' : 'f0',`整条是整块蛋糕，前 ${a*d} 格是剩下的，其中前 ${a*c} 格是这次吃的${stage === true ? '，占整块的 '+fraction(a*c,b*d).slice(1,-1) : ''}`);
    };
  }
  // 原文分成两个条件和问题，保持原顺序，两个问号归在一起。
  const [,first,second,last] = story.match(/^(.+?[，。])(.+?[，。])(.+)$/);
  const share = ['book','whole','cake'].includes(type);
  const question = share ? '点出原文里说「谁的几分之几」的那半句。' : '点出原文里要我们回答的问题。';
  const clues = {
    book:['这里告诉你总页数。','这一句是问题。再找找说看了全书几分之几的那句。','看的是全书的一部分。','把全书看成单位「1」。'],
    whole:['这里只说看了多少页。','这一句是问题。再找找说这些页占全书几分之几的那句。','看过的页数对应全书的一部分。','全书的页数才是单位「1」。'],
    cake:['这里说的是原来剩下多少。再找找说这次吃了多少的那句。','这一句是问题。再找找说这次吃了多少的那句。','这次吃的是剩下部分中的一部分。','第二个分数把剩下部分看作单位「1」。'],
    cups:['这里说的是总量。','这里说的是一杯的量。','问号前面问的是几杯。','要找的是杯数。'],
    juice:['这里说的是原来的量。','这里说的是喝掉的量。','喝掉的量已经知道了。','要找的是还剩多少升。'],
    ribbon:['这里只说第一天用了多少。','这里只说第二天用了多少。','第一个问号问一共用了多少。','第二个问号问还剩多少。']
  }[type];
  const target = share ? 1 : 2;
  steps.unshift({kind:'choice',skill:'读题',original:true,say:type==='cake' ? '点出说「这次吃了谁的几分之几」的那半句。' : question,
    opts:[first,second,last],ans:target,wrongBy:share ? [clues[0],null,clues[1]] : [clues[0],clues[1],null],
    hints:share ? ['找分数前面的「的」。','看看「的」前面说的是谁。'] : ['找找问号。','问题里要找的量还不知道。'],
    why:clues[2]+clues[3],board:share ? second : last});
  const caution = (['book','whole','cups','juice'].includes(type) ? '别忘写单位。' : '这道题求的是几分之几，后面不写单位。') +
    (['ribbon','juice','cake'].includes(type) ? '分数要约到最简。' : '') + '最后写答句。';
  return { title, story, steps, answer, recap, fig, work, caution, result };
}

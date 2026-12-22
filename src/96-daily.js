/* 分数练习。每种题型的数组顺序固定，存档只保存索引。 */
function dailyBank() {
  const bank = { same:[], reduce:[], add:[], sub:[], mul:[], div:[], ribbon:[], book:[], juice:[], cake:[], cups:[], whole:[] };
  const fractions = [];
  for (let b = 2; b <= 24; b++) for (let a = 1; a < b; a++) {
    const g = gcd(a,b);
    if (b <= 10 && g === 1) fractions.push([a,b]);
    if (b >= 4 && g >= 2 && g <= 6 && b/g <= 12) bank.reduce.push([a,b]);
    if (b >= 5 && b <= 12) for (let c = 1; c < b; c++) {
      if (a+c < b && gcd(a+c,b) === 1) bank.same.push([a,b,c,b]);
      if (a > c && gcd(a-c,b) === 1) bank.same.push([a,b,c,b,'−']);
    }
  }
  for (const [a,b] of fractions) {
    for (let pages = 40; pages <= 240; pages += 10) {
      if (pages % b === 0 && a > 1) bank.book.push([pages,b,a]);   // 只占 1 份的题，「先算一份」这步没有意义
    }
    for (const [c,d] of fractions) {
      const pair = [a,b,c,d];
      if (b !== d && lcm(b,d) <= 30) {
        if (a*d + c*b < b*d) bank.add.push(pair);
        if (a*d > c*b) bank.sub.push(pair);
      }
      if (b > 9 || d > 9) continue;
      if (a*c <= 60 && b*d <= 60) bank.mul.push(pair);
      if (a*d <= 60 && b*c <= 60) {
        bank.div.push(pair);
        if ((a*d) % (b*c) === 0) bank.cups.push(pair);
      }
    }
  }
  bank.ribbon = bank.add;
  bank.juice = bank.sub;
  bank.cake = bank.mul;
  bank.whole = bank.book;
  return bank;
}
const DAILY = {
  m4: { bank:dailyBank(), easy:['same','reduce'], normal:['add','sub','mul','div'],
    stories:['ribbon','book','juice','cake','cups','whole'], build:dailyFraction }
};
const dailySkills = ['算理','公分母','通分','约分','倒数','口算','读题','选方法','检查'];

function dailyCompare(a, b, c, d) {
  const [x, y] = a * d > c * b ? [a, b] : [c, d], n = a + c, m = b + d;
  if (n * y >= x * m) return '分母不一样，先把每份变得一样大。';
  const bar = (p, q) => `<b>${p}/${q}</b><span><i style="width:${100 * p / q}%"></i></span>`;
  return `<span class="dailyBars">${bar(x, y)}${bar(n, m)}</span>[${n}/${m}] 比 [${x}/${y}] 还小。加了一块，怎么反而变少了？所以不能这样加。`;
}

// 每个阶段可以有多个小步骤。热身只选一次方法。
function dailyChoice(skill,say,options,hints,why,board) {
  const rows = shuffle(options);
  return { kind:'choice', skill, say, opts:rows.map(r => r[0]), ans:rows.indexOf(options[0]),
    wrongBy:rows.map(r => r[1]), hints, why, board };
}
function dailyFraction(type,numbers) {
  const [a,b,c,d,sign] = numbers, story = DAILY.m4.stories.includes(type);
  const p = story ? dailyStory(type,numbers) : dailyCalculation(type,numbers);
  const {steps,title} = p, warm = type === 'same' || type === 'reduce';
  const sub = type === 'sub' || !!sign, verb = sub ? '减' : '加';
  const reasons = {
    same:`分母相同的${verb}法，就想到只${verb}分子，分母不变`,
    reduce:'要约成最简分数，就想到上下同除以最大公因数',
    add:'分母不同的加法，就想到先通分', sub:'分母不同的减法，就想到先通分',
    mul:'两个分数相乘，就想到分子相乘、分母相乘',
    div:'除以分数，就想到乘这个分数的倒数',
    ribbon:'两天一共用多少，就想到先用加法合起来，再从整根里减去用掉的',
    juice:'喝掉后还剩多少，就想到用原有的减去喝掉的',
    book:'求全书的几分之几是多少页，就想到用乘法',
    whole:'已知几分之几是多少，求全部，就想到用除法',
    cake:'求剩下部分的几分之几，就想到用乘法',
    cups:'每杯装这么多，求能装几杯，就想到用除法'
  };
  const cue = '看到' + reasons[type] + '。';
  if (!story) {
    const reduce = type === 'reduce', times = type === 'mul', divide = type === 'div';
    const action = times ? '求积' : divide ? '求商' : sub ? '求差' : '求和';
    if (warm || times || divide) {
      const method = reduce ? '上下同除以最大公因数' : times ? '分子相乘，分母相乘' :
        divide ? '乘后一个分数的倒数' : `分母不变，分子相${verb}`;
      const options = [[method], [reduce ? '只把分子变小' : '分子分母分别相加',reduce ? '分数的大小也要保持不变。' : '分母表示分了几份，不能这样相加。'],
        [reduce ? '上下同减一个数' : divide ? '颠倒前一个分数再乘' : times ? '分母不动，只乘分子' : '分子相乘，分母相乘',
          reduce ? '同时减一个数会改变这个真分数的大小。' : divide ? '看看谁在除号后面。' : times ? '取其中的一部分，每份也要变小。' : '再看看运算符号，是乘号吗？']];
      steps.unshift(dailyChoice('选方法',warm ? `看清题目，${reduce ? '约成最简分数' : action}要怎么做？` : `${title}，用哪种方法？`,
        options,[reduce ? '分数的大小能改变吗？' : '先看看运算符号。',reduce ? '找找上下都能除尽的数。' : '再看看两个分母。'],
        (reduce ? '分数的大小要保持不变。' : `这道题要${action}。`) + cue,method));
    }
    if (!warm) {
      const symbol = times ? '×' : divide ? '÷' : sub ? '−' : '＋';
      const signs = { '＋':'求和','−':'求差','×':'求积','÷':'求商' };
      steps.unshift(dailyChoice('读题',`${title}，这道题要你做什么？`,
        [[action],...Object.keys(signs).filter(x=>x!==symbol).slice(0,2).map(x=>[signs[x],`那要看见「${x}」。再看看中间的符号。`])],
        ['找两个分数中间的符号。','想想它读作加、减、乘还是除。'],`中间是「${symbol}」。这道题要${action}。`,`看「${symbol}」，要${action}。`));
    }
    const n = reduce ? a : times ? a*c : divide ? a*d : a*d+(sub ? -b*c : b*c);
    const m = reduce ? b : times ? b*d : divide ? b*c : b*d;
    const g = gcd(n,m), u = n/g, v = m/g, result = v===1 ? String(u) : `[${u}/${v}]`;
    const equations = steps.filter(s => s.kind==='fill' && ['口算','约分'].includes(s.skill) && s.board.includes('＝'));
    const chain = [title.replace('约分　','')];
    for (const s of equations) for (const term of s.board.split(' ＝ ')) if (chain.at(-1)!==term) chain.push(term);
    p.work = [chain];
    p.caution = (divide ? '别颠倒前一个分数。' : '') + (steps.some(s=>s.skill==='约分') ?
      (times || divide ? '别忘了约分，也可以先约分再乘，数会小一些。' : '别忘了约分。') : times || divide ? '分母也要相乘。' :
        type === 'same' ? `分母不变，只${verb}分子。` : `先通分，再${verb}分子，分母不${verb}。`);
    if (reduce) {
      steps.push(dailyChoice('检查',`${result} 的上下还有大于 1 的公因数吗？`,
        [['没有，已经最简'],['有，还能约分','找一个能把上下都除尽、又大于 1 的数试试。'],['只看分母就行','还得看这个数能否整除分子。']],
        ['看看上下都能除以哪些数。','从小的数开始找因数。'],`${u} 和 ${v} 只有公因数 1。不能再约分了。`,`检查：${result} 已经最简。`));
    } else if (times || divide) {
      const direction = times ? '小' : '大', relation = times ? '＜' : '＞';
      steps.push(dailyChoice('检查',`${title} ＝ ${result}，结果和 [${a}/${b}] 比应该怎样？`,
        [[`变${direction}`],['不变','乘或除以 1 才会不变。'],[times?'变大':'变小',times?'取其中的一部分，会比原来多吗？':'换成乘倒数，看看乘的数比 1 大还是小。']],
        ['看看后一个数跟 1 比怎样。',times?'取其中的一部分。':'想想除数的倒数。'],
        `[${c}/${d}] 大于 0、小于 1。正数${times?'乘':'除以'}这样的数会变${direction}。`,`检查：${result} ${relation} [${a}/${b}]。`));
    } else {
      const pos = Math.sign(2*u-v), choices = ['小于 [1/2]','等于 [1/2]','大于 [1/2]，小于 1'];
      const compare = `${2*u} ${['＜','＝','＞'][pos+1]} ${v}`;
      steps.push(dailyChoice('检查',`${title} ＝ ${result}，结果在什么位置？`,
        [[choices[pos+1]],...choices.filter((_,i)=>i!==pos+1).map(x=>[x,'把分子加倍，和分母比一比。'])],
        ['先看分子有没有到分母的一半。','把分子加倍再比较。'],
        `${u} 小于 ${v}，结果小于 1。分子加倍后，${compare}，所以${choices[pos+1]}。`,`检查：${result} ${choices[pos+1]}。`));
    }
    p.result = result;
  }
  const method = steps[warm ? 0 : 1];
  method.skill = '选方法';
  method.cue = cue;
  steps.forEach((s,i) => {
    s.phase = s===method ? 2 : i===0 ? 1 : i===steps.length-1 ? 4 : 3;
    s.type = type;
    s.numbers = numbers;
    s.warm = warm;
    s.result = p.result;
  });
  return p;
}

function dailyCalculation(type, numbers) {
  const [a,b,c,d,sign] = numbers, sub = type === 'sub' || sign === '−';
  const op = sub ? '−' : '＋', verb = sub ? '减' : '加';
  const steps = [], left = `[${a}/${b}]`, right = `[${c}/${d}]`;
  const title = type === 'reduce' ? `约分　${left}` : `${left} ${type === 'div' ? '÷' : type === 'mul' ? '×' : op} ${right}`;
  function fill(skill, say, tpl, ans, hints, why, board, wrongFn) {
    const step = { kind: 'fill', skill, say, tpl, ans, hints, why, board, wrongFn };
    steps.push(step);
    return step;
  }
  function choice(skill, say, options, hints, why, board) {
    steps.push(dailyChoice(skill,say,options,hints,why,board));
  }
  function simplify(n, m) {
    const g = gcd(n, m);
    if (g === 1) return;
    const x = n / g, y = m / g, f = `[${n}/${m}]`, result = y === 1 ? x : `[${x}/${y}]`;
    fill('约分', type === 'reduce' ? `上下同时除以 ${g}：` : `${f} 还能约分：`,
      `${f} ＝ ${y === 1 ? '?a' : '[?a/?b]'}`, y === 1 ? { a:x } : { a:x, b:y },
      ['上下最大能同时除以几？', `都除以 ${g}。`],
      `上面 ${n} ÷ ${g} ＝ ${x}。下面 ${m} ÷ ${g} ＝ ${y}。所以 ${f} ＝ ${result}。`, `${f} ＝ ${result}`, ({ a:u, b:v }) => {
        if (y === 1) return `分母约成了 1，只要算出 ${n} ÷ ${m} 就行了。`;
        if (u > 0 && v > 0 && u * m === v * n) return '对了一半！还能再约一次。';
        if ((u === n) !== (v === m)) return '上面和下面要一起除，分数大小才不变。';
        return '分子和分母要除以同一个公因数。';
      });
  }

  if (type === 'same') {
    const n = sub ? a-c : a+c;
    fill('口算', `分母一样，每份一样大。只把分子相${verb}：`, `${title} ＝ [?a/?b]`, { a:n, b },
      [`${a} 份${verb} ${c} 份，${sub ? '还剩' : '一共'}几份？`, `分母还是 ${b}，分子是 ${a} ${op} ${c}。`],
      `每份还是 [1/${b}]，分母不变。${a} ${op} ${c} ＝ ${n}，所以是 [${n}/${b}]。`, `${title} ＝ [${n}/${b}]`,
      v => v.b === b+d || (sub && v.b === 0) ? { skill:'算理', message:`每份的大小没变，还是 ${b} 份里的一份，所以分母不用${v.b ? '加' : '减'}。` } : '');
  } else if (type === 'reduce') {
    const g = gcd(a, b), factors = Array.from({ length:a }, (_, i) => i + 1).filter(i => a % i === 0);
    fill('约分', `${a} 和 ${b}，最大能同时除以几？`, '最大能同时除以 ?a', { a:g },
      [`从小的数 ${a} 开始试：它自己行吗？不行再试小一点的。`, `${a} 的因数有 ${factors.join('、')}，哪个最大的也能整除 ${b}？`],
      `${a} 的因数有 ${factors.join('、')}。其中能整除 ${b} 的有 ${factors.filter(i => b%i===0).join('、')}。最大公因数是 ${g}。`, `${a} 和 ${b} 的最大公因数是 ${g}。`, ({ a:n }) => {
        if (!(n > 0 && Number.isSafeInteger(n))) return;
        if (a % n === 0 && b % n === 0) return '能除，不过还有更大的。';
        return `${a % n ? a : b} 除以 ${n} 除不尽，换一个试试。`;
      });
    simplify(a, b);
  } else if (type === 'add' || sub) {
    const m = lcm(b, d), big = Math.max(b, d), small = Math.min(b, d);
    const p = m / b, q = m / d, x = a * p, y = c * q, n = sub ? x-y : x+y;
    const distractor = b > d && a > c && a-c < b-d && (a-c)*m !== n*(b-d) ?
      `上减上、下减下，得 [${a-c}/${b-d}]` : '把分母换成同一个数，两个分子都照抄';
    choice('算理', `${title}，第一步该怎么做？`, [
      ['先把分母变成一样的'],
      sub ? [distractor, '每份大小不同，不能直接减。分母变几倍，分子也要变几倍。'] : [`上加上、下加下，得 [${a+c}/${b+d}]`, dailyCompare(a, b, c, d)],
      sub ? ['只减分子，保留左边的分母', '两边每份的大小不一样，先通分才能相减。'] : ['分子不动，只把分母加起来', '分母不一样，每份的大小就不一样，不能直接合在一起。']
    ], ['两个分数里，每一份一样大吗？', sub ? '先让每一份一样大，再看少了几份。' : '先让每一份一样大，再数一共有几份。'],
    `两个分母不同，每份大小不同。先通分，每份一样大了才能${verb}。`, '先把分母变成一样的。');
    const multiples = Array.from({ length:m / big - 1 }, (_, i) => big * (i + 1));
    fill('公分母', `${b} 和 ${d} 的最小公倍数是几？`, '最小公倍数是 ?a', { a:m },
      ['先数大的那个数的倍数。', m === big ? `${big} 是不是 ${small} 的倍数？` : multiples.length === 1 ? `${big} 不是 ${small} 的倍数。再往后数 ${big} 的倍数，下一个行不行？` :
        `${multiples.join('、')}……哪个最先也是 ${small} 的倍数？`],
      m === big ? `先看大的数 ${big}。${big} ÷ ${small} ＝ ${big/small}，正好除尽。所以最小公倍数就是 ${big}。` :
      `从大数的倍数开始数，${multiples.concat(m).join('、')}。${m} ÷ ${small} ＝ ${m/small}，所以最小公倍数是 ${m}。`,
      `${b} 和 ${d} 的最小公倍数是 ${m}。`, ({ a:v }) => {
        if (v < big) return `公倍数不会比 ${big} 小，因为它得是 ${big} 的倍数。`;
        if (!(v > 0 && Number.isSafeInteger(v))) return;
        if (v === b+d) return `那是 ${b} ＋ ${d}。我们要找既是 ${b} 的倍数、又是 ${d} 的倍数的数。`;
        if (v % m === 0) return `${v} 也能用，不过还有更小的，算起来更省事。`;
        if (v % b === 0 || v % d === 0) return `${v} 是 ${v % b ? d : b} 的倍数，但不是 ${v % b ? b : d} 的倍数，再往后找。`;
      });
    const change = (f,t,side) => t === 1 ? `${f} 的分母已经是 ${m}，不用变。` : `${side}上下乘 ${t}。`;
    const times = change(left,p,'左边') + change(right,q,'右边');
    const pair = (f, u) => `<span class="dailyPair">${f} ＝ [${u}/${m}]</span>`;
    const scale = fill('通分', `把两个分数都变成分母是 ${m} 的：`, `${pair(left, '?a')} ${pair(right, '?b')}`, { a:x, b:y },
      [`${p > 1 ? b : d} 乘几等于 ${m}？分子也乘几。`, times],
      (p === 1 ? change(left,p) : `${b} 乘 ${p} 得 ${m}，左边分子也乘 ${p}，${a} × ${p} ＝ ${x}。`) +
      (q === 1 ? change(right,q) : `${d} 乘 ${q} 得 ${m}，右边分子也乘 ${q}，${c} × ${q} ＝ ${y}。`) + `所以 ${left} ＝ [${x}/${m}]，${right} ＝ [${y}/${m}]。`,
      `${left} ＝ [${x}/${m}]　${right} ＝ [${y}/${m}]`, v => {
        if (v.a === y && v.b === x) return `两个数填反了。${times}`;
        const t = p > 1 && v.a === a ? p : q > 1 && v.b === c ? q : 0;
        if (t) return `分母乘了 ${t}，分子也要乘 ${t}，分数大小才不变。`;
        return v.a !== x ? (p === 1 ? change(left,p) : `左边的分子要算 ${a} × ${p}。`) :
          (q === 1 ? change(right,q) : `右边的分子要算 ${c} × ${q}。`);
      });
    // 左边已经填对时，提示只讲右边那一格
    scale.hintFor = v => v.a !== x ? scale.hints[0] : q === 1 ? change(right,q) : `右边的 ${d} 乘几等于 ${m}？分子也乘几。`;
    const sum = `[${x}/${m}] ${op} [${y}/${m}]`;
    fill('口算', `分母一样了，只${verb}分子：`, `${sum} ＝ [?a/${m}]`, { a:n },
      ['看看两个分数上面的数。', `算一算 ${x} ${op} ${y}。`],
      `每一份都是 [1/${m}]，分母不变。${x} ${op} ${y} ＝ ${n}，得到 [${n}/${m}]。`, `${sum} ＝ [${n}/${m}]`,
      v => v.a === m || v.a === 2*m ? `分母 ${m} 不用动，空里填的是分子，算 ${x} ${op} ${y}。` :
        sub && v.a === x+y ? `这是两份合起来的数，还剩多少要用 ${x} − ${y}。` : '');
    simplify(n, m);
  } else {
    const div = type === 'div', u = div ? d : c, v = div ? c : d;
    const product = `${left} × [${u}/${v}]`, n = a*u, m = b*v, g = gcd(n, m);
    if (div) {
      const options = [[product], [`${left} × ${right}`, '除号变成了乘号，后面的数也要上下颠倒。'],
        a*d === b*c ? [`[${b}/${a}] × [${d}/${c}]`, '只颠倒后面的数，前面的照抄不动。'] :
        [`[${b}/${a}] × ${right}`, '颠倒的是后面的数，前面的照抄不动。']];
      choice('倒数', `${title} 要变成哪个乘法？`, options, ['前面不变，除号变乘号。', '后面的数上下颠倒。'],
        `前面的 ${left} 照抄，除号改成乘号。除以 ${right}，就是乘它的倒数 [${d}/${c}]。`, `${title} ＝ ${product}`);
    }
    const top = `${a} × ${u}`, bottom = `${b} × ${v}`;
    const step = fill('口算', div ? '按乘法算，分子乘分子，分母乘分母：' : '分子乘分子，分母乘分母：', `${product} ＝ [?a/?b]`, { a:n, b:m },
      [`分子：${top}。`, `分母：${bottom}。`], `分子 ${top} ＝ ${n}。分母 ${bottom} ＝ ${m}。`,
      `${product} ＝ [${n}/${m}]`, val => {
        if (val.a === a+u && val.b === b+v) return { skill:'算理', message:`这是加法的样子。乘号要用乘的：${top}，${bottom}。` };
        if ((val.a === n) !== (val.b === m)) return `差一步，再算一遍 ${val.a === n ? bottom : top}。`;
        return `分子要算 ${top}，分母要算 ${bottom}。`;
      });
    if (g > 1) step.shortcut = ans => ans.a === n/g && ans.b === m/g ?
      { ans, board:`${product} ＝ ${m === g ? n/g : `[${n/g}/${m/g}]`}` } : null;
    simplify(n, m);
  }
  return { title, steps };
}

/* 用本地日历日期比较，求助的第二天起才算到期。 */
function dailyDate() {
  const d = new Date();
  return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
}
const dailyCache = {};
function dailyLoad(id, config) {
  if (dailyCache[id]) return dailyCache[id];
  const { bank, easy, stories } = config;
  const typeOK = t => typeof t === 'string' && Object.hasOwn(bank,t);
  const numOK = (t,i) => typeOK(t) && Number.isInteger(i) && !!bank[t][i];
  const valid = (rows,test) => Array.isArray(rows) && rows.every(test);
  const record = r => dailySkills.includes(r?.skill) && typeof r.ok === 'boolean';
  const mapOK = obj => obj && Object.getPrototypeOf(obj) === Object.prototype;
  const fresh = { version:3, troubles:{}, pending:{}, draws:{}, history:[], recent:[], taught:[] };
  try {
    const s = JSON.parse(lsGet('daily-' + id, 'null'));
    if (s && mapOK(s.pending) && Object.entries(s.pending).every(([t,d]) => typeOK(t) && Number.isInteger(d)) &&
        valid(s.history,record) && s.history.length <= 30 && valid(s.recent,typeOK) && s.recent.length <= 30) {
      // 旧题库的索引含义不同，只沿用技能和重练记录。
      Object.assign(fresh, { pending:s.pending, history:s.history, recent:s.recent });
      if (Number.isInteger(s.day) && valid(s.group,q => numOK(q?.type,q.index) && typeof q.review === 'boolean') &&
          s.group.length === 3 && easy.includes(s.group[0].type) && stories.includes(s.group[2].type) &&
          valid(s.done,rows => valid(rows,record) && rows.length && rows.length <= 8) && s.done.length <= 3 &&
          valid(s.help,x => x === null || dailySkills.includes(x)) && s.help.length <= 8 &&
          valid(s.taught,Number.isInteger) && mapOK(s.draws) &&
          Object.entries(s.draws).every(([t,list]) => typeOK(t) && valid(list,i => numOK(t,i)) && list.length <= 12)) {
        if (s.version!==3) {
          const current = s.group[s.done.length]?.type;
          // 旧版接着做时，求助记录跟随原来那一步。
          const shift = k => current==='book' || current==='whole' || current==='ribbon' ? k :
            ['mul','div'].includes(current) ? k+2 : k+1;
          if (s.help.length) s.help = Array(shift(0)).fill(null).concat(s.help);
          s.taught = s.taught.map(shift);
          s.version = 3;
        }
        if (!mapOK(s.troubles) || !Object.entries(s.troubles).every(([name,num]) =>
          /^[\u3400-\u9fff、]{1,32}$/.test(name) && Number.isSafeInteger(num) && num>0)) s.troubles = {};
        return dailyCache[id] = s;
      }
    }
  } catch (e) { /* 存储不可用时在内存里继续 */ }
  return dailyCache[id] = fresh;
}
function dailyPick(s,config,type) {
  const rows = config.bank[type], recent = s.draws[type] || [];
  const choices = rows.map((_,i) => i).filter(i => !recent.includes(i));
  const index = choices.length ? choices[Math.floor(Math.random()*choices.length)] : recent[0];
  return { type, index, review:s.pending[type] < dailyDate() };
}
function dailyGroup(s,config) {
  const { easy, normal, stories } = config, day = dailyDate();
  const due = Object.keys(s.pending).filter(t => s.pending[t] < day).sort((a,b) => s.pending[a]-s.pending[b]);
  const rotate = (pool,except) => {
    const choices = pool.filter(t => t !== except);
    return choices.sort((a,b) => s.recent.lastIndexOf(a)-s.recent.lastIndexOf(b))[0];
  };
  const second = due[0] || rotate(normal);
  const first = shuffle(easy.filter(t => t !== second))[0], third = rotate(stories,second);
  s.group = [first,second,third].map(t => dailyPick(s,config,t));
  Object.assign(s,{ day, done:[], help:[], taught:[] });
}

function dailyStats(records) {
  return dailySkills.map(skill => {
    const rows = records.filter(r => r.skill === skill), n = rows.length, k = rows.filter(r => r.ok).length;
    return { skill, n, k, rate:n ? k/n : 0 };
  });
}
function dailySummary(s) {
  const rows = s.done.flat(), n = rows.length, k = rows.filter(r => r.ok).length;
  const best = dailyStats(rows).filter(x => x.k).sort((a,b) => b.rate - a.rate || b.n - a.n)[0];
  const stats = dailyStats(s.history), enough = stats.filter(x => x.n >= 3);
  const top = Object.entries(s.troubles || {}).sort((a,b)=>b[1]-a[1]).slice(0,3);
  const arithmetic = enough.some(x => x.skill === '口算' && x.rate < .6) &&
    enough.every(x => x.skill === '口算' || x.rate >= .8);
  return `<div class="gstep dailyEnd" role="status" aria-live="polite">
    <strong>今天的 3 道，都做出来啦！</strong>
    <div>一共 ${n} 步，${k * 2 < n ? '全部走完了，很不容易。' : `自己做对 ${k} 步。`}</div>
    <div class="dailySkills">${dailyStats(rows).filter(x=>['读题','选方法','检查'].includes(x.skill) && x.n)
      .map(x=>`<span>${x.skill} ${x.k}/${x.n}</span>`).join('')}</div>
    ${best ? `<b>今天最稳的是：${best.skill}</b>` : ''}
    ${Object.keys(s.pending).length ? '<div>有一种题明天换个数字再见一次。</div>' : ''}
    <button class="btn dailyAgain">再来 3 道新的 🔄</button></div>
    <details class="dailyFamily"><summary>给家长看</summary>
    <div>最近 30 次记录　一次做对 / 总数</div>
    ${!enough.length ? '<p>再做几次就能看出来了。</p>' : enough.map(({ skill, k, n, rate }) => `<div class="dailyStat"><span>${skill}：${
      rate >= .8 ? '会了' : rate < .6 ? '常卡住，陪她做这一步' : '快稳了'}</span><b>${k} / ${n}</b></div>`).join('')}
    ${top.length ? '<p>最常说：'+top.map(([name,num])=>name+'（'+num+' 次）').join('、')+'</p>' : ''}
    ${arithmetic ? '<p>步骤都对，是算数出错，可以每天练几道口算。</p>' : ''}
    <p>记录只存在这台设备的浏览器里。</p></details>`;
}

const dailyPhases = ['① 看清问什么','② 想用哪招','③ 一步步算','④ 回头查'];
function dailyBoard(lines=[]) {
  return `<div class="gboard"><div class="dailyPath">${dailyPhases.map(t=>`<span>${t}</span>`).join('')}</div>
    <div><b>我的解题过程</b><ol>${lines.map(line=>`<li>${guideFormat(line)}</li>`).join('')}</ol></div></div>`;
}
function dailyExam(p) {
  return `<section class="dailyExam"><b>考试这样写</b>${p.work.map(chain=>`<div class="dailyEquation">
    ${chain.map((term,j)=>`<span>${j?'＝':''}</span><span>${guideFormat(term)}</span>`).join('')}</div>`).join('')}
    ${p.answer ? `<div class="ganswer">${guideFormat(p.answer)}</div>` : ''}
    <small>容易丢分的地方　${p.caution}</small></section>`;
}
// 收工前只认方法，随时可以跳过，不影响当天进度。
function dailyMatch(main,type,finish) {
  const bank = {
    ribbon:['两段绳子分别长 [1/2] 米、[1/3] 米，接起来多长？','加法','把两段合起来'],
    juice:['有 [3/4] 升牛奶，喝了 [1/3] 升，还剩多少？','减法','从原来的量里去掉喝掉的'],
    book:['一本书 60 页，读了全书的 [2/5]，读了多少页？','乘法','求一个数的几分之几'],
    whole:['读了 20 页，正好是全书的 [1/3]，全书几页？','除法','已知部分求全部'],
    cups:['有 [3/4] 升水，每杯装 [1/4] 升，能装几杯？','除法','看总量里有几个每杯的量'],
    cake:['剩下半块饼，吃了剩下的 [1/3]，吃了整块的几分之几？','乘法','取剩下部分的几分之几']
  };
  const matches = [bank[type] || bank.ribbon];
  for (const row of shuffle(Object.values(bank))) {
    if (!matches.some(m=>m[1]===row[1])) matches.push(row);
    if (matches.length===3) break;
  }
  const prompts = shuffle(matches);
  main.innerHTML = `<div class="gstep dailyMatch"><strong>同类题认一认</strong><div>只选方法，不用计算。</div>
    ${prompts.map(([text],i)=>`<div class="dailyMini">${i+1}. ${guideFormat(text)}
      <div class="row">${['加法','减法','乘法','除法'].map(v=>`<button class="btn">${v}</button>`).join('')}</div>
      <div role="status"></div></div>`).join('')}
    <button class="btn dailyFinish">跳过，收工啦！</button></div>`;
  const done = $('.dailyFinish',main);
  done.onclick = finish;
  $$('.dailyMini',main).forEach((box,i)=>{
    const [,method,reason] = prompts[i];
    $$('button',box).forEach(b=>b.onclick=()=>{
      $$('button',box).forEach(o=>{o.disabled=true; o.classList.toggle('primary',o.textContent===method);});
      $('[role=status]',box).textContent = (b.textContent===method?'选对啦！':'想一想，')+reason+'，用'+method+'。';
      if (!$('.dailyMini button:enabled',main)) done.textContent='收工啦！';
    });
  });
  main.scrollIntoView({block:'start',behavior:'instant'});
}

let dailyDispose;
function renderDaily(id) {
  dailyDispose?.();
  dailyDispose = null;
  const box = $('#dailyBox'), config = DAILY[id];
  if (!config) { box.replaceChildren(); return; }
  const s = dailyLoad(id, config);
  const save = () => lsSet('daily-' + id, JSON.stringify(s));
  box.innerHTML = `<details class="card guidecard daily">
    <summary class="lesson-h"><span class="lesson-tt"><b>✍️ 手把手教做题</b><small>3 道题，从简单到难。不会就点小灯泡 💡，我教你。</small></span></summary>
    <div class="gmain"><div class="dailyLevels" aria-live="polite"></div><div class="dailyReview" hidden></div><div class="dailyWork"></div></div></details>`;
  const card = $('.daily',box), main = $('.dailyWork',card), reviewBox = $('.dailyReview',card);
  const levels = $('.dailyLevels',card), labels = ['① 热身','② 加把劲','③ 小挑战'];
  const problem = ({type,index}) => config.build(type,config.bank[type][index]);
  let timer, guide;
  dailyDispose = () => { clearTimeout(timer); guide?.dispose(); card.ontoggle = null; };
  function drawLevels(unlock = false) {
    const i = s.done.length;
    levels.innerHTML = labels.map((label,j) => `<button class="btn ${unlock && j===i ? 'dailyUnlock' : ''}"
      ${j>i ? `disabled aria-label="${label}，做完上一道就打开"` : j===i ? 'aria-current="step"' : ''}>
      ${label}${j>i ? ' 🔒' : j<i ? ' ✓' : ''}</button>`).join('');
    $$('button',levels).forEach((btn,j) => btn.onclick = () => {
      if (j > i) return;
      if (j === i) {
        if ($('.dailyOpen',main)) openQuestion();
        else resume();
        return;
      }
      const q = s.group[j], p = problem(q);
      const lines = p.steps.map(step => step.board);
      if (q.shortcut === true) {
        const h = p.steps.findIndex(step => step.shortcut);
        if (h >= 0) {
          const ans = p.steps[h+1].ans;
          lines.splice(h,2,p.steps[h].shortcut({a:ans.a,b:ans.b || 1}).board);
        }
      }
      main.hidden = true;
      reviewBox.hidden = false;
      guide?.reset();
      reviewBox.innerHTML = `<b>${labels[j]} · ${guideFormat(p.title)}</b>
        ${p.story ? `<div class="gstory">${guideFormat(p.story)}<div class="gfig">${p.fig(true)}</div></div>` : ''}
        ${dailyBoard(lines)}${dailyExam(p)}
        <button class="btn primary">返回练习</button>`;
      $('button',reviewBox).onclick = resume;
    });
  }
  function resume() {
    reviewBox.replaceChildren();
    reviewBox.hidden = true;
    main.hidden = false;
    guide?.reset();
  }
  function openQuestion() {
    show();
    levels.scrollIntoView({block:'start',behavior:'instant'});
  }
  function show() {
    guide?.dispose();
    guide = null;
    resume();
    drawLevels();
    const i = s.done.length;
    if (i === 3) {
      main.innerHTML = dailySummary(s);
      $('.dailyAgain',main).onclick = () => { dailyGroup(s,config); openQuestion(); };
      return;
    }
    const q = s.group[i], { type,index,review } = q, p = problem(q), { steps } = p;
    const recent = s.draws[type] || [];
    s.draws[type] = recent.filter(v => v !== index).concat(index).slice(-12);
    save();
    main.innerHTML = `<div class="dailyProgress" aria-live="polite">
      <b>第 ${i+1} 题 / 共 3 题</b><strong>${guideFormat(p.title)}</strong>
      <button class="btn dailySwap">🔄 换一道</button></div><div class="dailyConfirm" hidden></div>
      ${p.story ? `<div class="gstory dailyStory"><div class="dailyText" hidden></div><div class="gfig">${p.fig(false)}</div></div>` : ''}
      ${dailyBoard()}<div class="gstep"></div>`;
    const swap = $('.dailySwap',main), confirm = $('.dailyConfirm',main);
    function change() {
      const pool = [config.easy,config.normal,config.stories][i];
      const types = pool.filter(t => !s.group.some((r,j) => j !== i && r.type === t));
      s.group[i] = dailyPick(s,config,shuffle(types)[0]);
      s.help = [];
      s.taught = [];
      openQuestion();
    }
    swap.onclick = () => {
      if (!$('.gboard li',main)) return change();
      confirm.hidden = false;
      confirm.innerHTML = '<b>换一道的话，这道写的会擦掉，换吗？</b><button class="btn">接着做</button><button class="btn primary">换一道</button>';
      const [cancel,yes] = $$('button',confirm);
      cancel.onclick = () => { confirm.hidden = true; confirm.replaceChildren(); };
      yes.onclick = change;
    };
    guide = runGuideSteps(main,steps,{
      trouble(name) {
        s.troubles[name] = (s.troubles[name] || 0)+1;
        save();
      },
      progress(step) {
        if (p.fig && (step.skill === '通分' || (['cups','cake'].includes(type) && step.skill === '口算')))
          $('.gfig',main).innerHTML = p.fig('grid');
      },
      assist(k,skill,taught) {
        if (!s.help[k] || skill !== steps[k].skill) s.help[k] = skill;
        if (taught && !s.taught.includes(k)) s.taught.push(k);
        s.pending[type] = s.day;
        save();
      },
      complete(n,shortcut) {
        swap.remove();
        confirm.remove();
        if (shortcut) q.shortcut = true;
        const skipped = shortcut ? steps.findIndex(step=>step.shortcut)+1 : -1;
        const records = steps.map((step,j) => ({ skill:s.help[j] || step.skill, ok:!s.help[j] }));
        if (skipped>0 && !s.help[skipped]) records.splice(skipped,1);
        const k = records.filter(r => r.ok).length;
        const learned = s.taught.some(j => records.some((r,h) => h>j && r.ok && r.skill === steps[j]?.skill));
        if (review && k === records.length) delete s.pending[type];
        s.done.push(records);
        s.history = s.history.concat(records).slice(-30);
        s.recent = s.recent.concat(type).slice(-30);
        s.help = [];
        s.taught = [];
        save();
        drawLevels(true);
        const message = k < records.length ? `${records.length} 步里自己做对了 ${k} 步。卡住的那步，现在你也会了。` :
          review ? '上次卡住的这种题，这次过了！🎉' : '一步都没卡，漂亮！';
        const fb = $('.gfb',main);
        if (!fb.classList.contains('reveal')) fb.replaceChildren();
        fb.insertAdjacentHTML('beforeend',`<div>${message}${learned ? '刚教的这步，你马上就用对了！' : ''}</div>`);
        if (p.fig) $('.gfig',main).innerHTML = p.fig(true);
        $('.gactions',main).insertAdjacentHTML('beforebegin',dailyExam(p) + (p.recap ?
          `<ol class="grecap">${p.recap.map(t => `<li>${guideFormat(t)}</li>`).join('')}</ol>` : ''));
        const next = $('.gnext',main);
        next.classList.add('dailyOpen');
        next.textContent = i<2 ? `打开第 ${i+2} 道 →` : '同类题认一认 →';
        next.onclick = i<2 ? openQuestion : () => {
          guide.dispose();
          guide = null;
          dailyMatch(main,type,openQuestion);
        };
      }
    });
  }
  function checkDay() {
    if (!card.isConnected) return;
    if (s.day !== dailyDate()) { dailyGroup(s,config); show(); }
    else if (!main.firstChild) show();
    guide?.reset();
    clearTimeout(timer);
    const now = new Date(), midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()+1);
    timer = setTimeout(checkDay,midnight-now+50);
  }
  card.ontoggle = checkDay;
  checkDay();
}

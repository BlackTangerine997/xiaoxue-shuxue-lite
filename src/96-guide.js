// 题库提供可信 HTML。先排分数，再只在填空模板中替换空位。
function guideFormat(html, template = false) {
  const parts = template ? /\[(-?\d+|\?\w+)\/(-?\d+|\?\w+)\]([，。？、」]?)/g : /\[(-?\d+|□)\/(-?\d+)\]([，。？、」]?)/g;
  const body = html.replace(parts, (_, a, b, end) => end ? `<span class="nobr">${fr(a, b)}${end}</span>` : fr(a, b));
  if (!template) return body;
  let num = 0;
  return body.replace(/\?(\w+)/g, (_, key) =>
    `<input class="gin" name="${key}" aria-label="第 ${++num} 个空" inputmode="none" maxlength="4" autocomplete="off">`);
}
const guideFocus = el => el.focus({ preventScroll: true });

function guideDigits(value) {
  return value.replace(/[０-９]/g,d => String.fromCharCode(d.charCodeAt(0)-0xfee0)).replace(/\D/g,'').slice(0,4);
}

// 只登记可统计的困难名称，带题目数字的按钮共用同一个名称。
function dailyHelp(s) {
  const {type,skill,numbers:[a,b,c,d,sign]} = s;
  const items = [];
  const item = (name,first,second,label=name) => items.push({name,label,first,second});
  // 每条讲法都要把话说完：先说道理，不拿反问当讲解。数字用汉字，免得和本题的数混在一起。
  const story = {
    ribbon:['两天各用掉一段。先把两段合起来，再看整根还剩多少。','把彩带想成一整条，两天用的是其中两段，拼在一起就是一共用的。',['第一天','第二天'],'加法','把两段合起来'],
    juice:['壶里先有一些，喝掉一些，求剩下的。','从原来的果汁里，把喝掉的那部分拿走，留下的就是答案。',['喝掉','剩下'],'减法','从原来的里面拿走一部分'],
    cake:['盘里只剩一部分蛋糕，这次吃的是剩下部分的几分之几。','先画出剩下的蛋糕，再把剩下的平均分，取这次吃的那几份。',['这次吃的','没吃的'],'乘法','求剩下部分的几分之几'],
    cups:['知道一共有多少，也知道每杯装多少，求能装几杯。','每杯装同样多，看总量里有几个这样的一杯。',['一杯','其余的量'],'除法','看总量里有几个这样的一袋'],
    book:['知道全书的页数，先求看过的那部分，再求剩下的。','把全书平均分成几份，看过的占其中几份，先算一份有多少页。',['已看','未看'],'乘法','求一个数的几分之几'],
    whole:['知道看过的页数，也知道它占全书的几分之几，求全书。','看过的页数正好是其中几份，先算一份，再算全部的份数。',['已看','未看'],'除法','知道其中一部分，求整个']
  }[type];
  const sub = type==='sub' || type==='juice' || !!sign || s.tpl?.startsWith('1 −');
  const div = type==='div' || type==='cups';
  const times = type==='mul' || type==='cake';
  let kind;
  if (skill==='读题' || skill==='选方法') {
    kind = story ? (skill==='读题' ? 'read' : 'method') : type==='reduce' ? 'reduceMethod' :
      skill==='读题' ? 'symbol' : type==='same' ? 'sameMethod' : div ? 'divideMethod' : times ? 'timesMethod' : 'commonMethod';
    if (story) {
      item('题目看不懂',story[0],story[1]);
      item('不知道谁是一整份',type==='cake' ? '看「剩下部分的几分之几」，「的」前面是剩下部分，这里就把剩下的当成一整份。' :
        ['juice','cups'].includes(type) ? '这道题的分数后面带着「升」，说的是真实的量，图上一整条就是一升。' :
        '看「的」前面是谁，谁就是一整份，也叫单位「一」。',
        ['juice','cups'].includes(type) ? '分数后面有单位，就是有多少。分数后面没有单位，才是占谁的几分之几。' :
        '比如「全班的一半是女生」，「的」前面是全班，全班就是一整份。');
      item('不知道用加减还是乘除','合起来，用加法。拿走一些求剩下，用减法。求一个数的几分之几，用乘法。',
        '看里面有几个，或者平均分，用除法。知道了其中的几分之几、要求整个，也用除法。');
    } else if (type==='reduce') {
      item('不明白什么叫约分','约分就是把上下的数变小，分数的大小不变。','一块饼的四分之二，和它的二分之一一样大，只是切的块数不同。');
      item('不知道要找什么数','找一个能把上下两个数都除尽的数，越大越好。','先列出分子的因数，从大到小试，第一个也能把分母除尽的就是它。');
    } else {
      const sym = div ? '÷' : times ? '×' : sub ? '−' : '＋';
      item('不知道先看哪里',`先看两个分数中间的「${sym}」，它告诉我们要算什么。`,'加号算出来叫和，减号叫差，乘号叫积，除号叫商。');
      item('不知道用哪条规则',div ? '除以一个分数，换成乘法来算最方便。' :
        times ? '乘法是取其中的一部分。先切几份，每份再切几小份，小份的总数是乘出来的。' :
        type==='same' ? '分母一样，说明每一小份一样大，可以直接数一共有几份。' : '分母不一样，说明每一小份大小不同，还不能直接数。',
        div ? '一块饼，每人分半块，够两个人。所以除以二分之一，和乘二一样。' :
        times ? '半块饼的三分之一：先切成两份，每份再切成三小份，整块就有六小份，取其中一小份。' :
        type==='same' ? '像数苹果，两个苹果和三个苹果能直接数，因为都是苹果。' : '像一角和一元的硬币，不能只数有几个，要先换成同一种钱。');
    }
  } else if (skill==='公分母') {
    kind = 'lcm';
    item('不知道为什么要找一样的分母','分母一样，每份才一样大，才能放在一起数。','像一角和一元的硬币，先换成同一种钱，再数有多少。');
    item('不知道怎么找公倍数',`从 ${Math.max(b,d)} 开始，一个一个往后数它的倍数。`,`每数到一个，就试试能不能被 ${Math.min(b,d)} 除尽。第一个能除尽的就是。`,`不知道怎么找 ${b} 和 ${d} 的公倍数`);
    item('不确定是不是最小的','从大的那个数本身开始，按顺序数它的倍数，第一个也能被另一个数除尽的，就是最小的。','把两个数的倍数各写一行，第一个两行都有的数，就是最小公倍数。');
  } else if (skill==='通分') {
    kind = 'scale';
    item('不知道分子要乘几','用新分母除以原来的分母，得几，分子就乘几。','先看分母乘了几，分子也乘几。分母没变的，分子照抄。');
    item('忘了分子为什么也要乘','每一块又切成几小块，拿到的块数也会变成几倍，这样大小才不变。','半块饼切成两小块，还是那么多，只是从一块变成了两小块。');
  } else if (skill==='约分' || skill==='检查' && type==='reduce') {
    kind = skill==='检查' ? 'coprime' : s.tpl.includes('最大') ? 'gcd' : 'simplify';
    item('不知道除以几','先试较小的那个数，看它能不能把两个数都除尽。不行再试它别的因数。','把较小那个数的因数从大到小列出来，第一个也能把另一个数除尽的就是。');
    item('不知道约完了没有','用二、三、五、七去试，上下都能除尽，就还能约。','上下除了一，再没有别的数能把它们都除尽，就约完了。');
  } else if (skill==='倒数') {
    kind = 'flip';
    item('不知道哪个数要颠倒','颠倒的是除号后面的那个数，前面的数照抄。','先给除号后面的数画个圈，只把圈里的上下对调。');
    item('不懂为什么除法变乘法','一块饼，每人分半块，够两个人。所以除以二分之一，和乘二一样。','被除数和除数同时乘同一个数（零除外），商不变。都乘除数的倒数，除数就变成一，只剩下乘法。');
  } else if (skill==='检查') {
    kind = story ? ({juice:'restore',ribbon:'join',cake:'ratio',cups:'pack',book:'restorePages',whole:'part'})[type] :
      times ? 'smaller' : div ? 'larger' : 'half';
    item('不知道拿什么来比',story ? s.hints[0] : times || div ? '和前面那个分数比。先看后面的分数，它比一小。' : '和二分之一比。把分子乘二，再和分母比大小。',
      story ? '把算出来的答案当成已知，倒着算一遍，应该回到题目里的数。' : times ? '取一个数的一部分，会比原来的数少。' : div ? '除以比一小的数，等于乘一个比一大的数。' : '分子乘二后，比分母小就不到一半，一样大就是一半，比分母大就超过一半。');
    item('不知道怎样才算对上了',story ? '倒着算出来的数，和题目里给的数一样，就对上了。' : '先想结果应该在哪个范围，算出来的落在里面，就对上了。',story ? '如果对不上，就回到前面一步一步找。' : '如果不在这个范围，说明中间哪一步要再看看。');
  } else if (times || div || s.tpl.includes('×')) {
    kind = times || div ? 'product' : 'groups';
    item('这道乘法口诀想不起来','先算少一组是多少，再加上一组。','也可以先算多一组，再减去一组。');
    if (kind==='product') item('不知道上面算什么、下面算什么','分子乘分子，写在上面。','分母乘分母，写在下面。');
    else item('不知道要取几份',type==='whole' ? '求全书，就要取分母那么多份。' : '求看过的，就取分子那么多份。','每份的页数一样多，取几份就乘几。');
  } else if (s.tpl.includes('÷')) {
    kind = 'unit';
    item('不知道要除以几',type==='whole' ? '已知的页数占分子那么多份，就除以分子。' : '全书平均分成分母那么多份，就除以分母。','看图，已知的页数占几格，就除以几。');
    item('除法算不出来','倒着想，几乘份数，正好等于被除的页数。','先用整十数试，差多少再接着分。');
  } else {
    kind = type==='book' ? 'rest' : sub ? 'minus' : 'plus';
    item('分不清加还是减',sub ? '中间是减号，从前面的数里去掉后面的数。' : '中间是加号，把两个数合起来。',
      sub ? '有五块糖，吃掉两块，剩三块，用的就是减法。' : '有三块糖，又来两块，一共五块，用的就是加法。');
    if (type==='book') item('减不明白','先减整十，再减个位。','算完把减掉的数加回去，等于原来的数就对了。');
    else item('不知道分母怎么办',s.tpl.startsWith('1 −') ? '一整根可以写成分子和分母一样的分数，分母跟后面的分数一样。' : '每一份的大小没变，分母照抄，不加也不减。','分母说的是每份有多大，分子说的是有几份。现在变的只是份数。');
  }
  const [example,trial] = dailyExamples(kind,s,story);
  return {kind,items,example,trial,strip:story?.[2]};
}

// 小例子和跟练用不同的数。例子展示思路，跟练只需点一次。
function dailyExamples(kind,s,story) {
  const out = [], [,b,,d,sign] = s.numbers, sub = s.type==='sub'||sign;
  const forbidden = new Set([s.result,s.kind==='fill' ? Object.values(s.ans).join('/') : s.opts[s.ans]]);
  function sample(i) {
    const j = i+1, k = 2*i, f = `[1/${i}]`, h = `[1/${j}]`;
    const q = (ask,answer,other,note) => ({base:i,ask,answer:String(answer),other:String(other),note});
    const symbol = s.type==='mul' ? '×' : s.type==='div' ? '÷' : sub ? '−' : '＋';
    switch (kind) {
      case 'read': return q(`一本书有 ${i*j} 页，读了全书的 ${h}。读了几页？${s.ans===1?'哪一句说了读了谁的几分之几？':'哪一句是要回答的问题？'}`,s.ans===1?`读了全书的 ${h}`:'读了几页？',`一本书有 ${i*j} 页`,s.ans===1?'「的」前面是全书':'这一句带问号');
      case 'method': return q(`${({ribbon:`昨天用 ${i} 米，今天用 ${j} 米，求共用多少`,cups:`一共 ${i*j} 颗糖，每袋 ${j} 颗，求袋数`,book:`一本书 ${i*j} 页，求全书的 ${f}`,whole:`全书的 ${f} 有 ${j} 页，求整本页数`,juice:`有 ${j} 升，喝掉 ${i} 升，求剩下多少`,cake:`剩下 ${j} 块，又吃掉其中的 ${h}，求吃了几块`})[s.type]}，用什么法？`,
        story[3],story[3]==='加法'?'减法':'加法',story[4]);
      case 'symbol': return q(`${f} ${symbol} ${h}，求什么？`,({'×':'积','÷':'商','＋':'和','−':'差'})[symbol],symbol==='×'?'商':'积',`中间的符号是「${symbol}」`);
      case 'reduceMethod': return q(`约分 [${i}/${k}]，上下怎么变？`,'同除一个公因数','同减一个数','这样分数的大小才不变');
      case 'sameMethod': return q(`[2/${i+3}] ${symbol} [1/${i+3}]，分母怎么办？`,'照抄','两个分母相加','每一份的大小没变');
      case 'commonMethod': return q(`${f} ${symbol} ${h}，先做什么？`,'换成一样大的小份','直接算分子','分母不同，每一份大小不一样');
      case 'divideMethod': return q(`${f} ÷ ${h}，要换成乘几？`,j,h,'后面的分数上下颠倒');
      case 'timesMethod': return q(`${f} × ${h}，分母怎么算？`,`${i} × ${j}`,`${i} ＋ ${j}`,'每一份又切成了更小的份');
      case 'lcm': return q(`${i} 和 ${j} 的最小公倍数是几？`,i*j,2*i*j,`数 ${j} 的倍数，${Array.from({length:i},(_,x)=>(x+1)*j).join('、')}，最后这个也是 ${i} 的倍数`);
      case 'scale': return q(`${f} ＝ [□/${i*j}]，□ 填几？`,j,1,`分母 ${i} × ${j} ＝ ${i*j}，分子也要乘 ${j}`);
      case 'gcd': return q(`${i} 和 ${i*j} 最大能同时除以几？`,i,1,`${i*j} ÷ ${i} ＝ ${j}，小的那个数自己就行`);
      case 'simplify': return q(`[${i}/${i*j}] 约到最简是多少？`,h,f,`上下都除以 ${i}`);
      case 'coprime': return q(`[${i}/${k}] 还能约分吗？`,'能','不能',`上下都能被 ${i} 整除`);
      case 'flip': return q(`${f} ÷ ${h} ＝ ${f} × □，□ 填几？`,j,h,`${h} 的倒数是 ${j}`);
      case 'product': return q(`[${i}/${j}] × [${i}/${j}] 的分子怎么算？`,`${i} × ${i}`,`${i} ＋ ${i}`,`分子乘分子。口诀忘了，就先算 ${i} × ${i-1} ＝ ${i*(i-1)}，再加一个 ${i}`);
      case 'groups': return q(`每份 ${i} 页，${j} 份有多少页？`,i*j,i+j,`先算 ${i} × ${i} ＝ ${i*i}，再加 ${i}`);
      case 'unit': return q(`${i*j} 页分成 ${j} 份，一份几页？`,i,j,`${i} × ${j} ＝ ${i*j}`);
      case 'rest': return q(`${i+10} 页看了 5 页，还剩几页？`,i+5,i+6,`从 ${i+10} 减去 5`);
      case 'plus': return q(`[1/${k}] ＋ [${i}/${k}] ＝ [□/${k}]，□ 填几？`,j,k,`一份和 ${i} 份合在一起`);
      case 'minus': return q(`[${i}/${k}] − [1/${k}] ＝ [□/${k}]，□ 填几？`,i-1,i+1,`从 ${i} 份里拿走一份`);
      case 'half': return q(`[${i}/${k+1}] 和一半比呢？`,'不到一半','超过一半',`${i} × 2 ＝ ${k}，还不到 ${k+1}`);
      case 'smaller': return q(`${f} × ${h} 和 ${f} 比呢？`,'更小','更大','只取了其中的一部分');
      case 'larger': return q(`${f} ÷ ${h} 和 ${f} 比呢？`,'更大','更小',`相当于乘 ${j}`);
      case 'restore': return q(`剩 [1/${k+1}] 升，喝了 [1/${k+1}] 升，原来有多少升？`,`[2/${k+1}]`,`[1/${k+1}]`,'把喝掉的加回去');
      case 'join': return q(`用去 ${h}，剩 [${i}/${j}]，合起来是几份？`,j,i,`一份加 ${i} 份正好是一整条`);
      case 'ratio': return q(`吃了整块的 [1/${i*j}]，是原有 ${f} 的几分之几？`,h,f,`[1/${i*j}] ÷ ${f} ＝ [${i}/${i*j}]`);
      case 'pack': return q(`${i} 杯，每杯 ${h} 升，共几升？`,`[${i}/${j}]`,h,'杯数乘每杯的量');
      case 'restorePages': return q(`读了 ${i} 页，还剩 ${j} 页，全书几页？`,i+j,j,'把两部分合起来');
      case 'part': return q(`全书 ${i*j} 页，读了 ${h}，读了几页？`,i,j,`平均分成 ${j} 份，取一份`);
    }
  }
  for (let i=2; i<=9 && out.length<2; i++) {
    const row = sample(i);
    if (kind==='product' && i===2) continue; // 2×2 和 2＋2 数值相同
    const text = row.ask + row.note + row.answer;
    if (s.result.startsWith('[') && text.includes(s.result)) continue;
    if (s.kind==='fill') {
      const values = Object.values(s.ans);
      if (values.length===1 && (row.note.includes('＝ '+values[0]+'，') || row.note.endsWith('＝ '+values[0]))) continue;
      if (values.length===2 && text.includes('['+values.join('/')+']')) continue;
    }
    if (kind==='scale' && (i===b || i===d)) continue;
    if (kind==='reduceMethod' && s.numbers[0]===i && b===i*2) continue;
    if (kind==='gcd' && s.numbers[0]===i && b===i*(i+1)) continue;
    if (kind==='lcm' && i*(i+1)===s.ans.a) continue;
    if (row.answer===row.other || (s.kind==='fill' && forbidden.has(row.answer))) continue;
    if (s.skill==='公分母' && Math.min(b,d)===i && Math.max(b,d)===i+1) continue;
    const pair = s.numbers;
    if (pair[0]===1 && b===i && pair[2]===1 && d===i+1) continue;
    if (s.kind==='fill' && (row.answer===`[${Object.values(s.ans).join('/')}]` || row.ask.includes(s.tpl.split(' ＝')[0]))) continue;
    if (s.kind==='choice' && text.includes(s.opts[s.ans])) continue;
    out.push(row);
  }
  return out;
}

// 只播放已就绪的录音。未提供的 key 不创建音频对象，也不探测文件。
let dailyPlaying, dailyLastClip;
function dailyQuiet() {
  dailyPlaying?.pause();
  dailyPlaying = null;
}
function say(key) {
  const audio = window.dailyClips?.[key];
  if (!(audio?.readyState >= 2) || typeof audio.play!=='function' || typeof audio.pause!=='function' || audio.error || document.hidden ||
      window.BGM?.isOn || $('.videocard[open]') || dailyLastClip === (audio.currentSrc || key)) return;
  dailyQuiet();
  dailyLastClip = audio.currentSrc || key;
  dailyPlaying = audio;
  try {
    audio.currentTime = 0;
    audio.play()?.catch?.(()=>{});
  } catch { dailyPlaying = null; }
}

function runGuideSteps(main,steps,hooks) {
  const area = $('.gstep',main), board = $('.gboard ol',main), card = main.closest('details');
  const format = guideFormat, focus = guideFocus, n = steps.length;
  const controller = new AbortController();
  let idle, lesson, waiting, reminded, shortcut;
  const visible = () => card.open && !main.hidden && !$('#v-lab').hidden && !document.hidden;
  function keepInView() {
    if (!visible()) return;
    const bounds = area.getBoundingClientRect();
    const slate = $('.gboard',main), top = slate.getBoundingClientRect().top;
    const together = bounds.bottom-top <= innerHeight-122;
    if ((together ? top : bounds.top) < 110 || bounds.bottom > innerHeight-12)
      (together ? slate : area).scrollIntoView({block:'start',behavior:'instant'});
  }
  function reset() {
    clearTimeout(idle);
    if (!visible()) dailyQuiet();
    if (!waiting || reminded || !visible() || $('.dailyHelp',area)) return;
    idle = setTimeout(() => {
      if (!visible()) return;
      reminded = true;
      $('.ghint',area).classList.add('dailyWiggle');
      $('.dailyNudge',area).textContent = '不会很正常，点我一下 💡';
      say('idle');
    },25000);
  }
  for (const event of ['click','pointerdown','input','keydown','scroll','visibilitychange','dailyview','toggle'])
    document.addEventListener(event,e => {
      if (event==='toggle' && !e.target.matches?.('.videocard')) return;
      if (event!=='scroll') dailyQuiet();
      reset();
    },{ capture:true, passive:true, signal:controller.signal });
  window.addEventListener('pagehide',dailyQuiet,{signal:controller.signal});

  function showStep(k,notice='') {
    const s = steps[k], fill = s.kind === 'fill';
    let mistakes = 0, chosen, support;
    waiting = true;
    reminded = false;
    const count = n - Number(!!shortcut), current = k+1-Number(!!shortcut);
    const phase = s.warm && k===0 ? '① 看清问什么 · ② 想用哪招' : dailyPhases[s.phase-1];
    $$('.dailyPath span',main).forEach((el,i)=>{
      el.removeAttribute('aria-current');
      if (i===s.phase-1 || s.warm && !k && !i) el.setAttribute('aria-current','step');
    });
    const story = $('.dailyText',main);
    const figure = $('.gfig',main);
    if (story && steps[0].original) {
      if (figure) story.after(figure);
      story.hidden = !k;
      if (k) story.innerHTML = format(steps[0].opts.join(''));
    }
    area.innerHTML = `<div class="dailyPrompt"><div><div class="row"><b>${phase}</b>
      <small>小步 ${current} / ${count}</small>
      <span class="gdots" aria-hidden="true">${Array.from({length:count},(_,i) => `<i class="${i+1<current ? 'ok' : i+1===current ? 'cur' : ''}"></i>`).join('')}</span></div>
      ${notice ? `<div class="dailyCue" role="status">${format(notice)}</div>` : ''}
      <div class="gsay">${format(s.say)}</div><div class="dailyNudge" role="status"></div></div>
      <button class="ghint" aria-expanded="false"><span aria-hidden="true">💡</span><small>给我提示</small></button></div>
      <div class="dailyBody${fill ? ' dailyFill' : ''}"><div class="dailyQuestion">
      ${fill ? `<div class="gtpl">${format(s.tpl,true)}</div>` :
        `<div class="${s.original?'gstory dailyOriginal':'row gchoices'}">${s.opts.map(o => `<button class="btn gchoice"><span class="gopt-text">${format(o)}</span></button>`).join('')}</div>`}
      <div class="gfb" role="status" aria-live="polite"></div><ol class="ghints" aria-live="polite"></ol></div>
      <div class="dailySide"></div></div><div class="gactions"></div>`;
    if (s.original && figure) $('.dailyOriginal',area).append(figure);
    const opts = $$('.gchoice',area), inputs = $$('.gin',area);
    const fb = $('.gfb',area), hint = $('.ghint',area), body = $('.dailyBody',area);
    const hints = $('.ghints',area), side = $('.dailySide',area);
    const help = () => support ||= dailyHelp(s);
    let active;
    function select(el) {
      if (el.readOnly) return;
      active = el;
      inputs.forEach(e => e.classList.toggle('dailySelected',e === el));
    }
    function closeHelp() {
      $('.dailyHelp',side)?.remove();
      body.classList.remove('dailyHelping');
      hint.setAttribute('aria-expanded','false');
      reset();
      if (visible()) {
        focus(active || opts.find(b=>!b.disabled));
        if (active?.classList.contains('bad')) active.select();
        keepInView();
      }
    }
    function panel() {
      if ($('.dailyHelp',side)) return closeHelp();
      const {items,example} = help();
      body.classList.add('dailyHelping');
      hint.setAttribute('aria-expanded','true');
      side.insertAdjacentHTML('afterbegin',`<section class="dailyHelp" aria-live="polite">
        <b>你卡在哪儿了？点一个，我帮你</b>
        ${items.map(t=>`<button class="btn dailyTrouble">${t.label}</button>`).join('')}
        <button class="btn dailyTeach">说不清楚，直接教我这一步</button>
        <button class="btn dailyClose">收起，接着做</button></section>`);
      const box = $('.dailyHelp',side);
      $('.dailyClose',box).onclick = ()=>closeHelp();
      $('.dailyTeach',box).onclick = ()=>{ hooks.trouble?.('说不清楚，直接教我这一步'); solve(true); };
      $$('.dailyTrouble',box).forEach((b,i)=> b.onclick = () => {
        chosen = items[i];
        hooks.trouble?.(chosen.name);
        function explain(again) {
          const reading = s.original || (s.cue && DAILY.m4.stories.includes(s.type));
          const strip = reading ? `<div class="dailyStrip" role="img" aria-label="分段示意，不按比例">
            ${help().strip.map(t=>`<span>${t}</span>`).join('')}</div>` : '';
          box.innerHTML = `<b>${chosen.label}</b><div>${format(chosen[again?'second':'first'])}</div>${strip}
            <div class="dailyExample">${format('比如：'+example.ask+'<br>'+example.note+'，所以是「<b>'+example.answer+'</b>」。')}</div>
            <button class="btn primary dailyBack">懂了，我来填</button>
            <button class="btn dailyMore">还是不懂，换个讲法</button>`;
          $('.dailyBack',box).onclick = ()=>closeHelp();
          $('.dailyMore',box).onclick = ()=>again ? solve(true) : explain(true);
          if (visible()) {
            say(help().kind+'.'+i+(again?'.again':'.first'));
            focus($('.dailyBack',box));
            keepInView();
          }
        }
        explain(false);
      });
      reset();
      keepInView();
    }
    function practice(next) {
      const {trial} = help();
      next.insertAdjacentHTML('beforebegin',`<section class="dailyTry" aria-live="polite"><b>换你来试一试</b>
        <div>${format(trial.ask)}</div><div class="row">${shuffle([trial.answer,trial.other]).map(o=>
          `<button class="btn" data-right="${o===trial.answer}">${format(o)}</button>`).join('')}</div></section>`);
      const box = $('.dailyTry',area);
      next.hidden = true;
      if (s.warm) box.insertAdjacentHTML('beforeend','<button class="btn dailyPass">跳过这次小练习</button>');
      $$('button',box).forEach(b=>b.onclick=()=>{
        box.innerHTML = b.classList.contains('dailyPass') ? '' :
          format((b.dataset.right==='true'?'会用啦！':'没关系，一起看。')+trial.note+'，所以选「'+trial.answer+'」。');
        next.hidden = false;
        if (visible()) { focus(next); next.scrollIntoView({block:'nearest',behavior:'instant'}); }
      });
      if (visible()) { focus($('button',box)); box.scrollIntoView({block:'nearest',behavior:'instant'}); }
    }
    function solve(revealed,said,jump) {
      if (!waiting) return;
      waiting = false;
      if (jump) shortcut = jump;
      reset();
      hint.remove();
      $('.dailyNudge',area).remove();
      side.remove();
      hints.replaceChildren();
      body.classList.remove('dailyFill','dailyHelping');
      opts.forEach(btn => btn.disabled = true);
      inputs.forEach(el => { el.readOnly = true; el.classList.remove('dailySelected'); });
      function write() {
        opts.forEach((btn,i) => btn.classList.toggle('ok',i===s.ans));
        inputs.forEach(el => {
          el.value = (jump?.ans || s.ans)[el.name];
          el.classList.remove('bad');
          el.classList.add('ok');
          el.removeAttribute('aria-invalid');
        });
        $('.gdots .cur',area).className = 'ok';
        if (jump) {
          $('.gdots i:last-child',area).remove();
          $('.row small',area).textContent = `小步 ${current} / ${count-1}`;
        }
        hooks.progress?.(s);
        board.lastElementChild?.classList.remove('new');
        board.insertAdjacentHTML('beforeend',`<li class="new">${format(jump?.board || s.board)}</li>`);
        const advance = () => {
          if (k+1===n) {
            hooks.complete(n,shortcut);
            if (revealed && visible()) $('.dailyExam',main)?.scrollIntoView({block:'center',behavior:'instant'});
            return;
          }
          showStep(k+(jump ? 2 : 1),s.warm ? s.cue : '');
        };
        if (!revealed && s.warm && (s.cue || k===n-2)) return advance();
        $('.gactions',area).innerHTML = `<button class="btn primary gnext">${revealed ? '我懂了，' : ''}下一步 ▶</button>`;
        const next = $('.gnext',area);
        if (k+1===n && !revealed) advance();
        else next.onclick = advance;
        if (visible()) { focus(next); keepInView(); }
        if (revealed) practice(next);
      }
      if (!revealed) {
        fb.classList.add('good');
        fb.textContent = s.cue || '对啦！这一步做得好！';
        return write();
      }
      hooks.assist(k,s.skill,true);
      if (visible()) say(help().kind+'.teach');
      fb.classList.add('reveal');
      fb.innerHTML = `${said ? `<p class="gsaid">${format(said)}</p>` : ''}<b>我来教你这一步</b>
        ${chosen ? `<p>${format(chosen.first)}</p>` : ''}<div class="gwhy"></div>`;
      const lines = s.why.match(/[^。]+。?/g);
      function explain() {
        $('.gwhy',fb).insertAdjacentHTML('beforeend',`<p>${format(lines.shift())}</p>`);
        if (!lines.length) {
          if (s.cue && !s.why.includes(s.cue)) fb.insertAdjacentHTML('beforeend',`<p>${s.cue}</p>`);
          write();
        } else if (matchMedia('(prefers-reduced-motion: reduce)').matches) explain();
        else lesson = setTimeout(explain,800);
      }
      explain();
    }
    function wrong(reason,tip) {
      const message = reason?.message || reason || '差一步，再看看这里。';
      hooks.assist(k,reason?.skill || s.skill);
      if (++mistakes === 2) return solve(true,message);
      fb.innerHTML = format(message);
      hints.innerHTML = `<li>${format(tip || s.hints[0])}</li>`;
      if (visible()) say('retry');
      if (!$('.dailyHelp',side)) panel();
      keepInView();
    }
    function check() {
      if (!waiting) return;
      const vals = {};
      for (const el of inputs) {
        el.value = guideDigits(el.value);
        if (!el.value) {
          fb.textContent = '先把空填上再点哦';
          select(el);
          focus(el);
          return;
        }
        vals[el.name] = Number(el.value);
      }
      const shortcut = s.shortcut?.(vals);
      if (shortcut) return solve(false,'',shortcut);
      for (const el of inputs) {
        const ok = vals[el.name] === s.ans[el.name];
        el.classList.toggle('ok',ok);
        el.classList.toggle('bad',!ok);
        el.setAttribute('aria-invalid',!ok);
        el.readOnly = ok;
      }
      const retry = inputs.find(el => !el.readOnly);
      if (!retry) return solve(false);
      select(retry);
      focus(retry);
      retry.select();
      wrong(s.wrongFn?.(vals),s.hintFor?.(vals));
    }
    hint.onclick = () => {
      if (!$('.dailyHelp',side)) hooks.assist(k,s.skill);
      panel();
    };
    opts.forEach((btn,i) => btn.onclick = () => {
      if (i === s.ans) return solve(false);
      btn.classList.add('bad');
      btn.disabled = true;
      wrong(s.wrongBy[i]);
    });
    if (fill) {
      const keys = ['1','2','3','4','5','6','7','8','9','清空','0','⌫'];
      side.insertAdjacentHTML('beforeend',`<div class="dailyKeys">
        ${keys.map(key => `<button class="btn" data-key="${key}"${key==='⌫' ? ' aria-label="退格"' : ''}>${key}</button>`).join('')}
        ${inputs.length>1 ? '<button class="btn dailyAdvance">下一格 ▶</button>' : ''}
        <button class="btn primary gcheck">✓ 我填好了</button></div>`);
      const pad = $('.dailyKeys',area);
      pad.onmousedown = e => e.preventDefault();
      pad.onclick = e => {
        const btn = e.target.closest('button');
        if (!btn || !waiting) return;
        if (btn.classList.contains('gcheck')) return check();
        if (btn.classList.contains('dailyAdvance')) {
          const free = inputs.filter(el => !el.readOnly);
          select(free[(free.indexOf(active)+1)%free.length]);
        } else {
          const key = btn.dataset.key;
          active.value = key === '清空' ? '' : key === '⌫' ? active.value.slice(0,-1) :
            guideDigits((active.classList.contains('bad') ? '' : active.value)+key);
          active.dispatchEvent(new Event('input',{bubbles:true}));
        }
        focus(active);
      };
      inputs.forEach(el => {
        el.onfocus = el.onclick = () => select(el);
        el.oninput = () => {
          el.value = guideDigits(el.value);
          el.classList.remove('bad');
          el.removeAttribute('aria-invalid');
        };
        el.onkeydown = e => {
          if (e.key === 'Enter' && !e.isComposing && !e.repeat) { e.preventDefault(); check(); }
        };
      });
      select(inputs[0]);
    }
    if (k && visible()) { focus(inputs[0] || opts[0]); keepInView(); }
    reset();
  }
  showStep(0);
  return { reset, dispose() { controller.abort(); dailyQuiet(); clearTimeout(idle); clearTimeout(lesson); } };
}

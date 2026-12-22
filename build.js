// 把 src/ 下的样式与脚本拼成单文件 index.html（不依赖任何外部资源）
const fs = require('fs'), path = require('path');
const src = path.join(__dirname, 'src');
const rank = f => f.startsWith('00') ? 0 : /^9\d/.test(f) ? 2 : 1;
const read = f => fs.readFileSync(path.join(src, f), 'utf8');
const js = fs.readdirSync(src).filter(f => /\.js$/.test(f)).sort((a, b) => rank(a) - rank(b) || a.localeCompare(b, 'en', { numeric: true })).map(read).join('\n');
const html = read('page.html').replace('/*VARS*/', () => read('vars.css')).replace('/*SCRIPTS*/', () => js);
fs.writeFileSync(path.join(__dirname, 'index.html'), html);
console.log('index.html', (html.length / 1024).toFixed(1) + ' KB');

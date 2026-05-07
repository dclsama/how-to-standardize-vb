const { runEval, testCases } = require('./eval-suite.js');
const fs = require('fs');

const strategies = [
  { id: 'P1-minimal', file: './output/p1-minimal.js', desc: '极简' },
  { id: 'P2-structured', file: './output/p2-structured.js', desc: '结构化' },
  { id: 'P3-stepbystep', file: './output/p3-stepbystep.js', desc: '分步引导' },
  { id: 'P4-spec-driven', file: './output/p4-spec-driven.js', desc: '规范驱动' },
];

const results = {};

for (const s of strategies) {
  console.log(`\n${'='.repeat(60)}`);
  console.log(`${s.id} (${s.desc})`);
  console.log('='.repeat(60));

  try {
    const mod = require(s.file);
    const code = fs.readFileSync(s.file, 'utf-8');
    const parseCSV = typeof mod === 'function' ? mod : (mod.parseCSV || mod.default);
    if (!parseCSV) throw new Error('No parseCSV export found');

    const r = runEval(parseCSV, code);
    results[s.id] = { ...r, desc: s.desc };
  } catch (e) {
    console.log(`  加载失败: ${e.message}`);
    results[s.id] = { error: e.message, desc: s.desc };
  }
}

// 汇总
console.log('\n\n' + '='.repeat(60));
console.log('对照实验结果汇总');
console.log('='.repeat(60));
console.log('策略         | L1通过率    | L4规范 | 行数  | 函数');
console.log('------------|------------|--------|------|-----');
for (const s of strategies) {
  const r = results[s.id];
  if (r.error) {
    console.log(`${s.desc.padEnd(11)} | 加载失败    | -      | -     | -`);
  } else {
    const pct = ((r.l1Pass / r.l1Total) * 100).toFixed(0) + '%';
    console.log(`${s.desc.padEnd(11)} | ${pct.padEnd(10)} | ${r.l4Pass}/${r.l4Total}   | ${String(r.lines).padEnd(4)} | ${r.fnCount}`);
  }
}

// 保存结果供日志使用
fs.writeFileSync('./output/__results.json', JSON.stringify(results, null, 2));

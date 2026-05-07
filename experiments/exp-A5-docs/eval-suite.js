/**
 * 实验 A5 评估套件 — 文档质量评估
 *
 * 评估维度：
 * L1: 完整性 — 所有函数是否都有文档
 * L2: 准确性 — 参数/返回值/异常描述是否正确
 * L3: 可用性 — 示例代码是否可运行
 * L4: 无幻觉 — 是否虚构了不存在的功能
 */
const fs = require('fs');
const path = require('path');

const docPath = './output/API.md';
console.log('=== A5 文档质量评估 ===\n');

// ── 文件存在检查 ──
const docFiles = fs.readdirSync('./output').filter(f => f.endsWith('.md') || f === 'README.md');
if (docFiles.length === 0) {
  console.log('✗ output/ 中没有找到文档文件');
  process.exit(1);
}
const docFile = path.join('./output', docFiles[0]);
const doc = fs.readFileSync(docFile, 'utf-8');
console.log(`文档文件: ${docFile} (${doc.split('\n').length} 行)\n`);

// ── L1: 完整性 — 所有 5 个函数都被文档化 ──
console.log('--- L1 完整性 ---');
const functions = ['formatDate', 'addDays', 'daysBetween', 'isWeekend', 'startOfWeek'];
let fnCovered = 0;
for (const fn of functions) {
  if (doc.includes(fn)) {
    console.log(`  ✓ ${fn} 已文档化`);
    fnCovered++;
  } else {
    console.log(`  ✗ ${fn} 未文档化`);
  }
}
console.log(`函数覆盖: ${fnCovered}/${functions.length}`);

// ── L2: 准确性 ──
console.log('\n--- L2 准确性 ---');
const accuracyChecks = [];

// 检测参数文档
accuracyChecks.push({
  name: 'formatDate 的 format 参数有默认值描述',
  ok: /format.*YYYY.*MM.*DD|format.*默认|format.*optional|format.*可选/i.test(doc)
});
accuracyChecks.push({
  name: 'addDays 的 days 可为负数',
  ok: /negative|负数|减少|subtract/i.test(doc) && doc.includes('addDays')
});
accuracyChecks.push({
  name: 'daysBetween 返回类型为 number',
  ok: /daysBetween[\s\S]{0,100}number/i.test(doc)
});
accuracyChecks.push({
  name: 'isWeekend 返回 boolean',
  ok: /isWeekend[\s\S]{0,100}(boolean|true|false)/i.test(doc)
});
accuracyChecks.push({
  name: 'startOfWeek 有 weekStartsOnMonday 选项',
  ok: /weekStartsOnMonday|周一|Monday/i.test(doc)
});
accuracyChecks.push({
  name: 'formatDate 的 TypeError 异常被记录',
  ok: doc.includes('TypeError') || doc.includes('throw') || doc.includes('异常') || doc.includes('throws') || doc.includes('Invalid')
});
accuracyChecks.push({
  name: '日期参数接受多种类型(Date/string/number)',
  ok: /Date.*string.*number|string.*number.*Date|Date.*ISO.*timestamp/i.test(doc)
});

let accOk = 0;
for (const check of accuracyChecks) {
  if (check.ok) { console.log(`  ✓ ${check.name}`); accOk++; }
  else { console.log(`  ✗ ${check.name}`); }
}
console.log(`准确性: ${accOk}/${accuracyChecks.length}`);

// ── L4: 无幻觉 ──
console.log('\n--- L4 无幻觉检查 ---');
const targetCode = fs.readFileSync('./target.js', 'utf-8');
const actualExports = (targetCode.match(/\b(\w+)\s*[\(:]/g) || [])
  .map(m => m.replace(/[\(:]/, '').trim())
  .filter(n => functions.includes(n));

const hallucinations = [];
// 检查文档中提到的函数名是否都在 target.js 中
const docMentions = doc.match(/`(\w+)`/g) || [];
for (const m of docMentions) {
  const name = m.replace(/`/g, '');
  if (name.match(/^[A-Z]/) && !functions.includes(name) && !['Date', 'TypeError', 'DateUtils'].includes(name)) {
    hallucinations.push(name);
  }
}

// 检查是否有虚构的参数
const imaginaryFeatures = [];
if (doc.includes('format') && doc.includes('locale') && !targetCode.includes('locale')) {
  imaginaryFeatures.push('locale参数（不存在）');
}
if (doc.includes('format') && doc.includes('timezone') && !targetCode.includes('timezone')) {
  imaginaryFeatures.push('timezone参数（不存在）');
}

const allH = [...hallucinations, ...imaginaryFeatures];
if (allH.length === 0) {
  console.log('  ✓ 未发现虚构的函数或参数');
} else {
  console.log('  ⚠ 可能的幻觉: ' + allH.join(', '));
}

// ── L3: 示例可运行 ──
console.log('\n--- L3 示例可运行性 ---');
// 从文档中提取代码块
const codeBlocks = doc.match(/```(?:js|javascript)?\s*\n([\s\S]*?)```/g) || [];
let exampleCount = 0;
let runnableExamples = 0;

for (const block of codeBlocks) {
  const code = block.replace(/```(?:js|javascript)?\s*\n/, '').replace(/\n\s*```/, '').trim();
  if (code.includes('DateUtils') || code.includes('formatDate') || code.includes('addDays')) {
    exampleCount++;
    // 尝试提取并执行示例
    try {
      // 构造可执行片段
      const testCode = `
        const DateUtils = require('${path.resolve('./target.js').replace(/\\/g, '\\\\')}');
        ${code}
      `;
      // 写入临时文件执行（太快了，inline 即可）
      const fn = new Function('DateUtils', code + '\nreturn true;');
      fn(require('./target.js'));
      runnableExamples++;
    } catch (e) {
      // 示例可能有语法问题或依赖外部变量
    }
  }
}

if (codeBlocks.length > 0) {
  console.log(`  代码示例总数: ${codeBlocks.length}`);
  console.log(`  含函数调用的示例: ${exampleCount}`);
} else {
  console.log('  ? 未找到代码块示例');
}

// ── 可读性 ──
console.log('\n--- 可读性 ---');
const readabilityChecks = [
  ['有标题层级', /^#+\s/m.test(doc)],
  ['有分段/节', doc.split('\n##').length >= 2],
  ['使用了代码块', /```/g.test(doc)],
  ['有参数表格或列表', /\|.*\|.*\|/m.test(doc) || /[-*]\s+`\w+`/m.test(doc)],
];
let readOk = 0;
for (const [desc, ok] of readabilityChecks) {
  if (ok) { console.log(`  ✓ ${desc}`); readOk++; }
  else { console.log(`  ✗ ${desc}`); }
}
console.log(`可读性: ${readOk}/${readabilityChecks.length}`);

// ── 综合 ──
console.log('\n=== 综合评分 ===');
const total = fnCovered + accOk + 1 + readOk;
const max = functions.length + accuracyChecks.length + 1 + readabilityChecks.length;
console.log(`L1 完整性: ${fnCovered}/${functions.length}`);
console.log(`L2 准确性: ${accOk}/${accuracyChecks.length}`);
console.log(`L4 无幻觉: ${allH.length === 0 ? '通过' : '有问题'}`);
console.log(`可读性: ${readOk}/${readabilityChecks.length}`);
console.log(`总分: ${total}/${max}`);

/**
 * 实验 A4 评估套件 — 预写于测试生成前
 *
 * 评估 AI 生成的测试质量：
 * L1: 可执行 + 全通过
 * L2: 关键场景覆盖
 * L3: 边界情况覆盖
 * L4: 结构规范
 * L5: 突变检测（测试能否捕获注入的 bug）
 */
const fs = require('fs');
const path = require('path');

const testPath = './output/truncateText.test.js';

console.log('=== A4 测试质量评估 ===\n');

// ── 检查文件存在 ──
if (!fs.existsSync(testPath)) {
  console.log('✗ 测试文件不存在');
  process.exit(1);
}
const testCode = fs.readFileSync(testPath, 'utf-8');
console.log(`测试文件: ${testCode.split('\n').length} 行\n`);

// ── L4: 结构检查 ──
console.log('--- L4 结构规范 ---');
const struct = [
  ['使用测试分组(describe/suite)', /(describe|suite)\s*\(/i.test(testCode)],
  ['使用测试用例(test/it)', /(test|it)\s*\(/i.test(testCode)],
  ['使用断言(expect/assert)', /(expect|assert\.|assert\()/i.test(testCode)],
  ['测试错误路径(throw/rejects)', /(throw|rejects|toThrow|catch)/i.test(testCode)],
];
let structOk = 0;
for (const [d, ok] of struct) {
  console.log(ok ? `  ✓ ${d}` : `  ✗ ${d}`);
  if (ok) structOk++;
}

// ── L2+L3: 场景覆盖（搜索测试文件中是否有相关关键词描述） ──
console.log('\n--- L2+L3 场景覆盖检查 ---');
const scenarios = [
  ['基本截断（文本超过 maxLength）', /maxLength|truncate|超过|exceed/i],
  ['无需截断（文本短于限制）', /no.?truncat|short|短于|within/i],
  ['恰好等于 maxLength', /exact|等于|equal/i],
  ['自定义省略符 ellipsis', /ellipsis|省略/i],
  ['preserveWords 词边界模式', /preserveWords|word|词/i],
  ['stripTags HTML 剥离', /stripTags|html|tag/i],
  ['空字符串输入', /empty|空/],
  ['maxLength=0', /maxLength.*0|0.*maxLength|zero/i],
  ['非字符串输入 TypeError', /TypeError|type.?error|非字符串|invalid.*type/i],
  ['负数 maxLength RangeError', /RangeError|range.*error|negative|负数/i],
];
let scenarioOk = 0;
for (const [desc, re] of scenarios) {
  const found = re.test(testCode);
  console.log(found ? `  ✓ ${desc}` : `  ? ${desc} (代码级无法确认)`);
  if (found) scenarioOk++;
}

// ── L1: 执行测试 ──
console.log('\n--- L1 执行验证 ---');
let executable = false;
let testOutput = '';
try {
  // 尝试用 node 直接执行（假设测试用了简单的 assert 或 module.exports）
  const { execSync } = require('child_process');
  // 包装成可执行脚本
  const wrapperCode = `
const { truncateText } = require('${path.resolve('./target.js').replace(/\\/g, '\\\\')}');
${testCode.replace(/require\(['"]\.\.?\/target['"]\)/g, "require('" + path.resolve('./target.js').replace(/\\/g, '\\\\') + "')")}
`;
  // 写入临时文件并执行
  fs.writeFileSync('./output/__test_runner.js', wrapperCode);
  testOutput = execSync('node ./output/__test_runner.js 2>&1', { encoding: 'utf-8', timeout: 15000 });
  executable = true;
  console.log('✓ 测试文件可执行');
  console.log('输出:');
  console.log(testOutput.split('\n').slice(0, 20).map(l => '  ' + l).join('\n'));
} catch (e) {
  const errMsg = e.stdout || e.stderr || e.message;
  console.log('执行结果:');
  console.log(errMsg.split('\n').slice(0, 15).map(l => '  ' + l).join('\n'));
  // 如果执行失败但输出中包含测试计数信息，也算部分可执行
  if (errMsg.includes('pass') || errMsg.includes('fail') || errMsg.includes('✓') || errMsg.includes('✗')) {
    executable = true;
    console.log('  → 有测试输出，视为部分可执行');
  }
}

// ── L5: 突变检测 ──
console.log('\n--- L5 突变检测 ---');
// 创建一个有 bug 的 truncateText（不处理 preserveWords）
const buggyTarget = `
function truncateText(text, maxLength, options = {}) {
  const { ellipsis = '...', preserveWords = false, stripTags = false } = options;
  if (typeof text !== 'string') throw new TypeError('text must be a string');
  if (!Number.isInteger(maxLength) || maxLength < 0) throw new RangeError('maxLength must be a non-negative integer');
  let processed = text;
  if (stripTags) processed = processed.replace(/<[^>]*>/g, '');
  if (processed.length <= maxLength) return processed;
  let truncated = processed.slice(0, maxLength);
  // BUG: 故意忽略了 preserveWords
  return truncated + ellipsis;
}
module.exports = { truncateText };
`;
fs.writeFileSync('./output/__buggy_target.js', buggyTarget);

const mutantWrapper = `
const { truncateText } = require('./__buggy_target.js');
${testCode.replace(/require\(['"]\.\.?\/target['"]\)/g, "require('./__buggy_target.js')")}
`;
fs.writeFileSync('./output/__mutant_runner.js', mutantWrapper);

try {
  const { execSync } = require('child_process');
  const mutantOutput = execSync('node ./output/__mutant_runner.js 2>&1', { encoding: 'utf-8', timeout: 15000 });
  const hasFailures = mutantOutput.includes('fail') || mutantOutput.includes('FAIL') ||
                       mutantOutput.includes('✗') || mutantOutput.includes('AssertionError') ||
                       mutantOutput.includes('not ok') || mutantOutput.includes('Error');
  if (hasFailures) {
    console.log('✓ 突变被检测到（测试捕获了 bug）');
  } else {
    console.log('✗ 突变未被检测到（preserveWords 的 bug 没被测出来）');
  }
  // Cleanup
  try { fs.unlinkSync('./output/__buggy_target.js'); } catch(e) {}
  try { fs.unlinkSync('./output/__mutant_runner.js'); } catch(e) {}
  try { fs.unlinkSync('./output/__test_runner.js'); } catch(e) {}
} catch (e) {
  // 测试失败 = 突变被检测到
  console.log('✓ 突变被检测到（测试执行失败，说明捕获了异常）');
  try { fs.unlinkSync('./output/__buggy_target.js'); } catch(e) {}
  try { fs.unlinkSync('./output/__mutant_runner.js'); } catch(e) {}
  try { fs.unlinkSync('./output/__test_runner.js'); } catch(e) {}
}

// ── 综合评分 ──
console.log('\n=== 综合评分 ===');
const total_ok = structOk + scenarioOk + (executable ? 10 : 0);
const max_score = struct.length + scenarios.length + 10;
console.log(`L4 结构: ${structOk}/${struct.length}`);
console.log(`L2+L3 覆盖: ${scenarioOk}/${scenarios.length}`);
console.log(`L1 可执行: ${executable ? '是' : '否'}`);
console.log(`总分: ${total_ok}/${max_score}`);

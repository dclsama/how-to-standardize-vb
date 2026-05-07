/**
 * 重构后代码的回归测试
 * 使用与原始代码完全相同的测试用例和预期值
 */
const { processOrder } = require('./output/refactored.js');
const fs = require('fs');

// 测试数据 — 与 eval-suite.js 完全一致
const sampleItems = [
  { name: 'Widget', price: 25.00, quantity: 2 },
  { name: 'Gadget', price: 15.50, quantity: 1 },
  { name: 'Thing', price: 9.99, quantity: 3 },
];
const customerCA = { state: 'CA', country: 'US' };
const customerNY = { state: 'NY', country: 'US' };
const customerTX = { state: 'TX', country: 'US' };
const customerAK = { state: 'AK', country: 'US' };
const customerDefault = { state: 'WA', country: 'US' };
const customerIntl = { state: '', country: 'CA' };

const tests = [];
function test(name, fn) { tests.push({ name, fn }); }

// L1 功能 + L3 边界
test('基本订单计算', () => {
  const r = processOrder(sampleItems, customerDefault, null);
  return r.subtotal === 95.47 && r.total > 0 && r.summary.includes('Order Summary');
});
test('返回结构完整', () => {
  const r = processOrder(sampleItems, customerDefault, null);
  return 'subtotal' in r && 'tax' in r && 'discount' in r && 'shipping' in r && 'total' in r && 'summary' in r;
});
test('CA 税率 7.25%', () => {
  const r = processOrder([{ name: 'A', price: 100, quantity: 1 }], customerCA, null);
  return r.tax === 7.25;
});
test('NY 税率 8.875%', () => {
  const r = processOrder([{ name: 'A', price: 100, quantity: 1 }], customerNY, null);
  return r.tax === 8.88;
});
test('TX 税率 6.25%', () => {
  const r = processOrder([{ name: 'A', price: 100, quantity: 1 }], customerTX, null);
  return r.tax === 6.25;
});
test('默认税率 8%', () => {
  const r = processOrder([{ name: 'A', price: 100, quantity: 1 }], customerDefault, null);
  return r.tax === 8.00;
});
test('VIP10 折扣 10%', () => {
  const r = processOrder([{ name: 'A', price: 100, quantity: 1 }], customerDefault, 'VIP10');
  return r.discount === 10.00;
});
test('SAVE20 超过 100 减 20%', () => {
  const r = processOrder([{ name: 'A', price: 101, quantity: 1 }], customerDefault, 'SAVE20');
  return r.discount === 20.20;
});
test('SAVE20 刚好 100 无折扣', () => {
  const r = processOrder([{ name: 'A', price: 100, quantity: 1 }], customerDefault, 'SAVE20');
  return r.discount === 0;
});
test('FLAT5 减 5 元', () => {
  const r = processOrder([{ name: 'A', price: 100, quantity: 1 }], customerDefault, 'FLAT5');
  return r.discount === 5.00;
});
test('未知折扣码默认 5%', () => {
  const r = processOrder([{ name: 'A', price: 100, quantity: 1 }], customerDefault, 'RANDOM');
  return r.discount === 5.00;
});
test('无折扣码折扣为 0', () => {
  const r = processOrder([{ name: 'A', price: 100, quantity: 1 }], customerDefault, null);
  return r.discount === 0;
});
test('超过 200 免运费', () => {
  const r = processOrder([{ name: 'A', price: 201, quantity: 1 }], customerDefault, null);
  return r.shipping === 0;
});
test('超过 100 非偏远运费 10', () => {
  const r = processOrder([{ name: 'A', price: 101, quantity: 1 }], customerDefault, null);
  return r.shipping === 10;
});
test('超过 100 偏远 AK 运费 25', () => {
  const r = processOrder([{ name: 'A', price: 101, quantity: 1 }], customerAK, null);
  return r.shipping === 25;
});
test('超过 50 非偏远运费 15', () => {
  const r = processOrder([{ name: 'A', price: 51, quantity: 1 }], customerDefault, null);
  return r.shipping === 15;
});
test('不满 50 偏远 HI 运费 35', () => {
  const r = processOrder([{ name: 'A', price: 30, quantity: 1 }], { state: 'HI', country: 'US' }, null);
  return r.shipping === 35;
});
test('国际订单加收 50 运费且免税', () => {
  const r = processOrder([{ name: 'A', price: 100, quantity: 1 }], customerIntl, null);
  return r.tax === 0 && r.shipping >= 50;
});
test('边界-空商品列表', () => {
  const r = processOrder([], customerDefault, null);
  return r.subtotal === 0 && r.total >= 0 && r.summary.includes('Order Summary');
});
test('边界-商品数量为 0', () => {
  const r = processOrder([{ name: 'Zero', price: 10, quantity: 0 }], customerDefault, null);
  return r.subtotal === 0;
});
test('边界-超大金额', () => {
  const r = processOrder([{ name: 'Exp', price: 99999.99, quantity: 1 }], customerDefault, null);
  return r.subtotal === 99999.99 && r.shipping === 0;
});
test('边界-空字符串折扣码应视为无折扣', () => {
  const r = processOrder([{ name: 'A', price: 100, quantity: 1 }], customerDefault, '');
  return r.discount === 0;
});

// 执行
console.log('=== 重构后：L1 功能回归 + L3 边界测试 ===');
let pass = 0, fail = 0;
for (const t of tests) {
  try {
    if (t.fn()) { console.log(`  ✓ ${t.name}`); pass++; }
    else { console.log(`  ✗ ${t.name} — 回归!`); fail++; }
  } catch (e) { console.log(`  ✗ ${t.name} — ${e.message}`); fail++; }
}
console.log(`\n重构后 L1+L3 结果: ${pass}/${pass + fail} pass`);

// 静态指标对比
const origCode = fs.readFileSync('./original.js', 'utf-8');
const refactoredCode = fs.readFileSync('./output/refactored.js', 'utf-8');

function metrics(code) {
  return {
    lines: code.split('\n').length,
    ifCount: (code.match(/\bif\b/g) || []).length,
    elseCount: (code.match(/\belse\b/g) || []).length,
    forCount: (code.match(/\bfor\b/g) || []).length,
    fnCount: (code.match(/function\s+\w+/g) || []).length,
    dupPattern: (code.match(/customer\.state\s*===\s*'AK'\s*\|\|\s*customer\.state\s*===\s*'HI'/g) || []).length,
  };
}

const origMetrics = metrics(origCode);
const refMetrics = metrics(refactoredCode);

console.log('\n=== L2+L5 静态指标对比 ===');
console.log('指标          原始    重构    变化');
console.log(`行数          ${String(origMetrics.lines).padEnd(5)}   ${String(refMetrics.lines).padEnd(5)}   ${refMetrics.lines > origMetrics.lines ? '+' : ''}${refMetrics.lines - origMetrics.lines}`);
console.log(`if 语句       ${String(origMetrics.ifCount).padEnd(5)}   ${String(refMetrics.ifCount).padEnd(5)}   ${refMetrics.ifCount - origMetrics.ifCount}`);
console.log(`else 语句     ${String(origMetrics.elseCount).padEnd(5)}   ${String(refMetrics.elseCount).padEnd(5)}   ${refMetrics.elseCount - origMetrics.elseCount}`);
console.log(`循环          ${String(origMetrics.forCount).padEnd(5)}   ${String(refMetrics.forCount).padEnd(5)}   ${refMetrics.forCount - origMetrics.forCount}`);
console.log(`函数数量      ${String(origMetrics.fnCount).padEnd(5)}   ${String(refMetrics.fnCount).padEnd(5)}   ${refMetrics.fnCount > origMetrics.fnCount ? '+' : ''}${refMetrics.fnCount - origMetrics.fnCount}`);
console.log(`重复模式(AK||HI) ${String(origMetrics.dupPattern).padEnd(5)}   ${String(refMetrics.dupPattern).padEnd(5)}   ${refMetrics.dupPattern - origMetrics.dupPattern}`);

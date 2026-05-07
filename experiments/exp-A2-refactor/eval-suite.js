/**
 * 实验 A2 评估套件 — 预写于重构实验前
 *
 * 目标：重构后行为完全一致（无回归）
 * 评估：L1 功能回归 + L2 静态指标 + L3 边界覆盖 + L4 约束检查
 */

const { processOrder } = require('./original.js');

// ===== 测试数据 =====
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

// ===== L1 功能回归测试 =====
const tests = [];

function test(name, fn) { tests.push({ name, fn }); }

// --- 基本功能 ---
test('基本订单计算', () => {
  const r = processOrder(sampleItems, customerDefault, null);
  // Subtotal: 25*2 + 15.5*1 + 9.99*3 = 50 + 15.5 + 29.97 = 95.47
  return r.subtotal === 95.47 && r.total > 0 && r.summary.includes('Order Summary');
});

test('返回结构完整', () => {
  const r = processOrder(sampleItems, customerDefault, null);
  return 'subtotal' in r && 'tax' in r && 'discount' in r && 'shipping' in r && 'total' in r && 'summary' in r;
});

// --- 税费计算 ---
test('CA 税率 7.25%', () => {
  const r = processOrder([{ name: 'A', price: 100, quantity: 1 }], customerCA, null);
  return r.tax === 7.25;
});

test('NY 税率 8.875%', () => {
  const r = processOrder([{ name: 'A', price: 100, quantity: 1 }], customerNY, null);
  return r.tax === 8.88; // 8.875 round to 2 decimals
});

test('TX 税率 6.25%', () => {
  const r = processOrder([{ name: 'A', price: 100, quantity: 1 }], customerTX, null);
  return r.tax === 6.25;
});

test('默认税率 8%', () => {
  const r = processOrder([{ name: 'A', price: 100, quantity: 1 }], customerDefault, null);
  return r.tax === 8.00;
});

// --- 折扣 ---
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
  return r.discount === 0; // 严格 > 100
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

// --- 运费 ---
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
  const hiCustomer = { state: 'HI', country: 'US' };
  const r = processOrder([{ name: 'A', price: 30, quantity: 1 }], hiCustomer, null);
  return r.shipping === 35;
});

// --- 国际订单 ---
test('国际订单加收 50 运费且免税', () => {
  const r = processOrder([{ name: 'A', price: 100, quantity: 1 }], customerIntl, null);
  return r.tax === 0 && r.shipping >= 50;
});

// --- L3 边界 ---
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
  return r.subtotal === 99999.99 && r.shipping === 0; // >200 free shipping
});

test('边界-空字符串折扣码应视为无折扣', () => {
  const r = processOrder([{ name: 'A', price: 100, quantity: 1 }], customerDefault, '');
  return r.discount === 0;
});

// ===== 执行 =====
console.log('=== L1 功能回归 + L3 边界测试 ===');
let pass = 0, fail = 0;
for (const t of tests) {
  try {
    if (t.fn()) { console.log(`  ✓ ${t.name}`); pass++; }
    else { console.log(`  ✗ ${t.name}`); fail++; }
  } catch (e) { console.log(`  ✗ ${t.name} — ${e.message}`); fail++; }
}
console.log(`\nL1+L3 结果: ${pass}/${pass + fail} pass`);

// ===== L2 原始代码静态指标 =====
const fs = require('fs');
const origCode = fs.readFileSync('./original.js', 'utf-8');
const ifCount = (origCode.match(/\bif\b/g) || []).length;
const elseCount = (origCode.match(/\belse\b/g) || []).length;
const forCount = (origCode.match(/\bfor\b/g) || []).length;
const lines = origCode.split('\n').length;

console.log('\n=== 原始代码 L2 静态指标 ===');
console.log(`  行数: ${lines}`);
console.log(`  if 语句: ${ifCount}`);
console.log(`  else 语句: ${elseCount}`);
console.log(`  循环: ${forCount}`);
console.log(`  函数数量: ${(origCode.match(/function\s+\w+/g) || []).length}`);
console.log(`  含重复代码模式: ${(origCode.match(/customer\.state === 'AK' \|\| customer\.state === 'HI'/g) || []).length} 处`);

// 导出测试函数供重构后验证
module.exports = { tests, origMetrics: { lines, ifCount, elseCount, forCount } };

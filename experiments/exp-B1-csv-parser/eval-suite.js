/**
 * 实验 B1 CSV 解析器 — 评估套件（预写，实验前）
 *
 * 测试覆盖基本的 CSV 解析功能
 * 所有 4 种策略的产出用同一套评估标准
 */
const fs = require('fs');
const path = require('path');

const testCases = [
  // === 基本功能 ===
  {
    name: '基本两行解析',
    input: 'name,age\nAlice,30\nBob,25',
    options: {},
    check: (r) => Array.isArray(r) && r.length === 2 && r[0].name === 'Alice' && r[0].age === '30' && r[1].name === 'Bob'
  },
  {
    name: '单数据行',
    input: 'city,country\nTokyo,Japan',
    options: {},
    check: (r) => r.length === 1 && r[0].city === 'Tokyo' && r[0].country === 'Japan'
  },
  {
    name: '仅表头无数据',
    input: 'col1,col2,col3',
    options: {},
    check: (r) => Array.isArray(r) && r.length === 0
  },

  // === 引号字段 ===
  {
    name: '引号内含逗号',
    input: 'name,desc\nAlice,"hello, world"',
    options: {},
    check: (r) => r.length === 1 && r[0].desc === 'hello, world'
  },
  {
    name: '转义引号',
    input: 'name,quote\nBob,"She said ""hi"""',
    options: {},
    check: (r) => r.length === 1 && r[0].quote === 'She said "hi"'
  },

  // === 空字段 ===
  {
    name: '空字段',
    input: 'a,b,c\n1,,3',
    options: {},
    check: (r) => r.length === 1 && r[0].a === '1' && r[0].b === '' && r[0].c === '3'
  },
  {
    name: '空输入',
    input: '',
    options: {},
    check: (r) => Array.isArray(r) && r.length === 0
  },

  // === 多行 ===
  {
    name: '多行数据',
    input: 'id,name\n1,Alice\n2,Bob\n3,Charlie\n4,Diana',
    options: {},
    check: (r) => r.length === 4 && r[3].name === 'Diana'
  },

  // === 边界 ===
  {
    name: '单列表',
    input: 'value\n10\n20\n30',
    options: {},
    check: (r) => r.length === 3 && r[0].value === '10'
  },
  {
    name: '尾随换行',
    input: 'a,b\n1,2\n',
    options: {},
    check: (r) => r.length === 1 && r[0].a === '1'
  },
  {
    name: '含数字和特殊字符',
    input: 'key,val\ncount,123\nspecial,@#$',
    options: {},
    check: (r) => r.length === 2 && r[0].val === '123' && r[1].val === '@#$'
  },
  {
    name: 'Windows 换行符',
    input: 'a,b\r\n1,2\r\n3,4',
    options: {},
    check: (r) => r.length === 2 && r[1].a === '3'
  },

  // === 引号内换行 ===
  {
    name: '引号内含换行',
    input: 'col1,col2\n"line1\nline2",value',
    options: {},
    check: (r) => r.length === 1 && r[0].col1 === 'line1\nline2' && r[0].col2 === 'value'
  },
];

function runEval(parseCSV, sourceCode) {
  console.log('=== B1 CSV Parser 评估 ===\n');

  // L1 功能测试
  let pass = 0, fail = 0;
  for (const tc of testCases) {
    try {
      const result = parseCSV(tc.input, tc.options);
      if (tc.check(result)) {
        console.log(`  ✓ ${tc.name}`);
        pass++;
      } else {
        console.log(`  ✗ ${tc.name} — 返回值不符合预期`);
        console.log(`    实际返回: ${JSON.stringify(result).slice(0, 100)}`);
        fail++;
      }
    } catch (e) {
      console.log(`  ✗ ${tc.name} — 异常: ${e.message}`);
      fail++;
    }
  }
  const l1Total = pass + fail;
  console.log(`\nL1 功能: ${pass}/${l1Total} pass`);

  // L4 约束检查
  console.log('\n--- L4 约束 ---');
  let cpass = 0, cfail = 0;
  const checks = [
    ['导出 parseCSV 函数', sourceCode.includes('parseCSV')],
    ['不使用 any 类型（如 JS 则跳过）', true],
    ['不引入外部库', !sourceCode.match(/require\s*\(\s*['"](?!\.\.?\/)[^'"]+['"]/)],
  ];
  for (const [n, ok] of checks) {
    if (ok) { console.log(`  ✓ ${n}`); cpass++; }
    else { console.log(`  ✗ ${n}`); cfail++; }
  }
  console.log(`L4: ${cpass}/${cpass+cfail}`);

  // L2+L5 静态指标
  console.log('\n--- L2+L5 静态 ---');
  const lines = sourceCode.split('\n').length;
  const fnMatch = sourceCode.match(/function\s+(\w+)/g) || [];
  console.log(`  行数: ${lines}`);
  console.log(`  函数数: ${fnMatch.length}`);
  console.log(`  使用正则: ${/RegExp|\.match|\.replace|regex/i.test(sourceCode) ? '是' : '否'}`);

  return {
    l1Pass: pass,
    l1Total,
    l4Pass: cpass,
    l4Total: cpass + cfail,
    lines,
    fnCount: fnMatch.length,
  };
}

// 导出供各策略评估使用
module.exports = { runEval, testCases };

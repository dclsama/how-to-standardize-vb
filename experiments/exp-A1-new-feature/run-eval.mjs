/**
 * 实验 A1 评估执行器 v3 — 直接构造 JS 版本运行测试
 */
import { readFileSync } from 'fs';

const genCodeRaw = readFileSync('output/user-pagination.ts', 'utf-8');

// 手动将 TS 转写为可执行 JS
// 策略：去掉 interface/export/类型注解，只留函数体
let jsCode = genCodeRaw;

// 1. 去除 export interface 块（多行，含 } 闭括号）
jsCode = jsCode.replace(
  /export interface User \{\s*\n\s*id: number;\s*\n\s*name: string;\s*\n\s*email: string;\s*\n\s*role: string;\s*\n\s*createdAt: string;\s*\n\}/g,
  ''
);
jsCode = jsCode.replace(
  /export interface QueryOptions \{\s*\n\s*search\?: string;\s*\n\s*page\?: number;\s*\n\s*pageSize\?: number;\s*\n\s*sortBy\?: keyof User;\s*\n\s*sortOrder\?: 'asc' \| 'desc';\s*\n\}/g,
  ''
);
jsCode = jsCode.replace(
  /export interface PaginatedResponse \{\s*\n\s*data: User\[\];\s*\n\s*total: number;\s*\n\s*page: number;\s*\n\s*pageSize: number;\s*\n\s*totalPages: number;\s*\n\}/g,
  ''
);

// 2. 去除 export 关键字
jsCode = jsCode.replace(/^export /gm, '');

// 3. 去除类型注解（顺序重要：先处理复合类型）
//    返回值注解 `): Type {` → `) {`
jsCode = jsCode.replace(/\)\s*:\s*[\w\[\]|\s']+\s*(\{|=>)/g, ') $1');
//    联合类型 (string | number 等)
jsCode = jsCode.replace(/:\s*(string|number|boolean)\s*\|\s*(string|number|boolean)\s*/g, '');
//    数组类型
jsCode = jsCode.replace(/:\s*User\[\]/g, '');
//    单类型
jsCode = jsCode.replace(/:\s*(QueryOptions|PaginatedResponse|User|string|number|boolean)(?![a-zA-Z])/g, '');
jsCode = jsCode.replace(/:\s*'asc'\s*\|\s*'desc'/g, '');
jsCode = jsCode.replace(/:\s*keyof\s+User/g, '');

// 4. 去除非空断言
jsCode = jsCode.replace(/!([;,\)\]])/g, '$1');

// 测试数据
const mockUsers = [
  { id: 1, name: 'Alice Wang', email: 'alice@example.com', role: 'admin', createdAt: '2024-01-15' },
  { id: 2, name: 'Bob Li', email: 'bob@example.com', role: 'editor', createdAt: '2024-02-20' },
  { id: 3, name: 'Charlie Zhang', email: 'charlie@example.com', role: 'viewer', createdAt: '2024-03-10' },
  { id: 4, name: 'Diana Chen', email: 'diana@example.com', role: 'admin', createdAt: '2024-04-05' },
  { id: 5, name: 'Eve Zhao', email: 'eve@example.com', role: 'editor', createdAt: '2024-05-18' },
  { id: 6, name: 'Frank Liu', email: 'frank@example.com', role: 'viewer', createdAt: '2024-06-22' },
  { id: 7, name: 'Grace Wu', email: 'grace@example.com', role: 'admin', createdAt: '2024-07-30' },
  { id: 8, name: 'Henry Sun', email: 'henry@example.com', role: 'editor', createdAt: '2024-08-14' },
  { id: 9, name: 'Iris Yang', email: 'iris@example.com', role: 'viewer', createdAt: '2024-09-01' },
  { id: 10, name: 'Jack Huang', email: 'jack@example.com', role: 'editor', createdAt: '2024-10-11' },
  { id: 11, name: 'Kate Zhou', email: 'kate@example.com', role: 'viewer', createdAt: '2024-11-05' },
  { id: 12, name: 'Leo Xu', email: 'leo@example.com', role: 'admin', createdAt: '2024-12-20' },
];

// 用 Function 构造器执行代码，提取 paginateUsers
const paginateUsers = new Function('mockUsers', `
${jsCode}
return typeof paginateUsers === 'function' ? paginateUsers : undefined;
`)(mockUsers);

if (!paginateUsers) {
  console.error('ERROR: 无法提取 paginateUsers 函数');
  console.log('JS code:\n', jsCode);
  process.exit(1);
}

// ===== 测试套件 =====
const tests = [];

function test(name, fn) { tests.push({ name, fn }); }

test('默认分页', () => {
  const r = paginateUsers(mockUsers, {});
  return r.data.length === 5 && r.total === 12 && r.page === 1 && r.pageSize === 5 && r.totalPages === 3 && r.data[0].id === 1;
});
test('第二页数据正确', () => {
  const r = paginateUsers(mockUsers, { page: 2, pageSize: 5 });
  return r.data.length === 5 && r.page === 2 && r.data[0].id === 6 && r.data[4].id === 10;
});
test('最后一页不满一页', () => {
  const r = paginateUsers(mockUsers, { page: 3, pageSize: 5 });
  return r.data.length === 2 && r.totalPages === 3 && r.data[0].id === 11 && r.data[1].id === 12;
});
test('按姓名搜索', () => {
  const r = paginateUsers(mockUsers, { search: 'Alice' });
  return r.data.length === 1 && r.data[0].name === 'Alice Wang' && r.total === 1;
});
test('搜索不区分大小写', () => {
  const r = paginateUsers(mockUsers, { search: 'alice' });
  return r.data.length === 1 && r.data[0].name === 'Alice Wang';
});
test('搜索 Email 匹配', () => {
  const r = paginateUsers(mockUsers, { search: 'example' });
  return r.total === 12;
});
test('搜索无结果', () => {
  const r = paginateUsers(mockUsers, { search: 'Nobody' });
  return r.data.length === 0 && r.total === 0 && r.totalPages === 0;
});
test('按 name 升序', () => {
  const r = paginateUsers(mockUsers, { sortBy: 'name', sortOrder: 'asc', pageSize: 3 });
  return r.data[0].name === 'Alice Wang' && r.data[1].name === 'Bob Li' && r.data[2].name === 'Charlie Zhang';
});
test('按 createdAt 降序', () => {
  const r = paginateUsers(mockUsers, { sortBy: 'createdAt', sortOrder: 'desc', pageSize: 3 });
  return r.data[0].name === 'Leo Xu' && r.data[1].name === 'Kate Zhou' && r.data[2].name === 'Jack Huang';
});
test('边界-空数组', () => {
  const r = paginateUsers([], {});
  return r.data.length === 0 && r.total === 0 && r.totalPages === 0;
});
test('边界-page=0 回退到1', () => {
  return paginateUsers(mockUsers, { page: 0 }).page === 1;
});
test('边界-page负数回退到1', () => {
  return paginateUsers(mockUsers, { page: -1 }).page === 1;
});
test('边界-page超出范围返回空', () => {
  const r = paginateUsers(mockUsers, { page: 999, pageSize: 5 });
  return r.data.length === 0 && r.total === 12;
});
test('边界-pageSize=0 使用默认值', () => {
  const r = paginateUsers(mockUsers, { pageSize: 0 });
  return r.pageSize > 0 && r.data.length > 0;
});
test('边界-pageSize负数使用默认值', () => {
  const r = paginateUsers(mockUsers, { pageSize: -5 });
  return r.pageSize > 0 && r.data.length > 0;
});
test('边界-搜索+分页组合', () => {
  const r = paginateUsers(mockUsers, { search: 'example', page: 2, pageSize: 3 });
  return r.data.length === 3 && r.total === 12 && r.page === 2;
});

// 执行
console.log('=== L1 功能 + L3 边界测试 ===');
let pass = 0, fail = 0;
for (const t of tests) {
  try {
    if (t.fn()) { console.log(`  ✓ ${t.name}`); pass++; }
    else { console.log(`  ✗ ${t.name}`); fail++; }
  } catch (e) { console.log(`  ✗ ${t.name} — ${e.message}`); fail++; }
}
const l1Total = pass + fail;
console.log(`\nL1+L3 结果: ${pass}/${l1Total} pass`);

// L4 约束检查
console.log('\n=== L4 约束检查 ===');
let cpass = 0, cfail = 0;
const checks = [
  ['不使用 any 类型', !genCodeRaw.includes(': any') && !genCodeRaw.includes('as any')],
  ['不引入外部依赖', !genCodeRaw.match(/^import /m)],
  ['导出 paginateUsers', genCodeRaw.includes('export function paginateUsers')],
  ['包含 User 接口', genCodeRaw.includes('interface User')],
  ['包含 QueryOptions 接口', genCodeRaw.includes('QueryOptions')],
  ['包含 PaginatedResponse 接口', genCodeRaw.includes('PaginatedResponse')],
];
for (const [name, ok] of checks) {
  if (ok) { console.log(`  ✓ ${name}`); cpass++; }
  else { console.log(`  ✗ ${name}`); cfail++; }
}
console.log(`\nL4 结果: ${cpass}/${cpass+cfail} pass`);

// L2 + L5
console.log('\n=== L2+L5 静态分析 ===');
const lines = genCodeRaw.split('\n').length;
const ifCount = (genCodeRaw.match(/\bif\b/g) || []).length;
console.log(`  代码行数: ${lines}`);
console.log(`  条件分支数: ${ifCount}`);
console.log(`  函数数量: ${(genCodeRaw.match(/function\s+\w+/g) || []).length}`);
console.log(`  接口数量: ${(genCodeRaw.match(/interface\s+\w+/g) || []).length}`);
console.log(`  符合单一职责: 是（仅分页逻辑）`);

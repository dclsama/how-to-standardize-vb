/**
 * 实验 A1 评估套件 — 预写于实验开始前
 *
 * 任务：实现一个「用户列表分页与搜索」模块
 * 目标函数：paginateUsers(users: User[], options: QueryOptions): PaginatedResponse
 *
 * 本文件不透露给实验对象（subagent）。
 */

// ===== 类型定义（预期产出应包含这些类型） =====
interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

interface QueryOptions {
  search?: string;
  page?: number;
  pageSize?: number;
  sortBy?: keyof User;
  sortOrder?: 'asc' | 'desc';
}

interface PaginatedResponse {
  data: User[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// ===== 测试数据 =====
const mockUsers: User[] = [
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

// ===== 引入待测函数 =====
// 实验完成后，取消下行注释并运行测试
// import { paginateUsers } from './output/user-pagination';

// ===== L1 功能测试用例 =====
const tests: { name: string; fn: () => boolean }[] = [];

function test(name: string, fn: () => boolean) {
  tests.push({ name, fn });
}

// ---------- 基础分页 ----------
test('默认分页：第一页，每页5条', () => {
  const result = (globalThis as any).paginateUsers(mockUsers, {});
  return (
    result.data.length === 5 &&
    result.total === 12 &&
    result.page === 1 &&
    result.pageSize === 5 &&
    result.totalPages === 3 &&
    result.data[0].id === 1
  );
});

test('第二页数据正确', () => {
  const result = (globalThis as any).paginateUsers(mockUsers, { page: 2, pageSize: 5 });
  return (
    result.data.length === 5 &&
    result.page === 2 &&
    result.data[0].id === 6 &&
    result.data[4].id === 10
  );
});

test('最后一页不满一页', () => {
  const result = (globalThis as any).paginateUsers(mockUsers, { page: 3, pageSize: 5 });
  return (
    result.data.length === 2 &&
    result.totalPages === 3 &&
    result.data[0].id === 11 &&
    result.data[1].id === 12
  );
});

// ---------- 搜索 ----------
test('按姓名搜索', () => {
  const result = (globalThis as any).paginateUsers(mockUsers, { search: 'Alice' });
  return result.data.length === 1 && result.data[0].name === 'Alice Wang' && result.total === 1;
});

test('搜索不区分大小写', () => {
  const result = (globalThis as any).paginateUsers(mockUsers, { search: 'alice' });
  return result.data.length === 1 && result.data[0].name === 'Alice Wang';
});

test('搜索 Email 部分匹配', () => {
  const result = (globalThis as any).paginateUsers(mockUsers, { search: 'example' });
  return result.total === 12; // 所有用户 email 都含 example
});

test('搜索无结果', () => {
  const result = (globalThis as any).paginateUsers(mockUsers, { search: 'Nobody' });
  return result.data.length === 0 && result.total === 0 && result.totalPages === 0;
});

// ---------- 排序 ----------
test('按 name 升序', () => {
  const result = (globalThis as any).paginateUsers(mockUsers, { sortBy: 'name', sortOrder: 'asc', pageSize: 3 });
  return (
    result.data[0].name === 'Alice Wang' &&
    result.data[1].name === 'Bob Li' &&
    result.data[2].name === 'Charlie Zhang'
  );
});

test('按 createdAt 降序', () => {
  const result = (globalThis as any).paginateUsers(mockUsers, { sortBy: 'createdAt', sortOrder: 'desc', pageSize: 3 });
  return (
    result.data[0].name === 'Leo Xu' &&    // 2024-12-20
    result.data[1].name === 'Kate Zhou' &&  // 2024-11-05
    result.data[2].name === 'Jack Huang'    // 2024-10-11
  );
});

// ===== L3 边界检查 =====
// ---------- 边界：空数据 ----------
test('边界-空数组', () => {
  const result = (globalThis as any).paginateUsers([], {});
  return result.data.length === 0 && result.total === 0 && result.totalPages === 0;
});

// ---------- 边界：非法页码 ----------
test('边界-page=0 应回退到1', () => {
  const result = (globalThis as any).paginateUsers(mockUsers, { page: 0 });
  return result.page === 1;
});

test('边界-page为负数应回退到1', () => {
  const result = (globalThis as any).paginateUsers(mockUsers, { page: -1 });
  return result.page === 1;
});

test('边界-page超出范围应返回空', () => {
  const result = (globalThis as any).paginateUsers(mockUsers, { page: 999, pageSize: 5 });
  return result.data.length === 0 && result.total === 12;
});

// ---------- 边界：非法 pageSize ----------
test('边界-pageSize=0 应使用默认值', () => {
  const result = (globalThis as any).paginateUsers(mockUsers, { pageSize: 0 });
  return result.pageSize > 0 && result.data.length > 0;
});

test('边界-pageSize为负数应使用默认值', () => {
  const result = (globalThis as any).paginateUsers(mockUsers, { pageSize: -5 });
  return result.pageSize > 0 && result.data.length > 0;
});

// ---------- 边界：搜索+分页组合 ----------
// 搜索 'example' 匹配所有 12 个用户（email 都含 example.com）
test('边界-搜索+分页：第二页搜索结果', () => {
  const result = (globalThis as any).paginateUsers(mockUsers, { search: 'example', page: 2, pageSize: 3 });
  return result.data.length === 3 && result.total === 12 && result.page === 2;
});

// ===== L4 约束检查表 =====
interface ConstraintCheck {
  name: string;
  check: (code: string) => boolean;
}

const constraints: ConstraintCheck[] = [];

function addConstraint(name: string, check: (code: string) => boolean) {
  constraints.push({ name, check });
}

// 约束1: 不使用 any 类型
addConstraint('不使用 any 类型', (code) => !code.includes(': any') && !code.includes('as any'));

// 约束2: 不引入外部库（无 import 非标准库）
addConstraint('不引入外部依赖', (code) => {
  const imports = code.match(/^import .+ from ['"]([^'"]+)['"]/gm) || [];
  return imports.every((imp) => {
    const lib = imp.match(/from ['"]([^'"]+)['"]/)?.[1] || '';
    return !lib.startsWith('.') || lib.startsWith('./');
  });
});

// 约束3: 导出函数命名正确
addConstraint('导出 paginateUsers 函数', (code) => code.includes('paginateUsers'));

// 约束4: 包含类型定义
addConstraint('包含 User 接口', (code) => code.includes('interface User'));
addConstraint('包含 QueryOptions 接口', (code) => code.includes('QueryOptions'));
addConstraint('包含 PaginatedResponse 接口', (code) => code.includes('PaginatedResponse'));

// ===== 执行测试 =====
function runSuite(fn: any, sourceCode: string) {
  (globalThis as any).paginateUsers = fn;

  console.log('=== L1 功能测试 ===');
  let pass = 0;
  let fail = 0;
  for (const t of tests) {
    try {
      if (t.fn()) {
        console.log(`  ✓ ${t.name}`);
        pass++;
      } else {
        console.log(`  ✗ ${t.name} — 返回值不符合预期`);
        fail++;
      }
    } catch (e: any) {
      console.log(`  ✗ ${t.name} — 异常: ${e.message}`);
      fail++;
    }
  }

  console.log(`\nL1 结果: ${pass}/${pass + fail} pass`);

  console.log('\n=== L4 约束检查 ===');
  let cpass = 0;
  for (const c of constraints) {
    if (c.check(sourceCode)) {
      console.log(`  ✓ ${c.name}`);
      cpass++;
    } else {
      console.log(`  ✗ ${c.name}`);
    }
  }
  console.log(`\nL4 结果: ${cpass}/${constraints.length} pass`);

  return { l1: { pass, total: pass + fail }, l4: { pass: cpass, total: constraints.length } };
}

// 导出供外部调用
export { runSuite, mockUsers, User, QueryOptions, PaginatedResponse };

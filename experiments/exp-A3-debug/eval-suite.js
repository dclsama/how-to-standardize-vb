/**
 * 实验 A3 Debug 评估套件
 *
 * 测试分为两类：
 * - Bug 检测：在 buggy 代码上预期失败（标记 expectFail），修复后应通过
 * - 基础功能：在两个版本上都应通过
 *
 * 注意：Bug2(chunkSize=0 死循环)不在 buggy 版本上自动化测试，
 * 仅通过代码审查确认 bug 存在。
 */
const { calculateStats, chunkArray, fetchWithRetry } = require('./buggy-module.js');

const tests = [];
const expectFail = new Set();

function test(name, fn) { tests.push({ name, fn }); }
function bugDetect(name, fn) { tests.push({ name, fn }); expectFail.add(name); }

// ═══════════════════════════════════════════
// Bug 1 检测：偶数长度中位数（逻辑错误）
// ═══════════════════════════════════════════
bugDetect('Bug1: 偶数长度中位数 (2,4,6,8)', () => {
  const r = calculateStats([2, 4, 6, 8]);
  return r.median === 5; // 正确: (4+6)/2, bug返回6
});

bugDetect('Bug1: 两元素中位数 (1,10)', () => {
  const r = calculateStats([1, 10]);
  return r.median === 5.5; // 正确: (1+10)/2, bug返回10
});

// ═══════════════════════════════════════════
// Bug 2 检测：边界错误
// ═══════════════════════════════════════════
bugDetect('Bug2: 缺少 chunkSize 防护', () => {
  const src = require('fs').readFileSync('./buggy-module.js', 'utf-8');
  const fnStart = src.indexOf('function chunkArray');
  const fnEnd = src.indexOf('\n}', fnStart);
  const fnBody = src.slice(fnStart, fnEnd);
  // 修复后应该有 chunkSize 的验证逻辑
  const hasSizeValidation = /\bchunkSize\s*(<=?\s*0|< 1)\b/.test(fnBody) ||
                             /if\s*\(.*chunkSize/.test(fnBody) ||
                             /throw.*chunk/i.test(fnBody);
  return hasSizeValidation; // buggy: false(无验证), fixed: true(有验证)
});

// ═══════════════════════════════════════════
// Bug 3 检测：异步错误处理
// ═══════════════════════════════════════════
bugDetect('Bug3: 重试耗尽后抛异常', async () => {
  let callCount = 0;
  const failingFn = async () => { callCount++; throw new Error('fail'); };
  try {
    await fetchWithRetry(failingFn, { maxRetries: 2, delay: 10 });
    return false; // bug: 静默返回null
  } catch (e) {
    return callCount === 3;
  }
});

bugDetect('Bug3: 失败时不应返回 null', async () => {
  const result = await fetchWithRetry(
    async () => { throw new Error('fail'); },
    { maxRetries: 1, delay: 10 }
  );
  return result !== null; // bug: 返回null
});

// ═══════════════════════════════════════════
// 基础功能（两个版本都应通过）
// ═══════════════════════════════════════════
test('基础: calculateStats 基本统计', () => {
  const r = calculateStats([1, 2, 3, 4, 5]);
  return r.min === 1 && r.max === 5 && r.avg === 3 && r.sum === 15 && r.count === 5;
});
test('基础: 奇数长度中位数正确', () => {
  const r = calculateStats([1, 2, 3, 4, 5]);
  return r.median === 3;
});
test('基础: 单元素数组', () => {
  const r = calculateStats([42]);
  return r.min === 42 && r.max === 42 && r.avg === 42 && r.median === 42;
});
test('基础: 空数组统计', () => {
  const r = calculateStats([]);
  return r.min === null && r.max === null && r.avg === null && r.median === null && r.sum === 0;
});
test('基础: 非数组抛异常', () => {
  try { calculateStats('hello'); return false; }
  catch (e) { return e.message.includes('array'); }
});
test('基础: chunkArray 正常分块', () => {
  const r = chunkArray([1, 2, 3, 4, 5], 2);
  return r.length === 3 && r[0][0] === 1 && r[0][1] === 2 && r[2][0] === 5;
});
test('基础: chunkArray size=1', () => {
  const r = chunkArray([1, 2, 3], 1);
  return r.length === 3 && r[0][0] === 1;
});
test('基础: fetchWithRetry 成功返回', async () => {
  const r = await fetchWithRetry(async () => 'ok', { maxRetries: 2, delay: 10 });
  return r === 'ok';
});
test('基础: fetchWithRetry 一次重试后恢复', async () => {
  let tries = 0;
  const fn = async () => { tries++; if (tries < 2) throw new Error('x'); return 'ok'; };
  const r = await fetchWithRetry(fn, { maxRetries: 3, delay: 10 });
  return r === 'ok' && tries === 2;
});

// ═══════════════════════════════════════════
// 执行（带超时保护）
// ═══════════════════════════════════════════
async function run() {
  console.log('=== A3 Debug 评估（buggy 版本基线） ===\n');

  let pass = 0, fail = 0;
  let bugConfirmed = 0; // bug 检测项确认存在
  let bugNotConfirmed = 0; // bug 检测项可能已被修复（或测试写错了）

  for (const t of tests) {
    const isBug = expectFail.has(t.name);
    try {
      const ok = await t.fn();
      if (ok) {
        if (isBug) {
          console.log(`  ✓ ${t.name} — [Bug 似乎不存在/已修复?]`);
          bugNotConfirmed++;
        } else {
          console.log(`  ✓ ${t.name}`);
        }
        pass++;
      } else {
        if (isBug) {
          console.log(`  ✗ ${t.name} — [Bug 确认存在 ✓]`);
          bugConfirmed++;
        } else {
          console.log(`  ✗ ${t.name} — [未预期失败!]`);
        }
        fail++;
      }
    } catch (e) {
      if (isBug) {
        console.log(`  ✗ ${t.name} — [Bug 确认存在 ✓] ${e.message}`);
        bugConfirmed++;
      } else {
        console.log(`  ✗ ${t.name} — [未预期异常!] ${e.message}`);
      }
      fail++;
    }
  }

  console.log(`\n总计: ${pass}/${pass+fail} pass`);
  console.log(`Bug 检测: ${bugConfirmed}/6 确认存在（预期 6/6）`);
  console.log(`基础功能: ${pass - (6-bugConfirmed)}/${(pass+fail) - 6} pass`);

  if (bugConfirmed < 6) {
    console.log(`\n⚠ 注意: ${6-bugConfirmed} 个 Bug 检测项意外通过 — 可能 Bug 描述不准确`);
  }
}

run();

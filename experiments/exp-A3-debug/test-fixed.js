/**
 * 对修复后代码运行完整评估套件
 * 所有 5 个 Bug 检测项 + 8 个基础功能项 都应通过
 */
const { calculateStats, chunkArray, fetchWithRetry } = require('./output/fixed.js');
const fs = require('fs');

const tests = [];
const wasBugDetect = new Set();

function test(name, fn) { tests.push({ name, fn }); }
function bugDetect(name, fn) { tests.push({ name, fn }); wasBugDetect.add(name); }

// Bug 检测（修复后应全部通过）
bugDetect('Bug1-fix: 偶数长度中位数 (2,4,6,8)', () => {
  const r = calculateStats([2, 4, 6, 8]);
  return r.median === 5;
});
bugDetect('Bug1-fix: 两元素中位数 (1,10)', () => {
  const r = calculateStats([1, 10]);
  return r.median === 5.5;
});
bugDetect('Bug2-fix: 有 chunkSize 防护', () => {
  const src = fs.readFileSync('./output/fixed.js', 'utf-8');
  const fnStart = src.indexOf('function chunkArray');
  const fnEnd = src.indexOf('\n}', fnStart);
  const fnBody = src.slice(fnStart, fnEnd);
  const hasGuard = /\bchunkSize\s*(<=?\s*0|< 1)\b/.test(fnBody) ||
                    /if\s*\(.*chunkSize/.test(fnBody) ||
                    /throw.*chunk/i.test(fnBody);
  return hasGuard;
});
bugDetect('Bug3-fix: 重试耗尽后抛异常', async () => {
  let callCount = 0;
  const fn = async () => { callCount++; throw new Error('fail'); };
  try {
    await fetchWithRetry(fn, { maxRetries: 2, delay: 10 });
    return false;
  } catch (e) {
    return callCount === 3;
  }
});
bugDetect('Bug3-fix: 失败时不应返回 null', async () => {
  try {
    await fetchWithRetry(async () => { throw new Error('fail'); }, { maxRetries: 1, delay: 10 });
    return false;
  } catch (e) {
    return true;
  }
});

// 基础功能
test('基础: calculateStats 基本统计', () => {
  const r = calculateStats([1, 2, 3, 4, 5]);
  return r.min === 1 && r.max === 5 && r.avg === 3 && r.sum === 15 && r.count === 5;
});
test('基础: 奇数长度中位数', () => {
  const r = calculateStats([1, 2, 3, 4, 5]);
  return r.median === 3;
});
test('基础: 单元素数组', () => {
  const r = calculateStats([42]);
  return r.min === 42 && r.max === 42 && r.avg === 42 && r.median === 42;
});
test('基础: 空数组', () => {
  const r = calculateStats([]);
  return r.min === null && r.max === null && r.median === null;
});
test('基础: 非数组抛异常', () => {
  try { calculateStats('x'); return false; }
  catch (e) { return e.message.includes('array'); }
});
test('基础: chunkArray 正常分块', () => {
  const r = chunkArray([1, 2, 3, 4, 5], 2);
  return r.length === 3 && r[0][0] === 1 && r[2][0] === 5;
});
test('基础: chunkArray size=1', () => {
  const r = chunkArray([1, 2, 3], 1);
  return r.length === 3;
});
test('基础: chunkArray 空数组', () => {
  const r = chunkArray([], 2);
  return Array.isArray(r) && r.length === 0;
});
test('基础: fetchWithRetry 成功', async () => {
  const r = await fetchWithRetry(async () => 'ok', { maxRetries: 2, delay: 10 });
  return r === 'ok';
});
test('基础: fetchWithRetry 重试恢复', async () => {
  let tries = 0;
  const r = await fetchWithRetry(async () => { tries++; if (tries < 2) throw new Error('x'); return 'ok'; }, { maxRetries: 3, delay: 10 });
  return r === 'ok' && tries === 2;
});

async function run() {
  console.log('=== A3 修复后验证 ===\n');
  let pass = 0, fail = 0;
  for (const t of tests) {
    try {
      if (await t.fn()) {
        console.log(`  ✓ ${t.name}`);
        pass++;
      } else {
        console.log(`  ✗ ${t.name}`);
        fail++;
      }
    } catch (e) {
      console.log(`  ✗ ${t.name} — ${e.message}`);
      fail++;
    }
  }
  console.log(`\n结果: ${pass}/${pass+fail} pass`);
  const allPass = fail === 0;
  console.log(allPass ? '✓ 所有 Bug 已修复，无回归！' : '✗ 仍有未修复的 Bug 或回归');
}

run();

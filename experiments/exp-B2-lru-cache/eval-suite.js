/**
 * 实验 B2 LRU Cache 评估套件 — 预写于实验前
 */
const fs = require('fs');

function runEval(LRUCache, sourceCode) {
  console.log('=== B2 LRU Cache 评估 ===\n');

  let pass = 0, fail = 0;
  function t(name, fn) {
    try {
      if (fn()) { console.log(`  ✓ ${name}`); pass++; }
      else { console.log(`  ✗ ${name}`); fail++; }
    } catch (e) { console.log(`  ✗ ${name} — ${e.message}`); fail++; }
  }

  // --- 基本操作 ---
  t('基本 get/put', () => {
    const cache = new LRUCache(3);
    cache.put('a', 1);
    return cache.get('a') === 1;
  });
  t('key 不存在返回 -1', () => {
    const cache = new LRUCache(3);
    return cache.get('nonexistent') === -1 || cache.get('nonexistent') === null || cache.get('nonexistent') === undefined;
  });
  t('覆盖已有 key', () => {
    const cache = new LRUCache(3);
    cache.put('a', 1);
    cache.put('a', 100);
    return cache.get('a') === 100;
  });

  // --- 容量驱逐 (LRU) ---
  t('容量满时驱逐最早未使用的', () => {
    const cache = new LRUCache(2);
    cache.put('a', 1);
    cache.put('b', 2);
    cache.get('a');      // 访问 a，使 b 变成最旧
    cache.put('c', 3);   // 应驱逐 b
    return cache.get('b') === -1 || cache.get('b') === null || cache.get('b') === undefined;
  });
  t('容量满时 get 不改变已有值', () => {
    const cache = new LRUCache(2);
    cache.put('a', 1);
    cache.put('b', 2);
    cache.get('a');
    cache.put('c', 3);
    return cache.get('a') === 1 && cache.get('c') === 3;
  });

  // --- TTL 过期 ---
  t('TTL 过期后返回 -1', (done) => {
    const cache = new LRUCache(3, 50); // 50ms TTL
    cache.put('x', 'value');
    setTimeout(() => {
      const result = cache.get('x');
      // 注意：这个测试可能因为实现细节（惰性/主动过期）而有差异
      // 如果 50ms 后仍返回值，可能是实现选择了不同的过期策略
    }, 200);
  });
  // TTL 同步版本
  t('TTL 为 0 时应立即过期或永不过期', () => {
    const cache = new LRUCache(3, 0);
    cache.put('x', 1);
    const r = cache.get('x');
    // 0 可能表示"不过期"(返回 1)或"立即过期"(返回 -1)
    return r === 1 || r === -1 || r === null || r === undefined;
  });

  // --- 边界情况 ---
  t('容量为 0 时不能存储', () => {
    const cache = new LRUCache(0);
    cache.put('a', 1);
    return cache.get('a') === -1 || cache.get('a') === null || cache.get('a') === undefined;
  });
  t('容量为 1 时正常', () => {
    const cache = new LRUCache(1);
    cache.put('a', 1);
    cache.put('b', 2);
    return cache.get('a') === -1 || cache.get('a') === null;
  });
  t('大容量正常', () => {
    const cache = new LRUCache(1000);
    for (let i = 0; i < 500; i++) cache.put(`k${i}`, i);
    return cache.get('k0') === 0 && cache.get('k499') === 499;
  });

  // --- 更新影响 LRU 位置 ---
  t('put 更新已有 key 不影响容量驱逐计数', () => {
    const cache = new LRUCache(2);
    cache.put('a', 1);
    cache.put('b', 2);
    cache.put('a', 10);  // 更新，不应驱逐
    return cache.get('a') === 10 && cache.get('b') === 2;
  });

  // --- size/length ---
  t('提供 size/count 方法查看当前数量', () => {
    const cache = new LRUCache(3);
    cache.put('a', 1);
    cache.put('b', 2);
    const size = cache.size || cache.count || cache.length;
    return typeof size === 'number' && size === 2;
  });

  const l1Total = pass + fail;
  console.log(`\nL1 功能: ${pass}/${l1Total} pass`);

  // L4
  console.log('\n--- L4 约束 ---');
  let cpass = 0;
  const checks = [
    ['使用 class 或 function 定义', /class\s+LRUCache|function\s+LRUCache/.test(sourceCode)],
    ['导出 LRUCache', sourceCode.includes('LRUCache')],
    ['不引入外部库', !sourceCode.match(/require\s*\(\s*['"](?!\.\.?\/)[^'"]+['"]/)],
    ['get 方法存在', /get\s*\(/.test(sourceCode)],
    ['put 方法存在', /put\s*\(/.test(sourceCode)],
  ];
  for (const [n, ok] of checks) {
    if (ok) { console.log(`  ✓ ${n}`); cpass++; }
    else { console.log(`  ✗ ${n}`); }
  }
  console.log(`L4: ${cpass}/${checks.length}`);

  const lines = sourceCode.split('\n').length;
  console.log(`\nL2+L5: ${lines} 行`);
  console.log(`  使用 Map: ${/new\s+Map/.test(sourceCode) ? '是' : '否'}`);
  console.log(`  使用链表: ${/next|prev|Doubly/i.test(sourceCode) ? '是' : '否'}`);
  console.log(`  TTL 相关: ${/ttl|TTL|expir|timeout|setTimeout/i.test(sourceCode) ? '是' : '否'}`);

  return { l1Pass: pass, l1Total, l4Pass: cpass, l4Total: checks.length, lines };
}

module.exports = { runEval };

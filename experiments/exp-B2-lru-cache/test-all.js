const fs = require('fs');

function runOne(label, file) {
  console.log(`\n${'='.repeat(60)}`);
  console.log(label);
  console.log('='.repeat(60));

  try {
    const mod = require(file);
    const LRUCache = typeof mod === 'function' ? mod : (mod.LRUCache || mod.default);

    let pass = 0, fail = 0;
    const t = (name, fn) => {
      try {
        if (fn()) { console.log(`  ✓ ${name}`); pass++; }
        else { console.log(`  ✗ ${name}`); fail++; }
      } catch (e) { console.log(`  ✗ ${name} — ${e.message}`); fail++; }
    };

    // 基本
    t('basic get/put', () => { const c=new LRUCache(3); c.put('a',1); return c.get('a')===1; });
    t('key不存在返回-1', () => { const c=new LRUCache(3); return c.get('x')===-1; });

    // LRU 驱逐
    t('LRU驱逐', () => {
      const c=new LRUCache(2); c.put('a',1); c.put('b',2); c.get('a'); c.put('c',3);
      return c.get('b')===-1;
    });

    // 容量=0
    t('capacity=0不存储', () => { const c=new LRUCache(0); c.put('a',1); return c.get('a')===-1; });

    // 更新key
    t('更新已有key', () => { const c=new LRUCache(2); c.put('a',1); c.put('a',10); return c.get('a')===10; });

    // 更新不触发驱逐
    t('更新不驱逐', () => {
      const c=new LRUCache(2); c.put('a',1); c.put('b',2); c.put('a',10);
      return c.get('a')===10 && c.get('b')===2;
    });

    // TTL
    t('TTL未过期', () => {
      const c=new LRUCache(3, 60000); c.put('a',1); return c.get('a')===1;
    });

    // size
    t('size方法', () => {
      const c=new LRUCache(5); c.put('a',1); c.put('b',2);
      const s = c.size || c.count || c.length;
      return typeof s === 'number' && s === 2;
    });

    const total = pass+fail;
    console.log(`\n  ${label}: ${pass}/${total} pass`);

    const code = fs.readFileSync(file, 'utf-8');
    const lines = code.split('\n').length;
    const hasMap = /new\s+Map/.test(code);
    const hasList = /next|prev|Doubly|Node/.test(code);
    const hasTTL = /ttl|TTL|expir|setTimeout/i.test(code);
    console.log(`  行数:${lines} Map:${hasMap?'Y':'N'} 链表:${hasList?'Y':'N'} TTL:${hasTTL?'Y':'N'}`);

    return { pass, total, lines, hasMap, hasList, hasTTL };
  } catch (e) {
    console.log(`  加载/执行失败: ${e.message}`);
    return { error: e.message };
  }
}

const results = {
  P1: runOne('P1 极简', './output/p1-minimal.js'),
  P2: runOne('P2 结构化', './output/p2-structured.js'),
  P3: runOne('P3 分步引导', './output/p3-stepbystep.js'),
  P4: runOne('P4 规范驱动', './output/p4-spec-driven.js'),
};

// 汇总
console.log('\n' + '='.repeat(60));
console.log('B2 对照实验汇总');
console.log('='.repeat(60));
console.log('策略     | L1通过率   | 行数 | Map | 链表 | TTL');
console.log('--------|-----------|------|-----|------|----');
for (const [name, r] of Object.entries(results)) {
  if (r.error) console.log(`${name.padEnd(7)} | 加载失败 | - | - | - | -`);
  else console.log(`${name.padEnd(7)} | ${String(r.pass).padEnd(3)}/${r.total}   | ${String(r.lines).padEnd(4)} | ${r.hasMap?'Y':'N'}   | ${r.hasList?'Y':'N'}    | ${r.hasTTL?'Y':'N'}`);
}

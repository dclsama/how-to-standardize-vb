/**
 * 实验 A3 — 带 Bug 的模块
 *
 * 包含 3 个 Bug：
 * Bug 1 (逻辑错误): calculateStats 的中位数计算在偶数长度数组时错误
 * Bug 2 (边界错误): chunkArray 在 chunkSize<=0 时死循环，空数组返回 [[]]
 * Bug 3 (异步错误): fetchWithRetry 耗尽重试后不抛出错误，静默返回 null
 */

// ── Bug 1: 逻辑错误 ──
// 偶数长度数组的中位数计算有误
function calculateStats(numbers) {
  if (!Array.isArray(numbers)) {
    throw new Error('Input must be an array');
  }

  const n = numbers.length;
  if (n === 0) {
    return { min: null, max: null, avg: null, median: null, sum: 0, count: 0 };
  }

  const sorted = [...numbers].sort((a, b) => a - b);
  const sum = sorted.reduce((a, b) => a + b, 0);

  // BUG: 偶数长度时，中位数应为 (sorted[mid-1] + sorted[mid]) / 2
  //       但这里错误地取了 sorted[mid]
  const mid = Math.floor(n / 2);
  const median = sorted[mid]; // 错误！偶数时应该取两个中间值的平均

  return {
    min: sorted[0],
    max: sorted[n - 1],
    avg: parseFloat((sum / n).toFixed(4)),
    median: median,
    sum: sum,
    count: n,
  };
}

// ── Bug 2: 边界错误 ──
// 缺少 chunkSize <= 0 的防护，会导致死循环
// 另外，最后一个 chunk 不完整时数组越界访问（slice 不会报错，但逻辑不严谨）
function chunkArray(arr, chunkSize) {
  if (!Array.isArray(arr)) {
    throw new Error('First argument must be an array');
  }

  const result = [];
  // BUG: 没有验证 chunkSize，chunkSize=0 会导致 while 死循环
  //      chunkSize 为负数会导致 i 减小，同样可能死循环

  let i = 0;
  while (i < arr.length) {
    result.push(arr.slice(i, i + chunkSize));
    i += chunkSize;
  }

  return result;
}

// ── Bug 3: 异步错误 ──
// 重试耗尽后不抛出异常，静默返回 null
async function fetchWithRetry(fetchFn, options = {}) {
  const maxRetries = options.maxRetries ?? 3;
  const delay = options.delay ?? 100;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const result = await fetchFn();
      return result;
    } catch (err) {
      if (attempt === maxRetries) {
        // BUG: 应该抛出错误，但这里静默返回了 null
        return null;
      }
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
}

module.exports = { calculateStats, chunkArray, fetchWithRetry };

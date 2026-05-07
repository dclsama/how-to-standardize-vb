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

  // Fix: Correctly compute median for both odd and even length arrays
  const mid = Math.floor(n / 2);
  let median;
  if (n % 2 === 0) {
    median = (sorted[mid - 1] + sorted[mid]) / 2;
  } else {
    median = sorted[mid];
  }

  return {
    min: sorted[0],
    max: sorted[n - 1],
    avg: parseFloat((sum / n).toFixed(4)),
    median: median,
    sum: sum,
    count: n,
  };
}

function chunkArray(arr, chunkSize) {
  if (!Array.isArray(arr)) {
    throw new Error('First argument must be an array');
  }

  // Fix: Validate chunkSize must be a positive integer
  if (!Number.isInteger(chunkSize) || chunkSize <= 0) {
    throw new Error('chunkSize must be a positive integer');
  }

  const result = [];

  let i = 0;
  while (i < arr.length) {
    result.push(arr.slice(i, i + chunkSize));
    i += chunkSize;
  }

  return result;
}

async function fetchWithRetry(fetchFn, options = {}) {
  const maxRetries = options.maxRetries ?? 3;
  const delay = options.delay ?? 100;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const result = await fetchFn();
      return result;
    } catch (err) {
      if (attempt === maxRetries) {
        // Fix: Throw the error instead of silently returning null
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
}

module.exports = { calculateStats, chunkArray, fetchWithRetry };

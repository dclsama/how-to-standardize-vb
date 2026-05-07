/**
 * 实验 B1 — 策略 p1: 极简实现
 *
 * 解析 CSV 文本为对象数组。
 * 第一行为表头，后续行为数据行。
 *
 * 支持的特性：
 *   - 基础逗号分隔
 *   - 双引号包裹字段（内含逗号、换行）
 *   - 转义引号（"" → "）
 *   - 空字段
 *   - \r\n 和 \n 行尾
 *   - 尾随换行
 *   - 空输入
 */

function parseCSV(text, _opts) {
  if (!text) return [];

  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"') {
        if (next === '"') {
          // 转义引号 "" → "
          field += '"';
          i++; // skip next quote
        } else {
          // 引号结束
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        row.push(field);
        field = '';
      } else if (ch === '\n' && text[i - 1] !== '\r') {
        // \n (not preceded by \r)
        row.push(field);
        field = '';
        rows.push(row);
        row = [];
      } else if (ch === '\r' && next === '\n') {
        // \r\n
        row.push(field);
        field = '';
        rows.push(row);
        row = [];
        i++; // skip \n
      } else if (ch === '\r') {
        // standalone \r (rare but handle)
        row.push(field);
        field = '';
        rows.push(row);
        row = [];
      } else {
        field += ch;
      }
    }
  }

  // 残留字段/行
  row.push(field);
  // 忽略末尾仅含单个空串的空行
  if (row.length > 1 || row[0] !== '') {
    rows.push(row);
  }

  // 至少需要一行作为表头
  if (rows.length === 0) return [];

  const headers = rows[0];
  const result = [];

  for (let r = 1; r < rows.length; r++) {
    const obj = {};
    const cols = rows[r];
    for (let c = 0; c < headers.length; c++) {
      obj[headers[c]] = cols[c] !== undefined ? cols[c] : '';
    }
    result.push(obj);
  }

  return result;
}

// 导出供评估套件使用
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { parseCSV };
}

/**
 * parseCSV — 将 CSV 文本解析为对象数组。
 *
 * 策略: p2-structured
 * 逐字符扫描，用一个标志位跟踪是否处于引号字段内部，
 * 从而正确处理引号内的逗号、换行和转义引号。
 *
 * @param {string} csvText  - CSV 文本
 * @param {object} [options] - { delimiter: 字段分隔符，默认 ',' }
 * @returns {Array<Record<string, string>>}
 */
function parseCSV(csvText, options) {
  options = options || {};
  if (typeof csvText !== "string") {
    throw new TypeError("csvText must be a string");
  }

  var delimiter = options.delimiter || ",";
  // ---- 空输入 ----
  if (csvText.length === 0) {
    return [];
  }

  // ---- 逐字符解析为二维数组 (rows) ----
  var rows = [];
  var currentRow = [];
  var currentField = "";
  var inQuotes = false;

  for (var i = 0; i < csvText.length; i++) {
    var ch = csvText[i];
    var nextCh = i + 1 < csvText.length ? csvText[i + 1] : "";

    if (inQuotes) {
      if (ch === '"') {
        if (nextCh === '"') {
          // 转义引号: "" -> "
          currentField += '"';
          i++; // 跳过下一个引号
        } else {
          // 结束引号字段
          inQuotes = false;
        }
      } else {
        currentField += ch;
      }
    } else {
      if (ch === '"') {
        // 进入引号字段
        inQuotes = true;
      } else if (ch === delimiter) {
        // 字段结束
        currentRow.push(currentField);
        currentField = "";
      } else if (ch === "\n") {
        // 行结束 (Unix 风格)
        currentRow.push(currentField);
        currentField = "";
        rows.push(currentRow);
        currentRow = [];
      } else if (ch === "\r" && nextCh === "\n") {
        // 行结束 (Windows 风格 \r\n)
        currentRow.push(currentField);
        currentField = "";
        rows.push(currentRow);
        currentRow = [];
        i++; // 跳过 \n
      } else if (ch === "\r") {
        // 独立的 \r (老式 Mac 风格)
        currentRow.push(currentField);
        currentField = "";
        rows.push(currentRow);
        currentRow = [];
      } else {
        currentField += ch;
      }
    }
  }

  // ---- 处理最后一个字段 ----
  // 如果最后一个字符不是换行，需要把最后一个 field 和 row 收尾
  currentRow.push(currentField);
  if (currentRow.length > 1 || currentRow[0] !== "") {
    // 过滤掉由尾随换行产生的空行
    rows.push(currentRow);
  }

  // ---- 取出表头 ----
  var headers = rows[0];
  if (!headers || headers.length === 0) {
    return [];
  }

  // ---- 构建对象数组 ----
  var result = [];
  for (var r = 1; r < rows.length; r++) {
    var row = rows[r];
    var obj = {};
    for (var c = 0; c < headers.length; c++) {
      var val = c < row.length ? row[c] : "";
      obj[headers[c]] = val;
    }
    result.push(obj);
  }

  return result;
}

module.exports = parseCSV;

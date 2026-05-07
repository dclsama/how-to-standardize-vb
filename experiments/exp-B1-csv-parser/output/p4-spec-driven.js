/**
 * RFC 4180-compliant CSV parser.
 *
 * Converts CSV text into an array of JavaScript objects. The first non-empty
 * line is treated as the header row; each subsequent line becomes one object.
 *
 * @param {string} csvText - Raw CSV content
 * @param {Object}  [options]
 * @param {string}  [options.delimiter=','] - Field delimiter
 * @returns {Array<Record<string, string>>}
 */
function parseCSV(csvText, options) {
  options = options || {};
  var delimiter = options.delimiter !== undefined ? options.delimiter : ',';

  // Empty or whitespace-only input
  if (!csvText || !csvText.trim()) {
    return [];
  }

  var allRows = [];
  var currentRow = [];
  var currentField = '';
  var inQuotes = false;

  var len = csvText.length;
  for (var i = 0; i < len; i++) {
    var char = csvText[i];
    var nextChar = i + 1 < len ? csvText[i + 1] : '';

    if (inQuotes) {
      // Inside a quoted field
      if (char === '"') {
        if (nextChar === '"') {
          // Escaped quote  ""  ->  "
          currentField += '"';
          i++; // skip the second quote
        } else {
          // Closing quote of the field
          inQuotes = false;
        }
      } else {
        // Any character inside quotes is data (including delimiter, newline, CR)
        currentField += char;
      }
    } else {
      // Outside a quoted field
      if (char === '"') {
        if (currentField === '') {
          // Opening quote of a quoted field
          inQuotes = true;
        } else {
          // Quote in the middle of an unquoted field — treat as literal
          currentField += char;
        }
      } else if (char === delimiter) {
        // Field separator
        currentRow.push(currentField);
        currentField = '';
      } else if (char === '\r') {
        // Line ending (CR or CRLF)
        if (nextChar === '\n') {
          i++; // consume the LF in CRLF
        }
        currentRow.push(currentField);
        allRows.push(currentRow);
        currentRow = [];
        currentField = '';
      } else if (char === '\n') {
        // Line ending (LF)
        currentRow.push(currentField);
        allRows.push(currentRow);
        currentRow = [];
        currentField = '';
      } else {
        // Regular character
        currentField += char;
      }
    }
  }

  // Add the last field and the last row
  currentRow.push(currentField);
  if (currentRowHasContent(currentRow)) {
    allRows.push(currentRow);
  }

  // Remove trailing empty rows
  while (allRows.length > 0) {
    var lastRow = allRows[allRows.length - 1];
    if (isRowEmpty(lastRow)) {
      allRows.pop();
    } else {
      break;
    }
  }

  // No rows at all
  if (allRows.length === 0) {
    return [];
  }

  // First non-empty row is the header
  var headers = allRows[0];
  var dataRows = allRows.slice(1);

  return dataRows.map(function (row) {
    var obj = {};
    for (var j = 0; j < headers.length; j++) {
      obj[headers[j]] = j < row.length ? row[j] : '';
    }
    return obj;
  });
}

/**
 * A row has meaningful content if at least one field is non-empty.
 */
function currentRowHasContent(row) {
  for (var i = 0; i < row.length; i++) {
    if (row[i] !== '') {
      return true;
    }
  }
  return false;
}

/**
 * A row is considered empty when every field is the empty string.
 */
function isRowEmpty(row) {
  for (var i = 0; i < row.length; i++) {
    if (row[i] !== '') {
      return false;
    }
  }
  return true;
}

module.exports = { parseCSV: parseCSV };

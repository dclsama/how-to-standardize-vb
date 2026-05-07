/**
 * CSV to JSON Parser — State Machine Implementation
 *
 * Parses CSV text into an array of objects using the first row as headers.
 * Handles: quoted fields, embedded commas, escaped quotes (""), embedded
 * newlines inside quoted fields, CRLF line endings, trailing newlines,
 * empty fields, header-only input, and empty input.
 *
 * States:
 *   FIELD_START  — beginning of a new field
 *   UNQUOTED     — accumulating characters in an unquoted field
 *   QUOTED       — inside a quoted field (after opening ")
 *   AFTER_QUOTE  — saw a " inside a quoted field; resolving escaped-quote vs close-quote
 */

function parseCSV(csvText, options) {
  options = options || {};
  var delimiter = options.delimiter || ',';

  // Guard: empty input returns empty array
  if (!csvText || csvText.trim() === '') {
    return [];
  }

  var result = [];
  var headers = null;
  var currentField = '';
  var currentRow = [];
  var STATE = { FIELD_START: 1, UNQUOTED: 2, QUOTED: 3, AFTER_QUOTE: 4 };
  var state = STATE.FIELD_START;

  // Helper: push completed row into result or capture as header
  function processRow() {
    if (headers === null) {
      // First row becomes the header
      headers = currentRow.slice();
    } else {
      // Build an object keyed by headers; pad missing fields with ''
      if (currentRow.length > 0) {
        var obj = {};
        for (var j = 0; j < headers.length; j++) {
          obj[headers[j]] = j < currentRow.length ? currentRow[j] : '';
        }
        result.push(obj);
      }
    }
    currentRow = [];
    currentField = '';
  }

  // Single pass through all characters
  for (var i = 0; i < csvText.length; i++) {
    var ch = csvText[i];
    var nextCh = (i + 1 < csvText.length) ? csvText[i + 1] : null;

    switch (state) {

      // ---------------------------------------------------------------
      // FIELD_START: determine whether this field is quoted or unquoted
      // ---------------------------------------------------------------
      case STATE.FIELD_START:
        if (ch === '"') {
          // Opening quote → enter quoted mode
          state = STATE.QUOTED;
        } else if (ch === delimiter) {
          // Consecutive delimiter → empty field
          currentRow.push('');
          // stay in FIELD_START
        } else if (ch === '\n') {
          // Line feed → end of row
          currentRow.push(currentField);
          currentField = '';
          processRow();
          // state stays FIELD_START
        } else if (ch === '\r') {
          // Carriage return → end of row; consume following \n if present (CRLF)
          currentRow.push(currentField);
          currentField = '';
          if (nextCh === '\n') { i++; }
          processRow();
        } else {
          // Normal character → start accumulating unquoted field
          currentField += ch;
          state = STATE.UNQUOTED;
        }
        break;

      // ---------------------------------------------------------------
      // UNQUOTED: accumulate characters until a delimiter or newline
      // ---------------------------------------------------------------
      case STATE.UNQUOTED:
        if (ch === delimiter) {
          currentRow.push(currentField);
          currentField = '';
          state = STATE.FIELD_START;
        } else if (ch === '\n') {
          currentRow.push(currentField);
          currentField = '';
          processRow();
          state = STATE.FIELD_START;
        } else if (ch === '\r') {
          currentRow.push(currentField);
          currentField = '';
          if (nextCh === '\n') { i++; }
          processRow();
          state = STATE.FIELD_START;
        } else {
          currentField += ch;
        }
        break;

      // ---------------------------------------------------------------
      // QUOTED: inside a quoted field — accept everything except "
      // ---------------------------------------------------------------
      case STATE.QUOTED:
        if (ch === '"') {
          // Saw a quote — could be escaped quote or closing quote
          state = STATE.AFTER_QUOTE;
        } else {
          // Any character (including comma, newline) is part of the field
          currentField += ch;
        }
        break;

      // ---------------------------------------------------------------
      // AFTER_QUOTE: the character after a " inside a quoted field
      //   ""  → escaped literal quote
      //   ,   → closing quote + delimiter
      //   \n  → closing quote + end of row
      //   \r  → closing quote + end of row (CRLF)
      // ---------------------------------------------------------------
      case STATE.AFTER_QUOTE:
        if (ch === '"') {
          // Escaped quote: "" → literal "
          currentField += '"';
          state = STATE.QUOTED;
        } else if (ch === delimiter) {
          // Closing quote followed by delimiter
          currentRow.push(currentField);
          currentField = '';
          state = STATE.FIELD_START;
        } else if (ch === '\n') {
          // Closing quote followed by line feed
          currentRow.push(currentField);
          currentField = '';
          processRow();
          state = STATE.FIELD_START;
        } else if (ch === '\r') {
          // Closing quote followed by carriage return
          currentRow.push(currentField);
          currentField = '';
          if (nextCh === '\n') { i++; }
          processRow();
          state = STATE.FIELD_START;
        }
        // Any other character after a closing quote is malformed CSV;
        // we silently ignore it (the closing quote stands, and the
        // unexpected character is consumed without being added).
        break;
    }
  }

  // --- End of input: handle the final field/row (no trailing newline) ---
  // Only process if there is something accumulated that hasn't been flushed.
  if (state !== STATE.FIELD_START || currentField !== '' || currentRow.length > 0) {
    currentRow.push(currentField);
    processRow();
  }

  return result;
}

module.exports = parseCSV;

/**
 * Comprehensive unit tests for truncateText()
 *
 * Usage: node output/truncateText.test.js
 */

const assert = require('assert');
const { truncateText } = require('../target.js');

// ---------------------------------------------------------------------------
// Test runner helpers
// ---------------------------------------------------------------------------

let passed = 0;
let failed = 0;
const failures = [];

function test(description, fn) {
  try {
    fn();
    passed++;
    console.log(`  PASS  ${description}`);
  } catch (err) {
    failed++;
    const msg = `  FAIL  ${description}\n         ${err.message}`;
    console.log(msg);
    failures.push({ description, error: err });
  }
}

function section(title) {
  console.log(`\n${title}`);
  console.log('─'.repeat(title.length));
}

// ---------------------------------------------------------------------------
// 1. Normal cases
// ---------------------------------------------------------------------------

section('1. Normal cases — basic truncation');

test('Truncates text longer than maxLength', () => {
  const result = truncateText('Hello World', 5);
  assert.strictEqual(result, 'Hello...');
});

test('Returns text unchanged when shorter than maxLength', () => {
  const result = truncateText('Hi', 10);
  assert.strictEqual(result, 'Hi');
});

test('Returns text unchanged when exactly at maxLength', () => {
  const result = truncateText('Hello', 5);
  assert.strictEqual(result, 'Hello');
});

test('Truncates with default ellipsis when text exceeds maxLength', () => {
  const result = truncateText('abcdefghij', 7);
  assert.strictEqual(result, 'abcdefg...');
});

// ---------------------------------------------------------------------------
// 2. Options — custom ellipsis
// ---------------------------------------------------------------------------

section('2. Options — custom ellipsis');

test('Uses custom ellipsis "…" (single character)', () => {
  const result = truncateText('Hello World', 5, { ellipsis: '…' });
  assert.strictEqual(result, 'Hello…');
});

test('Uses custom ellipsis "[more]"', () => {
  const result = truncateText('Hello World', 5, { ellipsis: '[more]' });
  assert.strictEqual(result, 'Hello[more]');
});

test('Uses empty string as ellipsis (no ellipsis)', () => {
  const result = truncateText('Hello World', 5, { ellipsis: '' });
  assert.strictEqual(result, 'Hello');
});

test('Uses long custom ellipsis', () => {
  const result = truncateText('abcdefghij', 5, { ellipsis: ' <<<read more>>>' });
  assert.strictEqual(result, 'abcde <<<read more>>>');
});

// ---------------------------------------------------------------------------
// 3. Options — preserveWords
// ---------------------------------------------------------------------------

section('3. Options — preserveWords mode');

test('Truncates at word boundary when preserveWords is true', () => {
  const result = truncateText('Hello wonderful world', 12, { preserveWords: true });
  // "Hello wonderful world" → slice(0,12) = "Hello wonder" → lastSpace at 5 → "Hello"
  assert.strictEqual(result, 'Hello...');
});

test('Preserves complete words — cuts before the partial word', () => {
  const result = truncateText('The quick brown fox', 10, { preserveWords: true });
  // slice(0,10) = "The quick " → lastSpace at 9 → "The quick"
  assert.strictEqual(result, 'The quick...');
});

test('Returns full text when maxLength lands exactly at a word boundary', () => {
  const result = truncateText('Hello World', 11, { preserveWords: true });
  // 11 <= 11 so no truncation at all
  assert.strictEqual(result, 'Hello World');
});

test('Returns first word when maxLength cuts into the second word', () => {
  const result = truncateText('Hello World Again', 8, { preserveWords: true });
  // slice(0,8) = "Hello Wo" → lastSpace at 5 → "Hello"
  assert.strictEqual(result, 'Hello...');
});

test('preserveWords on text without spaces — no word boundary, falls back to hard cut', () => {
  const result = truncateText('Supercalifragilisticexpialidocious', 10, { preserveWords: true });
  // No space → back to hard cut
  assert.strictEqual(result, 'Supercalif...');
});

test('preserveWords with multiple consecutive spaces — uses last space index', () => {
  const result = truncateText('hello    world  again', 9, { preserveWords: true });
  // slice(0,9) = "hello    " → lastSpace at 8 → "hello   " (7 chars)
  // Wait, let me check: "hello    world  again"
  //   h=0 e=1 l=2 l=3 o=4 ' '=5 ' '=6 ' '=7 ' '=8 w=9...
  // slice(0,9) = "hello    " → lastSpace at 8, 8 > 0 → slice(0,8) = "hello   " (8 chars)
  // Result: "hello   ..."
  assert.strictEqual(result, 'hello   ...');
});

// ---------------------------------------------------------------------------
// 4. Options — stripTags
// ---------------------------------------------------------------------------

section('4. Options — stripTags mode');

test('Strips simple HTML tags before truncating', () => {
  const result = truncateText('<p>Hello World</p>', 5, { stripTags: true });
  // After strip: "Hello World" (11 chars) → slice(0,5) = "Hello"
  assert.strictEqual(result, 'Hello...');
});

test('Strips HTML but result is within maxLength — no ellipsis', () => {
  const result = truncateText('<b>Hi</b>', 10, { stripTags: true });
  // After strip: "Hi" → 2 <= 10 → "Hi"
  assert.strictEqual(result, 'Hi');
});

test('Strips nested HTML tags', () => {
  const result = truncateText('<div><span>Nested content here</span></div>', 6, { stripTags: true });
  assert.strictEqual(result, 'Nested...');
});

test('Strips self-closing HTML tags', () => {
  const result = truncateText('Hello<br/>World<img src="x" />', 5, { stripTags: true });
  assert.strictEqual(result, 'Hello...');
});

test('Strips HTML with attributes', () => {
  const result = truncateText('<a href="https://example.com" class="link">Click here for more</a>', 10, { stripTags: true });
  assert.strictEqual(result, 'Click here...');
});

test('stripTags does NOT affect text without HTML tags', () => {
  const result = truncateText('Plain text no tags', 10, { stripTags: true });
  assert.strictEqual(result, 'Plain text...');
});

// ---------------------------------------------------------------------------
// 5. Options — combined
// ---------------------------------------------------------------------------

section('5. Options — combined options');

test('Combined stripTags + preserveWords', () => {
  const result = truncateText('<p>The quick brown fox jumps</p>', 10, {
    stripTags: true,
    preserveWords: true
  });
  // After strip: "The quick brown fox jumps" → slice(0,10) = "The quick " → lastSpace at 9 → "The quick"
  // Wait: T=0 h=1 e=2 ' '=3 q=4 u=5 i=6 c=7 k=8 ' '=9 b=10...
  // slice(0,10) = "The quick " (10 chars) → lastSpace at 9 → slice(0,9) = "The quick" → "The quick..."
  assert.strictEqual(result, 'The quick...');
});

test('Combined stripTags + custom ellipsis', () => {
  const result = truncateText('<h1>Breaking News</h1>', 7, {
    stripTags: true,
    ellipsis: '…'
  });
  // After strip: "Breaking News" → 13 > 7 → slice(0,7) = "Breakin"
  assert.strictEqual(result, 'Breakin…');
});

test('Combined preserveWords + custom ellipsis', () => {
  const result = truncateText('A long time ago in a galaxy far away', 12, {
    preserveWords: true,
    ellipsis: ' [read more]'
  });
  // slice(0,12) = "A long time " → lastSpace at 11 → slice(0,11) = "A long time" → "A long time [read more]"
  assert.strictEqual(result, 'A long time [read more]');
});

test('Combined all three options', () => {
  const result = truncateText('<article><p>Four score and seven years ago our fathers</p></article>', 15, {
    stripTags: true,
    preserveWords: true,
    ellipsis: '…'
  });
  // After strip: "Four score and seven years ago our fathers"
  // slice(0,15) = "Four score and " → lastSpace at 14 → slice(0,14) = "Four score and" → "Four score and…"
  assert.strictEqual(result, 'Four score and…');
});

// ---------------------------------------------------------------------------
// 6. Edge cases
// ---------------------------------------------------------------------------

section('6. Edge cases');

test('Empty string input returns empty string (no ellipsis)', () => {
  const result = truncateText('', 5);
  assert.strictEqual(result, '');
});

test('Empty string with maxLength 0 returns empty string', () => {
  const result = truncateText('', 0);
  assert.strictEqual(result, '');
});

test('maxLength = 0 with non-empty text returns just the ellipsis', () => {
  const result = truncateText('Hello', 0);
  // 5 > 0 → slice(0,0) = '' → '' + '...'
  assert.strictEqual(result, '...');
});

test('maxLength = 0 with custom ellipsis', () => {
  const result = truncateText('Hello', 0, { ellipsis: '…' });
  assert.strictEqual(result, '…');
});

test('maxLength = 0 with preserveWords (no space in empty slice)', () => {
  const result = truncateText('Hello World', 0, { preserveWords: true });
  // slice(0,0) = '' → lastIndexOf(' ') = -1 → -1 > 0 false → '' + '...'
  assert.strictEqual(result, '...');
});

test('Single character text longer than maxLength', () => {
  const result = truncateText('A', 0);
  assert.strictEqual(result, '...');
});

test('Single character text shorter than maxLength', () => {
  const result = truncateText('A', 5);
  assert.strictEqual(result, 'A');
});

test('Single character text exactly at maxLength', () => {
  const result = truncateText('A', 1);
  assert.strictEqual(result, 'A');
});

test('maxLength = 1 — truncates to first character plus ellipsis', () => {
  const result = truncateText('Hello', 1);
  assert.strictEqual(result, 'H...');
});

test('Text with leading space — preserves leading space in truncation', () => {
  const result = truncateText('   Leading spaces', 8);
  // "   Leadi..." (8 chars)
  assert.strictEqual(result, '   Leadi...');
});

test('Text with trailing spaces — spaces count toward length', () => {
  const result = truncateText('Trailing    ', 10);
  // "Trailing  ..." (10 chars + ...)
  assert.strictEqual(result, 'Trailing  ...');
});

test('preserveWords with text that has a space at position 0 within the truncated slice', () => {
  // Space at index 0 means lastSpace = 0, which is NOT > 0, so fall through to hard cut
  const result = truncateText(' Hello', 3, { preserveWords: true });
  // slice(0,3) = " He" → lastIndexOf(' ') = 0 → 0 > 0 is false → " He..."
  assert.strictEqual(result, ' He...');
});

test('preserveWords when the last space is exactly at the end of the truncated slice', () => {
  const result = truncateText('Hello World Today', 11, { preserveWords: true });
  // "Hello World Today" — slice(0,11) = "Hello World" → lastSpace at 5 → "Hello"
  // Wait: H=0 e=1 l=2 l=3 o=4 ' '=5 W=6 o=7 r=8 l=9 d=10 ' '=11...
  // slice(0,11) = "Hello World" → lastIndexOf(' ') = 5 → "Hello"
  assert.strictEqual(result, 'Hello...');
});

test('Very long maxLength — no truncation needed', () => {
  const result = truncateText('Short text', 9999);
  assert.strictEqual(result, 'Short text');
});

test('Text with only spaces', () => {
  const result = truncateText('     ', 3);
  assert.strictEqual(result, '   ...');
});

test('Text with newlines (treated as regular characters)', () => {
  const result = truncateText('Line1\nLine2\nLine3', 10);
  assert.strictEqual(result, 'Line1\nLine...');
});

test('Text with tab characters', () => {
  const result = truncateText('Col1\tCol2\tCol3', 8);
  assert.strictEqual(result, 'Col1\tCol...');
});

test('preserveWords treats newline as non-space (no word break)', () => {
  const result = truncateText('Hello\nWorld Again', 10, { preserveWords: true });
  // "Hello\nWorld Again" — slice(0,10) = "Hello\nWorl" → lastIndexOf(' ') = -1 → hard cut
  assert.strictEqual(result, 'Hello\nWorl...');
});

test('Unicode emoji — multi-byte characters truncated correctly', () => {
  const result = truncateText('Hello 😀 World', 8);
  // The emoji is 2 code units in UTF-16
  // H e l l o ' ' 😀 ' ' W o r l d
  // 0 1 2 3 4 5  6 7  8 9 ...
  // Actually 😀 is 2 code units: positions 6,7
  // slice(0,8) = "Hello 😀" (8 code units)
  assert.strictEqual(result, 'Hello 😀...');
});

test('CJK characters — each character is one .length unit', () => {
  const result = truncateText('你好世界！欢迎使用', 5);
  assert.strictEqual(result, '你好世界！...');
});

test('Text equal to ellipsis length — returns just ellipsis when maxLength <= text length and maxLength > 0', () => {
  const result = truncateText('abc', 3, { ellipsis: '...' });
  // 3 <= 3, no truncation
  assert.strictEqual(result, 'abc');
});

// ---------------------------------------------------------------------------
// 7. Error paths
// ---------------------------------------------------------------------------

section('7. Error paths');

test('Throws TypeError when text is a number', () => {
  assert.throws(
    () => truncateText(12345, 5),
    { name: 'TypeError', message: 'text must be a string' }
  );
});

test('Throws TypeError when text is an object', () => {
  assert.throws(
    () => truncateText({ key: 'value' }, 5),
    { name: 'TypeError', message: 'text must be a string' }
  );
});

test('Throws TypeError when text is null', () => {
  assert.throws(
    () => truncateText(null, 5),
    { name: 'TypeError', message: 'text must be a string' }
  );
});

test('Throws TypeError when text is undefined', () => {
  assert.throws(
    () => truncateText(undefined, 5),
    { name: 'TypeError', message: 'text must be a string' }
  );
});

test('Throws TypeError when text is an array', () => {
  assert.throws(
    () => truncateText(['hello', 'world'], 5),
    { name: 'TypeError', message: 'text must be a string' }
  );
});

test('Throws TypeError when text is a boolean', () => {
  assert.throws(
    () => truncateText(true, 5),
    { name: 'TypeError', message: 'text must be a string' }
  );
});

test('Throws RangeError when maxLength is negative', () => {
  assert.throws(
    () => truncateText('Hello', -1),
    { name: 'RangeError', message: 'maxLength must be a non-negative integer' }
  );
});

test('Throws RangeError when maxLength is a float', () => {
  assert.throws(
    () => truncateText('Hello', 3.14),
    { name: 'RangeError', message: 'maxLength must be a non-negative integer' }
  );
});

test('Throws RangeError when maxLength is NaN', () => {
  assert.throws(
    () => truncateText('Hello', NaN),
    { name: 'RangeError', message: 'maxLength must be a non-negative integer' }
  );
});

test('Throws RangeError when maxLength is Infinity', () => {
  assert.throws(
    () => truncateText('Hello', Infinity),
    { name: 'RangeError', message: 'maxLength must be a non-negative integer' }
  );
});

test('Throws RangeError when maxLength is a string', () => {
  assert.throws(
    () => truncateText('Hello', '5'),
    { name: 'RangeError', message: 'maxLength must be a non-negative integer' }
  );
});

test('Throws RangeError when maxLength is not provided (undefined)', () => {
  assert.throws(
    () => truncateText('Hello'),
    { name: 'RangeError' }
  );
});

test('Throws TypeError before RangeError when both arguments are invalid', () => {
  // text is checked first, so TypeError wins
  assert.throws(
    () => truncateText(123, -5),
    { name: 'TypeError', message: 'text must be a string' }
  );
});

// ---------------------------------------------------------------------------
// 8. Real-world scenarios
// ---------------------------------------------------------------------------

section('8. Real-world scenarios');

test('Truncates a tweet-like message', () => {
  const tweet = 'Just shipped a major update to the platform! New features include dark mode, improved search, and real-time collaboration. Check it out and let us know what you think!';
  const result = truncateText(tweet, 50, { preserveWords: true, ellipsis: '…' });
  // Should end at a word boundary and be <= 50 chars before ellipsis
  assert.ok(result.endsWith('…'));
  const content = result.slice(0, -1); // remove the single-char ellipsis
  assert.ok(content.length <= 50);
  // Should not cut in the middle of a word
  assert.ok(content.endsWith(' ') || !content.includes(' '));
});

test('Truncates HTML email content for preview', () => {
  const email = '<html><body><h1>Weekly Newsletter</h1><p>Here are the top stories from around the world this week including politics, technology, and sports highlights.</p></body></html>';
  const result = truncateText(email, 60, { stripTags: true, preserveWords: true });
  assert.ok(!result.includes('<'));
  assert.ok(!result.includes('>'));
  assert.ok(result.endsWith('...'));
  const content = result.slice(0, -3);
  assert.ok(content.length <= 60);
});

test('Truncates a very long paragraph to a short summary', () => {
  const paragraph = 'Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim veniam quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat';
  const result = truncateText(paragraph, 30, { preserveWords: true });
  assert.ok(result.endsWith('...'));
  const content = result.slice(0, -3);
  assert.ok(content.length <= 30);
  // Last character before ellipsis should not be a partial word — it should be
  // either a space (if the word ended exactly there) or a non-space (last
  // full word).
  // Since preserveWords is true, the last char should be a letter (end of a complete word)
  // unless slice ended exactly at a space.
  const lastChar = content.charAt(content.length - 1);
  assert.ok(lastChar === ' ' || /[a-zA-Z]/.test(lastChar));
});

test('Truncates product description with HTML and mixed options', () => {
  const desc = '<div class="product"><h2>Wireless Noise-Cancelling Headphones</h2><p>Experience premium sound quality with our latest over-ear headphones featuring active noise cancellation, 30-hour battery life, and comfortable memory foam ear cushions.</p></div>';
  const result = truncateText(desc, 80, {
    stripTags: true,
    preserveWords: true,
    ellipsis: ' [click to read more]'
  });
  assert.ok(!result.includes('<'));
  assert.ok(result.endsWith(' [click to read more]'));
  const suffix = ' [click to read more]';
  const content = result.slice(0, -suffix.length);
  assert.ok(content.length <= 80);
});

test('Handles text containing HTML-like angle brackets (not actual tags)', () => {
  const text = 'if (a < b && c > d) then return true';
  const result = truncateText(text, 25);
  assert.strictEqual(result, 'if (a < b && c > d) the...');
});

test('Handles text containing HTML-like angle brackets with stripTags (may strip them)', () => {
  const text = 'if (a < b && c > d) then return true';
  // stripTags regex /<[^>]*>/g will match "< b && c >" as if it were an HTML tag
  const result = truncateText(text, 25, { stripTags: true });
  // After stripping: "if (a  d) then return true" → this is expected behavior of naive regex
  // We just verify it runs without error and returns a string
  assert.strictEqual(typeof result, 'string');
  assert.ok(result.length > 0);
});

test('Truncation with elipsis longer than the remaining text still works correctly', () => {
  const result = truncateText('Hello World', 5, { ellipsis: '.........' });
  assert.strictEqual(result, 'Hello.........');
});

test('Multiple consecutive truncations on the same text produce consistent results', () => {
  const text = 'The quick brown fox jumps over the lazy dog';
  const r1 = truncateText(text, 19, { preserveWords: true });
  const r2 = truncateText(text, 19, { preserveWords: true });
  assert.strictEqual(r1, r2);
});

// ---------------------------------------------------------------------------
// Summary
// ---------------------------------------------------------------------------

const total = passed + failed;
console.log('\n' + '='.repeat(50));
console.log(`TEST SUMMARY`);
console.log('='.repeat(50));
console.log(`  Total:  ${total}`);
console.log(`  Passed: ${passed}`);
console.log(`  Failed: ${failed}`);
console.log('='.repeat(50));

if (failures.length > 0) {
  console.log('\nFAILED TESTS:');
  failures.forEach((f, i) => {
    console.log(`  ${i + 1}. ${f.description}`);
    console.log(`     Error: ${f.error.message}`);
  });
  process.exit(1);
} else {
  console.log('\nAll tests passed!');
  process.exit(0);
}

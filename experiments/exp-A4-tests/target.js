/**
 * 实验 A4 — 目标函数（待测试）
 *
 * truncateText: 智能文本截断，支持词边界、自定义省略符、HTML 标签感知
 */

/**
 * 截断文本到指定最大长度
 * @param {string} text - 原始文本
 * @param {number} maxLength - 最大长度（不含省略符）
 * @param {object} [options] - 可选配置
 * @param {string} [options.ellipsis='...'] - 省略符
 * @param {boolean} [options.preserveWords=false] - 是否保留完整单词
 * @param {boolean} [options.stripTags=false] - 是否先剥离 HTML 标签
 * @returns {string} 截断后的文本
 */
function truncateText(text, maxLength, options = {}) {
  const { ellipsis = '...', preserveWords = false, stripTags = false } = options;

  if (typeof text !== 'string') {
    throw new TypeError('text must be a string');
  }
  if (!Number.isInteger(maxLength) || maxLength < 0) {
    throw new RangeError('maxLength must be a non-negative integer');
  }

  let processed = text;

  // 剥离 HTML 标签
  if (stripTags) {
    processed = processed.replace(/<[^>]*>/g, '');
  }

  // 不需要截断
  if (processed.length <= maxLength) {
    return processed;
  }

  // 截断
  let truncated = processed.slice(0, maxLength);

  // 保留完整单词
  if (preserveWords) {
    const lastSpace = truncated.lastIndexOf(' ');
    if (lastSpace > 0) {
      truncated = truncated.slice(0, lastSpace);
    }
  }

  return truncated + ellipsis;
}

module.exports = { truncateText };

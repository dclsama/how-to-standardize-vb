/**
 * DateUtils — 日期工具集
 *
 * 一组常用的日期处理函数，用于实验 A5 文档生成。
 */
const DateUtils = {
  /**
   * 格式化日期为指定格式
   * @param {Date|string|number} date - 日期对象、ISO 字符串或时间戳
   * @param {string} [format='YYYY-MM-DD'] - 格式字符串，支持 YYYY/MM/DD/HH/mm/ss
   * @returns {string} 格式化后的日期字符串
   * @throws {TypeError} 无效的日期输入
   */
  formatDate(date, format = 'YYYY-MM-DD') {
    const d = new Date(date);
    if (isNaN(d.getTime())) throw new TypeError('Invalid date input');
    const pad = (n) => String(n).padStart(2, '0');
    return format
      .replace('YYYY', String(d.getFullYear()))
      .replace('MM', pad(d.getMonth() + 1))
      .replace('DD', pad(d.getDate()))
      .replace('HH', pad(d.getHours()))
      .replace('mm', pad(d.getMinutes()))
      .replace('ss', pad(d.getSeconds()));
  },

  /**
   * 给日期增加指定天数
   * @param {Date|string|number} date - 基准日期
   * @param {number} days - 增加的天数（可为负数表示减少）
   * @returns {Date} 新日期对象
   */
  addDays(date, days) {
    const d = new Date(date);
    d.setDate(d.getDate() + days);
    return d;
  },

  /**
   * 计算两个日期之间的天数差
   * @param {Date|string|number} date1 - 较早日期
   * @param {Date|string|number} date2 - 较晚日期
   * @returns {number} 日期差（正数表示 date2 晚于 date1）
   */
  daysBetween(date1, date2) {
    const d1 = new Date(date1);
    const d2 = new Date(date2);
    const msPerDay = 24 * 60 * 60 * 1000;
    return Math.round((d2.getTime() - d1.getTime()) / msPerDay);
  },

  /**
   * 判断是否为周末
   * @param {Date|string|number} date - 日期
   * @returns {boolean} true 表示周六或周日
   */
  isWeekend(date) {
    const d = new Date(date);
    const day = d.getDay();
    return day === 0 || day === 6;
  },

  /**
   * 获取日期所在周的周一日期
   * @param {Date|string|number} date - 日期
   * @param {object} [options] - 配置
   * @param {boolean} [options.weekStartsOnMonday=true] - 周是否从周一开始（false 表示周日）
   * @returns {Date} 该周起始日期
   */
  startOfWeek(date, options = {}) {
    const { weekStartsOnMonday = true } = options;
    const d = new Date(date);
    const day = d.getDay();
    const diff = weekStartsOnMonday
      ? (day === 0 ? 6 : day - 1)  // 周一: day1→0, day0(Sun)→6
      : day;                        // 周日: day0→0
    d.setDate(d.getDate() - diff);
    d.setHours(0, 0, 0, 0);
    return d;
  }
};

module.exports = DateUtils;

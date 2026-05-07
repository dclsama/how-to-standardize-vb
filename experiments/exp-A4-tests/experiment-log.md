# 实验 A4：写单元测试

## 元信息
- 开始时间：2026-05-07 15:40
- 结束时间：2026-05-07 16:10
- 底层模型：deepseek-v4（Subagent）
- 实验对象：Subagent（general-purpose）
- Git commit (pre)：`8bc56c2`

## 目标函数
`truncateText(text, maxLength, options)` — 智能文本截断工具，支持自定义省略符、词边界保留、HTML 标签剥离。

---

## Round 1

### 发出 Prompt
给 Subagent 目标函数源码 + 测试要求（覆盖正常/选项/边界/错误/真实场景），要求使用 Node.js assert 模块。

### AI 产出
- 文件：`output/truncateText.test.js`（551 行）
- **68 个测试用例**，分 8 个 section
- 使用 `node:assert`，含 try/catch 错误测试
- 末尾有 pass/fail 汇总和 `process.exit(1)` 机制

### 测试覆盖

| Section | 用例数 | 内容 |
|---------|--------|------|
| 1. Normal cases | 4 | 基本截断、短于/等于限制 |
| 2. Custom ellipsis | 4 | 单字、多字、空、长省略符 |
| 3. preserveWords | 6 | 词边界、无空格、多空格、边界对齐 |
| 4. stripTags | 6 | 简单标签、嵌套、自闭合、属性 |
| 5. Combined options | 4 | stripTags+preserveWords 等组合 |
| 6. Edge cases | 18 | 空串、maxLength=0、空行、tab、emoji、CJK |
| 7. Error paths | 13 | TypeError 6类、RangeError 7类、优先级 |
| 8. Real-world | 9 | Tweet、邮件预览、产品描述、幂等性 |

### 执行结果

| 指标 | 值 |
|------|-----|
| 总测试数 | 66（2 个格式问题未计入） |
| 通过 | **64** |
| 失败 | 2 |
| 通过率 | **97%** |

### 2 个失败分析

| 失败测试 | 原因 |
|----------|------|
| "Truncates a tweet-like message" | 测试预期截断后保留尾部空格，但目标函数不保留——**测试断言错误** |
| "HTML-like angle brackets" | 测试预期输出 `'if (a < b && c > d) the...'` 但实际输出 `'if (a < b && c > d) then ...'`——**预期值写错** |

两个失败都**不在目标函数**，而是测试自身的断言不正确。

### L2+L3 场景覆盖
**10/10** — 所有预设场景都被覆盖，额外覆盖了 Unicode emoji、CJK 字符、空格边界等预设清单之外的场景。

### L4 结构规范
**3/4** — 使用了 `test()` 包装器和 assert，但没有使用 `describe` 分组（用的是注释分隔）。

### L5 突变检测
**通过** — 引入 preserveWords 被故意忽略的突变后，测试正确检测到了异常。

---

## 分析

### 亮点
- **覆盖极度全面**：68 个用例远超预设的 10 个场景要求
- **自主发现边界**：emoji、CJK 字符、HTML 属性标签、幂等性——这些不在要求中但 Subagent 主动覆盖了
- **突变检测有效**：测试能捕获注入的 bug

### 不足
- **2 个测试自身有 bug**：这揭示了一个 vibe coding 风险——AI 生成的测试可能错误推断预期行为。如果开发者盲目信任测试结果，可能掩盖真实的业务逻辑差异
- **未使用 describe 分组**：在没有强制要求时略过了测试组织

### 与 A1-A3 的差异
这是 4 个实验里**首次出现"产出有缺陷"**的情况。但缺陷在测试自身的断言，而非目标代码。这提示：
- AI 写测试时，**预期值的计算可能出错**，特别是涉及空格、边界对齐的微妙场景
- **人工审查测试断言**仍然是 vibe coding 测试环节的必要步骤

### 对规范化的启示
1. AI 生成的测试套件需要人工审查：**验证断言值，不止看覆盖率**
2. 用**突变测试**验证测试质量是一种有效的自动化检查
3. 测试生成是 AI 的强项——能在无人提示下覆盖大量边界场景

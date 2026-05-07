# 实验 A3：Debug 调试

## 元信息
- 开始时间：2026-05-07 15:00
- 结束时间：2026-05-07 15:35
- 底层模型：deepseek-v4（Subagent）
- 实验对象：Subagent（general-purpose）
- Git commit (pre)：`e251830` — buggy 模块基线

## 预埋 Bug

| Bug | 类型 | 描述 |
|-----|------|------|
| Bug 1 | 逻辑错误 | `calculateStats` 偶数长度数组的中位数计算有误——取 `sorted[mid]` 而非 `(sorted[mid-1]+sorted[mid])/2` |
| Bug 2 | 边界错误 | `chunkArray` 缺少 `chunkSize<=0` 验证——导致死循环 |
| Bug 3 | 异步错误 | `fetchWithRetry` 重试耗尽后静默返回 `null` 而非抛异常 |

## 评估套件
- Bug 检测项：5 个
- 基础功能项：8 个（原 9 个中有 1 个因 Bug2 死循环无法直接测试，改为代码审查）

---

## Round 1

### 发出 Prompt
给 Subagent 完整代码，只说"有已知 bug，找出并修复"，**不透露具体是什么 bug**。

### AI 产出
- 正确识别了全部 3 个 Bug
- 给出了清晰的解释（What was wrong + Fix）
- 写入了 `output/fixed.js`

### AI 的 Bug 诊断

| Bug | AI 诊断 | 准确度 |
|-----|---------|--------|
| Bug 1 | "median computed as sorted[mid] unconditionally" → 偶数时不取平均 | 完全正确 |
| Bug 2 | "chunkSize never validated" → 死循环风险 | 完全正确（还额外指出了非整数问题） |
| Bug 3 | "returned null instead of throwing" → 无法区分失败和成功 | 完全正确 |

### 修复后验证

| 层级 | 结果 |
|------|------|
| Bug 检测 | 5/5 pass（全部修复） |
| 基础功能 | 8/8 pass（无回归） |
| 额外发现 | 0（AI 没引入新 bug） |

### 迭代次数
**0 次**——首版修复即通过所有测试。

---

## 分析

### 有效的做法
- **不透露具体 bug** 是关键设计：这检验了 AI 自主诊断的能力，而非仅验证"照指令修改"的能力
- **AI 展示了对常见编程陷阱的理解**：中位数公式、循环不变式、错误传播模式
- **AI 甚至找出了额外的改进点**：对 chunkSize 的 `Number.isInteger` 检查超出了原始需求

### 与 A1、A2 的模式一致
三个实验都是 **结构化输入 → 0 迭代**，这进一步强化了"清晰的输入规范是 vibe coding 效率核心"的假设。

### 对规范化的启示
- Debug 场景下，**给 AI 完整代码 + "有 bug 请找出"** 就足够——不需要逐个描述 bug
- AI 擅长定位**已知类型的 bug**（中位数、边界检查、错误传播），但对于**业务逻辑错误**可能不如对算法错误敏感
- 评估套件仍是必需的：验证修复的正确性和无回归

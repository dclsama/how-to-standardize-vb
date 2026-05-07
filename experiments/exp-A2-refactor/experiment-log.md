# 实验 A2：重构面条代码

## 元信息
- 开始时间：2026-05-07 14:15
- 结束时间：2026-05-07 14:55
- 底层模型：deepseek-v4（Subagent）
- 实验对象：Subagent（general-purpose）
- Git commit (pre)：`370c804` — 原始代码 + 评估套件基线

## 评估套件（预写）
- 测试用例数：22
- 文件路径：`./eval-suite.js`

---

## 原始代码基线

| 指标 | 数值 |
|------|------|
| 行数 | 105 |
| if 语句 | 17 |
| else 语句 | 12 |
| for 循环 | 2 |
| 函数数量 | 1（单巨石函数） |
| 重复代码 | 3 处 `AK\|\|HI` 模式 |

---

## Round 1

### 发出 Prompt（原文）
要求重构 `processOrder` 函数：①拆分为单一职责函数 ②提取魔法数字为常量 ③消除重复 ④使用现代 JS ⑤保持**完全相同**的行为。

### AI 产出概要
- 创建文件：`output/refactored.js`（227 行）
- 拆分出 10 个函数：`round2`, `isAlaskaOrHawaii`, `isInternational`, `calculateSubtotal`, `calculateTax`, `calculateDiscount`, `calculateDomesticShipping`, `calculateShipping`, `formatSummary`, `processOrder`
- 提取常量：`TAX_RATES`, `DISCOUNT_CODES`, `SHIPPING_THRESHOLDS`, `ALASKA_HAWAII_STATES`, `INTERNATIONAL_SHIPPING_SURCHARGE`
- 用 `for...of` 替代索引循环，模板字面量替代字符串拼接

### 回归测试结果
| 层级 | 结果 |
|------|------|
| L1 功能 | 22/22 pass |
| L3 边界 | 全部通过 |

### 静态指标对比

| 指标 | 原始 | 重构 | 变化 |
|------|------|------|------|
| 行数 | 105 | 227 | **+122** |
| if 语句 | 17 | 9 | **-8 (-47%)** |
| else 语句 | 12 | 0 | **-12 (-100%)** |
| 循环 | 2 | 3 | +1 |
| 函数数量 | 1 | 10 | **+9** |
| AK\|\|HI 重复 | 3 | 0 | **-3 (-100%)** |

### 迭代次数
**0 次**——首版即通过所有测试。

---

## 分析

### 有效的重构
- **零回归**：所有 22 项行为测试通过
- **复杂度大幅下降**：if/else 从 29 减至 9，消除了所有 else 分支
- **重复消除**：3 处 AK/HI 检查统一为一个 `isAlaskaOrHawaii` 函数
- **可测试性提升**：每个计算函数可独立单元测试

### 行数增加的解释
+122 行主要由以下构成：
- JSDoc 注释（~40 行）
- 常量声明块（~15 行）
- 函数签名（~25 行）
- 这些"额外"行全是可维护性投资，不是代码膨胀

### 关键教训
1. **明确的行为保真约束至关重要**：prompt 中强调"保持完全相同的行为，包括严格 > 和 parseFloat(toFixed(2))"，AI 严格遵守了
2. **Subagent 的自我验证能力**：output 显示 subagent 在交付前做了内部验证，对照原始代码检查了每个行为细节
3. **重构 vs 新的不同**：与 A1 类似，结构化 prompt → 零迭代，但这次任务更复杂（需要反向工程现有逻辑）

### 对规范化的启示
- 重构类 prompt 的关键要素：原始代码 + 目标结构 + 行为保真约束 + 具体改变项
- 评估套件必须有原始代码输出作为基准（本次经历了一次修正循环才对齐）

# 实验 A1：从零新建功能

## 元信息
- 开始时间：2026-05-07 14:00
- 结束时间：2026-05-07 14:30
- 底层模型：deepseek-v4（Subagent）
- CLAUDE.md 状态：无（未配置项目级 CLAUDE.md）
- 实验对象：Subagent（general-purpose）
- Git commit (pre)：`1674e81` — 评估套件预写

## 评估套件（预写，实验前提交）
- 测试用例数：16（含功能测试和边界测试）
- 约束检查项：6
- 文件路径：`./eval-suite.ts`

---

## Round 1

### 发出 Prompt（原文）
```
Your task is to implement a user list pagination and search module in TypeScript. 

## Context
- This is a standalone utility module with NO external dependencies
- Write pure TypeScript that compiles with strict mode

## Task
Create a file `output/user-pagination.ts` that exports a function `paginateUsers` with the following behavior:
[完整的类型定义、功能需求、边界处理、约束条件...]
```

完整 prompt 见 Subagent 调用记录。

### Prompt 策略分析
- **结构化描述（P2 级别）**：给出了明确的类型定义、处理顺序（search → sort → paginate）、所有边界情况的预期行为、以及约束（不用 any、不引入外部库）
- 属于调研中推荐的「三层 Prompt 模板」：Context → Task → Format

### AI 产出概要
- 创建文件：`output/user-pagination.ts`（77 行）
- 1 个导出函数 `paginateUsers`，3 个导出接口
- 处理顺序：Search → Sort → Paginate（正确）
- 边界处理：空数组、page<1、pageSize<1、越界页码、无结果搜索

### 评估（跑预写测试套件）
| 层级 | 结果 |
|------|------|
| L1 功能 | 16/16 pass |
| L2 静态 | 0 类型错误（手工检查），77 行，5 条件分支 |
| L3 边界 | 全部 6 项边界测试通过 |
| L4 规范 | 6/6 全部通过 |
| L5 质量 | 1 函数，3 接口，单一职责清晰 |

### 迭代次数
**0 次**——首版即通过所有测试。

### 发现的问题

#### 评估套件缺陷（重要）
原评估套件中「边界-搜索+分页组合」测试搜索 `admin`，但任务规格明确搜索仅限 `name` 和 `email` 字段，而 `admin` 只出现在 `role` 字段。**这是规格与测试不一致导致的误报。**

**教训**：在 Vibe Coding 中，如果 prompt 中说的搜索范围是 `name+email`，但测试却期望 `role` 也被搜索，AI 会严格按 prompt 做事。这种不一致在实际项目中极易发生——需求文档说了 A，但测试用例期望 B。

#### 首版即完美通过的可能原因
1. 任务规格非常结构化（类型定义、处理顺序、边界行为全部明确）
2. 约束清晰（不用 any、不引入外部库）
3. 任务本身是常见的编程模式
4. Subagent 的模型能力足够

### Git commit
`8cbb52d` — round1: 初始实现

---

## 最终评估汇总

| 轮次 | L1 功能 | L3 边界 | L4 规范 | L2+L5 |
|------|---------|---------|---------|-------|
| R1 | 16/16 | 6/6 | 6/6 | 77行, 5分支, 1函数 |

## 反思

### 什么有效
- **结构化 prompt 极其有效**：明确的类型定义 + 处理顺序 + 边界行为 = 一次通过
- **约束注入起作用**："不用 any" → 确实没有 any，"不引入外部库" → 零 import
- **Subagent 隔离有效**：Subagent 不知道评估套件的存在，排除了"针对测试写代码"的嫌疑

### 什么不足
- **评估套件与规格的对齐是关键弱点**：发现了一个规格-测试不一致的 bug，这在实际项目中是常见陷阱
- **实验效率低**：TypeScript 评估需要额外的转写步骤（TS → JS），增加了实验复杂度

### 对规范化的启示
1. **规格即测试**：prompt 中描述的需求 = 测试要验证的内容，两者必须严格一致
2. **结构化 prompt 提升首版成功率**：一次性给出全部约束比逐步增加约束更高效
3. **类型定义是自然的需求文档**：interface 同时服务于 AI 理解和编译器验证

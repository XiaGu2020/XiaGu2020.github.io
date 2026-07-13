---
title: 2026 AI 工程转型学习路线
description: 一个后端工程师从零到生产的 AI 大模型学习路径，6 阶段 21 周，含 11 份 HTML 教材 + 145 道面试题
date: 2026-07-13
tags: [AI, 大模型, 学习路线, 转型, P8, P9]
---

# 2026 AI 工程转型学习路线

> 一个 7 年后端工程师，2026 年从零开始的大模型工程化学习计划。
> 总共 **6 阶段 / 21 周 / ~25 万字 / 72 章 / 145 道面试题 / 11 份 HTML 资料**。

整套资料以独立 HTML 形式发布，**暗色主题 + 左侧锚点导航**，每章按 **原理 → 代码 → 易踩坑 → 面试连接 → P8/P9 升维** 五段式组织。

::: tip 阅读方式
所有教材链接都会**在新窗口打开**——这套资料是独立 HTML 产物（暗色主题 + 自定义布局），不走 VitePress 主题。
:::

## 全部资料目录（11 份 HTML）

> 点击即可在新窗口打开对应教材，暗色主题 + 左侧锚点导航。

### 📚 入口 & 规划

| # | 文件 | 说明 | 链接 |
|---|---|---|---|
| 1 | `index.html` | **学习中心总入口**（推荐先看） — 进度概览 + 全部教材导航 | <a href="/aikb/index.html" target="_blank" rel="noopener">打开 →</a> |
| 2 | `ai-2026-learning-plan-laoli.html` | 6 阶段学习大纲 + 输出物清单（10 分钟读完） | <a href="/aikb/ai-2026-learning-plan-laoli.html" target="_blank" rel="noopener">打开 →</a> |
| 3 | `ai-2026-schedule-21weeks.html` | 21 周甘特排期 + 每周交付物 | <a href="/aikb/ai-2026-schedule-21weeks.html" target="_blank" rel="noopener">打开 →</a> |

### 📖 6 份完整教材（W1-W21）

| # | 阶段 | 主题 | 核心能力 | 链接 |
|---|---|---|---|---|
| 4 | Phase 0（W1-W3） | Python × LLM 工程基础 | async 并发 / Pydantic v2 / OpenAI SDK / Ollama 本地部署 / 流式输出 | <a href="/aikb/phase0-python-llm-handbook.html" target="_blank" rel="noopener">打开 →</a> |
| 5 | Phase 1（W4-W6） | Transformer 与基座模型 | Self-Attention / RoPE / KV Cache / MoE / GRPO / 幻觉四类 / 推理模型 | <a href="/aikb/phase1-transformer-handbook.html" target="_blank" rel="noopener">打开 →</a> |
| 6 | Phase 2（W7-W10） | RAG 检索增强生成 | 切块 6 法 / GraphRAG / 父子分块 / HNSW vs IVF / RRF / Cross-Encoder / Ragas | <a href="/aikb/phase2-rag-handbook.html" target="_blank" rel="noopener">打开 →</a> |
| 7 | Phase 3（W11-W14） | Agent 智能体工程 | ReAct / Plan-Execute / MCP / A2A 协议 / 死循环防控 / Context Engineering / 记忆三层 | <a href="/aikb/phase3-agent-handbook.html" target="_blank" rel="noopener">打开 →</a> |
| 8 | Phase 4（W15-W18） | 推理性能与部署 | vLLM / SGLang / PagedAttention / FlashAttention / 量化(AWQ/GPTQ/FP8) / TP/PP/EP/DP | <a href="/aikb/phase4-inference-handbook.html" target="_blank" rel="noopener">打开 →</a> |
| 9 | Phase 5（W19-W21） | 系统设计与架构 | 百万级 RAG / Model Gateway / FinOps / 多模态审核 / Agent 平台化 / A2A+MCP 混合架构 | <a href="/aikb/phase5-system-design-handbook.html" target="_blank" rel="noopener">打开 →</a> |

### 📊 分析报告

| # | 文件 | 说明 | 链接 |
|---|---|---|---|
| 10 | `2026-07-update-analysis.html` | 2026-07 差距分析：大厂面经对比 + 缺口修复记录 | <a href="/aikb/2026-07-update-analysis.html" target="_blank" rel="noopener">打开 →</a> |
| 11 | `kb-overview-report-2026-04-26.html` | 知识库健康概览报告（182 篇 wiki / 链接 / 标签治理） | <a href="/aikb/kb-overview-report-2026-04-26.html" target="_blank" rel="noopener">打开 →</a> |

## 这套资料适合谁

- **3-8 年后端工程师**，想转 AI 工程 / 智能审核 / 推荐策略方向
- 不需要从 0 学 ML 数学，但需要把"模型当成一个高并发服务"来设计的工程视角
- 准备 **P7 → P8** 晋升答辩，或外面大厂 **AI Infra / LLM 应用** 面试

## 为什么是 6 个阶段

```
Phase 0  →  把 Python 异步、Pydantic、OpenAI SDK 用熟（2 周）
Phase 1  →  能看懂 Transformer 论文，知道 LoRA / SFT / DPO 的边界（3 周）
Phase 2  →  RAG 全链路自己跑通一遍 + 会做评估（4 周）
Phase 3  →  Agent 框架横评 + 自己写一个 mini Agent（4 周）
Phase 4  →  vLLM 部署 + 量化 + 性能压测（4 周）
Phase 5  →  能在白板上画出"千万级 LLM 服务"架构（4 周）
```

## 配套产出

- **11 份 HTML 教材/报告**，每份独立可读（不依赖前置阶段也能查）
- **145 道面试题**，覆盖原理理解 / 工程取舍 / 系统设计 / 故障复盘四类
- 每章 **P7/P8/P9 升维专栏**，同一道题三个段位讲法（P7 会做 / P8 定取舍讲架构 / P9 升维成组织战略）
- **2026-07 最新面经对齐**：A2A 协议 / SGLang / GraphRAG / GRPO / Claude Agent SDK 等新考点全覆盖

## 后续计划

- [ ] 每周一篇学习周报，沉淀到 [技术分类](/tech/)
- [ ] 把 Phase 2 RAG 部分跑通后开源到 GitHub
- [ ] 完成 Phase 5 后整理一篇《后端 7 年转 AI 工程的 30 个真实坑》
- [ ] Phase 3 Agent 教材的 mini-agent 代码跑通并开源

---

> 资料持续更新中，最新内容以学习中心入口页为准。如有错漏欢迎在 <a href="https://github.com/XiaGu2020/XiaGu2020.github.io/issues" target="_blank" rel="noopener">GitHub</a> 提 issue。

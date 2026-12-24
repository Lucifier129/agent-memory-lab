# Agent Memory Lab

把 Agent 写出的程序留给下一次任务，能否在保持正确率的同时降低累计成本？这里分别测量模型重写程序的开销、执行已有程序的价值，以及相同推理逻辑下不同存储方式的成本。

## 先跑免费的本地实验

使用 Node.js 24、npm、Python 3 和带有 shasum 的 Bash 环境。从仓库根目录执行以下命令。

```bash
bash FreeMemory/replay.sh
```

首次运行通过 npm 安装锁定版本的 Parquet 读取库。数据、Lade 编译产物和评分函数已包含在仓库中，无需模型密钥。脚本先校验冻结文件，在新的临时目录内运行，然后逐项比对 800 条预测与评分。时间会随机器和负载变化。

[实验设计](FreeMemory/design.json) · [Lade 查询引擎](FreeMemory/engine.lade) · [UCT 搜索结果](FreeMemory/selection.json) · [逐题评分](FreeMemory/graded.tsv) · [分组成绩](FreeMemory/scores.tsv) · [成本](FreeMemory/cost.tsv) · [错误诊断](FreeMemory/diagnostics.tsv)

这个实验固定问句解析和推理程序，比较文本索引、缓存与预先计算的关系值。6K 两组用于开发，其余六组用于留出测试。去掉与开发集问句完全相同的 32 题后，答对 477/568。各存储策略的预测一致。这里测的是存储和执行成本，无法由此推断模型自主学习的收益。

## 实验目录

| 目录 | 内容 |
| --- | --- |
| [Memory](Memory)、[Lean](Knowledge.lean)、[Agda](Return.agda)、[Lade](Branches.lade) | 形式化原型、行为与可观测性 |
| [Trial1](Trial1)、[Trial2](Trial2) | 《西游记》检索、文本、可执行程序、类型与证明的消融 |
| [Trial3](Trial3)、[Trial4](Trial4)、[MemoryLab](MemoryLab)、[EvidenceLab](EvidenceLab) | 历史证据、检查点、修改与重新验证 |
| [Compounding](Compounding)、[Composability](Composability)、[Synthesis](Synthesis) | 任务累积、可组合算子与程序合成 |
| [ActiveEvidence](ActiveEvidence)、[Recall](Recall) | 主动消歧、证据复用与检索 |
| [ExternalMemory](ExternalMemory)、[Prospective](Prospective) | Continual Learning Bench 探索与留出顺序实验 |
| [Attribution](Attribution) | 固定程序，隔离新观测带来的收益 |
| [FreeMemory](FreeMemory) | MemoryAgentBench 的 Conflict Resolution 子集 |

## 模型实验与复查

Continual Learning Bench 的[配对成绩](Prospective/results/test_A_v_B.tsv)来自固定任务的五种留出顺序。RLM 与 RLM + Persistent Code 的平均 IoU 分别为 0.7233 和 0.7341，后者输出 token 少 8.85%，未达到[预设胜出标准](Prospective/protocol.json)。同一底层语料的不同顺序不能当作五个独立数据集。另见[新观测归因](Attribution/comparison.tsv)与[超时敏感性](Prospective/results/watchdog.tsv)。

复查已有记录可按 [环境说明](Prospective/environment.json) 准备固定版本的上游仓库、Python 依赖和 [Lade](https://github.com/lade-lang/lade) 编译器。将 CL、PY、COMPILER、ROOT 分别指向上游检出目录、Python 可执行文件、ladec 可执行文件和 Lade 仓库的绝对路径，然后运行以下命令。

```bash
bash Prospective/verify.sh
bash Attribution/replay.sh
```

以上命令只回放已有记录。历史实验中的 live、launch 和模型调用脚本可能消耗额度。[FrontierMemory 适配器](Prospective/fm)仅做过接口验证，没有正式得分。仓库不含其受限语料或账号凭据。

## 材料来源

- 《西游记》文本来自 [Project Gutenberg 23962](https://www.gutenberg.org/ebooks/23962)，相关代码参考 [book-into-code/xiyouji](https://github.com/book-into-code/xiyouji/tree/b50e9da4e0e2bb097370ead005775f46eb3bc89d)。
- [Continual Learning Bench](https://github.com/pgasawa/continual-learning-bench/tree/5f8c50eb1e84b2eda2ef4faff757dfc812a0ea26) 使用上游任务与评分器。运行环境和数据需另外准备。
- [MemoryAgentBench 数据](https://huggingface.co/datasets/ai-hyz/MemoryAgentBench/tree/7ea066982b140a19337e17e60d45d4076e042faf)及[评分函数](https://github.com/HUST-AI-HYZ/MemoryAgentBench/blob/477003a471ba343a0ca54058c5dff2545656aae0/utils/eval_other_utils.py)按固定版本保存，附[上游许可](FreeMemory/LICENSE.upstream)。

为便于跨机器使用，归档时已移除本机绝对路径，更新了对应文件的分发校验值。保留了实验中的失败、超时与模型用量记录。

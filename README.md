# bazi-screening

八字筛选工具：把出生时间排成四柱八字，按日干和月令分组，用于筛选和统计。本项目只做数据处理，不做网站。

A BaZi screening tool: converts birth times into Four Pillars charts and groups them by Day Master (day stem) and month branch for screening and statistics. This project handles data processing only — no website.

## 技术栈 / Tech Stack

- TypeScript + Node.js
- [tyme4ts](https://github.com/6tail/tyme4ts)：排盘 / BaZi chart calculation
- tsx：直接运行 `.ts` 文件 / Run `.ts` files directly

## 目录结构 / Directory Structure

```
core/                纯计算函数，不读写文件 / Pure calculation functions, no file I/O
  bazi.ts            排四柱八字、取日干 / Four Pillars and Day Master
  timeConvert.ts     时间换算：夏令时扣除、儒略历转公历、算世界时
                     Time conversion: remove DST, Julian → Gregorian, compute UT
  timezone.ts        解析时区原文，比如 "EDT h4w"、"LMT m10e0"
                     Parse raw timezone strings, e.g. "EDT h4w", "LMT m10e0"
  group.ts           天干分组（10 组）、天干月令分组（120 组）
                     Group by day stem (10) and day stem × month branch (120)
  fortune.ts         大运走向（木火、火金等 8 种）
                     Luck-pillar trend (8 types, e.g. Wood-Fire, Fire-Metal)
  cusp.ts            卡点标记：时辰、换日、交节
                     Cusp flags: hour branch, day change, solar term
scripts/             读 data/、调用 core/、写回 data/
                     Read data/, call core/, write back to data/
  importPantheon.ts  读 Pantheon 名单，按名气筛候选人
                     Read the Pantheon list and filter candidates by fame
  mergeSources.ts    用“姓名 + 出生日期”把各来源对上
                     Match records across sources by name + birth date
  run.ts             对所有人排盘、分组、标卡点，输出结果
                     Chart, group and flag cusps for everyone; write results
data/                数据目录（已被 .gitignore 忽略，不会上传）
                     Data directory (ignored by .gitignore, never uploaded)
  raw/               原始数据 / Raw data
  births/            整理后的出生资料 / Cleaned birth records
  output/            输出结果 / Output
tests/               测试 / Tests
```

## 安装 / Installation

```bash
npm install
```

## 常用命令 / Commands

```bash
npm test             # 运行 tests/ 下的测试 / Run tests in tests/
npm run typecheck    # TypeScript 类型检查 / TypeScript type check
npm start            # 运行主流程 scripts/run.ts / Run the main pipeline
```

## 约定 / Conventions

- `core/` 只放计算函数，不读写文件。
  `core/` contains calculation functions only — no file reads or writes.
- `scripts/` 负责读 `data/`、调用 `core/`、写回 `data/`。
  `scripts/` reads from `data/`, calls `core/`, and writes back to `data/`.
- 变量名、函数名用英文；注释中英双语，中文在前、英文在后。
  Variable and function names are in English; comments are bilingual, Chinese first, then English.
- `data/` 和 `.env` 绝不上传到 GitHub。
  `data/` and `.env` must never be pushed to GitHub.

# bazi-screening

八字筛选工具：把出生时间排成四柱八字，按日干和月令分组，用于筛选和统计。本项目只做数据处理，不做网站。

## 技术栈

- TypeScript + Node.js
- [tyme4ts](https://github.com/6tail/tyme4ts)：排盘
- tsx：直接运行 `.ts` 文件

## 目录结构

```
core/                纯计算函数，不读写文件
  bazi.ts            排四柱八字、取日干
  timeConvert.ts     时间换算：夏令时扣除、儒略历转公历、算世界时
  timezone.ts        解析时区原文，比如 "EDT h4w"、"LMT m10e0"
  group.ts           天干分组（10 组）、天干月令分组（120 组）
  fortune.ts         大运走向（木火、火金等 8 种）
  cusp.ts            卡点标记：时辰、换日、交节
scripts/             读 data/、调用 core/、写回 data/
  importPantheon.ts  读 Pantheon 名单，按名气筛候选人
  mergeSources.ts    用“姓名 + 出生日期”把各来源对上
  run.ts             对所有人排盘、分组、标卡点，输出结果
data/                数据目录（已被 .gitignore 忽略，不会上传）
  raw/               原始数据
  births/            整理后的出生资料
  output/            输出结果
tests/               测试
```

## 安装

```bash
npm install
```

## 常用命令

```bash
npm test             # 运行 tests/ 下的测试
npm run typecheck    # TypeScript 类型检查
npm start            # 运行主流程 scripts/run.ts
```

## 约定

- `core/` 只放计算函数，不读写文件。
- `scripts/` 负责读 `data/`、调用 `core/`、写回 `data/`。
- 变量名、函数名用英文；注释中英双语，中文在前、英文在后。
- `data/` 和 `.env` 绝不上传到 GitHub。

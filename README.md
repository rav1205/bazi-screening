# bazi-screening

**简体中文** | [English](README.en.md)

八字筛选工具：把出生时间排成四柱八字，按日干和月令分组，用于筛选和统计。结果可生成本地网页（`data/output/report.html`）离线浏览。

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
npm start            # 排盘并输出 data/output/results.csv
npm start -- data/births/xxx.csv   # 指定输入文件（不指定时用 cases.csv，没有就用 births/ 里最新的 CSV）
npm run report       # 生成分组浏览网页 data/output/report.html
```

## 查看分组网页

运行 `npm run report` 后，在浏览器地址栏粘贴下面的地址并回车即可打开（把路径换成你电脑上项目所在的位置）。网页是本地文件，不需要联网，也不需要启动服务。

```
file:///E:/yiProject/bazi-screening/data/output/report.html
```

也可以在文件资源管理器里双击 `data/output/report.html` 打开。数据更新后，重新运行 `npm run report`，再按 F5 刷新页面。

## 约定

- `core/` 只放计算函数，不读写文件。
- `scripts/` 负责读 `data/`、调用 `core/`、写回 `data/`。
- 变量名、函数名用英文；注释中英双语，中文在前、英文在后。
- `data/` 和 `.env` 绝不上传到 GitHub。

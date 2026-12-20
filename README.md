# bazi-screening

八字筛选工具：把出生时间排成四柱八字，按日干和月令分组，用于筛选和统计。本项目以数据处理为主，不做线上网站；只额外生成一个本地 HTML 报告页面（`data/output/report.html`），用来离线浏览分组结果，不需要服务器，也不会上传。

A BaZi screening tool: converts birth times into Four Pillars charts and groups them by Day Master (day stem) and month branch for screening and statistics. The project focuses on data processing and does not build an online website; it only generates one local HTML report page (`data/output/report.html`) for browsing the grouped results offline — no server needed, and it is never uploaded.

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
npm start            # 排盘并输出 data/output/results.csv / Chart everyone and write data/output/results.csv
npm start -- data/births/xxx.csv   # 指定输入文件（不指定时用 cases.csv，没有就用 births/ 里最新的 CSV）/ Choose the input file (default: cases.csv, else the newest CSV in births/)
npm run report      # 生成分组浏览网页 data/output/report.html / Build the browsing page data/output/report.html
```

## 查看分组网页 / Viewing the Report Page

运行 `npm run report` 后，在浏览器地址栏粘贴下面的地址并回车即可打开（把路径换成你电脑上项目所在的位置）。网页是本地文件，不需要联网，也不需要启动服务。

After running `npm run report`, paste the address below into the browser's address bar and press Enter (replace the path with where the project is on your computer). The page is a local file — no internet or server needed.

```
file:///E:/yiProject/bazi-screening/data/output/report.html
```

也可以在文件资源管理器里双击 `data/output/report.html` 打开。数据更新后，重新运行 `npm run report`，再按 F5 刷新页面。

You can also double-click `data/output/report.html` in File Explorer. After the data changes, run `npm run report` again and press F5 to refresh.

## 约定 / Conventions

- `core/` 只放计算函数，不读写文件。
  `core/` contains calculation functions only — no file reads or writes.
- `scripts/` 负责读 `data/`、调用 `core/`、写回 `data/`。
  `scripts/` reads from `data/`, calls `core/`, and writes back to `data/`.
- 变量名、函数名用英文；注释中英双语，中文在前、英文在后。
  Variable and function names are in English; comments are bilingual, Chinese first, then English.
- `data/` 和 `.env` 绝不上传到 GitHub。
  `data/` and `.env` must never be pushed to GitHub.

# bazi-screening

[简体中文](README.md) | **English**

A BaZi screening tool: converts birth times into Four Pillars charts and groups them by Day Master (day stem) and month branch for screening and statistics. Results can be browsed offline in a local page (`data/output/report.html`).

## Tech Stack

- TypeScript + Node.js
- [tyme4ts](https://github.com/6tail/tyme4ts): BaZi chart calculation
- tsx: run `.ts` files directly

## Directory Structure

```
core/                Pure calculation functions, no file I/O
  bazi.ts            Four Pillars and Day Master
  timeConvert.ts     Time conversion: remove DST, Julian → Gregorian, compute UT
  timezone.ts        Parse raw timezone strings, e.g. "EDT h4w", "LMT m10e0"
  group.ts           Group by day stem (10) and day stem × month branch (120)
  fortune.ts         Luck-pillar trend (8 types, e.g. Wood-Fire, Fire-Metal)
  cusp.ts            Cusp flags: hour branch, day change, solar term
scripts/             Read data/, call core/, write back to data/
  importPantheon.ts  Read the Pantheon list and filter candidates by fame
  mergeSources.ts    Match records across sources by name + birth date
  run.ts             Chart, group and flag cusps for everyone; write results
data/                Data directory (ignored by .gitignore, never uploaded)
  raw/               Raw data
  births/            Cleaned birth records
  output/            Output
tests/               Tests
```

## Installation

```bash
npm install
```

## Commands

```bash
npm test             # Run tests in tests/
npm run typecheck    # TypeScript type check
npm start            # Chart everyone and write data/output/results.csv
npm start -- data/births/xxx.csv   # Choose the input file (default: cases.csv, else the newest CSV in births/)
npm run report       # Build the browsing page data/output/report.html
```

## Viewing the Report Page

After running `npm run report`, paste the address below into the browser's address bar and press Enter (replace the path with where the project is on your computer). The page is a local file — no internet or server needed.

```
file:///E:/yiProject/bazi-screening/data/output/report.html
```

You can also double-click `data/output/report.html` in File Explorer. After the data changes, run `npm run report` again and press F5 to refresh.

## Conventions

- `core/` contains calculation functions only — no file reads or writes.
- `scripts/` reads from `data/`, calls `core/`, and writes back to `data/`.
- Variable and function names are in English; comments are bilingual, Chinese first, then English.
- `data/` and `.env` must never be pushed to GitHub.

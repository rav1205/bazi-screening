// 对所有人排盘、分组、标记卡点，输出结果到 data/output/
// Compute charts for everyone, group them, flag cusps, and write results to data/output/
//
// 用法 / Usage:
//   npm start [-- <输入 CSV / input CSV>]
//   不指定时：有 data/births/cases.csv 就用它，否则用 data/births/ 里最新修改的 CSV
//   Without an argument: use data/births/cases.csv if present, otherwise the most recently modified CSV in data/births/

import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { computeFourPillars } from '../core/bazi.ts';
import { cuspTypes } from '../core/cusp.ts';
import { fortuneDirection, type Gender } from '../core/fortune.ts';
import { countByStem, stemGroup, stemMonthGroup } from '../core/group.ts';
import {
  formatDateTime, julianToGregorian, parseDateTime, removeDst, toUniversalTime,
} from '../core/timeConvert.ts';
import { longitudeToOffsetMinutes, parseAngle, parseTimezone } from '../core/timezone.ts';
import { parseCsv, stringifyCsv, type CsvRow } from './csv.ts';

const BIRTHS_DIR = 'data/births';
const DEFAULT_INPUT = path.join(BIRTHS_DIR, 'cases.csv');
const OUTPUT_PATH = 'data/output/results.csv';

const OUTPUT_COLUMNS = [
  '扣除夏令时小时数', '是否儒略历转换', '当地标准时间', '世界时',
  '年柱', '月柱', '日柱', '时柱', '日干', '月支',
  '天干分组', '天干月令分组', '大运走向', '卡点类型', '错误信息',
] as const;

// 选择输入文件：命令行参数 > cases.csv > births/ 里最新的 CSV
// Pick the input file: command-line argument > cases.csv > newest CSV in births/
function resolveInputPath(): string {
  const arg = process.argv[2];
  if (arg) return arg;
  if (existsSync(DEFAULT_INPUT)) return DEFAULT_INPUT;
  const csvFiles = readdirSync(BIRTHS_DIR)
    .filter((name) => name.toLowerCase().endsWith('.csv'))
    .map((name) => path.join(BIRTHS_DIR, name))
    .sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs);
  if (csvFiles.length === 0) throw new Error(`${BIRTHS_DIR} 里没有 CSV 文件 / No CSV file in ${BIRTHS_DIR}`);
  return csvFiles[0]!;
}

// 对一个人做完整换算和排盘
// Run the full conversion and chart for one person
function processRow(row: CsvRow, warnings: string[]): CsvRow {
  const label = `${row['编号']} ${row['中文名']}`;
  const timezone = parseTimezone(row['时区原文']!);

  // 儒略历先转公历
  // Convert Julian calendar dates to Gregorian first
  const isJulian = row['历法']!.trim() === '儒略历';
  const recorded = parseDateTime(row['出生日期']!, row['出生时间']!);
  const clockTime = isJulian ? julianToGregorian(recorded) : recorded;

  // 扣除夏令时得到当地标准时间（LMT 不扣）
  // Remove daylight saving to get local standard time (nothing removed for LMT)
  const localStandardTime = removeDst(clockTime, timezone.dstHours);

  // 世界时：LMT 按经度列换算，其余按时区偏移
  // UT: LMT uses the longitude column, others use the timezone offset
  let offsetMinutes = timezone.offsetMinutes;
  if (timezone.isLocalMeanTime && row['经度']) {
    offsetMinutes = longitudeToOffsetMinutes(parseAngle(row['经度']));
    if (Math.abs(offsetMinutes - timezone.offsetMinutes) > 0.5) {
      warnings.push(`${label}: 经度列与 LMT 子午线不一致 / longitude column differs from LMT meridian`);
    }
  }
  const universalTime = toUniversalTime(clockTime, offsetMinutes);

  const pillars = computeFourPillars(localStandardTime, universalTime);
  const gender = row['性别']!.trim();
  if (gender !== '男' && gender !== '女') throw new Error(`${label}: unknown gender "${gender}"`);

  return {
    ...row,
    扣除夏令时小时数: String(timezone.dstHours),
    是否儒略历转换: isJulian ? '是' : '否',
    当地标准时间: formatDateTime(localStandardTime),
    世界时: formatDateTime(universalTime, true),
    年柱: pillars.year,
    月柱: pillars.month,
    日柱: pillars.day,
    时柱: pillars.hour,
    日干: pillars.dayStem,
    月支: pillars.monthBranch,
    天干分组: stemGroup(pillars.dayStem),
    天干月令分组: stemMonthGroup(pillars.dayStem, pillars.monthBranch),
    大运走向: fortuneDirection(pillars.year.charAt(0), gender as Gender, pillars.month),
    卡点类型: cuspTypes(localStandardTime, universalTime).join('、'),
  };
}

function main(): void {
  const inputPath = resolveInputPath();
  console.log(`读取 / Reading: ${inputPath}`);
  const { headers, rows } = parseCsv(readFileSync(inputPath, 'utf8'));
  const warnings: string[] = [];
  const failures: string[] = [];

  // 某一行出错时不中断：这一行的计算列留空，写明错误信息，其他人照常处理
  // A bad row does not stop the run: its computed columns stay empty with an error message, others continue
  const results = rows.map((row) => {
    try {
      return processRow(row, warnings);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      failures.push(`${row['编号']} ${row['中文名']}: ${message}`);
      return { ...row, 错误信息: message };
    }
  });
  const charted = results.filter((r) => r['日干']);

  mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
  writeFileSync(OUTPUT_PATH, stringifyCsv([...headers, ...OUTPUT_COLUMNS], results), 'utf8');

  console.log(`共 ${results.length} 人，成功排盘 ${charted.length} 人，输出到 ${OUTPUT_PATH}`);
  console.log(`${results.length} people, ${charted.length} charted, wrote ${OUTPUT_PATH}`);
  for (const w of warnings) console.warn(`警告 / Warning: ${w}`);
  if (failures.length) {
    console.warn(`
以下 ${failures.length} 人未能排盘，请修正原始数据 / ${failures.length} people could not be charted, please fix the source data:`);
    for (const f of failures) console.warn(`  ${f}`);
  }

  console.log('\n天干分组人数 / Count per day stem group:');
  for (const [stem, count] of countByStem(charted.map((r) => r['日干']!))) {
    console.log(`  ${stem}: ${count}`);
  }
}

main();

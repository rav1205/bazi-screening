// 排盘规则的测试
// Tests for chart rules

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { computeFourPillars, dayHourPillars, yearMonthPillars } from '../core/bazi.ts';
import { parseDateTime } from '../core/timeConvert.ts';

test('日柱、时柱按当地标准时间 / day and hour pillars use local standard time', () => {
  assert.deepEqual(dayHourPillars(parseDateTime('2000-01-01', '12:00')), { day: '戊午', hour: '戊午' });
  assert.deepEqual(dayHourPillars(parseDateTime('2000-01-01', '22:59')), { day: '戊午', hour: '癸亥' });
});

test('23 点起算次日日柱 / from 23:00 the next day pillar is used', () => {
  assert.deepEqual(dayHourPillars(parseDateTime('2000-01-01', '23:00')), { day: '己未', hour: '甲子' });
  assert.deepEqual(dayHourPillars(parseDateTime('2000-01-02', '00:30')), { day: '己未', hour: '甲子' });
});

test('年柱、月柱按北京时间比较立春 / year and month pillars compare 立春 in Beijing time', () => {
  // 2024 立春约为北京时间 2 月 4 日 16:27，即世界时 08:27
  // 2024 立春 is about 16:27 Beijing time on Feb 4, i.e. 08:27 UT
  assert.deepEqual(yearMonthPillars(parseDateTime('2024-02-04', '08:10')), { year: '癸卯', month: '乙丑' });
  assert.deepEqual(yearMonthPillars(parseDateTime('2024-02-04', '08:45')), { year: '甲辰', month: '丙寅' });
});

test('当地日期与北京日期不同时，各柱分别取 / pillars taken separately when local and Beijing dates differ', () => {
  // 西 5 区 2024-02-03 22:00 = 世界时 2 月 4 日 03:00 = 北京时间 11:00，仍在立春前
  // UTC-5 2024-02-03 22:00 = UT Feb 4 03:00 = Beijing 11:00, still before 立春
  const p = computeFourPillars(parseDateTime('2024-02-03', '22:00'), parseDateTime('2024-02-04', '03:00'));
  assert.equal(p.year, '癸卯');
  assert.equal(p.month, '乙丑');
  assert.equal(p.dayStem, p.day.charAt(0));
  assert.equal(p.monthBranch, '丑');
});

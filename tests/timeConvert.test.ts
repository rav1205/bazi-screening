// 时间换算的测试
// Tests for time conversion

import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  formatDateTime, julianToGregorian, parseDateTime, removeDst, toBeijingTime, toUniversalTime,
  type DateTimeParts,
} from '../core/timeConvert.ts';

const fmt = (p: DateTimeParts) => formatDateTime(p, true);

test('扣夏令时可跨日 / removing DST can cross midnight', () => {
  const t = parseDateTime('2003-07-10', '00:30');
  assert.equal(fmt(removeDst(t, 1)), '2003-07-09 23:30:00');
  assert.equal(fmt(removeDst(t, 2)), '2003-07-09 22:30:00');
  assert.equal(fmt(removeDst(t, 0)), '2003-07-10 00:30:00');
});

test('儒略历转公历 / Julian to Gregorian', () => {
  // 改历当天：儒略历 10 月 5 日 = 公历 10 月 15 日
  // Calendar reform: Julian Oct 5 = Gregorian Oct 15
  assert.equal(fmt(julianToGregorian(parseDateTime('1582-10-05', '08:00'))), '1582-10-15 08:00:00');
  // 18 世纪差 11 天，跨年
  // 11-day gap in the 18th century, crossing a year
  assert.equal(fmt(julianToGregorian(parseDateTime('1750-12-25', '12:00'))), '1751-01-05 12:00:00');
  // 1700 年儒略历有 2 月 29 日
  // 1700 has Feb 29 in the Julian calendar
  assert.equal(fmt(julianToGregorian(parseDateTime('1700-02-29', '00:00'))), '1700-03-11 00:00:00');
});

test('世界时：按时区偏移 / UT from a timezone offset', () => {
  assert.equal(fmt(toUniversalTime(parseDateTime('2010-05-05', '22:00'), -300)), '2010-05-06 03:00:00');
  assert.equal(fmt(toUniversalTime(parseDateTime('2010-05-05', '04:00'), 330)), '2010-05-04 22:30:00');
});

test('世界时：LMT 按经度换算 / UT from LMT longitude', () => {
  // 东经 10 度 = 比世界时早 40 分钟
  // 10°E = 40 minutes ahead of UT
  assert.equal(fmt(toUniversalTime(parseDateTime('1850-01-01', '00:20'), 40)), '1849-12-31 23:40:00');
});

test('北京时间 = 世界时 + 8 小时 / Beijing time = UT + 8h', () => {
  assert.equal(fmt(toBeijingTime(parseDateTime('2010-05-05', '20:00'))), '2010-05-06 04:00:00');
});

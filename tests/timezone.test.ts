// 时区原文解析与夏令时判断的测试
// Tests for parsing raw timezone strings and detecting daylight saving time

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseAngle, parseTimezone } from '../core/timezone.ts';

test('度分秒解析：西经为负 / parseAngle: west is negative', () => {
  assert.ok(Math.abs(parseAngle('73w4859') - -(73 + 48 / 60 + 59 / 3600)) < 1e-9);
  assert.equal(parseAngle('10e0'), 10);
  assert.equal(parseAngle('0w30'), -0.5);
});

test('夏令时扣 1 小时 / daylight saving time removes 1 hour', () => {
  const tz = parseTimezone('EDT h4w (is daylight saving time)');
  assert.equal(tz.offsetMinutes, -240);
  assert.equal(tz.dstHours, 1);
  assert.equal(tz.isLocalMeanTime, false);
});

test('战时时间扣 1 小时 / war time removes 1 hour', () => {
  assert.equal(parseTimezone('EWT h4w (is war time)').dstHours, 1);
});

test('英国双重夏令时扣 2 小时 / British double summer time removes 2 hours', () => {
  const tz = parseTimezone('BDST h2e (is double summer time)');
  assert.equal(tz.offsetMinutes, 120);
  assert.equal(tz.dstHours, 2);
});

test('标准时间不扣 / standard time removes nothing', () => {
  assert.equal(parseTimezone('CST h6w (is standard time)').dstHours, 0);
  assert.equal(parseTimezone('GMT h0e (is standard time)').offsetMinutes, 0);
});

test('没有括号说明时按缩写判断 / without a note, fall back to the abbreviation', () => {
  assert.equal(parseTimezone('EET h2e').dstHours, 0);
  assert.equal(parseTimezone('EDT h4w').dstHours, 1);
});

test('半小时时区 / half-hour offsets', () => {
  assert.equal(parseTimezone('IST h5e30 (is standard time)').offsetMinutes, 330);
});

test('LMT 不扣时间，偏移按子午线每度 4 分钟 / LMT removes nothing, offset is 4 min per degree', () => {
  const tz = parseTimezone('LMT m10e0 (is local mean time)');
  assert.equal(tz.isLocalMeanTime, true);
  assert.equal(tz.dstHours, 0);
  assert.equal(tz.offsetMinutes, 40);
  assert.ok(Math.abs(parseTimezone('LMT m4w25').offsetMinutes - -(4 + 25 / 60) * 4) < 1e-9);
});

test('子午线标准时间（LST）带秒 / meridian-based standard time with seconds', () => {
  const tz = parseTimezone('LST m2e2015 (is standard time)');
  assert.equal(tz.isLocalMeanTime, false);
  assert.equal(tz.dstHours, 0);
  assert.ok(Math.abs(tz.offsetMinutes - (2 + 20 / 60 + 15 / 3600) * 4) < 1e-9);
});

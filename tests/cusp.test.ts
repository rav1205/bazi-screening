// 卡点标记的测试
// Tests for cusp flags

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cuspTypes, isDayChangeCusp, isHourCusp, isJieCusp, jieMomentsAround } from '../core/cusp.ts';
import { addMinutes, fromEpochMs, parseDateTime } from '../core/timeConvert.ts';

const at = (time: string) => parseDateTime('2005-08-08', time);

test('时辰卡点：奇数整点前后 15 分钟 / hour cusp: 15 minutes around odd hours', () => {
  assert.equal(isHourCusp(at('00:45')), true);
  assert.equal(isHourCusp(at('00:44')), false);
  assert.equal(isHourCusp(at('13:15')), true);
  assert.equal(isHourCusp(at('13:16')), false);
  assert.equal(isHourCusp(at('02:00')), false);
  assert.equal(isHourCusp(at('23:10')), true);
});

test('换日卡点：22:45 到 23:15 / day-change cusp: 22:45 to 23:15', () => {
  assert.equal(isDayChangeCusp(at('22:45')), true);
  assert.equal(isDayChangeCusp(at('23:15')), true);
  assert.equal(isDayChangeCusp(at('22:44')), false);
  assert.equal(isDayChangeCusp(at('23:16')), false);
});

test('交节卡点：按世界时离节气 15 分钟以内 / jie cusp: within 15 minutes of a jie in UT', () => {
  const moments = jieMomentsAround(2024);
  // 2024 立春（世界时约 2 月 4 日 08:27）
  // 2024 立春 (about Feb 4 08:27 UT)
  const lichun = moments.find((m) => Math.abs(m - Date.UTC(2024, 1, 4, 8, 27)) < 5 * 60_000);
  assert.ok(lichun, '应找到 2024 立春 / should find 2024 立春');
  assert.equal(isJieCusp(addMinutes(fromEpochMs(lichun), 14), moments), true);
  assert.equal(isJieCusp(addMinutes(fromEpochMs(lichun), -16), moments), false);
});

test('中气不算交节 / zhongqi terms do not count', () => {
  // 2024 春分约为世界时 3 月 20 日 03:06
  // 2024 春分 is about Mar 20 03:06 UT
  assert.equal(isJieCusp(parseDateTime('2024-03-20', '03:06'), jieMomentsAround(2024)), false);
});

test('可以同时有多个卡点 / multiple cusp types can apply', () => {
  assert.deepEqual(cuspTypes(at('23:05'), at('15:05')), ['时辰', '换日']);
  assert.deepEqual(cuspTypes(at('09:30'), at('01:30')), []);
});

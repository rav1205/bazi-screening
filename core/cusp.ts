// 卡点标记：时辰边界、换日边界、交节边界
// Cusp flags: near an hour-branch boundary, a day change, or a solar-term transition

import { SolarTerm } from 'tyme4ts';
import { BEIJING_OFFSET_MINUTES, toEpochMs, type DateTimeParts } from './timeConvert.ts';

export type CuspType = '时辰' | '换日' | '交节';

// 卡点范围：前后 15 分钟（含边界）
// Cusp window: 15 minutes either side (inclusive)
export const CUSP_WINDOW_MINUTES = 15;

function minutesOfDay(p: DateTimeParts): number {
  return p.hour * 60 + p.minute + p.second / 60;
}

// 时辰卡点：离奇数整点（时辰交界）15 分钟以内
// Hour cusp: within 15 minutes of an odd hour (hour-branch boundary)
export function isHourCusp(local: DateTimeParts): boolean {
  const offset = (((minutesOfDay(local) - 60) % 120) + 120) % 120;
  return Math.min(offset, 120 - offset) <= CUSP_WINDOW_MINUTES;
}

// 换日卡点：22:45 到 23:15
// Day-change cusp: 22:45 to 23:15
export function isDayChangeCusp(local: DateTimeParts): boolean {
  const m = minutesOfDay(local);
  return Math.abs(m - 23 * 60) <= CUSP_WINDOW_MINUTES;
}

// 取某年前后的所有“节”的时刻（世界时毫秒）；tyme4ts 给出的是北京时间，要减 8 小时
// Get the moments of all "jie" terms around a year (UT milliseconds); tyme4ts returns Beijing time, so subtract 8 hours
export function jieMomentsAround(year: number): number[] {
  const moments: number[] = [];
  for (let y = year - 1; y <= year + 1; y++) {
    for (let i = 1; i < 24; i += 2) {
      const t = SolarTerm.fromIndex(y, i).getJulianDay().getSolarTime();
      const beijing = { year: t.getYear(), month: t.getMonth(), day: t.getDay(), hour: t.getHour(), minute: t.getMinute(), second: t.getSecond() };
      moments.push(toEpochMs(beijing) - BEIJING_OFFSET_MINUTES * 60_000);
    }
  }
  return moments;
}

// 交节卡点：出生世界时离任一“节”的时刻 15 分钟以内
// Solar-term cusp: birth UT within 15 minutes of any "jie" moment
export function isJieCusp(universalTime: DateTimeParts, jieMomentsUt: readonly number[]): boolean {
  const birth = toEpochMs(universalTime);
  return jieMomentsUt.some((t) => Math.abs(t - birth) <= CUSP_WINDOW_MINUTES * 60_000);
}

// 汇总所有卡点类型，没有则为空数组
// Collect all cusp types; empty array if none
export function cuspTypes(local: DateTimeParts, universalTime: DateTimeParts): CuspType[] {
  const types: CuspType[] = [];
  if (isHourCusp(local)) types.push('时辰');
  if (isDayChangeCusp(local)) types.push('换日');
  if (isJieCusp(universalTime, jieMomentsAround(universalTime.year))) types.push('交节');
  return types;
}

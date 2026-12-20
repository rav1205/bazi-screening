// 排四柱八字、取日干
// Compute the Four Pillars (BaZi) and extract the Day Master (day stem)

import { SolarTime } from 'tyme4ts';
import { toBeijingTime, type DateTimeParts } from './timeConvert.ts';

export interface FourPillars {
  year: string;
  month: string;
  day: string;
  hour: string;
  // 日干
  // Day stem (Day Master)
  dayStem: string;
  // 月支
  // Month branch
  monthBranch: string;
}

function toSolarTime(p: DateTimeParts): SolarTime {
  return SolarTime.fromYmdHms(p.year, p.month, p.day, p.hour, p.minute, p.second);
}

// 年柱、月柱：tyme4ts 的节气时刻按北京时间（UTC+8）计算，所以用出生时刻对应的北京时间来定
// Year and month pillars: tyme4ts computes solar term moments in Beijing time (UTC+8), so use the birth moment in Beijing time
export function yearMonthPillars(universalTime: DateTimeParts): { year: string; month: string } {
  const hour = toSolarTime(toBeijingTime(universalTime)).getSixtyCycleHour();
  return { year: hour.getYear().getName(), month: hour.getMonth().getName() };
}

// 日柱、时柱：用当地标准时间；23 点以后算次日日柱（tyme4ts 默认规则）
// Day and hour pillars: use local standard time; after 23:00, use the next day's day pillar (tyme4ts default)
export function dayHourPillars(localStandardTime: DateTimeParts): { day: string; hour: string } {
  const hour = toSolarTime(localStandardTime).getSixtyCycleHour();
  return { day: hour.getDay().getName(), hour: hour.getSixtyCycle().getName() };
}

// 排四柱
// Compute the four pillars
export function computeFourPillars(localStandardTime: DateTimeParts, universalTime: DateTimeParts): FourPillars {
  const { year, month } = yearMonthPillars(universalTime);
  const { day, hour } = dayHourPillars(localStandardTime);
  return { year, month, day, hour, dayStem: day.charAt(0), monthBranch: month.charAt(1) };
}

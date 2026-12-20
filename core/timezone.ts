// 解析时区原文，例如 "EDT h4w"、"LMT m10e0"，得出相对 UT 的偏移
// Parse raw timezone strings such as "EDT h4w" or "LMT m10e0" into an offset from UT

export interface TimezoneInfo {
  // 时区缩写，如 EDT、LMT
  // Timezone abbreviation, e.g. EDT, LMT
  abbreviation: string;
  // 原文钟表时间相对 UT 的偏移（分钟，东正西负）
  // Offset of the recorded clock time from UT in minutes (east positive, west negative)
  offsetMinutes: number;
  // 需要扣除的夏令时小时数（0、1、2）
  // Daylight saving hours to remove (0, 1 or 2)
  dstHours: number;
  // 是否地方平太阳时（LMT）
  // Whether the time is local mean time (LMT)
  isLocalMeanTime: boolean;
}

// 双重夏令时缩写，扣 2 小时
// Double summer time abbreviations, remove 2 hours
const DOUBLE_DST_ABBREVIATIONS = new Set(['BDST', 'DBST']);

// 没有括号说明时，按缩写判断的夏令时/战时时间，扣 1 小时
// Abbreviations treated as daylight saving / war time when there is no note in parentheses, remove 1 hour
const SINGLE_DST_ABBREVIATIONS = new Set([
  'EDT', 'CDT', 'MDT', 'PDT', 'ADT', 'GDT', 'BST', 'CEST', 'MEST', 'EEST', 'WEST',
  'EWT', 'CWT', 'MWT', 'PWT', 'EPT', 'CPT', 'MPT', 'PPT',
]);

// 把 "73w4859" 这类度分秒写法解析成带符号的度数（东/北为正）
// Parse a "73w4859"-style degree-minute-second string into signed degrees (east/north positive)
export function parseAngle(text: string): number {
  const match = /^(\d+)([nsew])(\d{0,2})(\d{0,2})$/i.exec(text.trim());
  if (!match) throw new Error(`Invalid angle: ${text}`);
  const [, deg, dir, min, sec] = match;
  const value = Number(deg) + Number(min || 0) / 60 + Number(sec || 0) / 3600;
  return /[sw]/i.test(dir!) ? -value : value;
}

// 经度换算成地方平时偏移：每度 4 分钟
// Convert longitude to a local mean time offset: 4 minutes per degree
export function longitudeToOffsetMinutes(longitudeDegrees: number): number {
  return longitudeDegrees * 4;
}

// 从时区原文判断要扣的夏令时小时数
// Decide how many daylight saving hours to remove from the raw timezone text
export function detectDstHours(raw: string): number {
  const text = raw.toLowerCase();
  const abbreviation = raw.trim().split(/\s+/)[0]!.toUpperCase();
  // 英国双重夏令时扣 2 小时
  // British double summer time: remove 2 hours
  if (text.includes('double') || DOUBLE_DST_ABBREVIATIONS.has(abbreviation)) return 2;
  // 夏令时、战时时间（及战后和平时间）扣 1 小时
  // Daylight saving time, war time (and post-war peace time): remove 1 hour
  if (/daylight saving|summer time|war time|peace time/.test(text)) return 1;
  // 括号里写明是标准时间或地方平时，不扣
  // Explicitly marked as standard or local mean time: remove nothing
  if (/standard time|local mean time/.test(text)) return 0;
  // 没有括号说明时，按缩写判断
  // Without a note in parentheses, fall back to the abbreviation
  return SINGLE_DST_ABBREVIATIONS.has(abbreviation) ? 1 : 0;
}

// 解析完整的时区原文
// Parse a full raw timezone string
export function parseTimezone(raw: string): TimezoneInfo {
  const match = /^\s*(\S+)\s+([hm])(\d+)([ew])(\d*)/i.exec(raw);
  if (!match) throw new Error(`Invalid timezone: ${raw}`);
  const [, abbreviation, kind, first, dir, rest] = match;
  const isLocalMeanTime = abbreviation!.toUpperCase() === 'LMT' || /local mean time/i.test(raw);

  let offsetMinutes: number;
  if (kind!.toLowerCase() === 'h') {
    // h 格式：小时 + 分钟，如 h5e30 = 东 5 小时 30 分
    // "h" format: hours + minutes, e.g. h5e30 = 5h30m east
    const hours = Number(first) + Number(rest!.slice(0, 2) || 0) / 60 + Number(rest!.slice(2, 4) || 0) / 3600;
    offsetMinutes = hours * 60 * (dir!.toLowerCase() === 'w' ? -1 : 1);
  } else {
    // m 格式：子午线经度，如 m10e0 = 东经 10 度的地方时
    // "m" format: meridian longitude, e.g. m10e0 = local time at 10°E
    offsetMinutes = longitudeToOffsetMinutes(parseAngle(`${first}${dir}${rest}`));
  }

  // 地方平时按原始时间排盘，不扣任何时间
  // Local mean time is used as recorded, nothing is removed
  const dstHours = isLocalMeanTime ? 0 : detectDstHours(raw);
  return { abbreviation: abbreviation!, offsetMinutes, dstHours, isLocalMeanTime };
}

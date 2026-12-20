// 时间换算：扣除夏令时、儒略历转公历、计算世界时（UT）
// Time conversion: remove daylight saving time, convert Julian to Gregorian calendar, compute Universal Time (UT)

// 不带时区的日期时间
// A date-time without timezone
export interface DateTimeParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

const MS_PER_MINUTE = 60_000;

// 北京时间相对 UT 的偏移（分钟）
// Offset of Beijing time from UT in minutes
export const BEIJING_OFFSET_MINUTES = 8 * 60;

// 解析 "1879-03-14" 和 "11:30" 为日期时间
// Parse "1879-03-14" and "11:30" into date-time parts
export function parseDateTime(date: string, time: string): DateTimeParts {
  const d = /^(\d{1,4})-(\d{1,2})-(\d{1,2})$/.exec(date.trim());
  const t = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(time.trim());
  if (!d || !t) throw new Error(`Invalid date/time: ${date} ${time}`);
  return {
    year: Number(d[1]), month: Number(d[2]), day: Number(d[3]),
    hour: Number(t[1]), minute: Number(t[2]), second: Number(t[3] ?? 0),
  };
}

// 日期时间换成毫秒数（把它当作 UTC 处理，只用于加减运算）
// Convert date-time parts to milliseconds (treated as UTC, only for arithmetic)
export function toEpochMs(p: DateTimeParts): number {
  const date = new Date(0);
  date.setUTCFullYear(p.year, p.month - 1, p.day);
  date.setUTCHours(p.hour, p.minute, p.second, 0);
  return date.getTime();
}

// 毫秒数换回日期时间，四舍五入到秒
// Convert milliseconds back to date-time parts, rounded to the second
export function fromEpochMs(ms: number): DateTimeParts {
  const date = new Date(Math.round(ms / 1000) * 1000);
  return {
    year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate(),
    hour: date.getUTCHours(), minute: date.getUTCMinutes(), second: date.getUTCSeconds(),
  };
}

// 日期时间加减分钟
// Add (or subtract) minutes to a date-time
export function addMinutes(p: DateTimeParts, minutes: number): DateTimeParts {
  return fromEpochMs(toEpochMs(p) + minutes * MS_PER_MINUTE);
}

// 儒略历日期转公历日期（经儒略日数换算）
// Convert a Julian calendar date to a Gregorian date (via the Julian Day Number)
export function julianToGregorian(p: DateTimeParts): DateTimeParts {
  // 儒略历日期 → 儒略日数
  // Julian calendar date → Julian Day Number
  const a = Math.floor((14 - p.month) / 12);
  const y = p.year + 4800 - a;
  const m = p.month + 12 * a - 3;
  const jdn = p.day + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - 32083;

  // 儒略日数 → 公历日期
  // Julian Day Number → Gregorian date
  const b = jdn + 32044;
  const c = Math.floor((4 * b + 3) / 146097);
  const d = b - Math.floor((146097 * c) / 4);
  const e = Math.floor((4 * d + 3) / 1461);
  const f = d - Math.floor((1461 * e) / 4);
  const g = Math.floor((5 * f + 2) / 153);
  return {
    ...p,
    day: f - Math.floor((153 * g + 2) / 5) + 1,
    month: g + 3 - 12 * Math.floor(g / 10),
    year: 100 * c + e - 4800 + Math.floor(g / 10),
  };
}

// 扣除夏令时，得到当地标准时间
// Remove daylight saving hours to get local standard time
export function removeDst(p: DateTimeParts, dstHours: number): DateTimeParts {
  return addMinutes(p, -dstHours * 60);
}

// 当地时间按偏移换算成世界时
// Convert a local time to UT given its offset from UT
export function toUniversalTime(local: DateTimeParts, offsetMinutes: number): DateTimeParts {
  return addMinutes(local, -offsetMinutes);
}

// 世界时换算成北京时间
// Convert UT to Beijing time
export function toBeijingTime(ut: DateTimeParts): DateTimeParts {
  return addMinutes(ut, BEIJING_OFFSET_MINUTES);
}

// 格式化为 "YYYY-MM-DD HH:mm" 或带秒
// Format as "YYYY-MM-DD HH:mm", optionally with seconds
export function formatDateTime(p: DateTimeParts, withSeconds = false): string {
  const pad = (n: number, w = 2) => String(n).padStart(w, '0');
  const base = `${pad(p.year, 4)}-${pad(p.month)}-${pad(p.day)} ${pad(p.hour)}:${pad(p.minute)}`;
  return withSeconds ? `${base}:${pad(p.second)}` : base;
}

// 天干分组（10 组）与天干 × 月令分组（120 组）
// Grouping by day stem (10 groups) and by day stem × month branch (120 groups)

export const HEAVEN_STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'] as const;
export const EARTH_BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'] as const;

// 天干分组：按日干，如 "丙"
// Day stem group, e.g. "丙"
export function stemGroup(dayStem: string): string {
  return dayStem;
}

// 天干月令分组：日干 + 月支，如 "丙日卯月"
// Day stem × month branch group, e.g. "丙日卯月"
export function stemMonthGroup(dayStem: string, monthBranch: string): string {
  return `${dayStem}日${monthBranch}月`;
}

// 统计每个天干分组的人数，10 个天干全部列出（没人的为 0）
// Count people per day stem group, listing all 10 stems (0 if none)
export function countByStem(dayStems: readonly string[]): Map<string, number> {
  const counts = new Map<string, number>(HEAVEN_STEMS.map((s) => [s, 0]));
  for (const stem of dayStems) counts.set(stem, (counts.get(stem) ?? 0) + 1);
  return counts;
}

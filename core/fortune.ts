// 大运走向分类（木火、火金等 8 种）
// Classify the luck-pillar (Da Yun) trend into 8 types, e.g. Wood-Fire, Fire-Metal

import { SixtyCycle } from 'tyme4ts';

export type Gender = '男' | '女';

// 地支方位：寅卯辰木，巳午未火，申酉戌金，亥子丑水
// Branch directions: Yin-Mao-Chen Wood, Si-Wu-Wei Fire, Shen-You-Xu Metal, Hai-Zi-Chou Water
const BRANCH_DIRECTION: Record<string, string> = {
  寅: '木', 卯: '木', 辰: '木',
  巳: '火', 午: '火', 未: '火',
  申: '金', 酉: '金', 戌: '金',
  亥: '水', 子: '水', 丑: '水',
};

// 阳干：甲丙戊庚壬
// Yang stems: Jia, Bing, Wu, Geng, Ren
const YANG_STEMS = new Set(['甲', '丙', '戊', '庚', '壬']);

// 阳男、阴女顺排；阴男、阳女逆排
// Yang male and yin female run forward; yin male and yang female run backward
export function isForward(yearStem: string, gender: Gender): boolean {
  return YANG_STEMS.has(yearStem) === (gender === '男');
}

// 从月柱起顺排或逆排，取大运地支的前两个不同方位（不含月柱本身）
// Step forward or backward from the month pillar and take the first two distinct branch directions (month pillar itself excluded)
export function fortuneDirection(yearStem: string, gender: Gender, monthPillar: string): string {
  const step = isForward(yearStem, gender) ? 1 : -1;
  const month = SixtyCycle.fromName(monthPillar);
  const directions: string[] = [];
  for (let i = 1; i <= 12 && directions.length < 2; i++) {
    const direction = BRANCH_DIRECTION[month.next(i * step).getEarthBranch().getName()]!;
    if (!directions.includes(direction)) directions.push(direction);
  }
  return directions.join('');
}

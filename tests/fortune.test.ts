// 大运走向的测试
// Tests for luck-pillar direction

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fortuneDirection, isForward } from '../core/fortune.ts';

test('阳男阴女顺排，阴男阳女逆排 / yang male & yin female forward, otherwise backward', () => {
  assert.equal(isForward('甲', '男'), true);
  assert.equal(isForward('乙', '女'), true);
  assert.equal(isForward('乙', '男'), false);
  assert.equal(isForward('甲', '女'), false);
});

test('顺排取前两个不同方位 / forward: first two distinct directions', () => {
  // 丙寅起顺排：丁卯木、戊辰木、己巳火
  // Forward from 丙寅: 丁卯 Wood, 戊辰 Wood, 己巳 Fire
  assert.equal(fortuneDirection('甲', '男', '丙寅'), '木火');
});

test('逆排取前两个不同方位 / backward: first two distinct directions', () => {
  // 丙寅起逆排：乙丑水、甲子水、癸亥水、壬戌金
  // Backward from 丙寅: 乙丑 Water, 甲子 Water, 癸亥 Water, 壬戌 Metal
  assert.equal(fortuneDirection('甲', '女', '丙寅'), '水金');
});

test('月柱本身不计入 / the month pillar itself is not counted', () => {
  // 戊辰起顺排：己巳火 … 壬申金，所以是火金而不是木火
  // Forward from 戊辰: 己巳 Fire … 壬申 Metal, so Fire-Metal rather than Wood-Fire
  assert.equal(fortuneDirection('丙', '男', '戊辰'), '火金');
});

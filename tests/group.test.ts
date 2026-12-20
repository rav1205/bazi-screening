// 分组的测试
// Tests for grouping

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { countByStem, stemGroup, stemMonthGroup } from '../core/group.ts';

test('天干分组与天干月令分组 / stem group and stem-month group', () => {
  assert.equal(stemGroup('丙'), '丙');
  assert.equal(stemMonthGroup('丙', '卯'), '丙日卯月');
});

test('人数统计列出全部 10 个天干 / counts list all 10 stems', () => {
  const counts = countByStem(['甲', '甲', '癸']);
  assert.equal(counts.size, 10);
  assert.equal(counts.get('甲'), 2);
  assert.equal(counts.get('乙'), 0);
  assert.equal(counts.get('癸'), 1);
});

// 读取 data/output/results.csv，生成可离线打开的分组浏览网页 data/output/report.html
// Read data/output/results.csv and generate an offline, single-file browsing page data/output/report.html

import { readFileSync, writeFileSync } from 'node:fs';
import { HEAVEN_STEMS } from '../core/group.ts';
import { parseCsv, type CsvRow } from './csv.ts';

const INPUT_PATH = 'data/output/results.csv';
const OUTPUT_PATH = 'data/output/report.html';

// 月支顺序：从寅月开始
// Month branch order, starting from the Yin month
const MONTH_BRANCHES = ['寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥', '子', '丑'];

// 天干地支对应的五行
// Five element of each stem and branch
const ELEMENT_OF: Record<string, string> = {
  甲: 'wood', 乙: 'wood', 丙: 'fire', 丁: 'fire', 戊: 'earth', 己: 'earth',
  庚: 'metal', 辛: 'metal', 壬: 'water', 癸: 'water',
  寅: 'wood', 卯: 'wood', 巳: 'fire', 午: 'fire', 辰: 'earth', 戌: 'earth', 丑: 'earth', 未: 'earth',
  申: 'metal', 酉: 'metal', 亥: 'water', 子: 'water',
};

// 网页里用到的人物字段
// Person fields used by the page
interface Person {
  nameZh: string;
  nameEn: string;
  pillars: string[];
  occupation: string;
  birth: string;
  rodden: string;
  fortune: string;
  cusps: string[];
  link: string;
  dayStem: string;
  monthBranch: string;
}

function toPerson(row: CsvRow): Person {
  const timezone = (row['时区原文'] ?? '').split(' ')[0] ?? '';
  const link = row['来源链接'] ?? '';
  return {
    nameZh: row['中文名'] ?? '',
    nameEn: row['英文名'] ?? '',
    pillars: [row['年柱'] ?? '', row['月柱'] ?? '', row['日柱'] ?? '', row['时柱'] ?? ''],
    occupation: row['职业'] ?? '',
    birth: `${row['出生日期'] ?? ''} ${row['出生时间'] ?? ''}${timezone ? `（${timezone}）` : ''}`,
    rodden: row['Rodden评级'] ?? '',
    fortune: row['大运走向'] ?? '',
    cusps: (row['卡点类型'] ?? '').split('、').filter(Boolean),
    // 只保留 http(s) 链接，防止注入
    // Keep only http(s) links to avoid injection
    link: /^https?:\/\//i.test(link) ? link : '',
    dayStem: row['日干'] ?? '',
    monthBranch: row['月支'] ?? '',
  };
}

// 转义 HTML 特殊字符
// Escape HTML special characters
function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}

// 把数据安全地嵌进 <script>：转义 < 防止提前结束标签
// Embed data safely inside <script>: escape < so the tag cannot be closed early
function embedJson(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}

const STYLE = `
:root {
  --bg: #f7f7f5; --panel: #ffffff; --text: #1f2328; --muted: #6a7178; --border: #e2e4e8;
  --accent: #3b5bdb; --heat: 59, 91, 219; --cusp-bg: #fff3bf; --cusp-text: #8a5a00;
  --wood: #2f9e44; --fire: #e03131; --earth: #b08900; --metal: #6c757d; --water: #1c7ed6;
}
@media (prefers-color-scheme: dark) {
  :root {
    --bg: #16181c; --panel: #1f2227; --text: #e6e8eb; --muted: #9aa1a9; --border: #33373e;
    --accent: #7b93ff; --heat: 123, 147, 255; --cusp-bg: #4a3b00; --cusp-text: #ffd965;
    --wood: #51cf66; --fire: #ff6b6b; --earth: #fcc419; --metal: #adb5bd; --water: #4dabf7;
  }
}
* { box-sizing: border-box; }
body { margin: 0; background: var(--bg); color: var(--text);
  font: 15px/1.6 -apple-system, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif; }
main { max-width: 1080px; margin: 0 auto; padding: 24px 16px 64px; }
header { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 24px; margin-bottom: 24px; }
h1 { font-size: 22px; margin: 0; }
h2 { font-size: 17px; margin: 32px 0 12px; }
.total { color: var(--muted); }
.total b { color: var(--text); font-size: 18px; }
#search { flex: 1 1 260px; padding: 8px 12px; font-size: 15px; border: 1px solid var(--border);
  border-radius: 8px; background: var(--panel); color: var(--text); }
#search:focus { outline: 2px solid var(--accent); border-color: transparent; }
.stems { display: grid; grid-template-columns: repeat(auto-fill, minmax(88px, 1fr)); gap: 8px; }
.stem-card { padding: 12px 8px; text-align: center; border: 1px solid var(--border); border-radius: 10px;
  background: var(--panel); cursor: pointer; color: var(--text); font: inherit; }
.stem-card .stem { font-size: 26px; font-weight: 600; line-height: 1.2; }
.stem-card .count { color: var(--muted); font-size: 13px; }
.stem-card:hover, .grid td.clickable:hover { border-color: var(--accent); }
.selected { outline: 2px solid var(--accent); outline-offset: -2px; }
.table-wrap { overflow-x: auto; }
.grid { border-collapse: separate; border-spacing: 3px; min-width: 560px; width: 100%; }
.grid th { font-weight: 600; padding: 4px; }
.grid td { height: 38px; text-align: center; border-radius: 6px; border: 1px solid var(--border);
  font-variant-numeric: tabular-nums; }
.grid td.clickable { cursor: pointer; }
.grid td.empty { border-color: transparent; }
#results-title { scroll-margin-top: 16px; }
.hint { color: var(--muted); }
.people { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 12px; }
.person { background: var(--panel); border: 1px solid var(--border); border-radius: 10px; padding: 14px 16px; }
.person .names { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 8px; }
.person .zh { font-size: 17px; font-weight: 600; }
.person .en { color: var(--muted); }
.cusp { display: inline-block; margin: 6px 6px 0 0; padding: 1px 8px; border-radius: 999px;
  background: var(--cusp-bg); color: var(--cusp-text); font-size: 13px; font-weight: 600; }
.pillars { display: flex; gap: 14px; margin: 10px 0; font-size: 22px; font-weight: 600; letter-spacing: 1px; }
.pillar { display: flex; flex-direction: column; align-items: center; line-height: 1.15; }
.pillar small { font-size: 11px; font-weight: 400; color: var(--muted); letter-spacing: 0; margin-top: 2px; }
.wood { color: var(--wood); } .fire { color: var(--fire); } .earth { color: var(--earth); }
.metal { color: var(--metal); } .water { color: var(--water); }
dl { display: grid; grid-template-columns: auto 1fr; gap: 2px 12px; margin: 0; font-size: 14px; }
dt { color: var(--muted); }
dd { margin: 0; }
a { color: var(--accent); }
`;

// 浏览器端脚本：渲染卡片、表格、人物列表和搜索
// Browser script: renders cards, table, people list and search
const CLIENT_SCRIPT = `
(function () {
  var data = JSON.parse(document.getElementById('data').textContent);
  var people = data.people;
  var resultsTitle = document.getElementById('results-title');
  var resultsList = document.getElementById('results');
  var selectedEl = null;

  // 创建元素的小工具
  // Small helper to create elements
  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function select(node) {
    if (selectedEl) selectedEl.classList.remove('selected');
    selectedEl = node;
    if (node) node.classList.add('selected');
  }

  // 人物卡片
  // Person card
  function renderPerson(p) {
    var card = el('article', 'person');
    var names = el('div', 'names');
    names.appendChild(el('span', 'zh', p.nameZh));
    names.appendChild(el('span', 'en', p.nameEn));
    card.appendChild(names);
    p.cusps.forEach(function (c) { card.appendChild(el('span', 'cusp', '卡点：' + c)); });

    var pillars = el('div', 'pillars');
    ['年', '月', '日', '时'].forEach(function (label, i) {
      var col = el('div', 'pillar');
      var gz = p.pillars[i] || '';
      for (var k = 0; k < gz.length; k++) col.appendChild(el('span', data.elementOf[gz[k]] || '', gz[k]));
      col.appendChild(el('small', null, label + '柱'));
      pillars.appendChild(col);
    });
    card.appendChild(pillars);

    var dl = el('dl');
    function row(term, value) {
      dl.appendChild(el('dt', null, term));
      var dd = el('dd');
      if (typeof value === 'string') dd.textContent = value || '—'; else dd.appendChild(value);
      dl.appendChild(dd);
    }
    row('职业', p.occupation);
    row('出生', p.birth);
    row('Rodden', p.rodden);
    row('大运走向', p.fortune);
    if (p.link) {
      var a = el('a', null, '查看来源');
      a.href = p.link; a.target = '_blank'; a.rel = 'noopener noreferrer';
      row('来源', a);
    } else row('来源', '');
    card.appendChild(dl);
    return card;
  }

  // 在下方列出一组人
  // List a group of people below
  function showList(title, list, scroll) {
    resultsTitle.textContent = title + '（' + list.length + ' 人）';
    resultsList.replaceChildren();
    if (list.length === 0) resultsList.appendChild(el('p', 'hint', '没有找到符合的人。'));
    list.forEach(function (p) { resultsList.appendChild(renderPerson(p)); });
    if (scroll) resultsTitle.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // 天干分组卡片
  // Day stem group cards
  var stemsBox = document.getElementById('stems');
  data.stems.forEach(function (stem) {
    var members = people.filter(function (p) { return p.dayStem === stem; });
    var card = el('button', 'stem-card');
    card.type = 'button';
    card.appendChild(el('div', 'stem ' + data.elementOf[stem], stem));
    card.appendChild(el('div', 'count', members.length + ' 人'));
    card.addEventListener('click', function () {
      select(card);
      showList('天干分组：' + stem, members, true);
    });
    stemsBox.appendChild(card);
  });

  // 天干月令表格，颜色深浅按人数
  // Day stem × month branch table, shaded by count
  var grid = document.getElementById('grid');
  var head = el('tr');
  head.appendChild(el('th', null, '日干 / 月支'));
  data.months.forEach(function (m) { head.appendChild(el('th', data.elementOf[m], m)); });
  grid.appendChild(head);
  var max = 1;
  data.stems.forEach(function (s) {
    data.months.forEach(function (m) {
      var n = people.filter(function (p) { return p.dayStem === s && p.monthBranch === m; }).length;
      if (n > max) max = n;
    });
  });
  data.stems.forEach(function (stem) {
    var tr = el('tr');
    tr.appendChild(el('th', data.elementOf[stem], stem));
    data.months.forEach(function (month) {
      var members = people.filter(function (p) { return p.dayStem === stem && p.monthBranch === month; });
      var td = el('td', members.length ? 'clickable' : 'empty', members.length ? String(members.length) : '');
      td.title = stem + '日' + month + '月：' + members.length + ' 人';
      if (members.length) {
        var alpha = 0.15 + 0.75 * (members.length / max);
        td.style.background = 'rgba(var(--heat), ' + alpha.toFixed(2) + ')';
        if (alpha > 0.55) td.style.color = '#fff';
      }
      td.addEventListener('click', function () {
        select(td);
        showList('天干月令分组：' + stem + '日' + month + '月', members, true);
      });
      tr.appendChild(td);
    });
    grid.appendChild(tr);
  });

  // 搜索中文名或英文名
  // Search by Chinese or English name
  var search = document.getElementById('search');
  search.addEventListener('input', function () {
    var q = search.value.trim().toLowerCase();
    select(null);
    if (!q) { showList('全部', people, false); return; }
    showList('搜索“' + search.value.trim() + '”', people.filter(function (p) {
      return p.nameZh.toLowerCase().indexOf(q) >= 0 || p.nameEn.toLowerCase().indexOf(q) >= 0;
    }), false);
  });

  showList('全部', people, false);
})();
`;

function buildHtml(people: Person[], skipped: string[]): string {
  const skippedNote = skipped.length
    ? `<div class="total">另有 ${skipped.length} 人数据有误未排盘：${skipped.map(escapeHtml).join('、')}</div>`
    : '';
  const data = { people, stems: HEAVEN_STEMS, months: MONTH_BRANCHES, elementOf: ELEMENT_OF };
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>八字分组浏览</title>
<style>${STYLE}</style>
</head>
<body>
<main>
  <header>
    <h1>八字分组浏览</h1>
    <div class="total">总人数 <b>${people.length}</b></div>
    ${skippedNote}
    <input id="search" type="search" placeholder="搜索中文名或英文名" autocomplete="off">
  </header>

  <h2>天干分组</h2>
  <div id="stems" class="stems"></div>

  <h2>天干月令分组</h2>
  <div class="table-wrap"><table id="grid" class="grid"></table></div>

  <h2 id="results-title"></h2>
  <div id="results" class="people"></div>
</main>
<script id="data" type="application/json">${embedJson(data)}</script>
<script>${CLIENT_SCRIPT}</script>
</body>
</html>
`;
}

function main(): void {
  const { rows } = parseCsv(readFileSync(INPUT_PATH, 'utf8'));
  // 没有排出盘的人（错误信息不为空）不进入分组
  // People without a chart (non-empty error message) are left out of the groups
  const charted = rows.filter((r) => r['日干']);
  const skipped = rows.filter((r) => !r['日干']).map((r) => r['中文名'] || r['编号'] || '');
  const people = charted.map(toPerson);
  writeFileSync(OUTPUT_PATH, buildHtml(people, skipped), 'utf8');
  console.log(`已生成 ${OUTPUT_PATH}（${people.length} 人）`);
  console.log(`Generated ${OUTPUT_PATH} (${people.length} people)`);
}

main();

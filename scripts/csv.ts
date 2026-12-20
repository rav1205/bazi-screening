// CSV 读写工具：支持引号、逗号和换行，读取时去掉 BOM，写出时加 BOM 方便 Excel 打开
// CSV helpers: handle quotes, commas and newlines; strip BOM on read, add BOM on write so Excel opens it correctly

export type CsvRow = Record<string, string>;

// 解析 CSV 文本为表头和行
// Parse CSV text into headers and rows
export function parseCsv(text: string): { headers: string[]; rows: CsvRow[] } {
  const records: string[][] = [];
  let field = '';
  let record: string[] = [];
  let inQuotes = false;
  const src = text.replace(/^﻿/, '');

  for (let i = 0; i < src.length; i++) {
    const ch = src[i]!;
    if (inQuotes) {
      if (ch === '"' && src[i + 1] === '"') { field += '"'; i++; }
      else if (ch === '"') inQuotes = false;
      else field += ch;
    } else if (ch === '"') inQuotes = true;
    else if (ch === ',') { record.push(field); field = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && src[i + 1] === '\n') i++;
      record.push(field); field = '';
      records.push(record); record = [];
    } else field += ch;
  }
  if (field !== '' || record.length > 0) { record.push(field); records.push(record); }

  const nonEmpty = records.filter((r) => r.some((v) => v.trim() !== ''));
  const [headers = [], ...body] = nonEmpty;
  const rows = body.map((r) => Object.fromEntries(headers.map((h, i) => [h, r[i] ?? ''])));
  return { headers, rows };
}

function escapeField(value: string): string {
  return /[",\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

// 把表头和行写成 CSV 文本（带 BOM）
// Serialize headers and rows into CSV text (with BOM)
export function stringifyCsv(headers: readonly string[], rows: readonly CsvRow[]): string {
  const lines = [headers, ...rows.map((r) => headers.map((h) => r[h] ?? ''))]
    .map((fields) => fields.map(escapeField).join(','));
  return '﻿' + lines.join('\r\n') + '\r\n';
}

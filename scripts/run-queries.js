/* ============================================================
   اجرای کوئری‌های نمونه از database/queries.sql
   استفاده:
     npm run db:queries
     npm run db:queries -- --markdown   (ذخیره در docs/SQL-Query-Results.md)
   ============================================================ */
const fs = require('fs');
const path = require('path');
const config = require('../src/config');
const { openDatabase, closeDatabase } = require('../src/database/db');

const QUERIES_FILE = path.join(config.root, 'database', 'queries.sql');
const OUTPUT_FILE = path.join(config.root, 'docs', 'SQL-Query-Results.md');

function parseQueries(source) {
  const lines = source.split(/\r?\n/);
  const queries = [];
  let current = null;

  for (const line of lines) {
    const nameMatch = line.match(/^--\s*name:\s*(.+)$/);
    if (nameMatch) {
      if (current) queries.push(current);
      current = { name: nameMatch[1].trim(), title: '', description: '', sql: [] };
      continue;
    }
    if (!current) continue;
    const titleMatch = line.match(/^--\s*title:\s*(.+)$/);
    if (titleMatch) {
      current.title = titleMatch[1].trim();
      continue;
    }
    const descMatch = line.match(/^--\s*description:\s*(.+)$/);
    if (descMatch) {
      current.description = descMatch[1].trim();
      continue;
    }
    if (/^\s*--/.test(line)) continue;
    current.sql.push(line);
  }
  if (current) queries.push(current);

  return queries
    .map((q) => ({
      ...q,
      sql: q.sql.join('\n').trim().replace(/;\s*$/, ''),
    }))
    .filter((q) => q.sql.length > 0);
}

function cell(value) {
  if (value === null || value === undefined) return 'NULL';
  const text = String(value);
  return text.length > 48 ? `${text.slice(0, 45)}…` : text;
}

function printTable(rows) {
  if (!rows.length) {
    console.log('  (بدون ردیف)');
    return;
  }
  const columns = Object.keys(rows[0]);
  const widths = columns.map((col) =>
    Math.max(col.length, ...rows.map((row) => cell(row[col]).length))
  );
  const line = (left, mid, right) =>
    left + widths.map((w) => '─'.repeat(w + 2)).join(mid) + right;
  const renderRow = (values) =>
    '│ ' + values.map((value, i) => String(value).padEnd(widths[i])).join(' │ ') + ' │';

  console.log(line('┌', '┬', '┐'));
  console.log(renderRow(columns));
  console.log(line('├', '┼', '┤'));
  rows.forEach((row) => console.log(renderRow(columns.map((col) => cell(row[col])))));
  console.log(line('└', '┴', '┘'));
}

function markdownTable(rows) {
  if (!rows.length) return '_بدون ردیف_';
  const columns = Object.keys(rows[0]);
  const escape = (value) =>
    value === null || value === undefined
      ? 'NULL'
      : String(value).replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
  const head = `| ${columns.join(' | ')} |`;
  const divider = `| ${columns.map(() => '---').join(' | ')} |`;
  const body = rows.map((row) => `| ${columns.map((col) => escape(row[col])).join(' | ')} |`);
  return [head, divider, ...body].join('\n');
}

function main() {
  const markdown = process.argv.includes('--markdown') || process.argv.includes('-m');
  const source = fs.readFileSync(QUERIES_FILE, 'utf8');
  const queries = parseQueries(source);
  if (!queries.length) {
    console.error('هیچ کوئری‌ای در database/queries.sql پیدا نشد.');
    process.exitCode = 1;
    return;
  }

  const db = openDatabase();
  const results = [];
  let failed = 0;

  console.log('PEN STORE — اجرای کوئری‌های نمونه');
  console.log(`پایگاه داده: ${config.dbPath}`);
  console.log(`تعداد کوئری: ${queries.length}`);
  console.log('');

  queries.forEach((query, index) => {
    const label = `${String(index + 1).padStart(2, '0')}. ${query.title || query.name}`;
    try {
      const rows = db.prepare(query.sql).all();
      results.push({ ...query, rows, error: null });
      if (!markdown) {
        console.log(`\n${label}  [${query.name}]`);
        if (query.description) console.log(`   ${query.description}`);
        console.log(`   ${rows.length} ردیف`);
        printTable(rows);
      }
    } catch (error) {
      failed += 1;
      results.push({ ...query, rows: [], error: error.message });
      console.error(`\n${label}  [${query.name}]`);
      console.error(`   خطا: ${error.message}`);
    }
  });

  if (markdown) {
    const generated = new Intl.DateTimeFormat('fa-IR', {
      dateStyle: 'full',
      timeStyle: 'short',
    }).format(new Date());
    const parts = [
      '# خروجی اجرای کوئری‌های SQL',
      '',
      'این فایل را `npm run db:queries -- --markdown` می‌سازد؛ دستی ویرایش نکنید.',
      '',
      `- پایگاه داده: \`${config.dbPath}\``,
      `- تعداد کوئری: ${queries.length}`,
      `- زمان تولید: ${generated}`,
      '',
      '> خروجی روی داده‌های نمونه اجرا شده است. اگر سفارش جدید ثبت کنید یا پایگاه داده را از نو بسازید، اعداد عوض می‌شوند.',
      '',
    ];

    results.forEach((result, index) => {
      parts.push(`## ${index + 1}. ${result.title || result.name}`);
      parts.push('');
      if (result.description) parts.push(result.description);
      parts.push('');
      if (result.error) {
        parts.push(`> **خطا:** ${result.error}`);
      } else {
        parts.push(markdownTable(result.rows));
        parts.push('');
        parts.push(`_${result.rows.length} ردیف_`);
      }
      parts.push('');
      parts.push('<details>');
      parts.push('<summary>مشاهده SQL</summary>');
      parts.push('');
      parts.push('```sql');
      parts.push(result.sql);
      parts.push('```');
      parts.push('');
      parts.push('</details>');
      parts.push('');
    });

    fs.mkdirSync(path.dirname(OUTPUT_FILE), { recursive: true });
    fs.writeFileSync(OUTPUT_FILE, parts.join('\n'), 'utf8');
    console.log(`خروجی مارک‌داون در ${path.relative(config.root, OUTPUT_FILE)} ذخیره شد.`);
  }

  console.log('');
  console.log(`پایان: ${queries.length - failed} موفق، ${failed} ناموفق.`);
  closeDatabase();
  if (failed > 0) process.exitCode = 1;
}

main();

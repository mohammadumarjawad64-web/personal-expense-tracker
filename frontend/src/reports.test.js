import test from 'node:test';
import assert from 'node:assert/strict';
import { currentMonth, downloadReport, monthlyReport, reportCsv } from './reports.js';

const records = [
  { title: 'Salary', amount: 100.10, category: 'Other', date: '2026-12-01', type: 'Income' },
  { title: 'Lunch, "special"', amount: 20.20, category: 'Food', date: '2026-12-23', type: 'Expense' },
  { title: 'Bus', amount: 0.10, category: 'Travel', date: '2026-12-24', type: 'Expense' },
  { title: 'Old bill', amount: 50, category: 'Bills', date: '2026-11-30', type: 'Expense' }
];

test('month selection and totals use only that month', () => {
  assert.equal(currentMonth(new Date(2026, 0, 1)), '2026-01');
  const report = monthlyReport(records, '2026-12');
  assert.equal(report.entries.length, 3);
  assert.equal(report.income, 100.10);
  assert.equal(report.expense, 20.30);
  assert.equal(report.balance, 79.80);
  assert.deepEqual(report.categories, { Food: 20.20, Travel: 0.10, Bills: 0, Other: 0 });
});

test('an empty month has no transactions or totals', () => {
  const report = monthlyReport(records, '2027-01');
  assert.equal(report.entries.length, 0);
  assert.equal(report.balance, 0);
  assert.equal(monthlyReport(records, '').entries.length, 0);
});

test('CSV includes headings, decimal amounts and escaped text', () => {
  const csv = reportCsv([records[1]]);
  assert.ok(csv.startsWith('"Title","Amount (PKR)","Category","Date","Type"\r\n'));
  assert.ok(csv.includes('"Lunch, ""special""","20.20","Food","2026-12-23","Expense"'));
  assert.ok(csv.endsWith('\r\n'));
  assert.ok(reportCsv([{ ...records[1], title: 'Line one\nLine two' }]).includes('"Line one\nLine two"'));
});

test('download uses the selected month as the filename and a CSV blob', async () => {
  const oldDocument = globalThis.document;
  const oldCreate = URL.createObjectURL;
  const oldRevoke = URL.revokeObjectURL;
  const oldTimeout = globalThis.setTimeout;
  let blob, clicked = false, removed = false;
  const link = { click() { clicked = true; }, remove() { removed = true; } };
  try {
    globalThis.document = { createElement: () => link, body: { appendChild() {} } };
    URL.createObjectURL = value => { blob = value; return 'blob:report-test'; };
    URL.revokeObjectURL = () => {};
    globalThis.setTimeout = callback => { callback(); return 0; };
    downloadReport([records[1]], '2026-12');
    assert.equal(link.download, 'expense-report-2026-12.csv');
    assert.equal(link.href, 'blob:report-test');
    assert.ok(clicked && removed);
    assert.equal(blob.type, 'text/csv;charset=utf-8');
    assert.ok((await blob.text()).includes('"Lunch, ""special"""'));
  } finally {
    globalThis.document = oldDocument;
    URL.createObjectURL = oldCreate;
    URL.revokeObjectURL = oldRevoke;
    globalThis.setTimeout = oldTimeout;
  }
});

export const reportCategories = ['Food', 'Travel', 'Bills', 'Other'];

export function currentMonth(date = new Date()) {
  return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0');
}

export function monthlyReport(records, month) {
  const entries = month ? records.filter(record => record.date?.slice(0, 7) === month) : [];
  let income = 0;
  let expense = 0;
  const categories = Object.fromEntries(reportCategories.map(category => [category, 0]));
  for (const record of entries) {
    const cents = Math.round(Number(record.amount) * 100);
    if (record.type === 'Income') income += cents;
    else if (record.type === 'Expense') {
      expense += cents;
      if (record.category in categories) categories[record.category] += cents;
    }
  }
  return {
    entries,
    income: income / 100,
    expense: expense / 100,
    balance: (income - expense) / 100,
    categories: Object.fromEntries(Object.entries(categories).map(([key, value]) => [key, value / 100]))
  };
}

export function reportCsv(records) {
  const quote = value => '"' + String(value ?? '').replaceAll('"', '""') + '"';
  const rows = [
    ['Title', 'Amount (PKR)', 'Category', 'Date', 'Type'],
    ...records.map(record => [record.title, Number(record.amount).toFixed(2), record.category, record.date, record.type])
  ];
  return rows.map(row => row.map(quote).join(',')).join('\r\n') + '\r\n';
}

export function downloadReport(records, month) {
  const file = new Blob(['\uFEFF', reportCsv(records)], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'expense-report-' + month + '.csv';
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

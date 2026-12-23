import React, { useState } from 'react';
import { Icon } from './Icons';
import { money } from './components';
import { currentMonth, downloadReport, monthlyReport, reportCategories } from './reports';

export default function MonthlyReport({ records, loading, error }) {
  const [month, setMonth] = useState(() => currentMonth());
  const report = monthlyReport(records, month);
  return <section className="panel monthly-report" id="reports" aria-labelledby="report-heading">
    <div className="report-heading">
      <div><div className="eyebrow"><span className="dot"/> MONTHLY OVERVIEW</div>
        <h2 id="report-heading">Monthly report</h2>
        <p>Review one month at a time and download its transactions.</p></div>
      <div className="report-controls">
        <label className="month-control">Report month
          <input type="month" value={month} onChange={event => setMonth(event.target.value)}/>
        </label>
        <button className="secondary" disabled={!month || !report.entries.length || loading || !!error}
          onClick={() => downloadReport(report.entries, month)}>
          <Icon name="receipt" size={18}/> Export CSV
        </button>
      </div>
    </div>
    {loading ? <p className="report-message">Loading report...</p> :
      error ? <p className="report-message">The report will appear when transactions can be loaded.</p> : <>
        <div className="report-totals">
          {[['Income', report.income, 'income'], ['Expense', report.expense, 'expense'], ['Balance', report.balance, 'balance']].map(([label, value, kind]) =>
            <div key={label} className={'report-total ' + kind}><span>{label}</span><strong>{money(value)}</strong></div>)}
        </div>
        {report.entries.length ? <>
          <div className="report-category-heading"><h3>Spending by category</h3><span>{report.entries.length} {report.entries.length === 1 ? 'transaction' : 'transactions'}</span></div>
          <div className="report-categories">{reportCategories.map(category =>
            <div key={category}><span>{category}</span><strong>{money(report.categories[category])}</strong></div>)}
          </div>
        </> : <p className="report-message">No transactions for this month. Choose another month or add a transaction.</p>}
      </>}
  </section>;
}

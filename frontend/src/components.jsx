import React, { useEffect, useRef, useState } from 'react';
import { Icon } from './Icons';
import { categories, categoriesForType, expenseCategories } from './categories';

export { categories };
export const money = value => new Intl.NumberFormat('en-PK', { style: 'currency', currency: 'PKR', maximumFractionDigits: 2 }).format(value || 0);
export function localDate() {
  const now = new Date();
  return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
}
export function displayDate(date) {
  return new Date(date + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function Sidebar({ section, onNavigate }) {
  return <aside className="sidebar">
    <div className="brand"><span className="brand-mark"><Icon name="wallet" size={25}/></span><div><strong>Expense Tracker</strong><small>Personal finance</small></div></div>
    <div className="nav-label">WORKSPACE</div>
    <nav aria-label="Main navigation">
      <span className="nav-indicator" aria-hidden="true" style={{ '--nav-index': Math.max(0, ['overview', 'transactions', 'reports'].indexOf(section)) }}/>
      {[['overview', 'grid', 'Overview'], ['transactions', 'list', 'Transactions'], ['reports', 'chart', 'Reports']].map(([key, icon, label]) =>
        <button key={key} aria-current={section === key ? 'location' : undefined} className={'nav-item ' + (section === key ? 'active' : '')} onClick={() => onNavigate(key)}><Icon name={icon}/>{label}</button>)}
    </nav>
    <div className="sidebar-bottom"><span className="workspace-icon"><Icon name="user"/></span><div><strong>Personal workspace</strong><small>Finance dashboard</small></div></div>
  </aside>;
}

export function SummaryCards({ summary }) {
  return <section className="metrics" aria-label="Financial summary">
    {[
      ['Total Income', summary.income, 'down', 'income', 'All income records'],
      ['Total Expense', summary.expense, 'up', 'expense', 'All expense records'],
      ['Balance', summary.balance, 'wallet', 'balance', 'Income minus expenses']
    ].map(([label, value, icon, style, caption]) => <article className={'metric metric-' + style} key={label}>
      <span className={'metric-icon ' + style}><Icon name={icon} size={23}/></span>
      <div className="metric-label">{label}</div><strong>{money(value)}</strong><small>{caption}</small>
    </article>)}
  </section>;
}

export function Insights({ summary, onFilter }) {
  const colors = ['#398571', '#e0aa62', '#dc8074', '#8c9bb0'];
  let position = 0;
  const slices = expenseCategories.map((category, index) => {
    const start = position;
    position += summary.expense ? summary.byCategory[category] / summary.expense * 100 : 0;
    return colors[index] + ' ' + start + '% ' + position + '%';
  });
  const max = Math.max(summary.income, summary.expense, 1);
  return <section className="insights" aria-label="Financial insights">
    <article className="panel breakdown">
      <div className="panel-heading"><div><h2>Spending breakdown</h2><p>Expenses by category</p></div><span className="subtle-icon"><Icon name="pie"/></span></div>
      <div className="breakdown-body">
        <div className="donut" style={{ background: summary.expense ? 'conic-gradient(' + slices.join(',') + ')' : '#e8eeea' }}>
          <div className="donut-inner"><small>Expenses</small><strong>{money(summary.expense)}</strong></div>
        </div>
        <div className="legend">{expenseCategories.map((category, index) => <button key={category} onClick={() => onFilter(category)} title={'Filter by ' + category}>
          <i style={{ background: colors[index] }}/><span>{category}</span><strong>{money(summary.byCategory[category])}</strong>
        </button>)}</div>
      </div>
    </article>
    <article className="panel flow">
      <div className="panel-heading"><div><h2>Income vs. expense</h2><p>Overall cash flow</p></div><span className="subtle-icon"><Icon name="chart"/></span></div>
      {[['Income', summary.income, 'green'], ['Expense', summary.expense, 'coral']].map(([label, value, color]) =>
        <div className="flow-row" key={label}><div><span><i className={'flow-dot ' + color}/>{label}</span><strong>{money(value)}</strong></div>
          <div className="track"><i className={color} style={{ width: (value / max * 100) + '%' }}/></div>
        </div>)}
    </article>
  </section>;
}

export function TransactionList({ records, filter, onFilter, onEdit, onDelete, onAdd, loading }) {
  const visible = filter ? records.filter(record => record.category === filter) : records;
  return <section className="panel transactions" id="transactions">
    <div className="table-heading"><div><h2>Transactions</h2><p>View and manage your financial records.</p></div>
      <label className="filter"><Icon name="filter" size={18}/><select value={filter} onChange={event => onFilter(event.target.value)} aria-label="Filter by category">
        <option value="">All categories</option>{categories.map(category => <option key={category}>{category}</option>)}
      </select></label>
    </div>
    {loading ? <div className="empty">Loading...</div> : visible.length ? <div className="table-wrap"><table>
      <thead><tr><th>Title</th><th>Category</th><th>Date</th><th>Type</th><th>Amount</th><th>Actions</th></tr></thead>
      <tbody>{visible.map(record => <tr key={record.id}>
        <td><div className="title-cell"><span className={'category-icon ' + record.category.toLowerCase()}><Icon name={record.category.toLowerCase()} size={18}/></span><strong>{record.title}</strong></div></td>
        <td>{record.category}</td><td>{displayDate(record.date)}</td>
        <td><span className={'badge ' + record.type.toLowerCase()}>{record.type}</span></td>
        <td className="amount">{money(record.amount)}</td>
        <td><div className="row-actions"><button className="icon-button" onClick={() => onEdit(record)} title="Edit transaction" aria-label={'Edit ' + record.title}><Icon name="edit" size={17}/></button>
          <button className="icon-button delete-button" onClick={() => onDelete(record)} title="Delete transaction" aria-label={'Delete ' + record.title}><Icon name="trash" size={17}/></button></div></td>
      </tr>)}</tbody>
    </table></div> : <div className="empty"><span className="empty-icon"><Icon name="receipt" size={25}/></span>
      <strong>{filter ? 'No matching transactions' : 'No transactions yet'}</strong>
      <p>{filter ? 'Try another category or add a transaction.' : 'Add your first transaction to start tracking your finances.'}</p>
      <button className="secondary" onClick={onAdd}>Add transaction</button></div>}
    <div className="table-footer">{visible.length} {visible.length === 1 ? 'record' : 'records'}</div>
  </section>;
}

export function Modal({ children, onClose, title }) {
  const ref = useRef(null);
  useEffect(() => { const dialog = ref.current; dialog.showModal(); return () => dialog.close(); }, []);
  return <dialog ref={ref} onCancel={event => { event.preventDefault(); onClose(); }} aria-label={title}>{children}</dialog>;
}

export function RecordForm({ record, onClose, onSave, busy }) {
  const [form, setForm] = useState(record || { title: '', amount: '', date: localDate(), category: 'Food', type: 'Expense' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  function change(event) {
    const { name, value } = event.target;
    setForm(old => {
      if (name !== 'type') return { ...old, [name]: value };
      const options = categoriesForType(value, record);
      return { ...old, type: value, category: options.includes(old.category) ? old.category : options[0] };
    });
    setErrors(old => ({ ...old, [name]: '' }));
  }
  async function submit(event) {
    event.preventDefault();
    const next = {};
    if (!form.title.trim()) next.title = 'Enter a title.';
    if (!form.amount || !Number.isFinite(Number(form.amount)) || Number(form.amount) <= 0 || Number(form.amount) > 100000000 || Math.abs(Math.round(Number(form.amount) * 100) - Number(form.amount) * 100) > 0.000001) next.amount = 'Enter a positive amount with up to two decimals.';
    if (!form.date || Number.isNaN(Date.parse(form.date))) next.date = 'Choose a valid date.';
    setErrors(next);
    if (Object.keys(next).length) return;
    try { setServerError(''); await onSave({ ...form, title: form.title.trim(), amount: Number(form.amount) }); }
    catch (error) { setServerError(error.message); }
  }
  const field = (name, label, input) => <label>{label}{input}{errors[name] && <span className="field-error">{errors[name]}</span>}</label>;
  return <Modal onClose={onClose} title={record ? 'Edit transaction' : 'Add transaction'}>
    <form onSubmit={submit} noValidate>
      <div className="dialog-heading"><div><div className="eyebrow">TRANSACTION</div><h2>{record ? 'Edit transaction' : 'Add transaction'}</h2></div>
        <button type="button" className="icon-button" onClick={onClose} disabled={busy} aria-label="Close"><Icon name="close"/></button></div>
      {field('title', 'Title', <input name="title" value={form.title} onChange={change} maxLength="100" placeholder="e.g. Grocery shopping"/>)}
      <div className="form-grid">
        {field('amount', 'Amount (PKR)', <input name="amount" type="number" step="0.01" min="0.01" value={form.amount} onChange={change} placeholder="0.00"/>)}
        {field('date', 'Date', <input name="date" type="date" value={form.date} onChange={change}/>)}
      </div>
      <div className="form-grid">
        {field('type', 'Type', <select name="type" value={form.type} onChange={change}><option>Expense</option><option>Income</option></select>)}
        {field('category', 'Category', <select name="category" value={form.category} onChange={change}>{categoriesForType(form.type, record).map(category => <option key={category}>{category}</option>)}</select>)}
      </div>
      {serverError && <p className="field-error" role="alert">{serverError}</p>}
      <div className="dialog-actions"><button type="button" className="secondary" onClick={onClose} disabled={busy}>Cancel</button>
        <button className="primary" disabled={busy}>{busy ? 'Saving...' : 'Save transaction'}</button></div>
    </form>
  </Modal>;
}

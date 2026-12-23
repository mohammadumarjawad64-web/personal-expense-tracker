import React, { useCallback, useEffect, useState } from 'react';
import { expenseApi } from './api';
import { Icon } from './Icons';
import { Sidebar, SummaryCards, Insights, TransactionList, RecordForm, Modal } from './components';
import MonthlyReport from './MonthlyReport';
import AppearanceControls from './AppearanceControls';

const initialSummary = { income: 0, expense: 0, balance: 0, byCategory: { Food: 0, Travel: 0, Bills: 0, Other: 0 } };

export default function App() {
  const [records, setRecords] = useState([]);
  const [summary, setSummary] = useState(initialSummary);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('');
  const [section, setSection] = useState('overview');
  const [editor, setEditor] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [message, setMessage] = useState('');
  const [showGuide, setShowGuide] = useState(false);
  const refresh = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const [items, totals] = await Promise.all([expenseApi.list(), expenseApi.summary()]);
      setRecords(items); setSummary(totals);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { refresh(); }, [refresh]);
  useEffect(() => { if (!message) return; const timer = setTimeout(() => setMessage(''), 3500); return () => clearTimeout(timer); }, [message]);
  function navigate(key) {
    setSection(key);
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById(key)?.scrollIntoView({ behavior: reducedMotion ? 'instant' : 'smooth', block: 'start' });
  }
  async function save(record) {
    setBusy(true);
    try {
      if (editor.id) await expenseApi.update(editor.id, record);
      else await expenseApi.create(record);
      setMessage(editor.id ? 'Transaction updated.' : 'Transaction added.');
      setEditor(null); await refresh();
    } finally { setBusy(false); }
  }
  async function remove() {
    setBusy(true); setDeleteError('');
    try { await expenseApi.remove(deleting.id); setDeleting(null); setMessage('Transaction deleted.'); await refresh(); }
    catch (err) { setDeleteError(err.message); }
    finally { setBusy(false); }
  }
  return <div className="shell">
    <Sidebar section={section} onNavigate={navigate}/>
    <main>
      <header className="topbar"><div className="breadcrumb"><Icon name="grid" size={17}/><span>Workspace</span><Icon name="chevron" size={15}/><strong>{{ overview: 'Overview', transactions: 'Transactions', reports: 'Reports' }[section]}</strong></div>
        <div className="topbar-tools"><AppearanceControls/>
          <div className="today"><Icon name="calendar" size={17}/>{new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
        </div></header>
      <div className="content">
        <section className="page-heading" id="overview"><div><div className="eyebrow"><span className="dot"/> FINANCE DASHBOARD</div>
          <h1>Personal Expense Tracker</h1><p>Keep track of your income, expenses, and spending in one place.</p></div>
          <div className="heading-actions">
            <button className="secondary" onClick={() => setShowGuide(true)}><span className="help-mark" aria-hidden="true">?</span> How to use</button>
            <button className="primary" onClick={() => setEditor({})}><Icon name="plus" size={19}/> Add transaction</button>
          </div></section>
        {error && <div className="notice error" role="alert">{error} <button onClick={refresh}>Try again</button></div>}
        {message && <div className="notice" role="status">{message}</div>}
        <SummaryCards summary={summary}/>
        <Insights summary={summary} onFilter={category => { setFilter(category); navigate('transactions'); }}/>
        <TransactionList records={records} filter={filter} onFilter={setFilter} onEdit={setEditor}
          onDelete={record => { setDeleteError(''); setDeleting(record); }} onAdd={() => setEditor({})} loading={loading}/>
        <MonthlyReport records={records} loading={loading} error={error}/>
        <footer>Personal Expense Tracker <span>·</span> Personal finance workspace</footer>
      </div>
    </main>
    {showGuide && <Modal title="How to use the tracker" onClose={() => setShowGuide(false)}>
      <div className="guide-content">
        <div className="dialog-heading"><div><div className="eyebrow">QUICK GUIDE</div><h2>How to use the tracker</h2></div>
          <button className="icon-button" onClick={() => setShowGuide(false)} aria-label="Close guide"><Icon name="close"/></button></div>
        <ol className="guide-steps">
          <li><strong>Add a transaction</strong><span>Enter a title, amount and date. Choose a category and select Income or Expense, then save.</span></li>
          <li><strong>Check your totals</strong><span>The three cards show income, expenses and your balance automatically.</span></li>
          <li><strong>Find a transaction</strong><span>Go to Transactions and choose a category from the filter.</span></li>
          <li><strong>Edit or delete</strong><span>Use the pencil to edit a row or the bin to delete it. You will be asked to confirm deletion.</span></li>
          <li><strong>Review a month</strong><span>Open Reports, choose a month and select Export CSV to download its transactions.</span></li>
          <li><strong>Change appearance</strong><span>Use the sun or moon in the header to switch themes. The palette button opens color and motion options.</span></li>
        </ol>
        <div className="dialog-actions"><button className="primary" onClick={() => setShowGuide(false)}>Got it</button></div>
      </div>
    </Modal>}
    {editor && <RecordForm record={editor.id ? editor : null} onClose={() => !busy && setEditor(null)} onSave={save} busy={busy}/>}
    {deleting && <Modal title="Delete transaction" onClose={() => !busy && setDeleting(null)}>
      <div className="confirm-content"><h2>Delete transaction?</h2><p>“{deleting.title}” will be permanently removed.</p>
        {deleteError && <p className="field-error" role="alert">{deleteError}</p>}
        <div className="dialog-actions"><button className="secondary" onClick={() => setDeleting(null)} disabled={busy}>Cancel</button>
          <button className="danger" onClick={remove} disabled={busy}>{busy ? 'Deleting...' : 'Delete'}</button></div>
      </div></Modal>}
  </div>;
}

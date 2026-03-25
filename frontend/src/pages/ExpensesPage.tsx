import React, { useMemo, useState } from 'react';
import { IconDownload, IconFileText, IconCheck, IconArrowRight, IconReceipt, IconBuilding, IconContract, IconSettings, IconFile, IconFolder } from '../components/ui/Icons';
import {
  Expense,
  ExpenseCategory,
  demoAddExpense,
  demoDeleteExpense,
  demoGet,
  demoSeedIfEmpty,
  demoUpdateExpense
} from '../lib/demoStore';
import { Modal } from '../components/ui/Modal';
import { exportToCSV, exportToHTML, generateTable } from '../lib/export';

function formatMoneyZar(amount: number) {
  return new Intl.NumberFormat('en-ZA', { style: 'currency', currency: 'ZAR' }).format(amount);
}

function titleCase(s: string) {
  return s
    .split('_')
    .map((w) => w.slice(0, 1).toUpperCase() + w.slice(1))
    .join(' ');
}

const categoryConfig: Record<ExpenseCategory, { label: string; icon: React.ReactNode; color: string }> = {
  travel: { label: 'Travel', icon: <IconArrowRight className="w-3 h-3" />, color: 'bg-blue-500/10 text-blue-300' },
  meals: { label: 'Meals', icon: <IconReceipt className="w-3 h-3" />, color: 'bg-orange-500/10 text-orange-300' },
  office: { label: 'Office', icon: <IconBuilding className="w-3 h-3" />, color: 'bg-slate-500/10 text-slate-300' },
  contracts: { label: 'Contracts', icon: <IconContract className="w-3 h-3" />, color: 'bg-purple-500/10 text-purple-300' },
  utilities: { label: 'Utilities', icon: <IconSettings className="w-3 h-3" />, color: 'bg-yellow-500/10 text-yellow-300' },
  supplies: { label: 'Supplies', icon: <IconFile className="w-3 h-3" />, color: 'bg-green-500/10 text-green-300' },
  other: { label: 'Other', icon: <IconFolder className="w-3 h-3" />, color: 'bg-slate-500/10 text-slate-300' }
};

export function ExpensesPage() {
  demoSeedIfEmpty();
  const db = demoGet();
  const expenses = db.expenses;

  const [q, setQ] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | ExpenseCategory>('all');

  const [createOpen, setCreateOpen] = useState(false);
  const [edit, setEdit] = useState<Expense | null>(null);

  const [category, setCategory] = useState<ExpenseCategory>('office');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [expenseDate, setExpenseDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [receiptUploaded, setReceiptUploaded] = useState(false);
  const [notes, setNotes] = useState('');

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return expenses.filter((e) => {
      if (categoryFilter !== 'all' && e.category !== categoryFilter) return false;
      if (!needle) return true;
      const hay = `${e.description} ${e.notes ?? ''}`.toLowerCase();
      return hay.includes(needle);
    });
  }, [categoryFilter, expenses, q]);

  const totals = useMemo(() => {
    const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
    const categoryCosts = expenses.reduce<Record<ExpenseCategory, number>>(
      (acc, e) => {
        acc[e.category] = (acc[e.category] || 0) + e.amount;
        return acc;
      },
      {
        travel: 0,
        meals: 0,
        office: 0,
        contracts: 0,
        utilities: 0,
        supplies: 0,
        other: 0
      }
    );

    // Get highest category
    const highestCategory = (Object.entries(categoryCosts).sort((a, b) => b[1] - a[1])[0] || [
      'office',
      0
    ])[0] as ExpenseCategory;
    const highestAmount = categoryCosts[highestCategory];

    return { totalExpenses, categoryCosts, highestCategory, highestAmount };
  }, [expenses]);

  function openCreate() {
    setCategory('office');
    setDescription('');
    setAmount('');
    setExpenseDate(new Date().toISOString().slice(0, 10));
    setReceiptUploaded(false);
    setNotes('');
    setCreateOpen(true);
  }

  function submitCreate() {
    const amt = Number(amount);
    if (!Number.isFinite(amt) || amt <= 0) {
      alert('Please enter a valid amount');
      return;
    }

    if (!description.trim()) {
      alert('Please enter a description');
      return;
    }

    demoAddExpense({
      tenant_id: db.tenant_id,
      category,
      description: description.trim(),
      amount: amt,
      expense_date: expenseDate,
      receipt_uploaded: receiptUploaded,
      notes: notes.trim() || undefined
    });
    setCreateOpen(false);
    window.location.reload();
  }

  function beginEdit(e: Expense) {
    setCategory(e.category);
    setDescription(e.description);
    setAmount(String(e.amount));
    setExpenseDate(e.expense_date);
    setReceiptUploaded(e.receipt_uploaded ?? false);
    setNotes(e.notes ?? '');
    setEdit(e);
  }

  function submitEdit() {
    if (!edit) return;

    const amt = Number(amount);
    if (!Number.isFinite(amt) || amt <= 0) {
      alert('Please enter a valid amount');
      return;
    }

    if (!description.trim()) {
      alert('Please enter a description');
      return;
    }

    demoUpdateExpense(edit.id, {
      category,
      description: description.trim(),
      amount: amt,
      expense_date: expenseDate,
      receipt_uploaded: receiptUploaded,
      notes: notes.trim() || undefined
    });
    setEdit(null);
    window.location.reload();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Expenses</h1>
          <p className="text-sm text-slate-400">
            Track operational costs and categorized spending.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => {
              const data = filtered.map((e) => ({
                'Category': titleCase(e.category),
                'Description': e.description,
                'Amount': formatMoneyZar(e.amount),
                'Date': e.expense_date,
                'Receipt': e.receipt_uploaded ? 'Yes' : 'No',
                'Notes': e.notes || ''
              }));
              exportToCSV(data, 'expenses');
            }}
            className="px-3 py-1.5 rounded-md bg-slate-700 hover:bg-slate-600 text-xs text-slate-100 transition-colors inline-flex items-center gap-2"
          >
            <IconDownload className="w-4 h-4" /> Export CSV
          </button>
          <button
            onClick={() => {
              const headers = ['Category', 'Description', 'Amount', 'Date'];
              const rows = filtered.map((e) => [
                titleCase(e.category),
                e.description,
                formatMoneyZar(e.amount),
                e.expense_date
              ]);
              const html = generateTable(headers, rows);
              exportToHTML('Expenses Report', `Category: ${categoryFilter === 'all' ? 'All' : titleCase(categoryFilter)}`, html);
            }}
            className="px-3 py-1.5 rounded-md bg-slate-700 hover:bg-slate-600 text-xs text-slate-100 transition-colors inline-flex items-center gap-2"
          >
            <IconFileText className="w-4 h-4" /> Export HTML
          </button>
          <button
            onClick={openCreate}
            className="px-3 py-1.5 rounded-md bg-primary text-white text-sm hover:bg-primary/90"
          >
            New Expense
          </button>
        </div>
      </div>

      <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs uppercase text-slate-400">Total Expenses</p>
          <p className="mt-2 text-2xl font-semibold text-red-400">
            {formatMoneyZar(totals.totalExpenses)}
          </p>
          <p className="mt-1 text-xs text-slate-400">{expenses.length} entries</p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs uppercase text-slate-400">Highest Category</p>
          <p className="mt-2 text-2xl font-semibold">
            {categoryConfig[totals.highestCategory].icon} {categoryConfig[totals.highestCategory].label}
          </p>
          <p className="mt-1 text-xs text-slate-400">{formatMoneyZar(totals.highestAmount)}</p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs uppercase text-slate-400">Avg Expense</p>
          <p className="mt-2 text-2xl font-semibold">
            {formatMoneyZar(expenses.length > 0 ? totals.totalExpenses / expenses.length : 0)}
          </p>
          <p className="mt-1 text-xs text-slate-400">Per entry</p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs uppercase text-slate-400">Receipts</p>
          <p className="mt-2 text-2xl font-semibold">
            {expenses.filter((e) => e.receipt_uploaded).length}/{expenses.length}
          </p>
          <p className="mt-1 text-xs text-slate-400">Documented</p>
        </div>
      </section>

      <section className="rounded-xl border border-border bg-surface p-4">
        <h2 className="text-lg font-semibold mb-4">Spending by Category</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {(Object.entries(categoryConfig) as Array<[ExpenseCategory, any]>).map(([cat, config]) => (
            <div key={cat} className="rounded-lg border border-border bg-background/40 p-3">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-lg">{config.icon}</span>
                <span className="text-xs font-medium text-slate-300">{config.label}</span>
              </div>
              <div className="text-lg font-semibold text-slate-100">
                {formatMoneyZar(totals.categoryCosts[cat])}
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="rounded-xl border border-border bg-surface p-4">
        <div className="flex items-center justify-between mb-4">
          <input
            className="w-64 px-3 py-2 rounded-md bg-background border border-border text-sm focus:outline-none focus:ring-1 focus:ring-primary"
            placeholder="Search expenses..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <select
            className="px-3 py-1.5 rounded-md bg-background border border-border text-xs text-slate-200"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as any)}
          >
            <option value="all">Category: All</option>
            {Object.entries(categoryConfig).map(([key, { label }]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <table className="w-full text-sm">
          <thead className="text-xs uppercase text-slate-400 border-b border-border">
            <tr>
              <th className="py-2 text-left font-medium">Category</th>
              <th className="py-2 text-left font-medium">Description</th>
              <th className="py-2 text-left font-medium">Amount</th>
              <th className="py-2 text-left font-medium">Date</th>
              <th className="py-2 text-left font-medium">Receipt</th>
              <th className="py-2 text-left font-medium">Notes</th>
              <th className="py-2 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((e) => (
              <tr key={e.id} className="border-b border-slate-800/60 last:border-0">
                <td className="py-2">
                  <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs ${categoryConfig[e.category].color}`}>
                    {categoryConfig[e.category].icon} {categoryConfig[e.category].label}
                  </span>
                </td>
                <td className="py-2 text-slate-200">{e.description}</td>
                <td className="py-2 text-red-300 font-medium">{formatMoneyZar(e.amount)}</td>
                <td className="py-2 text-slate-400">{e.expense_date}</td>
                <td className="py-2">
                  {e.receipt_uploaded ? (
                    <span className="text-xs text-emerald-400 inline-flex items-center gap-1"><IconCheck className="w-3.5 h-3.5 inline text-emerald-400" /> Yes</span>
                  ) : (
                    <span className="text-xs text-slate-500">—</span>
                  )}
                </td>
                <td className="py-2 text-slate-400 text-xs">{e.notes ? e.notes.substring(0, 30) : '-'}</td>
                <td className="py-2 text-right">
                  <div className="inline-flex gap-2">
                    <button
                      className="px-2 py-1 rounded-md bg-background border border-border text-xs hover:bg-slate-800/60"
                      onClick={() => beginEdit(e)}
                    >
                      Edit
                    </button>
                    <button
                      className="px-2 py-1 rounded-md bg-background border border-border text-xs text-red-300 hover:bg-red-500/10 hover:border-red-500/40"
                      onClick={() => {
                        demoDeleteExpense(e.id);
                        window.location.reload();
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <div className="text-center py-8 text-slate-400">
            No expenses recorded yet.
          </div>
        )}
      </div>

      <Modal
        open={createOpen}
        title="New Expense"
        onClose={() => setCreateOpen(false)}
        footer={
          <div className="flex justify-end gap-2">
            <button
              className="px-3 py-1.5 rounded-md bg-background border border-border text-sm hover:bg-slate-800/60"
              onClick={() => setCreateOpen(false)}
            >
              Cancel
            </button>
            <button
              className="px-3 py-1.5 rounded-md bg-primary text-white text-sm hover:bg-primary/90"
              onClick={submitCreate}
            >
              Create Expense
            </button>
          </div>
        }
      >
        <div className="space-y-3">
          <div>
            <label className="block text-xs text-slate-400 mb-1">Category</label>
            <select
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
              value={category}
              onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
            >
              {Object.entries(categoryConfig).map(([key, { label, icon }]) => (
                <option key={key} value={key}>
                  {icon} {label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Description</label>
            <input
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
              placeholder="What was this expense for?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-slate-400 mb-1">Amount</label>
              <input
                className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
                type="number"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Expense Date</label>
              <input
                className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
                type="date"
                value={expenseDate}
                onChange={(e) => setExpenseDate(e.target.value)}
              />
            </div>
          </div>

          <div className="pt-2 border-t border-border">
            <label className="inline-flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={receiptUploaded}
                onChange={(e) => setReceiptUploaded(e.target.checked)}
              />
              <span className="text-slate-300">Receipt uploaded</span>
            </label>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Notes</label>
            <textarea
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm min-h-[60px]"
              placeholder="Additional notes..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
        </div>
      </Modal>

      <Modal
        open={!!edit}
        title="Edit Expense"
        onClose={() => setEdit(null)}
        footer={
          <div className="flex justify-end gap-2">
            <button
              className="px-3 py-1.5 rounded-md bg-background border border-border text-sm hover:bg-slate-800/60"
              onClick={() => setEdit(null)}
            >
              Cancel
            </button>
            <button
              className="px-3 py-1.5 rounded-md bg-primary text-white text-sm hover:bg-primary/90"
              onClick={submitEdit}
            >
              Save
            </button>
          </div>
        }
      >
        <div className="space-y-3">
          <div>
            <label className="block text-xs text-slate-400 mb-1">Category</label>
            <select
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
              value={category}
              onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
            >
              {Object.entries(categoryConfig).map(([key, { label, icon }]) => (
                <option key={key} value={key}>
                  {icon} {label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Description</label>
            <input
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-slate-400 mb-1">Amount</label>
              <input
                className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Expense Date</label>
              <input
                className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
                type="date"
                value={expenseDate}
                onChange={(e) => setExpenseDate(e.target.value)}
              />
            </div>
          </div>

          <div className="pt-2 border-t border-border">
            <label className="inline-flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={receiptUploaded}
                onChange={(e) => setReceiptUploaded(e.target.checked)}
              />
              <span className="text-slate-300">Receipt uploaded</span>
            </label>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Notes</label>
            <textarea
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm min-h-[60px]"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}

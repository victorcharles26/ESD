import { useMemo, useState } from 'react';
import { IconDownload, IconFileText } from '../components/ui/Icons';
import {
  Invoice,
  InvoiceStatus,
  demoAddInvoice,
  demoDeleteInvoice,
  demoGet,
  demoSeedIfEmpty,
  demoUpdateInvoice
} from '../lib/demoStore';
import { Modal } from '../components/ui/Modal';
import { exportToCSV, exportToHTML, generateTable } from '../lib/export';
import { TaskBadge, checkOverdueInvoice } from '../components/ui/TaskBadge';

function formatMoneyZar(amount: number) {
  return new Intl.NumberFormat('en-ZA', { style: 'currency', currency: 'ZAR' }).format(amount);
}

function titleCaseStatus(s: string) {
  return s
    .split('_')
    .map((p) => p.slice(0, 1).toUpperCase() + p.slice(1))
    .join(' ');
}

export function InvoicesPage() {
  demoSeedIfEmpty();
  const db = demoGet();
  const invoices = db.invoices;

  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | InvoiceStatus>('all');
  const [clientFilter, setClientFilter] = useState<'all' | string>('all');

  const [createOpen, setCreateOpen] = useState(false);
  const [edit, setEdit] = useState<Invoice | null>(null);

  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [company, setCompany] = useState('Ubuntu Bank');
  const [issueDate, setIssueDate] = useState<string>('2025-02-01');
  const [dueDate, setDueDate] = useState<string>('2025-02-28');
  const [status, setStatus] = useState<InvoiceStatus>('draft');
  const [subtotal, setSubtotal] = useState<string>('100000');

  const clients = useMemo(() => {
    const set = new Set<string>();
    for (const i of invoices) set.add(i.company);
    return Array.from(set).sort();
  }, [invoices]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return invoices.filter((i) => {
      if (statusFilter !== 'all' && i.status !== statusFilter) return false;
      if (clientFilter !== 'all' && i.company !== clientFilter) return false;
      if (!needle) return true;
      const hay = `${i.invoice_number} ${i.company}`.toLowerCase();
      return hay.includes(needle);
    });
  }, [clientFilter, invoices, q, statusFilter]);

  const totals = useMemo(() => {
    const totalBilled = invoices.reduce((sum, i) => sum + (i.total ?? 0), 0);
    const outstanding = invoices
      .filter((i) => i.status !== 'paid' && i.status !== 'cancelled')
      .reduce((sum, i) => sum + (i.total ?? 0), 0);
    const now = new Date();
    const paidThisMonth = invoices
      .filter((i) => i.status === 'paid')
      .filter((i) => {
        const d = new Date(i.created_at);
        return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
      })
      .reduce((sum, i) => sum + (i.total ?? 0), 0);
    return { totalBilled, outstanding, paidThisMonth };
  }, [invoices]);

  function openCreate() {
    const nextNumber = `INV-${new Date().getFullYear()}-${String(invoices.length + 1).padStart(3, '0')}`;
    setInvoiceNumber(nextNumber);
    setCompany(clients[0] ?? 'Ubuntu Bank');
    setIssueDate(new Date().toISOString().slice(0, 10));
    setDueDate(new Date(Date.now() + 1000 * 60 * 60 * 24 * 30).toISOString().slice(0, 10));
    setStatus('draft');
    setSubtotal('100000');
    setCreateOpen(true);
  }

  function submitCreate() {
    const st = Number(subtotal);
    demoAddInvoice({
      tenant_id: db.tenant_id,
      invoice_number: invoiceNumber.trim() || `INV-${Date.now()}`,
      company: company.trim() || 'Client',
      issue_date: issueDate,
      due_date: dueDate,
      status,
      subtotal: Number.isFinite(st) ? st : 0
    });
    setCreateOpen(false);
    window.location.reload();
  }

  function beginEdit(i: Invoice) {
    setInvoiceNumber(i.invoice_number);
    setCompany(i.company);
    setIssueDate(i.issue_date);
    setDueDate(i.due_date);
    setStatus(i.status);
    setSubtotal(String(i.subtotal ?? 0));
    setEdit(i);
  }

  function submitEdit() {
    if (!edit) return;
    const st = Number(subtotal);
    const vat = Math.round((Number.isFinite(st) ? st : 0) * 0.15 * 100) / 100;
    const total = Math.round(((Number.isFinite(st) ? st : 0) + vat) * 100) / 100;
    demoUpdateInvoice(edit.id, {
      invoice_number: invoiceNumber.trim() || edit.invoice_number,
      company: company.trim() || edit.company,
      issue_date: issueDate,
      due_date: dueDate,
      status,
      subtotal: Number.isFinite(st) ? st : 0,
      vat,
      total
    });
    setEdit(null);
    window.location.reload();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Finance Overview</h1>
          <p className="text-sm text-slate-400">
            Track invoices, payments, and outstanding balances.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => {
              const data = filtered.map(i => ({
                'Invoice Number': i.invoice_number,
                'Company': i.company,
                'Issue Date': i.issue_date,
                'Due Date': i.due_date,
                'Status': i.status,
                'Subtotal': i.subtotal || 0,
                'VAT': i.vat || 0,
                'Total': i.total || 0
              }));
              exportToCSV(data, 'invoices');
            }}
            className="px-3 py-1.5 rounded-md bg-slate-700 hover:bg-slate-600 text-xs text-slate-100 transition-colors inline-flex items-center gap-2"
          >
            <IconDownload className="w-4 h-4" /> Export CSV
          </button>
          <button
            onClick={() => {
              const headers = ['Invoice', 'Company', 'Issue Date', 'Due Date', 'Status', 'Total'];
              const rows = filtered.map(i => [
                i.invoice_number,
                i.company,
                i.issue_date,
                i.due_date,
                i.status,
                formatMoneyZar(i.total || 0)
              ]);
              const html = generateTable(headers, rows);
              exportToHTML('Invoices Report', `Status: ${statusFilter === 'all' ? 'All' : statusFilter}`, html);
            }}
            className="px-3 py-1.5 rounded-md bg-slate-700 hover:bg-slate-600 text-xs text-slate-100 transition-colors inline-flex items-center gap-2"
          >
            <IconFileText className="w-4 h-4" /> Export HTML
          </button>
          <button
            onClick={openCreate}
            className="px-3 py-1.5 rounded-md bg-primary text-white text-sm hover:bg-primary/90"
          >
            New Invoice
          </button>
        </div>
      </div>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs uppercase text-slate-400">Total Billed</p>
          <p className="mt-2 text-2xl font-semibold">{formatMoneyZar(totals.totalBilled)}</p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs uppercase text-slate-400">Outstanding</p>
          <p className="mt-2 text-2xl font-semibold text-amber-400">
            {formatMoneyZar(totals.outstanding)}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs uppercase text-slate-400">Paid This Month</p>
          <p className="mt-2 text-2xl font-semibold text-emerald-400">
            {formatMoneyZar(totals.paidThisMonth)}
          </p>
        </div>
      </section>

      <div className="rounded-xl border border-border bg-surface p-4">
        <div className="flex items-center justify-between mb-4">
          <input
            className="w-64 px-3 py-2 rounded-md bg-background border border-border text-sm focus:outline-none focus:ring-1 focus:ring-primary"
            placeholder="Search invoices..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <div className="flex gap-2">
            <select
              className="px-3 py-1.5 rounded-md bg-background border border-border text-xs text-slate-200"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
            >
              <option value="all">Status: All</option>
              <option value="draft">Draft</option>
              <option value="sent">Sent</option>
              <option value="part_paid">Part Paid</option>
              <option value="paid">Paid</option>
              <option value="overdue">Overdue</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <select
              className="px-3 py-1.5 rounded-md bg-background border border-border text-xs text-slate-200"
              value={clientFilter}
              onChange={(e) => setClientFilter(e.target.value)}
            >
              <option value="all">Client: All</option>
              {clients.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        <table className="w-full text-sm">
          <thead className="text-xs uppercase text-slate-400 border-b border-border">
            <tr>
              <th className="py-2 text-left font-medium">Invoice</th>
              <th className="py-2 text-left font-medium">Company</th>
              <th className="py-2 text-left font-medium">Issue</th>
              <th className="py-2 text-left font-medium">Due</th>
              <th className="py-2 text-left font-medium">Status</th>
              <th className="py-2 text-left font-medium">Total</th>
              <th className="py-2 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((inv) => (
              <tr key={inv.id} className="border-b border-slate-800/60 last:border-0">
                <td className="py-2">{inv.invoice_number}</td>
                <td className="py-2 text-slate-300">{inv.company}</td>
                <td className="py-2 text-slate-400">{inv.issue_date}</td>
                <td className="py-2 text-slate-400">{inv.due_date}</td>
                <td className="py-2">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center rounded-full bg-primary/10 text-primary px-2 py-0.5 text-xs">
                      {titleCaseStatus(inv.status)}
                    </span>
                    {checkOverdueInvoice(inv.status) && <TaskBadge type="overdue-invoice" size="sm" />}
                  </div>
                </td>
                <td className="py-2 text-slate-100">{formatMoneyZar(inv.total)}</td>
                <td className="py-2 text-right">
                  <div className="inline-flex gap-2">
                    <button
                      className="px-2 py-1 rounded-md bg-background border border-border text-xs hover:bg-slate-800/60"
                      onClick={() => beginEdit(inv)}
                    >
                      Edit
                    </button>
                    <button
                      className="px-2 py-1 rounded-md bg-background border border-border text-xs text-red-300 hover:bg-red-500/10 hover:border-red-500/40"
                      onClick={() => {
                        demoDeleteInvoice(inv.id);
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
      </div>

      <Modal
        open={createOpen}
        title="New Invoice"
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
              Create
            </button>
          </div>
        }
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-slate-400 mb-1">Invoice number</label>
            <input
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
              value={invoiceNumber}
              onChange={(e) => setInvoiceNumber(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Client</label>
            <input
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Issue date</label>
            <input
              type="date"
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
              value={issueDate}
              onChange={(e) => setIssueDate(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Due date</label>
            <input
              type="date"
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Status</label>
            <select
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
              value={status}
              onChange={(e) => setStatus(e.target.value as InvoiceStatus)}
            >
              <option value="draft">Draft</option>
              <option value="sent">Sent</option>
              <option value="part_paid">Part Paid</option>
              <option value="paid">Paid</option>
              <option value="overdue">Overdue</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Subtotal (ex VAT)</label>
            <input
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
              value={subtotal}
              onChange={(e) => setSubtotal(e.target.value)}
              placeholder="e.g. 100000"
            />
          </div>
          <div className="md:col-span-2 text-xs text-slate-400">
            VAT will be calculated at 15% for the demo.
          </div>
        </div>
      </Modal>

      <Modal
        open={!!edit}
        title="Edit Invoice"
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-slate-400 mb-1">Invoice number</label>
            <input
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
              value={invoiceNumber}
              onChange={(e) => setInvoiceNumber(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Client</label>
            <input
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Issue date</label>
            <input
              type="date"
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
              value={issueDate}
              onChange={(e) => setIssueDate(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Due date</label>
            <input
              type="date"
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Status</label>
            <select
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
              value={status}
              onChange={(e) => setStatus(e.target.value as InvoiceStatus)}
            >
              <option value="draft">Draft</option>
              <option value="sent">Sent</option>
              <option value="part_paid">Part Paid</option>
              <option value="paid">Paid</option>
              <option value="overdue">Overdue</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Subtotal (ex VAT)</label>
            <input
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
              value={subtotal}
              onChange={(e) => setSubtotal(e.target.value)}
            />
          </div>
          <div className="md:col-span-2 text-xs text-slate-400">
            VAT will be calculated at 15% for the demo.
          </div>
        </div>
      </Modal>
    </div>
  );
}


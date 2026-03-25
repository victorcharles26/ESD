import { useMemo, useState } from 'react';
import { IconDownload, IconFileText, IconCheck } from '../components/ui/Icons';
import {
  Payment,
  PaymentMethod,
  demoAddPayment,
  demoDeletePayment,
  demoGet,
  demoSeedIfEmpty,
  demoUpdatePayment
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

export function PaymentsPage() {
  demoSeedIfEmpty();
  const db = demoGet();
  const payments = db.payments;
  const invoices = db.invoices;

  const [q, setQ] = useState('');
  const [methodFilter, setMethodFilter] = useState<'all' | PaymentMethod>('all');
  const [companyFilter, setCompanyFilter] = useState<'all' | string>('all');

  const [createOpen, setCreateOpen] = useState(false);
  const [edit, setEdit] = useState<Payment | null>(null);

  const [invoiceId, setInvoiceId] = useState('');
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState<PaymentMethod>('bank_transfer');
  const [paymentDate, setPaymentDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [reference, setReference] = useState('');
  const [proofUploaded, setProofUploaded] = useState(false);
  const [notes, setNotes] = useState('');

  const companies = useMemo(() => {
    const set = new Set<string>();
    for (const p of payments) set.add(p.company);
    return Array.from(set).sort();
  }, [payments]);

  const unpaidInvoices = useMemo(() => {
    return invoices.filter((i) => i.status !== 'paid' && i.status !== 'cancelled');
  }, [invoices]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return payments.filter((p) => {
      if (methodFilter !== 'all' && p.payment_method !== methodFilter) return false;
      if (companyFilter !== 'all' && p.company !== companyFilter) return false;
      if (!needle) return true;
      const hay = `${p.invoice_number} ${p.company}`.toLowerCase();
      return hay.includes(needle);
    });
  }, [companyFilter, methodFilter, payments, q]);

  const totals = useMemo(() => {
    const totalReceived = payments.reduce((sum, p) => sum + p.amount, 0);
    const outstandingInvoices = unpaidInvoices.reduce((sum, i) => sum + i.total, 0);
    const methodCounts = payments.reduce<Record<PaymentMethod, number>>(
      (acc, p) => {
        acc[p.payment_method] = (acc[p.payment_method] || 0) + 1;
        return acc;
      },
      { bank_transfer: 0, cheque: 0, cash: 0, other: 0 }
    );
    return { totalReceived, outstandingInvoices, methodCounts };
  }, [payments, unpaidInvoices]);

  function openCreate() {
    setInvoiceId(unpaidInvoices[0]?.id ?? '');
    setAmount(unpaidInvoices[0]?.total.toString() ?? '');
    setMethod('bank_transfer');
    setPaymentDate(new Date().toISOString().slice(0, 10));
    setReference('');
    setProofUploaded(false);
    setNotes('');
    setCreateOpen(true);
  }

  function submitCreate() {
    const invoice = invoices.find((i) => i.id === invoiceId);
    if (!invoice) {
      alert('Please select an invoice');
      return;
    }

    const amt = Number(amount);
    if (!Number.isFinite(amt) || amt <= 0) {
      alert('Please enter a valid amount');
      return;
    }

    demoAddPayment({
      tenant_id: db.tenant_id,
      invoice_id: invoiceId,
      invoice_number: invoice.invoice_number,
      company: invoice.company,
      amount: amt,
      payment_method: method,
      payment_date: paymentDate,
      reference: reference.trim() || undefined,
      proof_of_payment: proofUploaded,
      notes: notes.trim() || undefined
    });
    setCreateOpen(false);
    window.location.reload();
  }

  function beginEdit(p: Payment) {
    setInvoiceId(p.invoice_id);
    setAmount(String(p.amount));
    setMethod(p.payment_method);
    setPaymentDate(p.payment_date);
    setReference(p.reference ?? '');
    setProofUploaded(p.proof_of_payment ?? false);
    setNotes(p.notes ?? '');
    setEdit(p);
  }

  function submitEdit() {
    if (!edit) return;

    const amt = Number(amount);
    if (!Number.isFinite(amt) || amt <= 0) {
      alert('Please enter a valid amount');
      return;
    }

    demoUpdatePayment(edit.id, {
      amount: amt,
      payment_method: method,
      payment_date: paymentDate,
      reference: reference.trim() || undefined,
      proof_of_payment: proofUploaded,
      notes: notes.trim() || undefined
    });
    setEdit(null);
    window.location.reload();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Payments</h1>
          <p className="text-sm text-slate-400">
            Record payments received and track payment status.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => {
              const data = filtered.map((p) => ({
                'Invoice': p.invoice_number,
                'Company': p.company,
                'Amount': formatMoneyZar(p.amount),
                'Method': p.payment_method,
                'Date': p.payment_date,
                'Reference': p.reference || '',
                'Proof Uploaded': p.proof_of_payment ? 'Yes' : 'No'
              }));
              exportToCSV(data, 'payments');
            }}
            className="px-3 py-1.5 rounded-md bg-slate-700 hover:bg-slate-600 text-xs text-slate-100 transition-colors inline-flex items-center gap-2"
          >
            <IconDownload className="w-4 h-4" /> Export CSV
          </button>
          <button
            onClick={() => {
              const headers = ['Invoice', 'Company', 'Amount', 'Method', 'Date'];
              const rows = filtered.map((p) => [
                p.invoice_number,
                p.company,
                formatMoneyZar(p.amount),
                titleCase(p.payment_method),
                p.payment_date
              ]);
              const html = generateTable(headers, rows);
              exportToHTML('Payments Report', `Method: ${methodFilter === 'all' ? 'All' : titleCase(methodFilter)}`, html);
            }}
            className="px-3 py-1.5 rounded-md bg-slate-700 hover:bg-slate-600 text-xs text-slate-100 transition-colors inline-flex items-center gap-2"
          >
            <IconFileText className="w-4 h-4" /> Export HTML
          </button>
          <button
            onClick={openCreate}
            className="px-3 py-1.5 rounded-md bg-primary text-white text-sm hover:bg-primary/90"
          >
            Record Payment
          </button>
        </div>
      </div>

      <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs uppercase text-slate-400">Total Received</p>
          <p className="mt-2 text-2xl font-semibold text-emerald-400">
            {formatMoneyZar(totals.totalReceived)}
          </p>
          <p className="mt-1 text-xs text-slate-400">{payments.length} payments</p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs uppercase text-slate-400">Outstanding Invoices</p>
          <p className="mt-2 text-2xl font-semibold text-amber-400">
            {formatMoneyZar(totals.outstandingInvoices)}
          </p>
          <p className="mt-1 text-xs text-slate-400">{unpaidInvoices.length} unpaid</p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs uppercase text-slate-400">Bank Transfers</p>
          <p className="mt-2 text-2xl font-semibold">{totals.methodCounts.bank_transfer}</p>
          <p className="mt-1 text-xs text-slate-400">Most common method</p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs uppercase text-slate-400">Avg Payment</p>
          <p className="mt-2 text-2xl font-semibold">
            {formatMoneyZar(payments.length > 0 ? totals.totalReceived / payments.length : 0)}
          </p>
          <p className="mt-1 text-xs text-slate-400">Per transaction</p>
        </div>
      </section>

      <div className="rounded-xl border border-border bg-surface p-4">
        <div className="flex items-center justify-between mb-4">
          <input
            className="w-64 px-3 py-2 rounded-md bg-background border border-border text-sm focus:outline-none focus:ring-1 focus:ring-primary"
            placeholder="Search payments..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <div className="flex gap-2">
            <select
              className="px-3 py-1.5 rounded-md bg-background border border-border text-xs text-slate-200"
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value as any)}
            >
              <option value="all">Method: All</option>
              <option value="bank_transfer">Bank Transfer</option>
              <option value="cheque">Cheque</option>
              <option value="cash">Cash</option>
              <option value="other">Other</option>
            </select>
            <select
              className="px-3 py-1.5 rounded-md bg-background border border-border text-xs text-slate-200"
              value={companyFilter}
              onChange={(e) => setCompanyFilter(e.target.value)}
            >
              <option value="all">Company: All</option>
              {companies.map((c) => (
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
              <th className="py-2 text-left font-medium">Amount</th>
              <th className="py-2 text-left font-medium">Method</th>
              <th className="py-2 text-left font-medium">Date</th>
              <th className="py-2 text-left font-medium">Reference</th>
              <th className="py-2 text-left font-medium">Proof</th>
              <th className="py-2 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => (
              <tr key={p.id} className="border-b border-slate-800/60 last:border-0">
                <td className="py-2 font-medium">{p.invoice_number}</td>
                <td className="py-2 text-slate-300">{p.company}</td>
                <td className="py-2 text-emerald-300 font-medium">{formatMoneyZar(p.amount)}</td>
                <td className="py-2 text-slate-300">
                  <span className="inline-flex items-center rounded-full bg-blue-500/10 text-blue-300 px-2 py-0.5 text-xs">
                    {titleCase(p.payment_method)}
                  </span>
                </td>
                <td className="py-2 text-slate-400">{p.payment_date}</td>
                <td className="py-2 text-slate-400">{p.reference || '-'}</td>
                <td className="py-2">
                  {p.proof_of_payment ? (
                    <span className="text-xs text-emerald-400 inline-flex items-center gap-1"><IconCheck className="w-3.5 h-3.5 inline text-emerald-400" /> Uploaded</span>
                  ) : (
                    <span className="text-xs text-slate-500">—</span>
                  )}
                </td>
                <td className="py-2 text-right">
                  <div className="inline-flex gap-2">
                    <button
                      className="px-2 py-1 rounded-md bg-background border border-border text-xs hover:bg-slate-800/60"
                      onClick={() => beginEdit(p)}
                    >
                      Edit
                    </button>
                    <button
                      className="px-2 py-1 rounded-md bg-background border border-border text-xs text-red-300 hover:bg-red-500/10 hover:border-red-500/40"
                      onClick={() => {
                        demoDeletePayment(p.id);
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
            No payments recorded yet.
          </div>
        )}
      </div>

      <Modal
        open={createOpen}
        title="Record Payment"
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
              Record Payment
            </button>
          </div>
        }
      >
        <div className="space-y-3">
          <div>
            <label className="block text-xs text-slate-400 mb-1">Invoice</label>
            <select
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
              value={invoiceId}
              onChange={(e) => {
                const inv = invoices.find((i) => i.id === e.target.value);
                setInvoiceId(e.target.value);
                if (inv) setAmount(String(inv.total));
              }}
            >
              <option value="">Select invoice...</option>
              {unpaidInvoices.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.invoice_number} - {i.company} ({formatMoneyZar(i.total)})
                </option>
              ))}
            </select>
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
              <label className="block text-xs text-slate-400 mb-1">Payment Date</label>
              <input
                className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
                type="date"
                value={paymentDate}
                onChange={(e) => setPaymentDate(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Payment Method</label>
            <select
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
              value={method}
              onChange={(e) => setMethod(e.target.value as PaymentMethod)}
            >
              <option value="bank_transfer">Bank Transfer</option>
              <option value="cheque">Cheque</option>
              <option value="cash">Cash</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Reference</label>
            <input
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
              placeholder="Bank ref, cheque number, etc."
              value={reference}
              onChange={(e) => setReference(e.target.value)}
            />
          </div>

          <div className="pt-2 border-t border-border">
            <label className="inline-flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={proofUploaded}
                onChange={(e) => setProofUploaded(e.target.checked)}
              />
              <span className="text-slate-300">Proof of payment uploaded</span>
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
        title="Edit Payment"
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
              <label className="block text-xs text-slate-400 mb-1">Payment Date</label>
              <input
                className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
                type="date"
                value={paymentDate}
                onChange={(e) => setPaymentDate(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Payment Method</label>
            <select
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
              value={method}
              onChange={(e) => setMethod(e.target.value as PaymentMethod)}
            >
              <option value="bank_transfer">Bank Transfer</option>
              <option value="cheque">Cheque</option>
              <option value="cash">Cash</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Reference</label>
            <input
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
            />
          </div>

          <div className="pt-2 border-t border-border">
            <label className="inline-flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={proofUploaded}
                onChange={(e) => setProofUploaded(e.target.checked)}
              />
              <span className="text-slate-300">Proof of payment uploaded</span>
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

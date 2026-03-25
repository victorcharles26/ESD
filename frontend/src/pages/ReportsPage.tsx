import { demoGet, demoSeedIfEmpty } from '../lib/demoStore';
import { IconDownload, IconFileText } from '../components/ui/Icons';
import { exportToCSV, exportToHTML, generateTable } from '../lib/export';

export function ReportsPage() {
  // Demo KPIs derived from localStorage. When Supabase is wired, these become SQL queries/views.
  demoSeedIfEmpty();
  const db = demoGet();

  const activeLearners = db.learners.filter((l) => l.status === 'active').length;
  const considered = db.learners.filter((l) => l.status !== 'archived');
  const completed = considered.filter((l) => l.status === 'completed').length;
  const completionRate = considered.length ? Math.round((completed / considered.length) * 100) : 0;

  const attendanceValues = db.learners
    .map((l) => l.attendance_rate)
    .filter((v): v is number => typeof v === 'number' && Number.isFinite(v));
  const avgAttendance = attendanceValues.length
    ? Math.round(attendanceValues.reduce((a, b) => a + b, 0) / attendanceValues.length)
    : 0;

  const year = new Date().getFullYear();
  const revenueYtd = db.invoices
    .filter((i) => i.status !== 'cancelled')
    .filter((i) => Number(i.issue_date.slice(0, 4)) === year)
    .reduce((sum, i) => sum + (i.total ?? 0), 0);

  // Cohort performance (derived from learners)
  const cohorts = Object.values(
    db.learners.reduce<Record<string, { cohort: string; total: number; completed: number; avgAttendance: number }>>(
      (acc, l) => {
        const key = l.cohort || 'Unassigned';
        if (!acc[key]) {
          acc[key] = { cohort: key, total: 0, completed: 0, avgAttendance: 0 };
        }
        const bucket = acc[key];
        bucket.total += 1;
        if (l.status === 'completed') bucket.completed += 1;
        if (typeof l.attendance_rate === 'number') {
          bucket.avgAttendance += l.attendance_rate;
        }
        return acc;
      },
      {}
    )
  ).map((c) => ({
    cohort: c.cohort,
    total: c.total,
    completed: c.completed,
    completionRate: c.total ? Math.round((c.completed / c.total) * 100) : 0,
    avgAttendance: c.total ? Math.round(c.avgAttendance / c.total) : 0
  }));

  // Client performance (companies + invoices + learners)
  const clients = db.companies.map((co) => {
    const learnerCount = db.learners.filter((l) => l.cohort.includes(co.name)).length;
    const clientInvoices = db.invoices.filter((i) => i.company === co.name);
    const revenue = clientInvoices.reduce((sum, i) => sum + (i.total ?? 0), 0);
    const outstanding = clientInvoices
      .filter((i) => i.status !== 'paid' && i.status !== 'cancelled')
      .reduce((sum, i) => sum + (i.total ?? 0), 0);
    return {
      name: co.name,
      status: co.status,
      learners: learnerCount || co.learners,
      revenue,
      outstanding
    };
  });

  // Simple month-by-month revenue summary for current year
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const revenueByMonth = Array.from({ length: 12 }, (_, idx) => {
    const total = db.invoices
      .filter((i) => i.status !== 'cancelled')
      .filter((i) => {
        const d = new Date(i.issue_date);
        return d.getFullYear() === year && d.getMonth() === idx;
      })
      .reduce((sum, i) => sum + (i.total ?? 0), 0);
    return { month: monthNames[idx], total };
  });

  const formatMoneyZar = (amount: number) =>
    new Intl.NumberFormat('en-ZA', { style: 'currency', currency: 'ZAR' }).format(amount);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Reports</h1>
          <p className="text-sm text-slate-400">
            Generate and explore operational, financial, and compliance reports.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => {
              const data = [
                { metric: 'Active Learners', value: activeLearners },
                { metric: 'Completion Rate', value: `${completionRate}%` },
                { metric: 'Average Attendance', value: `${avgAttendance}%` },
                { metric: 'Revenue (YTD)', value: formatMoneyZar(revenueYtd) }
              ];
              exportToCSV(data, 'reports-summary');
            }}
            className="px-3 py-1.5 rounded-md bg-slate-700 hover:bg-slate-600 text-xs text-slate-100 transition-colors inline-flex items-center gap-2"
          >
            <IconDownload className="w-4 h-4" /> Export CSV
          </button>
          <button
            onClick={() => {
              const headers = ['Month', 'Revenue'];
              const rows = revenueByMonth.map(m => [m.month, formatMoneyZar(m.total)]);
              const html = generateTable(headers, rows);
              exportToHTML('Monthly Revenue Report', `Year ${year}`, html);
            }}
            className="px-3 py-1.5 rounded-md bg-slate-700 hover:bg-slate-600 text-xs text-slate-100 transition-colors inline-flex items-center gap-2"
          >
            <IconFileText className="w-4 h-4" /> Export HTML
          </button>
        </div>
      </div>

      <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs uppercase text-slate-400">Active Learners</p>
          <p className="mt-2 text-2xl font-semibold">{activeLearners}</p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs uppercase text-slate-400">Completion Rate</p>
          <p className="mt-2 text-2xl font-semibold text-emerald-400">
            {completionRate}%
          </p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs uppercase text-slate-400">Avg Attendance</p>
          <p className="mt-2 text-2xl font-semibold text-sky-400">{avgAttendance}%</p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs uppercase text-slate-400">Revenue (YTD)</p>
          <p className="mt-2 text-2xl font-semibold text-amber-300">
            {formatMoneyZar(revenueYtd)}
          </p>
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs uppercase text-slate-400">Director Overview</p>
          <p className="mt-2 text-sm text-slate-300">
            High-level KPIs across clients, cohorts, and learners.
          </p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs uppercase text-slate-400">Cohort Performance</p>
          <p className="mt-2 text-sm text-slate-300">
            Completion rates, attendance, and learner outcomes by cohort.
          </p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs uppercase text-slate-400">Finance Summary</p>
          <p className="mt-2 text-sm text-slate-300">
            Revenue, outstanding balances, and expense breakdowns.
          </p>
        </div>
      </div>

      {/* Cohort performance table */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold tracking-tight text-slate-200">Cohort performance</h2>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4 overflow-x-auto">
          {cohorts.length === 0 ? (
            <p className="text-sm text-slate-400">No learners yet.</p>
          ) : (
            <table className="w-full text-sm">
              <thead className="text-xs uppercase text-slate-400 border-b border-border">
                <tr>
                  <th className="py-2 text-left font-medium">Cohort</th>
                  <th className="py-2 text-left font-medium">Learners</th>
                  <th className="py-2 text-left font-medium">Completed</th>
                  <th className="py-2 text-left font-medium">Completion %</th>
                  <th className="py-2 text-left font-medium">Avg attendance</th>
                </tr>
              </thead>
              <tbody>
                {cohorts.map((c) => (
                  <tr key={c.cohort} className="border-b border-slate-800/60 last:border-0">
                    <td className="py-2">{c.cohort}</td>
                    <td className="py-2 text-slate-300">{c.total}</td>
                    <td className="py-2 text-slate-300">{c.completed}</td>
                    <td className="py-2 text-slate-300">{c.completionRate}%</td>
                    <td className="py-2 text-slate-300">{c.avgAttendance}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>

      {/* Client performance table */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold tracking-tight text-slate-200">Client performance</h2>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4 overflow-x-auto">
          {clients.length === 0 ? (
            <p className="text-sm text-slate-400">No companies yet.</p>
          ) : (
            <table className="w-full text-sm">
              <thead className="text-xs uppercase text-slate-400 border-b border-border">
                <tr>
                  <th className="py-2 text-left font-medium">Client</th>
                  <th className="py-2 text-left font-medium">Status</th>
                  <th className="py-2 text-left font-medium">Learners</th>
                  <th className="py-2 text-left font-medium">Revenue (all time)</th>
                  <th className="py-2 text-left font-medium">Outstanding</th>
                </tr>
              </thead>
              <tbody>
                {clients.map((c) => (
                  <tr key={c.name} className="border-b border-slate-800/60 last:border-0">
                    <td className="py-2">{c.name}</td>
                    <td className="py-2 text-slate-300">{c.status}</td>
                    <td className="py-2 text-slate-300">{c.learners}</td>
                    <td className="py-2 text-slate-300">{formatMoneyZar(c.revenue)}</td>
                    <td className="py-2 text-slate-300">{formatMoneyZar(c.outstanding)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>

      {/* Finance summary by month */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold tracking-tight text-slate-200">
            Finance summary ({year})
          </h2>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-xs uppercase text-slate-400 border-b border-border">
              <tr>
                <th className="py-2 text-left font-medium">Month</th>
                <th className="py-2 text-left font-medium">Revenue</th>
              </tr>
            </thead>
            <tbody>
              {revenueByMonth.map((m) => (
                <tr key={m.month} className="border-b border-slate-800/60 last:border-0">
                  <td className="py-2">{m.month}</td>
                  <td className="py-2 text-slate-300">{formatMoneyZar(m.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Audit export placeholder */}
      <section className="space-y-3">
        <div className="rounded-xl border border-border bg-surface p-4 flex items-center justify-between">
          <div>
            <p className="text-xs uppercase text-slate-400">Audit export (demo)</p>
            <p className="mt-2 text-sm text-slate-300">
              In production this will generate a full audit pack (learners, attendance, contracts, and
              invoices) for a selected client or cohort.
            </p>
          </div>
          <button
            className="px-3 py-1.5 rounded-md bg-primary text-white text-sm hover:bg-primary/90"
            onClick={() => alert('In this demo, audit export is just a placeholder.')}
          >
            Generate audit pack
          </button>
        </div>
      </section>
    </div>
  );
}


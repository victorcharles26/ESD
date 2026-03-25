import { IconDownload, IconFileText } from '../components/ui/Icons';
import { demoGet, demoSeedIfEmpty } from '../lib/demoStore';
import { exportToCSV, exportToHTML, generateTable } from '../lib/export';

function formatMoneyZar(amount: number) {
  return new Intl.NumberFormat('en-ZA', { style: 'currency', currency: 'ZAR' }).format(amount);
}

export function DashboardPage() {
  demoSeedIfEmpty();
  const db = demoGet();
  const activeLearners = db.learners.filter((l) => l.status === 'active').length;
  const activeClients = db.companies.filter((c) => c.status === 'active').length;
  const outstanding = db.invoices
    .filter((i) => i.status !== 'paid' && i.status !== 'cancelled')
    .reduce((sum, i) => sum + (i.total ?? 0), 0);

  const completed = db.learners.filter((l) => l.status === 'completed').length;
  const considered = db.learners.filter((l) => l.status !== 'archived').length;
  const completionRate = considered ? Math.round((completed / considered) * 100) : 0;

  const year = new Date().getFullYear();
  const revenueYtd = db.invoices
    .filter((i) => i.status !== 'cancelled')
    .filter((i) => Number(i.issue_date.slice(0, 4)) === year)
    .reduce((sum, i) => sum + (i.total ?? 0), 0);

  const expiringContracts = db.contracts
    .filter((c) => c.status === 'active' && c.end_date)
    .filter((c) => {
      const end = new Date(c.end_date as string).getTime();
      const now = Date.now();
      const in60Days = now + 1000 * 60 * 60 * 24 * 60;
      return end >= now && end <= in60Days;
    }).length;

  const topCohorts = Object.values(
    db.learners.reduce<Record<string, { name: string; learners: number; completed: number }>>(
      (acc, l) => {
        const key = l.cohort || 'Unassigned';
        if (!acc[key]) acc[key] = { name: key, learners: 0, completed: 0 };
        acc[key].learners += 1;
        if (l.status === 'completed') acc[key].completed += 1;
        return acc;
      },
      {}
    )
  )
    .sort((a, b) => b.learners - a.learners)
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Director Dashboard</h1>
          <p className="text-sm text-slate-400">
            Overview of clients, cohorts, learners, and finance.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => {
              const data = [
                { metric: 'Active Learners', value: activeLearners },
                { metric: 'Active Clients', value: activeClients },
                { metric: 'Outstanding Invoices', value: outstanding },
                { metric: 'Revenue (YTD)', value: revenueYtd },
                { metric: 'Completion Rate', value: `${completionRate}%` },
                { metric: 'Expiring Contracts (60d)', value: expiringContracts }
              ];
              exportToCSV(data, 'dashboard-metrics');
            }}
            className="px-3 py-1.5 rounded-md bg-slate-700 hover:bg-slate-600 text-xs text-slate-100 transition-colors"
          >
            <IconDownload className="w-4 h-4" /> Export CSV
          </button>
          <button
            onClick={() => {
              const headers = ['Cohort', 'Learners', 'Completed'];
              const rows = topCohorts.map(c => [c.name, String(c.learners), String(c.completed)]);
              const html = generateTable(headers, rows);
              exportToHTML('Dashboard Report', `Generated on ${new Date().toLocaleDateString()}`, html);
            }}
            className="px-3 py-1.5 rounded-md bg-slate-700 hover:bg-slate-600 text-xs text-slate-100 transition-colors"
          >
            <IconFileText className="w-4 h-4" /> Export HTML
          </button>
        </div>
      </div>

      <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs uppercase text-slate-400">Active Learners</p>
          <p className="mt-2 text-2xl font-semibold">{activeLearners}</p>
          <p className="mt-1 text-xs text-slate-400">Across current cohorts</p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs uppercase text-slate-400">Active Clients</p>
          <p className="mt-2 text-2xl font-semibold">{activeClients}</p>
          <p className="mt-1 text-xs text-slate-400">Companies with active status</p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs uppercase text-slate-400">Outstanding Invoices</p>
          <p className="mt-2 text-2xl font-semibold">{formatMoneyZar(outstanding)}</p>
          <p className="mt-1 text-xs text-amber-400">Draft/sent/overdue not paid</p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs uppercase text-slate-400">Revenue (YTD)</p>
          <p className="mt-2 text-2xl font-semibold text-emerald-400">
            {formatMoneyZar(revenueYtd)}
          </p>
          <p className="mt-1 text-xs text-slate-400">Calendar year {year}</p>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs uppercase text-slate-400">Completion rate</p>
          <p className="mt-2 text-2xl font-semibold text-emerald-400">{completionRate}%</p>
          <p className="mt-1 text-xs text-slate-400">
            {completed}/{considered || 0} learners (excluding archived)
          </p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs uppercase text-slate-400">Expiring contracts (60 days)</p>
          <p className="mt-2 text-2xl font-semibold text-amber-300">{expiringContracts}</p>
          <p className="mt-1 text-xs text-slate-400">Active contracts approaching end date</p>
        </div>
      </section>

      <section className="rounded-xl border border-border bg-surface p-4">
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs uppercase text-slate-400">Top cohorts by learners</p>
        </div>
        {topCohorts.length === 0 ? (
          <p className="text-sm text-slate-400">No learners yet.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="text-xs uppercase text-slate-400 border-b border-border">
              <tr>
                <th className="py-2 text-left font-medium">Cohort</th>
                <th className="py-2 text-left font-medium">Learners</th>
                <th className="py-2 text-left font-medium">Completed</th>
              </tr>
            </thead>
            <tbody>
              {topCohorts.map((c) => (
                <tr key={c.name} className="border-b border-slate-800/60 last:border-0">
                  <td className="py-2">{c.name}</td>
                  <td className="py-2 text-slate-300">{c.learners}</td>
                  <td className="py-2 text-slate-300">{c.completed}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}


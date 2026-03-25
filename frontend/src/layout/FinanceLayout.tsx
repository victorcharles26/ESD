import { NavLink, Outlet } from 'react-router-dom';

const tabs = [
  { to: '/finance/invoices', label: 'Invoices' },
  { to: '/finance/payments', label: 'Payments' },
  { to: '/finance/expenses', label: 'Expenses' }
];

export function FinanceLayout() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Finance</h1>
        <p className="mt-1 text-sm text-slate-400">
          Invoices, payments, and expenses
        </p>
      </div>

      <div className="flex gap-3 border-b border-border">
        {tabs.map((t) => (
          <NavLink
            key={t.to}
            to={t.to}
            className={({ isActive }) =>
              `px-3 pb-2 border-b-2 -mb-px text-sm font-medium transition-colors ${
                isActive
                  ? 'border-primary text-primary'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`
            }
          >
            {t.label}
          </NavLink>
        ))}
      </div>

      <Outlet />
    </div>
  );
}

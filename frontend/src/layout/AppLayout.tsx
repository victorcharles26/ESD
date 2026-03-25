import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { demoReset, demoSeedIfEmpty } from '../lib/demoStore';
import { useEffect, useState } from 'react';
import { CommandPalette } from '../components/CommandPalette';
import { IconSearch, IconChevronDown } from '../components/ui/Icons';
import { useAuthSession } from '../hooks/useAuthSession';

const navItems: { to: string; label: string; end?: boolean }[] = [
  { to: '/dashboard', label: 'Overview' },
  { to: '/recruitment/applicants', label: 'Recruitment' },
  { to: '/learners', label: 'Learners' },
  { to: '/crm/companies', label: 'Companies' },
  { to: '/finance', label: 'Finance', end: false },
  { to: '/documents', label: 'Documents' },
  { to: '/reports', label: 'Reports' }
];

export function AppLayout() {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const { user, signOut } = useAuthSession();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/login', { replace: true });
  };

  useEffect(() => {
    demoSeedIfEmpty();
  }, []);

  // Global keyboard shortcut for command palette (Cmd+K or Ctrl+K)
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setPaletteOpen(true);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="flex h-screen bg-background text-slate-100">
      <aside className="w-64 border-r border-border bg-surface/80 backdrop-blur flex flex-col">
        <div className="h-16 flex items-center px-6 border-b border-border">
          <span className="text-lg font-semibold tracking-tight">
            ESD<span className="text-primary">Ops</span>
          </span>
        </div>
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end ?? true}
              className={({ isActive }) =>
                `flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors
                 ${isActive ? 'bg-primary/10 text-primary' : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'}`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="flex-1 flex flex-col">
        <header className="h-16 border-b border-border flex items-center justify-between px-6 bg-background/80 backdrop-blur">
          <div className="flex items-center gap-3 flex-1">
            <span className="text-sm text-slate-400">Tenant</span>
            <button className="px-3 py-1.5 rounded-md bg-surface border border-border text-sm flex items-center gap-1">
              ESD Test Tenant
              <IconChevronDown className="w-3 h-3 text-slate-500" />
            </button>
            <button
              onClick={() => setPaletteOpen(true)}
              className="ml-auto flex items-center gap-2 px-3 py-1.5 rounded-md bg-surface/60 border border-border text-xs text-slate-400 hover:text-slate-200 transition-colors"
              title="Quick search (Cmd+K)"
            >
              <IconSearch className="w-3.5 h-3.5" />
              <span>Search...</span>
              <span className="text-xs text-slate-500 ml-2">⌘K</span>
            </button>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => {
                demoReset();
                window.location.reload();
              }}
              className="px-3 py-1.5 rounded-md bg-surface border border-border text-xs text-slate-200 hover:bg-slate-800/60"
              title="Resets local demo data"
            >
              Reset demo data
            </button>
            <button
              onClick={handleSignOut}
              className="px-3 py-1.5 rounded-md bg-surface border border-border text-xs text-slate-200 hover:bg-slate-800/60"
              title="Sign out"
            >
              Sign out
            </button>
            <button
              className="rounded-full w-8 h-8 bg-surface border border-border flex items-center justify-center text-sm"
              title={user?.email ?? 'User'}
            >
              {user?.email?.[0]?.toUpperCase() ?? '?'}
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto px-6 py-6 bg-background">
          <Outlet />
        </main>

        <CommandPalette isOpen={paletteOpen} onClose={() => setPaletteOpen(false)} />
      </div>
    </div>
  );
}


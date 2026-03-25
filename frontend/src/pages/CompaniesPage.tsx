import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { IconDownload, IconFileText } from '../components/ui/Icons';
import {
  Company,
  CompanyStatus,
  demoAddCompany,
  demoDeleteCompany,
  demoGet,
  demoSeedIfEmpty,
  demoUpdateCompany
} from '../lib/demoStore';
import { Modal } from '../components/ui/Modal';
import { exportToCSV, exportToHTML, generateTable } from '../lib/export';

function titleCase(s: string) {
  return s.slice(0, 1).toUpperCase() + s.slice(1);
}

export function CompaniesPage() {
  demoSeedIfEmpty();
  const db = demoGet();
  const companies = db.companies;
  const navigate = useNavigate();

  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | CompanyStatus>('all');
  const [industryFilter, setIndustryFilter] = useState<'all' | string>('all');

  const [createOpen, setCreateOpen] = useState(false);
  const [edit, setEdit] = useState<Company | null>(null);

  const [name, setName] = useState('');
  const [industry, setIndustry] = useState('');
  const [status, setStatus] = useState<CompanyStatus>('prospect');

  const industries = useMemo(() => {
    const set = new Set<string>();
    for (const c of companies) if (c.industry) set.add(c.industry);
    return Array.from(set).sort();
  }, [companies]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return companies.filter((c) => {
      if (statusFilter !== 'all' && c.status !== statusFilter) return false;
      if (industryFilter !== 'all' && (c.industry ?? '') !== industryFilter) return false;
      if (!needle) return true;
      const hay = `${c.name} ${c.industry ?? ''}`.toLowerCase();
      return hay.includes(needle);
    });
  }, [companies, industryFilter, q, statusFilter]);

  function openCreate() {
    setName('');
    setIndustry(industries[0] ?? 'Financial Services');
    setStatus('prospect');
    setCreateOpen(true);
  }

  function submitCreate() {
    demoAddCompany({
      tenant_id: db.tenant_id,
      name: name.trim() || 'New Company',
      industry: industry.trim() || undefined,
      status,
      cohorts: 0,
      learners: 0
    });
    setCreateOpen(false);
    window.location.reload();
  }

  function beginEdit(c: Company) {
    setName(c.name);
    setIndustry(c.industry ?? '');
    setStatus(c.status);
    setEdit(c);
  }

  function submitEdit() {
    if (!edit) return;
    demoUpdateCompany(edit.id, {
      name: name.trim() || edit.name,
      industry: industry.trim() || undefined,
      status
    });
    setEdit(null);
    window.location.reload();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Companies (CRM)</h1>
          <p className="text-sm text-slate-400">
            Manage corporate clients, contacts, and opportunities.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => {
              const data = filtered.map(c => ({
                'Company': c.name,
                'Industry': c.industry || '',
                'Status': c.status,
                'Cohorts': c.cohorts,
                'Learners': c.learners
              }));
              exportToCSV(data, 'companies');
            }}
            className="px-3 py-1.5 rounded-md bg-slate-700 hover:bg-slate-600 text-xs text-slate-100 transition-colors inline-flex items-center gap-2"
          >
            <IconDownload className="w-4 h-4" /> Export CSV
          </button>
          <button
            onClick={() => {
              const headers = ['Company', 'Industry', 'Status', 'Cohorts', 'Learners'];
              const rows = filtered.map(c => [
                c.name,
                c.industry || '-',
                c.status,
                String(c.cohorts),
                String(c.learners)
              ]);
              const html = generateTable(headers, rows);
              exportToHTML('Companies Report', `Status: ${statusFilter === 'all' ? 'All' : statusFilter}`, html);
            }}
            className="px-3 py-1.5 rounded-md bg-slate-700 hover:bg-slate-600 text-xs text-slate-100 transition-colors inline-flex items-center gap-2"
          >
            <IconFileText className="w-4 h-4" /> Export HTML
          </button>
          <button
            onClick={openCreate}
            className="px-3 py-1.5 rounded-md bg-primary text-white text-sm hover:bg-primary/90"
          >
            New Company
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-surface p-4">
        <div className="flex items-center justify-between mb-4">
          <input
            className="w-64 px-3 py-2 rounded-md bg-background border border-border text-sm focus:outline-none focus:ring-1 focus:ring-primary"
            placeholder="Search companies..."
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
              <option value="active">Active</option>
              <option value="prospect">Prospect</option>
              <option value="inactive">Inactive</option>
            </select>
            <select
              className="px-3 py-1.5 rounded-md bg-background border border-border text-xs text-slate-200"
              value={industryFilter}
              onChange={(e) => setIndustryFilter(e.target.value)}
            >
              <option value="all">Industry: All</option>
              {industries.map((i) => (
                <option key={i} value={i}>
                  {i}
                </option>
              ))}
            </select>
          </div>
        </div>

        <table className="w-full text-sm">
          <thead className="text-xs uppercase text-slate-400 border-b border-border">
            <tr>
              <th className="py-2 text-left font-medium">Company</th>
              <th className="py-2 text-left font-medium">Industry</th>
              <th className="py-2 text-left font-medium">Status</th>
              <th className="py-2 text-left font-medium">Cohorts</th>
              <th className="py-2 text-left font-medium">Learners</th>
              <th className="py-2 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((c) => (
              <tr key={c.id} className="border-b border-slate-800/60 last:border-0 hover:bg-white/[.02] transition-colors">
                <td className="py-2">
                  <Link
                    to={`/crm/companies/${c.id}`}
                    className="font-medium text-slate-100 hover:text-primary transition-colors"
                  >
                    {c.name}
                  </Link>
                </td>
                <td className="py-2 text-slate-300">{c.industry ?? '-'}</td>
                <td className="py-2">
                  <span className="inline-flex items-center rounded-full bg-primary/10 text-primary px-2 py-0.5 text-xs">
                    {titleCase(c.status)}
                  </span>
                </td>
                <td className="py-2 text-slate-300">{c.cohorts}</td>
                <td className="py-2 text-slate-300">{c.learners}</td>
                <td className="py-2 text-right">
                  <div className="inline-flex gap-2">
                    <button
                      className="px-2 py-1 rounded-md bg-background border border-border text-xs hover:bg-slate-800/60"
                      onClick={() => navigate(`/crm/companies/${c.id}`)}
                    >
                      View
                    </button>
                    <button
                      className="px-2 py-1 rounded-md bg-background border border-border text-xs hover:bg-slate-800/60"
                      onClick={() => beginEdit(c)}
                    >
                      Edit
                    </button>
                    <button
                      className="px-2 py-1 rounded-md bg-background border border-border text-xs text-red-300 hover:bg-red-500/10 hover:border-red-500/40"
                      onClick={() => {
                        demoDeleteCompany(c.id);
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
        title="New Company"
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
          <div className="md:col-span-2">
            <label className="block text-xs text-slate-400 mb-1">Company name</label>
            <input
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Industry</label>
            <input
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Status</label>
            <select
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
              value={status}
              onChange={(e) => setStatus(e.target.value as CompanyStatus)}
            >
              <option value="prospect">Prospect</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>
      </Modal>

      <Modal
        open={!!edit}
        title="Edit Company"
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
          <div className="md:col-span-2">
            <label className="block text-xs text-slate-400 mb-1">Company name</label>
            <input
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Industry</label>
            <input
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Status</label>
            <select
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
              value={status}
              onChange={(e) => setStatus(e.target.value as CompanyStatus)}
            >
              <option value="prospect">Prospect</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>
      </Modal>
    </div>
  );
}


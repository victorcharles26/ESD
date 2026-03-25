import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Learner,
  LearnerStatus,
  demoAddLearner,
  demoDeleteLearner,
  demoGet,
  demoSeedIfEmpty,
  demoUpdateLearner
} from '../lib/demoStore';
import { Modal } from '../components/ui/Modal';
import { IconDownload, IconFileText } from '../components/ui/Icons';
import { exportToCSV, exportToHTML, generateTable } from '../lib/export';
import { TaskBadge, checkMissingDocs, checkLowAttendance } from '../components/ui/TaskBadge';

function titleCaseStatus(s: string) {
  return s
    .split('_')
    .map((p) => p.slice(0, 1).toUpperCase() + p.slice(1))
    .join(' ');
}

export function LearnersPage() {
  demoSeedIfEmpty();
  const db = demoGet();
  const learners = db.learners;
  const navigate = useNavigate();

  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | LearnerStatus>('all');
  const [cohortFilter, setCohortFilter] = useState<'all' | string>('all');

  const [createOpen, setCreateOpen] = useState(false);
  const [edit, setEdit] = useState<Learner | null>(null);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [cohort, setCohort] = useState('Youth Dev 2025');
  const [status, setStatus] = useState<LearnerStatus>('enrolled');
  const [attendance, setAttendance] = useState<string>('90');
  const [completedAt, setCompletedAt] = useState<string>('');

  const cohorts = useMemo(() => {
    const set = new Set<string>();
    for (const l of learners) set.add(l.cohort);
    return Array.from(set).sort();
  }, [learners]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return learners.filter((l) => {
      if (statusFilter !== 'all' && l.status !== statusFilter) return false;
      if (cohortFilter !== 'all' && l.cohort !== cohortFilter) return false;
      if (!needle) return true;
      const hay = `${l.first_name} ${l.last_name} ${l.email ?? ''} ${l.phone ?? ''}`.toLowerCase();
      return hay.includes(needle);
    });
  }, [cohortFilter, learners, q, statusFilter]);

  function openCreate() {
    setFirstName('');
    setLastName('');
    setEmail('');
    setPhone('');
    setCohort(cohorts[0] ?? 'Youth Dev 2025');
    setStatus('enrolled');
    setAttendance('90');
    setCompletedAt('');
    setCreateOpen(true);
  }

  function submitCreate() {
    demoAddLearner({
      tenant_id: db.tenant_id,
      first_name: firstName.trim() || 'New',
      last_name: lastName.trim() || 'Learner',
      email: email.trim() || undefined,
      phone: phone.trim() || undefined,
      cohort,
      status,
      attendance_rate: Number.isFinite(Number(attendance)) ? Number(attendance) : undefined,
      onboarding_checklist: {
        id_copy_required: true,
        cv_required: true,
        proof_of_address_required: true,
        bank_confirmation_required: false
      },
      document_verification: {
        id_copy: 'missing',
        cv: 'missing',
        proof_of_address: 'missing',
        bank_confirmation: 'missing'
      },
      onboarding_complete: false,
      completed_at: completedAt ? new Date(completedAt).toISOString() : undefined,
      terminated_at: undefined,
      retention_expires_at: undefined,
      status_locked: status === 'completed'
    });
    setCreateOpen(false);
    window.location.reload();
  }

  function beginEdit(l: Learner) {
    setFirstName(l.first_name);
    setLastName(l.last_name);
    setEmail(l.email ?? '');
    setPhone(l.phone ?? '');
    setCohort(l.cohort);
    setStatus(l.status);
    setAttendance(l.attendance_rate != null ? String(l.attendance_rate) : '');
    setCompletedAt(l.completed_at ? l.completed_at.slice(0, 10) : '');
    setEdit(l);
  }

  function submitEdit() {
    if (!edit) return;
    demoUpdateLearner(edit.id, {
      first_name: firstName.trim() || edit.first_name,
      last_name: lastName.trim() || edit.last_name,
      email: email.trim() || undefined,
      phone: phone.trim() || undefined,
      cohort,
      status,
      attendance_rate: attendance ? Number(attendance) : undefined,
      completed_at: completedAt ? new Date(completedAt).toISOString() : undefined,
      // preserve lifecycle fields by default
      onboarding_checklist: edit.onboarding_checklist,
      document_verification: edit.document_verification,
      onboarding_complete: edit.onboarding_complete,
      terminated_at: edit.terminated_at,
      retention_expires_at: edit.retention_expires_at,
      status_locked: edit.status_locked
    });
    setEdit(null);
    window.location.reload();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Learners</h1>
          <p className="text-sm text-slate-400">
            View and manage learners across cohorts.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => {
              const data = filtered.map(l => ({
                'First Name': l.first_name,
                'Last Name': l.last_name,
                'Email': l.email || '',
                'Phone': l.phone || '',
                'Cohort': l.cohort,
                'Status': l.status,
                'Attendance': l.attendance_rate || '',
                'Onboarding Complete': l.onboarding_complete ? 'Yes' : 'No',
                'Completed Date': l.completed_at ? l.completed_at.slice(0, 10) : ''
              }));
              exportToCSV(data, 'learners');
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-700 hover:bg-slate-600 text-xs text-slate-100 transition-colors"
          >
            <IconDownload className="w-4 h-4" /> Export CSV
          </button>
          <button
            onClick={() => {
              const headers = ['Name', 'Cohort', 'Status', 'Attendance', 'Completed'];
              const rows = filtered.map(l => [
                `${l.first_name} ${l.last_name}`,
                l.cohort,
                l.status,
                l.attendance_rate ? `${l.attendance_rate}%` : '—',
                l.completed_at ? l.completed_at.slice(0, 10) : '-'
              ]);
              const html = generateTable(headers, rows);
              exportToHTML('Learners Report', `Status: ${statusFilter === 'all' ? 'All' : statusFilter}`, html);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-700 hover:bg-slate-600 text-xs text-slate-100 transition-colors"
          >
            <IconFileText className="w-4 h-4" /> Export HTML
          </button>
          <button
            onClick={openCreate}
            className="px-3 py-1.5 rounded-md bg-primary text-white text-sm hover:bg-primary/90"
          >
            New Learner
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-surface p-4">
        <div className="flex items-center justify-between mb-4">
          <input
            className="w-64 px-3 py-2 rounded-md bg-background border border-border text-sm focus:outline-none focus:ring-1 focus:ring-primary"
            placeholder="Search learners..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <div className="flex gap-2">
            <select
              className="px-3 py-1.5 rounded-md bg-background border border-border text-xs text-slate-200"
              value={cohortFilter}
              onChange={(e) => setCohortFilter(e.target.value)}
            >
              <option value="all">All cohorts</option>
              {cohorts.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <select
              className="px-3 py-1.5 rounded-md bg-background border border-border text-xs text-slate-200"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
            >
              <option value="all">Status: All</option>
              <option value="enrolled">Enrolled</option>
              <option value="onboarding_pending">Onboarding Pending</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
              <option value="terminated">Terminated</option>
              <option value="archived">Archived</option>
            </select>
          </div>
        </div>

        <table className="w-full text-sm">
          <thead className="text-xs uppercase text-slate-400 border-b border-border">
            <tr>
              <th className="py-2 text-left font-medium">Learner</th>
              <th className="py-2 text-left font-medium">Cohort</th>
              <th className="py-2 text-left font-medium">Status</th>
              <th className="py-2 text-left font-medium">Attendance</th>
              <th className="py-2 text-left font-medium">Completed</th>
              <th className="py-2 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((l) => (
              <tr key={l.id} className="border-b border-slate-800/60 last:border-0">
                <td className="py-2">
                  <div className="flex flex-col gap-1">
                    <span>{l.first_name} {l.last_name}</span>
                    <div className="flex gap-1 flex-wrap">
                      {checkMissingDocs(l) && <TaskBadge type="missing-docs" size="sm" />}
                      {checkLowAttendance(l.attendance_rate) && <TaskBadge type="low-attendance" size="sm" />}
                    </div>
                  </div>
                </td>
                <td className="py-2 text-slate-300">{l.cohort}</td>
                <td className="py-2">
                  <span className="inline-flex items-center rounded-full bg-primary/10 text-primary px-2 py-0.5 text-xs">
                    {titleCaseStatus(l.status)}
                  </span>
                </td>
                <td className="py-2 text-slate-300">
                  {l.attendance_rate != null ? `${l.attendance_rate}%` : '—'}
                </td>
                <td className="py-2 text-slate-400">
                  {l.completed_at ? l.completed_at.slice(0, 10) : '-'}
                </td>
                <td className="py-2 text-right">
                  <div className="inline-flex gap-2">
                    <button
                      className="px-2 py-1 rounded-md bg-background border border-border text-xs hover:bg-slate-800/60"
                      onClick={() => navigate(`/learners/${l.id}`)}
                    >
                      View
                    </button>
                    <button
                      className="px-2 py-1 rounded-md bg-background border border-border text-xs hover:bg-slate-800/60"
                      onClick={() => beginEdit(l)}
                    >
                      Edit
                    </button>
                    <button
                      className="px-2 py-1 rounded-md bg-background border border-border text-xs text-red-300 hover:bg-red-500/10 hover:border-red-500/40"
                      onClick={() => {
                        demoDeleteLearner(l.id);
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
        title="New Learner"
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
            <label className="block text-xs text-slate-400 mb-1">First name</label>
            <input
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Last name</label>
            <input
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Email</label>
            <input
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Phone</label>
            <input
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Cohort</label>
            <input
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
              value={cohort}
              onChange={(e) => setCohort(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Status</label>
            <select
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
              value={status}
              onChange={(e) => setStatus(e.target.value as LearnerStatus)}
            >
              <option value="enrolled">Enrolled</option>
              <option value="onboarding_pending">Onboarding Pending</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
              <option value="terminated">Terminated</option>
              <option value="archived">Archived</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Attendance %</label>
            <input
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
              value={attendance}
              onChange={(e) => setAttendance(e.target.value)}
              placeholder="e.g. 92"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Completed date</label>
            <input
              type="date"
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
              value={completedAt}
              onChange={(e) => setCompletedAt(e.target.value)}
            />
          </div>
        </div>
      </Modal>

      <Modal
        open={!!edit}
        title="Edit Learner"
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
            <label className="block text-xs text-slate-400 mb-1">First name</label>
            <input
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Last name</label>
            <input
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Email</label>
            <input
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Phone</label>
            <input
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Cohort</label>
            <input
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
              value={cohort}
              onChange={(e) => setCohort(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Status</label>
            <select
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
              value={status}
              onChange={(e) => setStatus(e.target.value as LearnerStatus)}
            >
              <option value="enrolled">Enrolled</option>
              <option value="onboarding_pending">Onboarding Pending</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
              <option value="terminated">Terminated</option>
              <option value="archived">Archived</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Attendance %</label>
            <input
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
              value={attendance}
              onChange={(e) => setAttendance(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Completed date</label>
            <input
              type="date"
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
              value={completedAt}
              onChange={(e) => setCompletedAt(e.target.value)}
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}


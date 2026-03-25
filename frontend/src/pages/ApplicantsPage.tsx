import { useMemo, useState } from 'react';
import {
  Applicant,
  ApplicantStatus,
  demoAddApplicant,
  demoChangeApplicantStatus,
  demoDeleteApplicant,
  demoFindApplicantDuplicates,
  demoGet,
  demoSeedIfEmpty,
  demoUpdateApplicant
} from '../lib/demoStore';
import { Modal } from '../components/ui/Modal';
import { parseCsv } from '../lib/csv';
import { exportToCSV, exportToHTML, generateTable } from '../lib/export';
import { TaskBadge, checkMissingDocs } from '../components/ui/TaskBadge';
import { IconDownload, IconFileText, IconArrowRight } from '../components/ui/Icons';

function titleCaseStatus(s: string) {
  return s
    .split('_')
    .map((p) => p.slice(0, 1).toUpperCase() + p.slice(1))
    .join(' ');
}

export function ApplicantsPage() {
  demoSeedIfEmpty();
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ApplicantStatus>('all');
  const [cohortFilter, setCohortFilter] = useState<'all' | string>('all');
  const [viewMode, setViewMode] = useState<'table' | 'kanban'>('kanban');

  const [createOpen, setCreateOpen] = useState(false);
  const [edit, setEdit] = useState<Applicant | null>(null);
  const [statusModal, setStatusModal] = useState<{ applicant: Applicant; to: ApplicantStatus } | null>(
    null
  );
  const [statusReason, setStatusReason] = useState('');
  const [scoreModal, setScoreModal] = useState<Applicant | null>(null);
  const [scoreValue, setScoreValue] = useState<string>('70');
  const [scoreNotes, setScoreNotes] = useState<string>('');
  const [csvModal, setCsvModal] = useState(false);
  const [csvPreview, setCsvPreview] = useState<Record<string, string>[]>([]);
  const [csvDuplicates, setCsvDuplicates] = useState<Record<number, Applicant[]>>({});

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [nationalId, setNationalId] = useState('');
  const [cohort, setCohort] = useState('Youth Dev 2025');
  const [company, setCompany] = useState('');
  const [source, setSource] = useState('online_form');
  const [status, setStatus] = useState<ApplicantStatus>('received');
  const [docCv, setDocCv] = useState(false);
  const [docIdCopy, setDocIdCopy] = useState(false);
  const [docProof, setDocProof] = useState(false);

  const db = demoGet();
  const applicants = db.applicants;
  const statusEvents = db.applicant_status_events ?? [];

  const cohorts = useMemo(() => {
    const set = new Set<string>();
    for (const a of applicants) set.add(a.cohort);
    return Array.from(set).sort();
  }, [applicants]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return applicants.filter((a) => {
      if (statusFilter !== 'all' && a.status !== statusFilter) return false;
      if (cohortFilter !== 'all' && a.cohort !== cohortFilter) return false;
      if (!needle) return true;
      const hay = `${a.first_name} ${a.last_name} ${a.email ?? ''} ${a.phone ?? ''}`.toLowerCase();
      return hay.includes(needle);
    });
  }, [applicants, cohortFilter, q, statusFilter]);

  const countsByStatus = useMemo(() => {
    const counts: Record<ApplicantStatus, number> = {
      received: 0,
      screened: 0,
      interview: 0,
      selected: 0,
      rejected: 0,
      waitlisted: 0
    };
    for (const a of applicants) counts[a.status] += 1;
    return counts;
  }, [applicants]);

  function openCreate() {
    setFirstName('');
    setLastName('');
    setEmail('');
    setPhone('');
    setNationalId('');
    setCohort(cohorts[0] ?? 'Youth Dev 2025');
    setCompany('');
    setSource('online_form');
    setStatus('received');
    setDocCv(false);
    setDocIdCopy(false);
    setDocProof(false);
    setCreateOpen(true);
  }

  function submitCreate() {
    const dups = demoFindApplicantDuplicates({
      email: email.trim() || undefined,
      phone: phone.trim() || undefined,
      national_id: nationalId.trim() || undefined
    });
    if (dups.length > 0) {
      alert(
        `Possible duplicate detected for ${dups
          .map((d) => `${d.first_name} ${d.last_name}`)
          .join(', ')}`
      );
    }
    demoAddApplicant({
      tenant_id: db.tenant_id,
      first_name: firstName.trim() || 'New',
      last_name: lastName.trim() || 'Applicant',
      email: email.trim() || undefined,
      phone: phone.trim() || undefined,
      national_id: nationalId.trim() || undefined,
      cohort,
      company: company.trim() || undefined,
      source,
      status,
      documents: { cv: docCv, id_copy: docIdCopy, proof_of_address: docProof }
    });
    setCreateOpen(false);
    window.location.reload();
  }

  function openEdit(a: Applicant) {
    setEdit(a);
  }

  function submitEdit() {
    if (!edit) return;
    demoUpdateApplicant(edit.id, {
      first_name: firstName.trim() || edit.first_name,
      last_name: lastName.trim() || edit.last_name,
      email: email.trim() || undefined,
      phone: phone.trim() || undefined,
      national_id: nationalId.trim() || undefined,
      cohort,
      company: company.trim() || undefined,
      source,
      status,
      documents: { cv: docCv, id_copy: docIdCopy, proof_of_address: docProof }
    });
    setEdit(null);
    window.location.reload();
  }

  function beginEdit(a: Applicant) {
    setFirstName(a.first_name);
    setLastName(a.last_name);
    setEmail(a.email ?? '');
    setPhone(a.phone ?? '');
    setNationalId(a.national_id ?? '');
    setCohort(a.cohort);
    setCompany(a.company ?? '');
    setSource(a.source ?? '');
    setStatus(a.status);
    setDocCv(!!a.documents?.cv);
    setDocIdCopy(!!a.documents?.id_copy);
    setDocProof(!!a.documents?.proof_of_address);
    openEdit(a);
  }

  function requestStatusChange(applicant: Applicant, to: ApplicantStatus) {
    setStatusReason('');
    setStatusModal({ applicant, to });
  }

  function confirmStatusChange() {
    if (!statusModal) return;
    if (!statusReason.trim()) {
      alert('Please enter a reason for the status change.');
      return;
    }
    demoChangeApplicantStatus({
      applicant_id: statusModal.applicant.id,
      to_status: statusModal.to,
      reason: statusReason.trim()
    });
    setStatusModal(null);
    window.location.reload();
  }

  function openScore(a: Applicant) {
    setScoreValue(a.interview_score != null ? String(a.interview_score) : '70');
    setScoreNotes(a.interview_notes ?? '');
    setScoreModal(a);
  }

  function saveScore() {
    if (!scoreModal) return;
    const score = Number(scoreValue);
    demoUpdateApplicant(scoreModal.id, {
      interview_score: Number.isFinite(score) ? Math.max(0, Math.min(100, score)) : undefined,
      interview_notes: scoreNotes.trim() || undefined
    });
    setScoreModal(null);
    window.location.reload();
  }

  function openCsvImport() {
    setCsvPreview([]);
    setCsvDuplicates({});
    setCsvModal(true);
  }

  function onCsvFile(file: File) {
    file.text().then((text) => {
      const rows = parseCsv(text);
      setCsvPreview(rows.slice(0, 50));
      const dupMap: Record<number, Applicant[]> = {};
      rows.slice(0, 50).forEach((r, idx) => {
        const dups = demoFindApplicantDuplicates({
          email: r.email || r.email_address || undefined,
          phone: r.phone || r.mobile || undefined,
          national_id: r.national_id || r.id_number || undefined
        });
        if (dups.length) dupMap[idx] = dups;
      });
      setCsvDuplicates(dupMap);
    });
  }

  function importCsvNow() {
    for (const r of csvPreview) {
      demoAddApplicant({
        tenant_id: db.tenant_id,
        first_name: (r.first_name || r.firstname || '').trim() || 'New',
        last_name: (r.last_name || r.lastname || '').trim() || 'Applicant',
        email: (r.email || r.email_address || '').trim() || undefined,
        phone: (r.phone || r.mobile || '').trim() || undefined,
        national_id: (r.national_id || r.id_number || '').trim() || undefined,
        cohort: (r.cohort || '').trim() || cohort,
        company: (r.company || r.client || '').trim() || undefined,
        source: 'csv_upload',
        status: ((r.status || 'received').toLowerCase() as ApplicantStatus) || 'received',
        documents: { cv: false, id_copy: false, proof_of_address: false }
      });
    }
    setCsvModal(false);
    window.location.reload();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Recruitment Pipeline</h1>
          <p className="text-sm text-slate-400">
            Manage applicants, screening, and conversion into learners.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => {
              const data = filtered.map(a => ({
                'First Name': a.first_name,
                'Last Name': a.last_name,
                'Email': a.email || '',
                'Phone': a.phone || '',
                'Cohort': a.cohort,
                'Status': a.status,
                'Score': a.interview_score || '',
                'Source': a.source || ''
              }));
              exportToCSV(data, 'applicants');
            }}
            className="px-3 py-1.5 rounded-md bg-slate-700 hover:bg-slate-600 text-xs text-slate-100 transition-colors"
          >
            <IconDownload className="w-4 h-4" /> Export CSV
          </button>
          <button
            onClick={() => {
              const headers = ['Name', 'Cohort', 'Status', 'Score', 'Source'];
              const rows = filtered.map(a => [
                `${a.first_name} ${a.last_name}`,
                a.cohort,
                a.status,
                a.interview_score?.toString() || '-',
                a.source || '-'
              ]);
              const html = generateTable(headers, rows);
              exportToHTML('Applicants Report', `Status: ${statusFilter === 'all' ? 'All' : statusFilter}`, html);
            }}
            className="px-3 py-1.5 rounded-md bg-slate-700 hover:bg-slate-600 text-xs text-slate-100 transition-colors"
          >
            <IconFileText className="w-4 h-4" /> Export HTML
          </button>
          <button
            onClick={openCsvImport}
            className="px-3 py-1.5 rounded-md border border-border text-sm hover:bg-surface"
          >
            Import CSV
          </button>
          <a
            className="px-3 py-1.5 rounded-md border border-border text-sm hover:bg-surface"
            href={`/apply/${encodeURIComponent(cohortFilter === 'all' ? (cohorts[0] ?? cohort) : cohortFilter)}`}
            target="_blank"
            rel="noreferrer"
          >
            Public link
          </a>
          <button
            onClick={openCreate}
            className="px-3 py-1.5 rounded-md bg-primary text-white text-sm hover:bg-primary/90"
          >
            New Applicant
          </button>
        </div>
      </div>

      <section className="grid grid-cols-1 md:grid-cols-6 gap-3">
        {(
          [
            ['received', 'Received'],
            ['screened', 'Screened'],
            ['interview', 'Interview'],
            ['selected', 'Selected'],
            ['waitlisted', 'Waitlisted'],
            ['rejected', 'Rejected']
          ] as const
        ).map(([k, label]) => (
          <div key={k} className="rounded-xl border border-border bg-surface p-4">
            <p className="text-xs uppercase text-slate-400">{label}</p>
            <p className="mt-2 text-2xl font-semibold">{countsByStatus[k]}</p>
          </div>
        ))}
      </section>

      <div className="rounded-xl border border-border bg-surface p-4">
        <div className="flex items-center justify-between mb-4">
          <input
            className="w-64 px-3 py-2 rounded-md bg-background border border-border text-sm focus:outline-none focus:ring-1 focus:ring-primary"
            placeholder="Search applicants..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <div className="flex gap-2">
            <div className="inline-flex rounded-md overflow-hidden border border-border">
              <button
                className={`px-3 py-1.5 text-xs ${
                  viewMode === 'kanban' ? 'bg-primary/10 text-primary' : 'bg-background text-slate-300'
                }`}
                onClick={() => setViewMode('kanban')}
              >
                Kanban
              </button>
              <button
                className={`px-3 py-1.5 text-xs ${
                  viewMode === 'table' ? 'bg-primary/10 text-primary' : 'bg-background text-slate-300'
                }`}
                onClick={() => setViewMode('table')}
              >
                Table
              </button>
            </div>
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
              <option value="received">Received</option>
              <option value="screened">Screened</option>
              <option value="interview">Interview</option>
              <option value="selected">Selected</option>
              <option value="rejected">Rejected</option>
              <option value="waitlisted">Waitlisted</option>
            </select>
          </div>
        </div>

        {viewMode === 'kanban' ? (
          <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-6 gap-3">
            {(
              [
                ['received', 'Received'],
                ['screened', 'Screened'],
                ['interview', 'Interview'],
                ['selected', 'Selected'],
                ['waitlisted', 'Waitlisted'],
                ['rejected', 'Rejected']
              ] as const
            ).map(([st, label]) => (
              <div key={st} className="rounded-lg border border-border bg-background/40 p-3">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-semibold text-slate-200">{label}</p>
                  <span className="text-[10px] text-slate-400">
                    {filtered.filter((a) => a.status === st).length}
                  </span>
                </div>
                <div className="space-y-2">
                  {filtered
                    .filter((a) => a.status === st)
                    .map((a) => (
                      <div key={a.id} className="rounded-md border border-border bg-surface p-3">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-sm font-medium">
                              {a.first_name} {a.last_name}
                            </p>
                            <p className="text-xs text-slate-400">{a.cohort}</p>
                            <p className="text-xs text-slate-500">{a.email ?? a.phone ?? '-'}</p>
                          </div>
                          <button
                            className="px-2 py-1 rounded-md bg-background border border-border text-[10px] hover:bg-slate-800/60"
                            onClick={() => openScore(a)}
                            title="Interview scoring"
                          >
                            Score
                          </button>
                        </div>

                        {checkMissingDocs(a) && (
                          <div className="mt-2">
                            <TaskBadge type="missing-docs" size="sm" />
                          </div>
                        )}

                        <div className="mt-3 flex flex-wrap gap-2">
                          {(['received', 'screened', 'interview', 'selected', 'waitlisted', 'rejected'] as const)
                            .filter((x) => x !== a.status)
                            .slice(0, 3)
                            .map((to) => (
                              <button
                                key={to}
                                className="px-2 py-1 rounded-md bg-background border border-border text-[10px] hover:bg-slate-800/60"
                                onClick={() => requestStatusChange(a, to)}
                              >
                                <IconArrowRight className="w-3 h-3 inline" /> {titleCaseStatus(to)}
                              </button>
                            ))}
                          <button
                            className="px-2 py-1 rounded-md bg-background border border-border text-[10px] hover:bg-slate-800/60"
                            onClick={() => beginEdit(a)}
                          >
                            Edit
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <table className="w-full text-sm">
          <thead className="text-xs uppercase text-slate-400 border-b border-border">
            <tr>
              <th className="py-2 text-left font-medium">Applicant</th>
              <th className="py-2 text-left font-medium">Cohort</th>
              <th className="py-2 text-left font-medium">Status</th>
              <th className="py-2 text-left font-medium">Source</th>
              <th className="py-2 text-left font-medium">Score</th>
              <th className="py-2 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((a) => (
              <tr key={a.id} className="border-b border-slate-800/60 last:border-0">
                <td className="py-2">
                  <div className="flex flex-col gap-1">
                    <span>{a.first_name} {a.last_name}</span>
                    {checkMissingDocs(a) && <TaskBadge type="missing-docs" size="sm" />}
                  </div>
                </td>
                <td className="py-2 text-slate-300">{a.cohort}</td>
                <td className="py-2">
                  <span className="inline-flex items-center rounded-full bg-primary/10 text-primary px-2 py-0.5 text-xs">
                    {titleCaseStatus(a.status)}
                  </span>
                </td>
                <td className="py-2 text-slate-400">{a.source ?? '-'}</td>
                <td className="py-2 text-slate-300">{a.interview_score != null ? a.interview_score : '-'}</td>
                <td className="py-2 text-right">
                  <div className="inline-flex gap-2">
                    <button
                      className="px-2 py-1 rounded-md bg-background border border-border text-xs hover:bg-slate-800/60"
                      onClick={() => openScore(a)}
                    >
                      Score
                    </button>
                    <button
                      className="px-2 py-1 rounded-md bg-background border border-border text-xs hover:bg-slate-800/60"
                      onClick={() => requestStatusChange(a, a.status === 'received' ? 'screened' : 'interview')}
                    >
                      Move
                    </button>
                    <button
                      className="px-2 py-1 rounded-md bg-background border border-border text-xs hover:bg-slate-800/60"
                      onClick={() => beginEdit(a)}
                    >
                      Edit
                    </button>
                    <button
                      className="px-2 py-1 rounded-md bg-background border border-border text-xs text-red-300 hover:bg-red-500/10 hover:border-red-500/40"
                      onClick={() => {
                        demoDeleteApplicant(a.id);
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
        )}
      </div>

      <Modal
        open={createOpen}
        title="New Applicant"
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
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm focus:outline-none focus:ring-1 focus:ring-primary"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Last name</label>
            <input
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm focus:outline-none focus:ring-1 focus:ring-primary"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Email</label>
            <input
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm focus:outline-none focus:ring-1 focus:ring-primary"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Phone</label>
            <input
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm focus:outline-none focus:ring-1 focus:ring-primary"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">National ID</label>
            <input
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm focus:outline-none focus:ring-1 focus:ring-primary"
              value={nationalId}
              onChange={(e) => setNationalId(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Cohort</label>
            <input
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm focus:outline-none focus:ring-1 focus:ring-primary"
              value={cohort}
              onChange={(e) => setCohort(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Client/company</label>
            <input
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm focus:outline-none focus:ring-1 focus:ring-primary"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Status</label>
            <select
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
              value={status}
              onChange={(e) => setStatus(e.target.value as ApplicantStatus)}
            >
              <option value="received">Received</option>
              <option value="screened">Screened</option>
              <option value="interview">Interview</option>
              <option value="selected">Selected</option>
              <option value="rejected">Rejected</option>
              <option value="waitlisted">Waitlisted</option>
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs text-slate-400 mb-1">Source</label>
            <input
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm focus:outline-none focus:ring-1 focus:ring-primary"
              value={source}
              onChange={(e) => setSource(e.target.value)}
              placeholder="online_form / referral / etc."
            />
          </div>
          <div className="md:col-span-2">
            <p className="text-xs text-slate-400 mb-2">Documents (demo)</p>
            <div className="flex flex-wrap gap-3 text-xs text-slate-300">
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={docCv}
                  onChange={(e) => setDocCv(e.target.checked)}
                />
                CV
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={docIdCopy}
                  onChange={(e) => setDocIdCopy(e.target.checked)}
                />
                ID copy
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={docProof}
                  onChange={(e) => setDocProof(e.target.checked)}
                />
                Proof of address
              </label>
            </div>
          </div>
        </div>
      </Modal>

      <Modal
        open={!!edit}
        title="Edit Applicant"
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
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm focus:outline-none focus:ring-1 focus:ring-primary"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Last name</label>
            <input
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm focus:outline-none focus:ring-1 focus:ring-primary"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Email</label>
            <input
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm focus:outline-none focus:ring-1 focus:ring-primary"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Phone</label>
            <input
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm focus:outline-none focus:ring-1 focus:ring-primary"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">National ID</label>
            <input
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm focus:outline-none focus:ring-1 focus:ring-primary"
              value={nationalId}
              onChange={(e) => setNationalId(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Cohort</label>
            <input
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm focus:outline-none focus:ring-1 focus:ring-primary"
              value={cohort}
              onChange={(e) => setCohort(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Client/company</label>
            <input
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm focus:outline-none focus:ring-1 focus:ring-primary"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Status</label>
            <select
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
              value={status}
              onChange={(e) => setStatus(e.target.value as ApplicantStatus)}
            >
              <option value="received">Received</option>
              <option value="screened">Screened</option>
              <option value="interview">Interview</option>
              <option value="selected">Selected</option>
              <option value="rejected">Rejected</option>
              <option value="waitlisted">Waitlisted</option>
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs text-slate-400 mb-1">Source</label>
            <input
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm focus:outline-none focus:ring-1 focus:ring-primary"
              value={source}
              onChange={(e) => setSource(e.target.value)}
            />
          </div>
          <div className="md:col-span-2">
            <p className="text-xs text-slate-400 mb-2">Documents (demo)</p>
            <div className="flex flex-wrap gap-3 text-xs text-slate-300">
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={docCv}
                  onChange={(e) => setDocCv(e.target.checked)}
                />
                CV
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={docIdCopy}
                  onChange={(e) => setDocIdCopy(e.target.checked)}
                />
                ID copy
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={docProof}
                  onChange={(e) => setDocProof(e.target.checked)}
                />
                Proof of address
              </label>
            </div>
          </div>
        </div>
      </Modal>

      <Modal
        open={!!statusModal}
        title="Change status"
        onClose={() => setStatusModal(null)}
        footer={
          <div className="flex justify-end gap-2">
            <button
              className="px-3 py-1.5 rounded-md bg-background border border-border text-sm hover:bg-slate-800/60"
              onClick={() => setStatusModal(null)}
            >
              Cancel
            </button>
            <button
              className="px-3 py-1.5 rounded-md bg-primary text-white text-sm hover:bg-primary/90"
              onClick={confirmStatusChange}
            >
              Confirm
            </button>
          </div>
        }
      >
        <p className="text-sm text-slate-300 mb-3">
          {statusModal ? (
            <>
              {statusModal.applicant.first_name} {statusModal.applicant.last_name}:{' '}
              <span className="text-slate-100">{titleCaseStatus(statusModal.applicant.status)}</span>{' '}
              <IconArrowRight className="w-3 h-3 inline" />{' '}
              <span className="text-slate-100">{titleCaseStatus(statusModal.to)}</span>
            </>
          ) : null}
        </p>
        <label className="block text-xs text-slate-400 mb-1">Reason (required)</label>
        <input
          className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
          value={statusReason}
          onChange={(e) => setStatusReason(e.target.value)}
          placeholder="e.g. Completed screening call, meets requirements"
        />
      </Modal>

      <Modal
        open={!!scoreModal}
        title="Interview scoring"
        onClose={() => setScoreModal(null)}
        footer={
          <div className="flex justify-end gap-2">
            <button
              className="px-3 py-1.5 rounded-md bg-background border border-border text-sm hover:bg-slate-800/60"
              onClick={() => setScoreModal(null)}
            >
              Cancel
            </button>
            <button
              className="px-3 py-1.5 rounded-md bg-primary text-white text-sm hover:bg-primary/90"
              onClick={saveScore}
            >
              Save
            </button>
          </div>
        }
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-slate-400 mb-1">Score (0-100)</label>
            <input
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
              value={scoreValue}
              onChange={(e) => setScoreValue(e.target.value)}
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs text-slate-400 mb-1">Notes</label>
            <textarea
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm min-h-[90px]"
              value={scoreNotes}
              onChange={(e) => setScoreNotes(e.target.value)}
            />
          </div>
          <div className="md:col-span-2">
            <p className="text-xs text-slate-500">
              Tip: use the status-change action to move candidates through the pipeline and record a reason.
            </p>
          </div>
        </div>
      </Modal>

      <Modal
        open={csvModal}
        title="CSV import (demo)"
        onClose={() => setCsvModal(false)}
        footer={
          <div className="flex justify-end gap-2">
            <button
              className="px-3 py-1.5 rounded-md bg-background border border-border text-sm hover:bg-slate-800/60"
              onClick={() => setCsvModal(false)}
            >
              Cancel
            </button>
            <button
              className="px-3 py-1.5 rounded-md bg-primary text-white text-sm hover:bg-primary/90"
              onClick={importCsvNow}
              disabled={csvPreview.length === 0}
            >
              Import {csvPreview.length}
            </button>
          </div>
        }
      >
        <div className="space-y-3">
          <p className="text-xs text-slate-400">
            Upload a CSV with headers like: <span className="text-slate-200">first_name,last_name,email,phone,national_id,cohort,company,status</span>
          </p>
          <input
            type="file"
            accept=".csv,text/csv"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onCsvFile(f);
            }}
          />
          {csvPreview.length > 0 ? (
            <div className="rounded-lg border border-border bg-background/40 p-3 overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="text-[10px] uppercase text-slate-400 border-b border-border">
                  <tr>
                    <th className="py-2 text-left font-medium">Row</th>
                    <th className="py-2 text-left font-medium">Name</th>
                    <th className="py-2 text-left font-medium">Email</th>
                    <th className="py-2 text-left font-medium">Phone</th>
                    <th className="py-2 text-left font-medium">Cohort</th>
                    <th className="py-2 text-left font-medium">Duplicates</th>
                  </tr>
                </thead>
                <tbody>
                  {csvPreview.map((r, idx) => (
                    <tr key={idx} className="border-b border-slate-800/60 last:border-0">
                      <td className="py-2 text-slate-500">{idx + 1}</td>
                      <td className="py-2 text-slate-200">
                        {(r.first_name || r.firstname || '')} {(r.last_name || r.lastname || '')}
                      </td>
                      <td className="py-2 text-slate-300">{r.email || r.email_address || '-'}</td>
                      <td className="py-2 text-slate-300">{r.phone || r.mobile || '-'}</td>
                      <td className="py-2 text-slate-300">{r.cohort || cohort}</td>
                      <td className="py-2 text-slate-300">
                        {csvDuplicates[idx]
                          ? csvDuplicates[idx].map((d) => `${d.first_name} ${d.last_name}`).join(', ')
                          : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
        </div>
      </Modal>
    </div>
  );
}


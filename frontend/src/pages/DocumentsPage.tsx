import { useState, useMemo, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  demoGet,
  demoAddDocument,
  demoDeleteDocument,
  demoVerifyDocument,
  demoRejectDocument,
  type DemoDocument,
  type DocOwnerType,
  type DocStatus
} from '../lib/demoStore';
import { Modal } from '../components/ui/Modal';
import {
  IconFile,
  IconClock,
  IconCheckCircle,
  IconXCircle,
  IconClipboard,
  IconBuilding,
  IconContract,
  IconCreditCard,
  IconUsers,
  IconFolder,
  IconFolderOpen,
  IconSearch,
  IconPlus,
  IconTrash,
  IconUpload,
  IconGraduationCap,
  IconList,
  IconGrid
} from '../components/ui/Icons';

/* ─── Constants ─── */

const ownerTypeOptions: DocOwnerType[] = [
  'learner', 'applicant', 'company', 'contract', 'invoice', 'cohort', 'other'
];

const docTypeOptions = [
  'id_copy', 'cv', 'proof_of_address', 'bank_confirmation', 'bbee_certificate',
  'contract_pdf', 'invoice_pdf', 'proof_of_payment', 'attendance_register',
  'certificate', 'seta_report', 'other'
];

const statusLabels: Record<DocStatus, string> = {
  uploaded: 'Pending', verified: 'Verified', rejected: 'Rejected'
};

const statusBadge: Record<DocStatus, string> = {
  uploaded: 'bg-yellow-500/10 text-yellow-400 ring-1 ring-yellow-500/20',
  verified: 'bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/20',
  rejected: 'bg-red-500/10 text-red-400 ring-1 ring-red-500/20'
};

const docTypeLabel: Record<string, string> = {
  id_copy: 'ID Copy', cv: 'CV / Resume', proof_of_address: 'Proof of Address',
  bank_confirmation: 'Bank Confirmation', bbee_certificate: 'B-BBEE Certificate',
  contract_pdf: 'Contract PDF', invoice_pdf: 'Invoice PDF',
  proof_of_payment: 'Proof of Payment', attendance_register: 'Attendance Register',
  certificate: 'Certificate', seta_report: 'SETA Report', other: 'Other'
};

function StatusIconSmall({ status }: { status: DocStatus }) {
  const cls = 'w-3 h-3';
  if (status === 'verified') return <IconCheckCircle className={cls} />;
  if (status === 'rejected') return <IconXCircle className={cls} />;
  return <IconClock className={cls} />;
}

function OwnerTypeIconComponent({ type, className = 'w-4 h-4' }: { type: DocOwnerType; className?: string }) {
  switch (type) {
    case 'learner': return <IconGraduationCap className={className} />;
    case 'applicant': return <IconClipboard className={className} />;
    case 'company': return <IconBuilding className={className} />;
    case 'contract': return <IconContract className={className} />;
    case 'invoice': return <IconCreditCard className={className} />;
    case 'cohort': return <IconUsers className={className} />;
    default: return <IconFolder className={className} />;
  }
}

const ownerTypeLabels: Record<DocOwnerType, string> = {
  learner: 'Learner', applicant: 'Applicant', company: 'Company',
  contract: 'Contract', invoice: 'Invoice', cohort: 'Cohort', other: 'Other'
};

type ViewMode = 'flat' | 'grouped';

function getOwnerLink(doc: DemoDocument): string | null {
  if (doc.owner_type === 'learner') return `/learners/${doc.owner_id}`;
  if (doc.owner_type === 'company') return `/crm/companies/${doc.owner_id}`;
  return null;
}

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString();
}

/* ─── Main Page ─── */

export default function DocumentsPage() {
  const [tick, setTick] = useState(0);
  const refresh = () => setTick((t) => t + 1);

  const db = useMemo(() => demoGet(), [tick]);
  const docs = db.documents;

  const [search, setSearch] = useState('');
  const [filterOwnerType, setFilterOwnerType] = useState<DocOwnerType | ''>('');
  const [filterDocType, setFilterDocType] = useState('');
  const [filterStatus, setFilterStatus] = useState<DocStatus | ''>('');
  const [viewMode, setViewMode] = useState<ViewMode>('flat');

  const filtered = useMemo(() => {
    let rows = docs;
    if (filterOwnerType) rows = rows.filter((d) => d.owner_type === filterOwnerType);
    if (filterDocType) rows = rows.filter((d) => d.doc_type === filterDocType);
    if (filterStatus) rows = rows.filter((d) => d.status === filterStatus);
    if (search) {
      const q = search.toLowerCase();
      rows = rows.filter(
        (d) =>
          d.file_name.toLowerCase().includes(q) ||
          d.owner_name.toLowerCase().includes(q) ||
          d.doc_type.toLowerCase().includes(q)
      );
    }
    return rows;
  }, [docs, search, filterOwnerType, filterDocType, filterStatus]);

  const pendingDocs = useMemo(
    () => docs.filter((d) => d.status === 'uploaded').slice(0, 5),
    [docs]
  );

  const grouped = useMemo(() => {
    const map = new Map<string, { ownerName: string; ownerType: DocOwnerType; ownerId: string; docs: DemoDocument[] }>();
    for (const d of filtered) {
      const key = `${d.owner_type}::${d.owner_id}`;
      if (!map.has(key)) {
        map.set(key, { ownerName: d.owner_name, ownerType: d.owner_type, ownerId: d.owner_id, docs: [] });
      }
      map.get(key)!.docs.push(d);
    }
    return Array.from(map.values()).sort((a, b) => a.ownerName.localeCompare(b.ownerName));
  }, [filtered]);

  const [showUpload, setShowUpload] = useState(false);
  const [showReject, setShowReject] = useState<DemoDocument | null>(null);
  const [rejectNotes, setRejectNotes] = useState('');
  const [showDelete, setShowDelete] = useState<DemoDocument | null>(null);

  const [uOwnerType, setUOwnerType] = useState<DocOwnerType>('learner');
  const [uOwnerId, setUOwnerId] = useState('');
  const [uOwnerName, setUOwnerName] = useState('');
  const [uDocType, setUDocType] = useState('id_copy');
  const [uFileName, setUFileName] = useState('');

  const ownerOptions = useMemo(() => {
    const map: Record<DocOwnerType, { id: string; name: string }[]> = {
      learner: db.learners.map((l) => ({ id: l.id, name: `${l.first_name} ${l.last_name}` })),
      applicant: db.applicants.map((a) => ({ id: a.id, name: `${a.first_name} ${a.last_name}` })),
      company: db.companies.map((c) => ({ id: c.id, name: c.name })),
      contract: db.contracts.map((c) => ({ id: c.id, name: `${c.contract_number} – ${c.name}` })),
      invoice: db.invoices.map((i) => ({ id: i.id, name: `${i.invoice_number} – ${i.company}` })),
      cohort: [], other: []
    };
    return map;
  }, [db]);

  function resetUploadForm() {
    setUOwnerType('learner');
    setUOwnerId('');
    setUOwnerName('');
    setUDocType('id_copy');
    setUFileName('');
  }

  function handleUpload() {
    if (!uFileName.trim()) return;
    const resolvedName =
      uOwnerName ||
      ownerOptions[uOwnerType]?.find((o) => o.id === uOwnerId)?.name ||
      uOwnerId ||
      'Unknown';
    demoAddDocument({
      tenant_id: db.tenant_id,
      owner_type: uOwnerType,
      owner_id: uOwnerId,
      owner_name: resolvedName,
      doc_type: uDocType,
      file_name: uFileName.trim(),
      status: 'uploaded',
      uploaded_by: 'Current User'
    });
    setShowUpload(false);
    resetUploadForm();
    refresh();
  }

  function handleVerify(doc: DemoDocument) {
    demoVerifyDocument(doc.id, 'Admin');
    refresh();
  }

  function handleRejectConfirm() {
    if (!showReject) return;
    demoRejectDocument(showReject.id, 'Admin', rejectNotes || undefined);
    setShowReject(null);
    setRejectNotes('');
    refresh();
  }

  function handleDeleteConfirm() {
    if (!showDelete) return;
    demoDeleteDocument(showDelete.id);
    setShowDelete(null);
    refresh();
  }

  const stats = useMemo(() => {
    const total = docs.length;
    const uploaded = docs.filter((d) => d.status === 'uploaded').length;
    const verified = docs.filter((d) => d.status === 'verified').length;
    const rejected = docs.filter((d) => d.status === 'rejected').length;
    return { total, uploaded, verified, rejected };
  }, [docs]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Document Management</h1>
          <p className="mt-1 text-sm text-slate-400">
            Upload, verify and manage documents across all entities
          </p>
        </div>
        <button
          onClick={() => setShowUpload(true)}
          className="flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-primary/20 transition-all hover:bg-primary/90 hover:shadow-primary/30"
        >
          <IconPlus className="w-4 h-4 shrink-0" />
          Upload Document
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Total Documents"
          value={stats.total}
          icon={<IconFile className="w-5 h-5 text-slate-400" />}
          accent="from-slate-500/20 to-transparent"
          textColor="text-slate-100"
        />
        <StatCard
          label="Pending Review"
          value={stats.uploaded}
          icon={<IconClock className="w-5 h-5 text-yellow-400" />}
          accent="from-yellow-500/20 to-transparent"
          textColor="text-yellow-400"
          onClick={() => { setFilterStatus('uploaded'); setViewMode('flat'); }}
        />
        <StatCard
          label="Verified"
          value={stats.verified}
          icon={<IconCheckCircle className="w-5 h-5 text-emerald-400" />}
          accent="from-emerald-500/20 to-transparent"
          textColor="text-emerald-400"
          onClick={() => { setFilterStatus('verified'); setViewMode('flat'); }}
        />
        <StatCard
          label="Rejected"
          value={stats.rejected}
          icon={<IconXCircle className="w-5 h-5 text-red-400" />}
          accent="from-red-500/20 to-transparent"
          textColor="text-red-400"
          onClick={() => { setFilterStatus('rejected'); setViewMode('flat'); }}
        />
      </div>

      {/* Pending Review Quick Section */}
      {pendingDocs.length > 0 && (
        <div className="rounded-xl border border-yellow-500/20 bg-yellow-500/[.04] p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-yellow-300">
              <IconClock className="w-4 h-4" />
              Pending Review
              <span className="rounded-full bg-yellow-500/20 px-2 py-0.5 text-xs font-medium text-yellow-400">
                {stats.uploaded}
              </span>
            </h2>
            {stats.uploaded > 5 && (
              <button
                onClick={() => { setFilterStatus('uploaded'); setViewMode('flat'); }}
                className="text-xs font-medium text-yellow-400 hover:text-yellow-300 transition-colors"
              >
                View all &rarr;
              </button>
            )}
          </div>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {pendingDocs.map((doc) => (
              <div
                key={doc.id}
                className="flex items-start gap-3 rounded-lg border border-border/50 bg-surface/60 p-3 transition-colors hover:bg-surface"
              >
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-yellow-500/10 text-yellow-400">
                  <OwnerTypeIconComponent type={doc.owner_type} className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-100">{doc.file_name}</p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    {docTypeLabel[doc.doc_type] ?? doc.doc_type} &middot;{' '}
                    <OwnerLink doc={doc} />
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">{timeAgo(doc.uploaded_at)}</p>
                </div>
                <div className="flex shrink-0 gap-1">
                  <button
                    onClick={() => handleVerify(doc)}
                    className="rounded-md bg-emerald-500/10 px-2.5 py-1.5 text-xs font-medium text-emerald-400 ring-1 ring-emerald-500/20 transition-colors hover:bg-emerald-500/20"
                  >
                    Verify
                  </button>
                  <button
                    onClick={() => { setShowReject(doc); setRejectNotes(''); }}
                    className="rounded-md bg-red-500/10 px-2.5 py-1.5 text-xs font-medium text-red-400 ring-1 ring-red-500/20 transition-colors hover:bg-red-500/20"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <IconSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search files, owners, types..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-border bg-surface pl-9 pr-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
        <select
          value={filterOwnerType}
          onChange={(e) => setFilterOwnerType(e.target.value as DocOwnerType | '')}
          className="rounded-lg border border-border bg-surface px-3 py-2 text-sm text-slate-100"
        >
          <option value="">All owners</option>
          {ownerTypeOptions.map((t) => (
            <option key={t} value={t}>{ownerTypeLabels[t]}</option>
          ))}
        </select>
        <select
          value={filterDocType}
          onChange={(e) => setFilterDocType(e.target.value)}
          className="rounded-lg border border-border bg-surface px-3 py-2 text-sm text-slate-100"
        >
          <option value="">All doc types</option>
          {docTypeOptions.map((t) => (
            <option key={t} value={t}>{docTypeLabel[t] ?? t}</option>
          ))}
        </select>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value as DocStatus | '')}
          className="rounded-lg border border-border bg-surface px-3 py-2 text-sm text-slate-100"
        >
          <option value="">All statuses</option>
          <option value="uploaded">Pending</option>
          <option value="verified">Verified</option>
          <option value="rejected">Rejected</option>
        </select>

        <div className="ml-auto flex items-center rounded-lg border border-border bg-surface p-0.5">
          <button
            onClick={() => setViewMode('flat')}
            className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${viewMode === 'flat' ? 'bg-primary/15 text-primary' : 'text-slate-400 hover:text-slate-200'}`}
          >
            <IconList /> List
          </button>
          <button
            onClick={() => setViewMode('grouped')}
            className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${viewMode === 'grouped' ? 'bg-primary/15 text-primary' : 'text-slate-400 hover:text-slate-200'}`}
          >
            <IconGrid /> Grouped
          </button>
        </div>
      </div>

      {/* Results count */}
      <p className="text-xs text-slate-500">
        Showing {filtered.length} of {docs.length} document{docs.length !== 1 ? 's' : ''}
        {(filterOwnerType || filterDocType || filterStatus || search) && (
          <button
            onClick={() => { setSearch(''); setFilterOwnerType(''); setFilterDocType(''); setFilterStatus(''); }}
            className="ml-2 text-primary hover:underline"
          >
            Clear filters
          </button>
        )}
      </p>

      {/* Empty State */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-surface/40 py-16">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-800 text-slate-500">
            <IconFolderOpen className="w-10 h-10" />
          </div>
          <p className="text-sm font-medium text-slate-300">No documents found</p>
          <p className="mt-1 text-xs text-slate-500">
            {search || filterOwnerType || filterDocType || filterStatus
              ? 'Try adjusting your filters'
              : 'Upload your first document to get started'}
          </p>
          {!search && !filterOwnerType && !filterDocType && !filterStatus && (
            <button
              onClick={() => setShowUpload(true)}
              className="mt-4 flex items-center gap-2 rounded-lg bg-primary/10 px-4 py-2 text-sm font-medium text-primary ring-1 ring-primary/20 hover:bg-primary/20 transition-colors"
            >
              <IconUpload className="w-4 h-4" />
              Upload Document
            </button>
          )}
        </div>
      ) : viewMode === 'flat' ? (
        /* ───── Flat Table View ───── */
        <div className="overflow-x-auto rounded-xl border border-border bg-surface">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-surface/80 text-slate-400">
                <th className="px-4 py-3 font-medium">Document</th>
                <th className="px-4 py-3 font-medium">Owner</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Uploaded</th>
                <th className="px-4 py-3 font-medium">Reviewed</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((doc) => (
                <tr key={doc.id} className="border-b border-border/30 transition-colors hover:bg-white/[.02]">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <DocTypeIcon docType={doc.doc_type} />
                      <div className="min-w-0">
                        <p className="truncate font-medium text-slate-100">{doc.file_name}</p>
                        <p className="text-xs text-slate-500">{docTypeLabel[doc.doc_type] ?? doc.doc_type}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-slate-800 text-slate-400">
                        <OwnerTypeIconComponent type={doc.owner_type} className="w-3.5 h-3.5" />
                      </div>
                      <div className="min-w-0">
                        <OwnerLink doc={doc} className="block truncate text-sm font-medium" />
                        <span className="text-[11px] capitalize text-slate-500">{doc.owner_type}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${statusBadge[doc.status]}`}>
                      <StatusIconSmall status={doc.status} />
                      {statusLabels[doc.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-xs text-slate-300">{timeAgo(doc.uploaded_at)}</p>
                    <p className="text-[11px] text-slate-500">by {doc.uploaded_by}</p>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-400">
                    {doc.verified_by ? (
                      <>
                        <p>{doc.verified_by}</p>
                        <p className="text-[11px] text-slate-500">
                          {doc.verified_at ? timeAgo(doc.verified_at) : ''}
                        </p>
                      </>
                    ) : (
                      <span className="text-slate-600">&mdash;</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <ActionButtons
                      doc={doc}
                      onVerify={handleVerify}
                      onReject={(d) => { setShowReject(d); setRejectNotes(''); }}
                      onDelete={(d) => setShowDelete(d)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        /* ───── Grouped View ───── */
        <div className="space-y-4">
          {grouped.map((group) => {
            const link = getOwnerLink({ owner_type: group.ownerType, owner_id: group.ownerId } as DemoDocument);
            const verified = group.docs.filter((d) => d.status === 'verified').length;
            const total = group.docs.length;
            const pct = total > 0 ? Math.round((verified / total) * 100) : 0;

            return (
              <div key={`${group.ownerType}::${group.ownerId}`} className="rounded-xl border border-border bg-surface overflow-hidden">
                <div className="flex items-center gap-3 border-b border-border/50 bg-surface/80 px-5 py-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-800 text-slate-300">
                    <OwnerTypeIconComponent type={group.ownerType} className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    {link ? (
                      <Link to={link} className="font-semibold text-slate-100 hover:text-primary transition-colors">
                        {group.ownerName}
                      </Link>
                    ) : (
                      <span className="font-semibold text-slate-100">{group.ownerName}</span>
                    )}
                    <span className="ml-2 text-xs capitalize text-slate-500">{group.ownerType}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="hidden items-center gap-2 sm:flex">
                      <div className="h-1.5 w-20 overflow-hidden rounded-full bg-slate-800">
                        <div
                          className="h-full rounded-full bg-emerald-500 transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="text-xs text-slate-400">{verified}/{total}</span>
                    </div>
                    <span className="rounded-full bg-slate-800 px-2 py-0.5 text-xs text-slate-300">
                      {total} doc{total !== 1 ? 's' : ''}
                    </span>
                  </div>
                </div>
                <div className="divide-y divide-border/20">
                  {group.docs.map((doc) => (
                    <div key={doc.id} className="flex items-center gap-4 px-5 py-3 transition-colors hover:bg-white/[.02]">
                      <DocTypeIcon docType={doc.doc_type} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-slate-100">{doc.file_name}</p>
                        <p className="text-xs text-slate-500">
                          {docTypeLabel[doc.doc_type] ?? doc.doc_type} &middot; {timeAgo(doc.uploaded_at)}
                        </p>
                      </div>
                      <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${statusBadge[doc.status]}`}>
                        <StatusIconSmall status={doc.status} />
                        {statusLabels[doc.status]}
                      </span>
                      <ActionButtons
                        doc={doc}
                        onVerify={handleVerify}
                        onReject={(d) => { setShowReject(d); setRejectNotes(''); }}
                        onDelete={(d) => setShowDelete(d)}
                      />
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ───── Upload Modal ───── */}
      <Modal open={showUpload} title="Upload Document" onClose={() => setShowUpload(false)}>
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-400">Owner Type</label>
            <select
              value={uOwnerType}
              onChange={(e) => {
                setUOwnerType(e.target.value as DocOwnerType);
                setUOwnerId('');
                setUOwnerName('');
              }}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-slate-100"
            >
              {ownerTypeOptions.map((t) => (
                <option key={t} value={t}>{ownerTypeLabels[t]}</option>
              ))}
            </select>
          </div>

          {ownerOptions[uOwnerType]?.length > 0 ? (
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-400">Select Owner</label>
              <select
                value={uOwnerId}
                onChange={(e) => {
                  setUOwnerId(e.target.value);
                  const match = ownerOptions[uOwnerType]?.find((o) => o.id === e.target.value);
                  if (match) setUOwnerName(match.name);
                }}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-slate-100"
              >
                <option value="">Choose...</option>
                {ownerOptions[uOwnerType]?.map((o) => (
                  <option key={o.id} value={o.id}>{o.name}</option>
                ))}
              </select>
            </div>
          ) : (
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-400">Owner Name</label>
              <input
                value={uOwnerName}
                onChange={(e) => setUOwnerName(e.target.value)}
                placeholder="e.g. Youth Dev 2025"
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-slate-100"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-400">Document Type</label>
            <select
              value={uDocType}
              onChange={(e) => setUDocType(e.target.value)}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-slate-100"
            >
              {docTypeOptions.map((t) => (
                <option key={t} value={t}>{docTypeLabel[t] ?? t}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-400">File Name</label>
            <input
              value={uFileName}
              onChange={(e) => setUFileName(e.target.value)}
              placeholder="document.pdf"
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-slate-100"
            />
            <p className="mt-1.5 text-xs text-slate-500">
              Demo mode &mdash; type a filename. Real uploads will use Supabase Storage.
            </p>
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <button
            onClick={() => setShowUpload(false)}
            className="rounded-lg border border-border px-4 py-2 text-sm text-slate-300 hover:bg-white/5 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleUpload}
            disabled={!uFileName.trim()}
            className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-primary/20 hover:bg-primary/90 disabled:opacity-40 transition-all"
          >
            <IconUpload className="w-4 h-4" />
            Upload
          </button>
        </div>
      </Modal>

      {/* ───── Reject Modal ───── */}
      <Modal open={!!showReject} title="Reject Document" onClose={() => setShowReject(null)}>
        <p className="text-sm text-slate-300">
          Rejecting <span className="font-medium text-slate-100">{showReject?.file_name}</span> for{' '}
          <span className="font-medium text-slate-100">{showReject?.owner_name}</span>.
        </p>
        <div className="mt-4">
          <label className="mb-1 block text-xs font-medium text-slate-400">Reason (optional)</label>
          <textarea
            value={rejectNotes}
            onChange={(e) => setRejectNotes(e.target.value)}
            rows={3}
            placeholder="Illegible scan, expired document, etc."
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-slate-100"
          />
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <button
            onClick={() => setShowReject(null)}
            className="rounded-lg border border-border px-4 py-2 text-sm text-slate-300 hover:bg-white/5 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleRejectConfirm}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 transition-colors"
          >
            Reject
          </button>
        </div>
      </Modal>

      {/* ───── Delete Confirm ───── */}
      <Modal open={!!showDelete} title="Delete Document" onClose={() => setShowDelete(null)}>
        <p className="text-sm text-slate-300">
          Permanently delete{' '}
          <span className="font-medium text-slate-100">{showDelete?.file_name}</span>?
          This cannot be undone.
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <button
            onClick={() => setShowDelete(null)}
            className="rounded-lg border border-border px-4 py-2 text-sm text-slate-300 hover:bg-white/5 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleDeleteConfirm}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 transition-colors"
          >
            Delete
          </button>
        </div>
      </Modal>
    </div>
  );
}

/* ─── Helper Components ─── */

function OwnerLink({ doc, className = '' }: { doc: DemoDocument; className?: string }) {
  const link = getOwnerLink(doc);
  if (link) {
    return (
      <Link to={link} className={`text-slate-200 hover:text-primary transition-colors ${className}`}>
        {doc.owner_name}
      </Link>
    );
  }
  return <span className={`text-slate-300 ${className}`}>{doc.owner_name}</span>;
}

function DocTypeIcon({ docType }: { docType: string }) {
  const iconMap: Record<string, { bg: string; label: string }> = {
    id_copy: { bg: 'bg-blue-500/10 text-blue-400', label: 'ID' },
    cv: { bg: 'bg-violet-500/10 text-violet-400', label: 'CV' },
    proof_of_address: { bg: 'bg-cyan-500/10 text-cyan-400', label: 'PoA' },
    bank_confirmation: { bg: 'bg-green-500/10 text-green-400', label: 'BNK' },
    bbee_certificate: { bg: 'bg-amber-500/10 text-amber-400', label: 'BEE' },
    contract_pdf: { bg: 'bg-indigo-500/10 text-indigo-400', label: 'CTR' },
    invoice_pdf: { bg: 'bg-pink-500/10 text-pink-400', label: 'INV' },
    proof_of_payment: { bg: 'bg-emerald-500/10 text-emerald-400', label: 'PoP' },
    attendance_register: { bg: 'bg-teal-500/10 text-teal-400', label: 'ATT' },
    certificate: { bg: 'bg-yellow-500/10 text-yellow-400', label: 'CRT' },
    seta_report: { bg: 'bg-orange-500/10 text-orange-400', label: 'SETA' }
  };
  const cfg = iconMap[docType] ?? { bg: 'bg-slate-500/10 text-slate-400', label: 'DOC' };
  return (
    <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[10px] font-bold tracking-wider ${cfg.bg}`}>
      {cfg.label}
    </div>
  );
}

function ActionButtons({
  doc, onVerify, onReject, onDelete
}: {
  doc: DemoDocument;
  onVerify: (d: DemoDocument) => void;
  onReject: (d: DemoDocument) => void;
  onDelete: (d: DemoDocument) => void;
}) {
  return (
    <div className="flex items-center gap-1">
      {doc.status === 'uploaded' && (
        <>
          <button
            onClick={() => onVerify(doc)}
            className="rounded-md bg-emerald-500/10 px-2.5 py-1.5 text-xs font-medium text-emerald-400 ring-1 ring-emerald-500/20 transition-colors hover:bg-emerald-500/20"
          >
            Verify
          </button>
          <button
            onClick={() => onReject(doc)}
            className="rounded-md bg-red-500/10 px-2.5 py-1.5 text-xs font-medium text-red-400 ring-1 ring-red-500/20 transition-colors hover:bg-red-500/20"
          >
            Reject
          </button>
        </>
      )}
      {doc.status === 'rejected' && (
        <button
          onClick={() => onVerify(doc)}
          className="rounded-md bg-emerald-500/10 px-2.5 py-1.5 text-xs font-medium text-emerald-400 ring-1 ring-emerald-500/20 transition-colors hover:bg-emerald-500/20"
        >
          Re-verify
        </button>
      )}
      <button
        onClick={() => onDelete(doc)}
        className="rounded-md px-2 py-1.5 text-xs text-slate-500 transition-colors hover:bg-red-500/10 hover:text-red-400"
        title="Delete"
      >
        <IconTrash />
      </button>
    </div>
  );
}

function StatCard({
  label, value, icon, accent, textColor, onClick
}: {
  label: string;
  value: number;
  icon: ReactNode;
  accent: string;
  textColor: string;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`relative overflow-hidden rounded-xl border border-border bg-surface p-4 text-left transition-all hover:border-slate-600 hover:shadow-lg ${onClick ? 'cursor-pointer' : 'cursor-default'}`}
    >
      <div className={`absolute inset-0 bg-gradient-to-br ${accent} pointer-events-none`} />
      <div className="relative flex items-center justify-between">
        <div>
          <p className="text-xs text-slate-400">{label}</p>
          <p className={`mt-1 text-2xl font-bold ${textColor}`}>{value}</p>
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface/80 ring-1 ring-border">
          {icon}
        </div>
      </div>
    </button>
  );
}

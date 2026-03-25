import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  AttendanceSession,
  LearnerStatus,
  demoAddAttendanceSession,
  demoChangeLearnerStatus,
  demoDeleteAttendanceSession,
  demoGet,
  demoSeedIfEmpty,
  demoSetLearnerDocumentStatus,
  demoUpdateLearner
} from '../lib/demoStore';
import { Modal } from '../components/ui/Modal';
import { IconArrowLeft, IconArrowRight } from '../components/ui/Icons';

type Tab = 'profile' | 'documents' | 'attendance' | 'history' | 'compliance';

function titleCaseStatus(s: string) {
  return s
    .split('_')
    .map((p) => p.slice(0, 1).toUpperCase() + p.slice(1))
    .join(' ');
}

export function LearnerDetailsPage() {
  demoSeedIfEmpty();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const db = demoGet();

  const learner = db.learners.find((l) => l.id === id);
  const sessions = db.attendance_sessions
    .filter((s) => s.learner_id === id)
    .slice()
    .sort((a, b) => (a.session_date < b.session_date ? 1 : -1));
  const history = db.learner_status_events
    .filter((e) => e.learner_id === id)
    .slice()
    .sort((a, b) => (a.changed_at < b.changed_at ? 1 : -1));

  const [tab, setTab] = useState<Tab>('profile');

  const [statusModal, setStatusModal] = useState<{ to: LearnerStatus } | null>(null);
  const [statusReason, setStatusReason] = useState('');
  const [override, setOverride] = useState(false);

  const [attDate, setAttDate] = useState(new Date().toISOString().slice(0, 10));
  const [attPresent, setAttPresent] = useState(true);

  const required = learner?.onboarding_checklist;
  const docs = learner?.document_verification;

  const compliance = useMemo(() => {
    if (!learner) return { missingRequired: true, requiredVerified: 0, requiredTotal: 0 };
    const reqs: Array<[boolean, keyof NonNullable<typeof learner.document_verification>]> = [
      [learner.onboarding_checklist.id_copy_required, 'id_copy'],
      [learner.onboarding_checklist.cv_required, 'cv'],
      [learner.onboarding_checklist.proof_of_address_required, 'proof_of_address'],
      [learner.onboarding_checklist.bank_confirmation_required, 'bank_confirmation']
    ];
    const requiredTotal = reqs.filter(([r]) => r).length;
    const requiredVerified = reqs.filter(([r, k]) => r && learner.document_verification[k] === 'verified').length;
    return {
      requiredTotal,
      requiredVerified,
      missingRequired: requiredVerified < requiredTotal
    };
  }, [learner]);

  const attendanceRate = useMemo(() => {
    if (!learner) return null;
    if (sessions.length === 0) return learner.attendance_rate ?? null;
    const presentCount = sessions.filter((s) => s.present).length;
    return Math.round((presentCount / sessions.length) * 100);
  }, [learner, sessions]);

  const certificateReady = useMemo(() => {
    if (!learner) return false;
    const attendanceOk = (attendanceRate ?? 0) >= 80;
    const docsOk = !compliance.missingRequired;
    return learner.status === 'completed' && attendanceOk && docsOk;
  }, [attendanceRate, compliance.missingRequired, learner]);

  if (!learner) {
    return (
      <div className="space-y-4">
        <button
          className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white"
          onClick={() => navigate('/learners')}
        >
          <IconArrowLeft className="w-4 h-4" /> Back to learners
        </button>
        <p className="text-sm text-slate-300">Learner not found.</p>
      </div>
    );
  }

  function requestStatus(to: LearnerStatus) {
    setStatusReason('');
    setOverride(false);
    setStatusModal({ to });
  }

  function confirmStatus() {
    if (!statusModal) return;
    if (!statusReason.trim()) {
      alert('Please provide a reason (required).');
      return;
    }
    try {
      demoChangeLearnerStatus({
        learner_id: learner.id,
        to_status: statusModal.to,
        reason: statusReason.trim(),
        allow_override: override
      });
      setStatusModal(null);
      window.location.reload();
    } catch (e) {
      alert((e as Error).message);
    }
  }

  function setDoc(k: keyof typeof learner.document_verification, v: any) {
    demoSetLearnerDocumentStatus({ learner_id: learner.id, doc: k, status: v });
    window.location.reload();
  }

  function addSession() {
    demoAddAttendanceSession({
      tenant_id: learner.tenant_id,
      learner_id: learner.id,
      cohort: learner.cohort,
      session_date: attDate,
      present: attPresent
    });
    window.location.reload();
  }

  function lockToggle() {
    demoUpdateLearner(learner.id, { status_locked: !learner.status_locked });
    window.location.reload();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <button
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white mb-1"
            onClick={() => navigate('/learners')}
          >
            <IconArrowLeft className="w-4 h-4" /> Back to learners
          </button>
          <h1 className="text-2xl font-semibold tracking-tight">
            {learner.first_name} {learner.last_name}
          </h1>
          <p className="text-sm text-slate-400">
            {learner.cohort} · <span className="text-slate-200">{titleCaseStatus(learner.status)}</span>
            {learner.status_locked ? (
              <span className="ml-2 text-xs text-amber-300">Locked</span>
            ) : null}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            className="px-3 py-1.5 rounded-md bg-background border border-border text-sm hover:bg-slate-800/60"
            onClick={lockToggle}
            title="Demo control: lock/unlock status edits"
          >
            {learner.status_locked ? 'Unlock' : 'Lock'}
          </button>
          <button
            className="px-3 py-1.5 rounded-md bg-primary text-white text-sm hover:bg-primary/90"
            onClick={() => requestStatus(learner.status === 'active' ? 'completed' : 'active')}
          >
            Change status
          </button>
        </div>
      </div>

      <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs uppercase text-slate-400">Attendance</p>
          <p className="mt-2 text-2xl font-semibold">{attendanceRate != null ? `${attendanceRate}%` : '—'}</p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs uppercase text-slate-400">Docs verified</p>
          <p className="mt-2 text-2xl font-semibold">
            {compliance.requiredVerified}/{compliance.requiredTotal || 0}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs uppercase text-slate-400">Retention expires</p>
          <p className="mt-2 text-sm text-slate-200">
            {learner.retention_expires_at ? learner.retention_expires_at.slice(0, 10) : '—'}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-xs uppercase text-slate-400">Certificate</p>
          <p className="mt-2 text-sm">
            {certificateReady ? (
              <span className="text-emerald-300">Ready</span>
            ) : (
              <span className="text-slate-400">Not ready</span>
            )}
          </p>
        </div>
      </section>

      <div className="flex gap-3 border-b border-border text-xs">
        {[
          { id: 'profile', label: 'Profile' },
          { id: 'documents', label: 'Documents' },
          { id: 'attendance', label: 'Attendance' },
          { id: 'history', label: 'History' },
          { id: 'compliance', label: 'Compliance' }
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id as Tab)}
            className={`px-3 pb-2 border-b-2 -mb-px ${
              tab === t.id
                ? 'border-primary text-primary'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'profile' && (
        <div className="rounded-xl border border-border bg-surface p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-xs uppercase text-slate-400">Email</p>
              <p className="text-slate-200">{learner.email ?? '—'}</p>
            </div>
            <div>
              <p className="text-xs uppercase text-slate-400">Phone</p>
              <p className="text-slate-200">{learner.phone ?? '—'}</p>
            </div>
            <div>
              <p className="text-xs uppercase text-slate-400">National ID</p>
              <p className="text-slate-200">{learner.national_id ?? '—'}</p>
            </div>
            <div>
              <p className="text-xs uppercase text-slate-400">Created</p>
              <p className="text-slate-200">{learner.created_at.slice(0, 10)}</p>
            </div>
          </div>
        </div>
      )}

      {tab === 'documents' && (
        <div className="rounded-xl border border-border bg-surface p-4 space-y-3">
          <p className="text-sm text-slate-300">
            Verification statuses (demo). Required docs must be <b>verified</b> before Active/Completed.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
            {(
              [
                ['id_copy', 'ID copy', required?.id_copy_required],
                ['cv', 'CV', required?.cv_required],
                ['proof_of_address', 'Proof of address', required?.proof_of_address_required],
                ['bank_confirmation', 'Bank confirmation', required?.bank_confirmation_required]
              ] as const
            ).map(([key, label, isReq]) => (
              <div key={key} className="rounded-lg border border-border bg-background/40 p-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-200">
                      {label} {isReq ? <span className="text-xs text-amber-300">(required)</span> : null}
                    </p>
                    <p className="text-xs text-slate-400">Status: {docs?.[key] ?? 'missing'}</p>
                  </div>
                  <select
                    className="px-2 py-1 rounded-md bg-background border border-border text-xs"
                    value={(docs?.[key] ?? 'missing') as any}
                    onChange={(e) => setDoc(key, e.target.value)}
                  >
                    <option value="missing">missing</option>
                    <option value="uploaded">uploaded</option>
                    <option value="verified">verified</option>
                    <option value="rejected">rejected</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'attendance' && (
        <div className="rounded-xl border border-border bg-surface p-4 space-y-4">
          <div className="flex flex-wrap items-end gap-2">
            <div>
              <label className="block text-xs text-slate-400 mb-1">Session date</label>
              <input
                type="date"
                className="px-3 py-2 rounded-md bg-background border border-border text-sm"
                value={attDate}
                onChange={(e) => setAttDate(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2 text-sm text-slate-200 mb-1">
              <input
                type="checkbox"
                checked={attPresent}
                onChange={(e) => setAttPresent(e.target.checked)}
              />
              Present
            </div>
            <button
              className="px-3 py-2 rounded-md bg-primary text-white text-sm hover:bg-primary/90"
              onClick={addSession}
            >
              Add session
            </button>
          </div>

          <div className="rounded-lg border border-border bg-background/40 p-3 overflow-x-auto">
            {sessions.length === 0 ? (
              <p className="text-sm text-slate-400">No attendance sessions recorded yet.</p>
            ) : (
              <table className="w-full text-sm">
                <thead className="text-xs uppercase text-slate-400 border-b border-border">
                  <tr>
                    <th className="py-2 text-left font-medium">Date</th>
                    <th className="py-2 text-left font-medium">Present</th>
                    <th className="py-2 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {sessions.map((s: AttendanceSession) => (
                    <tr key={s.id} className="border-b border-slate-800/60 last:border-0">
                      <td className="py-2">{s.session_date}</td>
                      <td className="py-2 text-slate-300">{s.present ? 'Yes' : 'No'}</td>
                      <td className="py-2 text-right">
                        <button
                          className="px-2 py-1 rounded-md bg-background border border-border text-xs text-red-300 hover:bg-red-500/10 hover:border-red-500/40"
                          onClick={() => {
                            demoDeleteAttendanceSession(s.id);
                            window.location.reload();
                          }}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {tab === 'history' && (
        <div className="rounded-xl border border-border bg-surface p-4">
          {history.length === 0 ? (
            <p className="text-sm text-slate-400">No status history yet.</p>
          ) : (
            <table className="w-full text-sm">
              <thead className="text-xs uppercase text-slate-400 border-b border-border">
                <tr>
                  <th className="py-2 text-left font-medium">When</th>
                  <th className="py-2 text-left font-medium">From</th>
                  <th className="py-2 text-left font-medium">To</th>
                  <th className="py-2 text-left font-medium">Reason</th>
                </tr>
              </thead>
              <tbody>
                {history.map((e) => (
                  <tr key={e.id} className="border-b border-slate-800/60 last:border-0">
                    <td className="py-2 text-slate-300">{e.changed_at.slice(0, 19).replace('T', ' ')}</td>
                    <td className="py-2 text-slate-300">{e.from_status ? titleCaseStatus(e.from_status) : '-'}</td>
                    <td className="py-2 text-slate-200">{titleCaseStatus(e.to_status)}</td>
                    <td className="py-2 text-slate-400">{e.reason ?? '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {tab === 'compliance' && (
        <div className="rounded-xl border border-border bg-surface p-4 space-y-3">
          <p className="text-sm text-slate-300">
            Demo compliance rules:
          </p>
          <ul className="text-sm text-slate-300 list-disc pl-5 space-y-1">
            <li>Cannot set status to <b>Active</b> or <b>Completed</b> until required docs are verified.</li>
            <li>Cannot set status to <b>Completed</b> unless attendance is at least <b>80%</b>.</li>
            <li>When status becomes <b>Completed</b>, the record becomes <b>locked</b> (override allowed).</li>
            <li>Retention expiry is set to <b>5 years</b> after completion.</li>
          </ul>
          <div className="rounded-lg border border-border bg-background/40 p-3">
            <p className="text-xs uppercase text-slate-400">Current status</p>
            <p className="mt-1 text-sm text-slate-200">
              {titleCaseStatus(learner.status)} {learner.status_locked ? '(locked)' : '(editable)'}
            </p>
          </div>
        </div>
      )}

      <Modal
        open={!!statusModal}
        title="Change learner status"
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
              onClick={confirmStatus}
            >
              Confirm
            </button>
          </div>
        }
      >
        <p className="text-sm text-slate-300 mb-3 flex items-center gap-1.5">
          {titleCaseStatus(learner.status)} <IconArrowRight className="w-3 h-3 inline" /> {statusModal ? titleCaseStatus(statusModal.to) : ''}
        </p>
        <label className="block text-xs text-slate-400 mb-1">Reason (required)</label>
        <input
          className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
          value={statusReason}
          onChange={(e) => setStatusReason(e.target.value)}
          placeholder="e.g. All docs verified, attendance confirmed"
        />
        {learner.status_locked ? (
          <div className="mt-3 flex items-center gap-2 text-xs text-slate-300">
            <input type="checkbox" checked={override} onChange={(e) => setOverride(e.target.checked)} />
            Override lock (admin action)
          </div>
        ) : null}
      </Modal>
    </div>
  );
}


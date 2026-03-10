import { FormEvent, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ApplicantStatus, demoAddApplicant, demoGet, demoSeedIfEmpty } from '../lib/demoStore';

export function ApplyPage() {
  demoSeedIfEmpty();
  const { cohort } = useParams<{ cohort: string }>();
  const navigate = useNavigate();
  const db = demoGet();

  const cohortName = useMemo(() => {
    const raw = cohort ?? '';
    return decodeURIComponent(raw).trim() || 'General';
  }, [cohort]);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [nationalId, setNationalId] = useState('');
  const [company, setCompany] = useState('');

  const [submitted, setSubmitted] = useState(false);

  function submit(e: FormEvent) {
    e.preventDefault();
    demoAddApplicant({
      tenant_id: db.tenant_id,
      first_name: firstName.trim() || 'New',
      last_name: lastName.trim() || 'Applicant',
      email: email.trim() || undefined,
      phone: phone.trim() || undefined,
      national_id: nationalId.trim() || undefined,
      cohort: cohortName,
      company: company.trim() || undefined,
      source: 'public_link',
      status: 'received' as ApplicantStatus,
      documents: { cv: false, id_copy: false, proof_of_address: false }
    });
    setSubmitted(true);
  }

  return (
    <div className="min-h-screen bg-background text-slate-100 flex items-center justify-center p-6">
      <div className="w-full max-w-xl rounded-xl border border-border bg-surface p-6 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-xl font-semibold tracking-tight">Application form</h1>
            <p className="text-sm text-slate-400">
              Cohort: <span className="text-slate-200">{cohortName}</span>
            </p>
          </div>
          <button
            className="text-xs text-slate-400 hover:text-white"
            onClick={() => navigate('/recruitment/applicants')}
          >
            Admin view →
          </button>
        </div>

        {submitted ? (
          <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-4">
            <p className="text-sm text-emerald-200">Application submitted successfully.</p>
            <p className="text-xs text-slate-300 mt-1">
              For the demo, your application is now visible in Recruitment → Applicants.
            </p>
          </div>
        ) : (
          <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-slate-400 mb-1">First name</label>
              <input
                className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Last name</label>
              <input
                className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Email</label>
              <input
                type="email"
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
              <label className="block text-xs text-slate-400 mb-1">National ID (optional)</label>
              <input
                className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
                value={nationalId}
                onChange={(e) => setNationalId(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Company (optional)</label>
              <input
                className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
              />
            </div>
            <div className="md:col-span-2 mt-2">
              <button
                type="submit"
                className="w-full px-3 py-2 rounded-md bg-primary text-white text-sm hover:bg-primary/90"
              >
                Submit application
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}


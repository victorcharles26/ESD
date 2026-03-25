export type ApplicantStatus =
  | 'received'
  | 'screened'
  | 'interview'
  | 'selected'
  | 'rejected'
  | 'waitlisted';

export type LearnerStatus =
  | 'enrolled'
  | 'onboarding_pending'
  | 'active'
  | 'completed'
  | 'terminated'
  | 'archived';

export type InvoiceStatus = 'draft' | 'sent' | 'part_paid' | 'paid' | 'cancelled' | 'overdue';

export type Applicant = {
  id: string;
  tenant_id: string;
  first_name: string;
  last_name: string;
  email?: string;
  phone?: string;
  national_id?: string;
  cohort: string;
  company?: string; // optional client name for demo
  status: ApplicantStatus;
  source?: string;
  interview_score?: number; // 0-100
  interview_notes?: string;
  documents: {
    cv?: boolean;
    id_copy?: boolean;
    proof_of_address?: boolean;
  };
  applied_at: string; // ISO
};

export type ApplicantStatusEvent = {
  id: string;
  tenant_id: string;
  applicant_id: string;
  from_status?: ApplicantStatus;
  to_status: ApplicantStatus;
  reason?: string;
  changed_at: string; // ISO
};

export type Learner = {
  id: string;
  tenant_id: string;
  first_name: string;
  last_name: string;
  email?: string;
  phone?: string;
  national_id?: string;
  cohort: string;
  status: LearnerStatus;
  // derived from attendance sessions when present (still kept for quick list display)
  attendance_rate?: number; // 0-100
  onboarding_checklist: {
    id_copy_required: boolean;
    cv_required: boolean;
    proof_of_address_required: boolean;
    bank_confirmation_required: boolean;
  };
  document_verification: {
    id_copy?: 'missing' | 'uploaded' | 'verified' | 'rejected';
    cv?: 'missing' | 'uploaded' | 'verified' | 'rejected';
    proof_of_address?: 'missing' | 'uploaded' | 'verified' | 'rejected';
    bank_confirmation?: 'missing' | 'uploaded' | 'verified' | 'rejected';
  };
  onboarding_complete: boolean;
  completed_at?: string; // ISO
  terminated_at?: string; // ISO
  retention_expires_at?: string; // ISO
  status_locked: boolean;
  created_at: string; // ISO
};

export type LearnerStatusEvent = {
  id: string;
  tenant_id: string;
  learner_id: string;
  from_status?: LearnerStatus;
  to_status: LearnerStatus;
  reason?: string;
  changed_at: string; // ISO
};

export type AttendanceSession = {
  id: string;
  tenant_id: string;
  learner_id: string;
  cohort: string;
  session_date: string; // YYYY-MM-DD
  present: boolean;
  created_at: string; // ISO
};

export type CompanyStatus = 'active' | 'prospect' | 'inactive';

export type Company = {
  id: string;
  tenant_id: string;
  name: string;
  industry?: string;
  status: CompanyStatus;
  cohorts: number;
  learners: number;
  created_at: string; // ISO
};

export type Contact = {
  id: string;
  tenant_id: string;
  company_id: string;
  first_name: string;
  last_name: string;
  email?: string;
  phone?: string;
  role?: string;
  is_decision_maker: boolean;
  created_at: string; // ISO
};

export type OpportunityStage =
  | 'lead'
  | 'qualified'
  | 'proposal'
  | 'negotiation'
  | 'won'
  | 'lost';

export type Opportunity = {
  id: string;
  tenant_id: string;
  company_id: string;
  name: string;
  amount: number;
  probability: number; // 0-100
  stage: OpportunityStage;
  expected_close_date?: string; // YYYY-MM-DD
  created_at: string; // ISO
};

export type ContractStatus = 'draft' | 'active' | 'expired' | 'terminated';

export type Contract = {
  id: string;
  tenant_id: string;
  company_id: string;
  opportunity_id?: string;
  contract_number: string;
  name: string;
  value: number;
  start_date: string; // YYYY-MM-DD
  end_date?: string; // YYYY-MM-DD
  status: ContractStatus;
  created_at: string; // ISO
};

export type Invoice = {
  id: string;
  tenant_id: string;
  invoice_number: string;
  company: string;
  issue_date: string; // YYYY-MM-DD
  due_date: string; // YYYY-MM-DD
  status: InvoiceStatus;
  subtotal: number;
  vat: number;
  total: number;
  line_items?: Array<{
    id: string;
    description: string;
    quantity: number;
    unit_price: number;
    amount: number;
  }>;
  created_at: string; // ISO
};

export type PaymentMethod = 'bank_transfer' | 'cheque' | 'cash' | 'other';

export type Payment = {
  id: string;
  tenant_id: string;
  invoice_id: string;
  invoice_number: string;
  company: string;
  amount: number;
  payment_method: PaymentMethod;
  payment_date: string; // YYYY-MM-DD
  reference?: string; // bank ref, cheque number, etc.
  proof_of_payment?: boolean; // file uploaded indicator
  notes?: string;
  created_at: string; // ISO
};

export type ExpenseCategory =
  | 'travel'
  | 'meals'
  | 'office'
  | 'contracts'
  | 'utilities'
  | 'supplies'
  | 'other';

export type Expense = {
  id: string;
  tenant_id: string;
  category: ExpenseCategory;
  description: string;
  amount: number;
  expense_date: string; // YYYY-MM-DD
  receipt_uploaded?: boolean; // file uploaded indicator
  notes?: string;
  created_at: string; // ISO
};

export type DocOwnerType =
  | 'learner'
  | 'applicant'
  | 'company'
  | 'contract'
  | 'invoice'
  | 'cohort'
  | 'other';

export type DocStatus = 'uploaded' | 'verified' | 'rejected';

export type DemoDocument = {
  id: string;
  tenant_id: string;
  owner_type: DocOwnerType;
  owner_id: string;
  owner_name: string;
  doc_type: string;
  file_name: string;
  status: DocStatus;
  uploaded_at: string;
  uploaded_by: string;
  verified_at?: string;
  verified_by?: string;
  notes?: string;
};

type DemoDb = {
  version: 1;
  tenant_id: string;
  applicants: Applicant[];
  applicant_status_events: ApplicantStatusEvent[];
  learners: Learner[];
  learner_status_events: LearnerStatusEvent[];
  attendance_sessions: AttendanceSession[];
  companies: Company[];
  contacts: Contact[];
  opportunities: Opportunity[];
  contracts: Contract[];
  invoices: Invoice[];
  payments: Payment[];
  expenses: Expense[];
  documents: DemoDocument[];
};

const STORAGE_KEY = 'esdops.demo.v1';

function nowIso() {
  return new Date().toISOString();
}

function makeId(prefix: string) {
  // deterministic enough for demo purposes
  return `${prefix}_${Math.random().toString(16).slice(2)}_${Date.now()}`;
}

function safeParse(json: string): unknown {
  try {
    return JSON.parse(json);
  } catch {
    return null;
  }
}

function defaultDb(): DemoDb {
  const tenant_id = 'demo-tenant';
  return {
    version: 1,
    tenant_id,
    applicants: [
      {
        id: makeId('app'),
        tenant_id,
        first_name: 'Thandi',
        last_name: 'Nkosi',
        email: 'thandi@example.com',
        phone: '0710000000',
        national_id: '9001015009087',
        cohort: 'Youth Dev 2025',
        company: 'Ubuntu Bank',
        status: 'interview',
        source: 'online_form',
        interview_score: 78,
        interview_notes: 'Strong communication. Needs support with Excel.',
        documents: { cv: true, id_copy: true, proof_of_address: false },
        applied_at: nowIso()
      },
      {
        id: makeId('app'),
        tenant_id,
        first_name: 'Sipho',
        last_name: 'Dlamini',
        email: 'sipho@example.com',
        phone: '0720000000',
        national_id: '9202026009081',
        cohort: 'ICT Skills 2025',
        company: 'Mzanzi Telecom',
        status: 'screened',
        source: 'referral',
        interview_score: undefined,
        interview_notes: undefined,
        documents: { cv: true, id_copy: false, proof_of_address: false },
        applied_at: nowIso()
      }
    ],
    applicant_status_events: [],
    learners: [
      {
        id: makeId('lrn'),
        tenant_id,
        first_name: 'Ayanda',
        last_name: 'Mokoena',
        email: 'ayanda@example.com',
        national_id: '9503036009082',
        cohort: 'Digital Skills 2024',
        status: 'completed',
        attendance_rate: 88,
        onboarding_checklist: {
          id_copy_required: true,
          cv_required: true,
          proof_of_address_required: true,
          bank_confirmation_required: false
        },
        document_verification: {
          id_copy: 'verified',
          cv: 'verified',
          proof_of_address: 'verified',
          bank_confirmation: 'missing'
        },
        onboarding_complete: true,
        completed_at: '2024-11-30T00:00:00.000Z',
        terminated_at: undefined,
        retention_expires_at: '2029-11-30T00:00:00.000Z',
        status_locked: true,
        created_at: nowIso()
      },
      {
        id: makeId('lrn'),
        tenant_id,
        first_name: 'Sanele',
        last_name: 'Khumalo',
        national_id: '9901015009086',
        cohort: 'Youth Dev 2025',
        status: 'active',
        attendance_rate: 92,
        onboarding_checklist: {
          id_copy_required: true,
          cv_required: true,
          proof_of_address_required: true,
          bank_confirmation_required: true
        },
        document_verification: {
          id_copy: 'verified',
          cv: 'verified',
          proof_of_address: 'uploaded',
          bank_confirmation: 'missing'
        },
        onboarding_complete: false,
        completed_at: undefined,
        terminated_at: undefined,
        retention_expires_at: undefined,
        status_locked: false,
        created_at: nowIso()
      }
    ],
    learner_status_events: [],
    attendance_sessions: [],
    companies: [
      {
        id: makeId('co'),
        tenant_id,
        name: 'Ubuntu Bank',
        industry: 'Financial Services',
        status: 'active',
        cohorts: 3,
        learners: 85,
        created_at: nowIso()
      },
      {
        id: makeId('co'),
        tenant_id,
        name: 'Mzanzi Telecom',
        industry: 'Telecommunications',
        status: 'prospect',
        cohorts: 1,
        learners: 24,
        created_at: nowIso()
      }
    ],
    contacts: [
      {
        id: makeId('ct'),
        tenant_id,
        company_id: 'co_ubuntu_placeholder',
        first_name: 'Lindiwe',
        last_name: 'Mthembu',
        email: 'lindiwe@ubuntu-bank.com',
        phone: '0105000000',
        role: 'ESD Manager',
        is_decision_maker: true,
        created_at: nowIso()
      }
    ],
    opportunities: [],
    contracts: [],
    invoices: [
      {
        id: makeId('inv'),
        tenant_id,
        invoice_number: 'INV-2025-001',
        company: 'Ubuntu Bank',
        issue_date: '2025-02-01',
        due_date: '2025-02-28',
        status: 'sent',
        subtotal: 104347.83,
        vat: 15652.17,
        total: 120000,
        line_items: [
          { id: 'li1', description: 'Digital Skills Training (50 learners)', quantity: 1, unit_price: 50000, amount: 50000 },
          { id: 'li2', description: 'Facilitation & Support', quantity: 1, unit_price: 30000, amount: 30000 },
          { id: 'li3', description: 'Materials & Resources', quantity: 1, unit_price: 24347.83, amount: 24347.83 }
        ],
        created_at: nowIso()
      },
      {
        id: makeId('inv'),
        tenant_id,
        invoice_number: 'INV-2025-002',
        company: 'Mzanzi Telecom',
        issue_date: '2025-02-10',
        due_date: '2025-03-10',
        status: 'paid',
        subtotal: 73913.04,
        vat: 11086.96,
        total: 85000,
        line_items: [
          { id: 'li1', description: 'ICT Skills Training (30 learners)', quantity: 1, unit_price: 50000, amount: 50000 },
          { id: 'li2', description: 'Facilitation & Support', quantity: 1, unit_price: 23913.04, amount: 23913.04 }
        ],
        created_at: nowIso()
      }
    ],
    payments: [
      {
        id: makeId('pmt'),
        tenant_id,
        invoice_id: makeId('inv'),
        invoice_number: 'INV-2025-002',
        company: 'Mzanzi Telecom',
        amount: 85000,
        payment_method: 'bank_transfer',
        payment_date: '2025-02-25',
        reference: 'TXN-20250225-001234',
        proof_of_payment: true,
        notes: 'Full payment received',
        created_at: nowIso()
      }
    ],
    expenses: [
      {
        id: makeId('exp'),
        tenant_id,
        category: 'travel',
        description: 'Facilitation travel to Ubuntu Bank offices',
        amount: 2500,
        expense_date: '2025-02-20',
        receipt_uploaded: true,
        notes: 'Fuel and accommodation',
        created_at: nowIso()
      },
      {
        id: makeId('exp'),
        tenant_id,
        category: 'supplies',
        description: 'Training materials and handouts',
        amount: 5000,
        expense_date: '2025-02-18',
        receipt_uploaded: true,
        notes: 'Printing and binding',
        created_at: nowIso()
      }
    ],
    documents: [
      {
        id: makeId('doc'),
        tenant_id,
        owner_type: 'learner',
        owner_id: 'seed-learner-ayanda',
        owner_name: 'Ayanda Mokoena',
        doc_type: 'id_copy',
        file_name: 'ayanda_id_copy.pdf',
        status: 'verified',
        uploaded_at: nowIso(),
        uploaded_by: 'System',
        verified_at: nowIso(),
        verified_by: 'Admin'
      },
      {
        id: makeId('doc'),
        tenant_id,
        owner_type: 'learner',
        owner_id: 'seed-learner-ayanda',
        owner_name: 'Ayanda Mokoena',
        doc_type: 'cv',
        file_name: 'ayanda_cv.pdf',
        status: 'verified',
        uploaded_at: nowIso(),
        uploaded_by: 'System',
        verified_at: nowIso(),
        verified_by: 'Admin'
      },
      {
        id: makeId('doc'),
        tenant_id,
        owner_type: 'learner',
        owner_id: 'seed-learner-sanele',
        owner_name: 'Sanele Khumalo',
        doc_type: 'id_copy',
        file_name: 'sanele_id.pdf',
        status: 'uploaded',
        uploaded_at: nowIso(),
        uploaded_by: 'System'
      },
      {
        id: makeId('doc'),
        tenant_id,
        owner_type: 'company',
        owner_id: 'seed-company-ubuntu',
        owner_name: 'Ubuntu Bank',
        doc_type: 'bbee_certificate',
        file_name: 'ubuntu_bank_bbee_2025.pdf',
        status: 'verified',
        uploaded_at: nowIso(),
        uploaded_by: 'System',
        verified_at: nowIso(),
        verified_by: 'Admin'
      },
      {
        id: makeId('doc'),
        tenant_id,
        owner_type: 'contract',
        owner_id: 'seed-contract-1',
        owner_name: 'Ubuntu Bank - Skills Programme',
        doc_type: 'contract_pdf',
        file_name: 'CT-2025-001_signed.pdf',
        status: 'verified',
        uploaded_at: nowIso(),
        uploaded_by: 'System',
        verified_at: nowIso(),
        verified_by: 'Admin'
      },
      {
        id: makeId('doc'),
        tenant_id,
        owner_type: 'applicant',
        owner_id: 'seed-app-thandi',
        owner_name: 'Thandi Nkosi',
        doc_type: 'cv',
        file_name: 'thandi_cv.pdf',
        status: 'uploaded',
        uploaded_at: nowIso(),
        uploaded_by: 'Thandi Nkosi'
      }
    ]
  };
}

function normalizeApplicant(a: any, tenant_id: string): Applicant {
  return {
    id: String(a.id ?? makeId('app')),
    tenant_id: String(a.tenant_id ?? tenant_id),
    first_name: String(a.first_name ?? 'New'),
    last_name: String(a.last_name ?? 'Applicant'),
    email: a.email ? String(a.email) : undefined,
    phone: a.phone ? String(a.phone) : undefined,
    national_id: a.national_id ? String(a.national_id) : undefined,
    cohort: String(a.cohort ?? 'General'),
    company: a.company ? String(a.company) : undefined,
    status: (a.status as ApplicantStatus) ?? 'received',
    source: a.source ? String(a.source) : undefined,
    interview_score: typeof a.interview_score === 'number' ? a.interview_score : undefined,
    interview_notes: a.interview_notes ? String(a.interview_notes) : undefined,
    documents: {
      cv: !!a.documents?.cv,
      id_copy: !!a.documents?.id_copy,
      proof_of_address: !!a.documents?.proof_of_address
    },
    applied_at: String(a.applied_at ?? nowIso())
  };
}

function normalizeLearner(l: any, tenant_id: string): Learner {
  const checklist = l.onboarding_checklist ?? {};
  const docv = l.document_verification ?? {};
  const normalized: Learner = {
    id: String(l.id ?? makeId('lrn')),
    tenant_id: String(l.tenant_id ?? tenant_id),
    first_name: String(l.first_name ?? 'New'),
    last_name: String(l.last_name ?? 'Learner'),
    email: l.email ? String(l.email) : undefined,
    phone: l.phone ? String(l.phone) : undefined,
    national_id: l.national_id ? String(l.national_id) : undefined,
    cohort: String(l.cohort ?? 'General'),
    status: (l.status as LearnerStatus) ?? 'enrolled',
    attendance_rate: typeof l.attendance_rate === 'number' ? l.attendance_rate : undefined,
    onboarding_checklist: {
      id_copy_required: checklist.id_copy_required ?? true,
      cv_required: checklist.cv_required ?? true,
      proof_of_address_required: checklist.proof_of_address_required ?? true,
      bank_confirmation_required: checklist.bank_confirmation_required ?? false
    },
    document_verification: {
      id_copy: docv.id_copy ?? 'missing',
      cv: docv.cv ?? 'missing',
      proof_of_address: docv.proof_of_address ?? 'missing',
      bank_confirmation: docv.bank_confirmation ?? 'missing'
    },
    onboarding_complete: !!l.onboarding_complete,
    completed_at: l.completed_at ? String(l.completed_at) : undefined,
    terminated_at: l.terminated_at ? String(l.terminated_at) : undefined,
    retention_expires_at: l.retention_expires_at ? String(l.retention_expires_at) : undefined,
    status_locked: !!l.status_locked,
    created_at: String(l.created_at ?? nowIso())
  };
  return normalized;
}

export function demoSeedIfEmpty() {
  if (typeof window === 'undefined') return;
  const existing = window.localStorage.getItem(STORAGE_KEY);
  if (!existing) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultDb()));
  }
}

export function demoReset() {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultDb()));
}

export function demoGet(): DemoDb {
  if (typeof window === 'undefined') return defaultDb();
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return defaultDb();
  const parsed = safeParse(raw);
  if (!parsed || typeof parsed !== 'object') return defaultDb();
  const db = parsed as Partial<DemoDb>;
  if (db.version !== 1) return defaultDb();
  const tenant_id = db.tenant_id ?? 'demo-tenant';
  const normalized = {
    version: 1,
    tenant_id,
    applicants: (db.applicants ?? []).map((a) => normalizeApplicant(a, tenant_id)),
    applicant_status_events: db.applicant_status_events ?? [],
    learners: (db.learners ?? []).map((l) => normalizeLearner(l, tenant_id)),
    learner_status_events: db.learner_status_events ?? [],
    attendance_sessions: db.attendance_sessions ?? [],
    companies: db.companies ?? [],
    contacts: db.contacts ?? [],
    opportunities: db.opportunities ?? [],
    contracts: db.contracts ?? [],
    invoices: db.invoices ?? [],
    payments: db.payments ?? [],
    expenses: db.expenses ?? [],
    documents: db.documents ?? []
  };
  // persist normalization so pages don't crash later
  demoSet(normalized);
  return normalized;
}

export function demoSet(next: DemoDb) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
}

// Applicants
export function demoAddApplicant(input: Omit<Applicant, 'id' | 'applied_at'> & { applied_at?: string }) {
  const db = demoGet();
  const next: Applicant = {
    id: makeId('app'),
    applied_at: input.applied_at ?? nowIso(),
    ...input
  };
  demoSet({
    ...db,
    applicants: [next, ...db.applicants],
    applicant_status_events: [
      {
        id: makeId('ase'),
        tenant_id: db.tenant_id,
        applicant_id: next.id,
        to_status: next.status,
        reason: 'Created',
        changed_at: nowIso()
      },
      ...db.applicant_status_events
    ]
  });
  return next;
}

export function demoUpdateApplicant(id: string, patch: Partial<Applicant>) {
  const db = demoGet();
  demoSet({
    ...db,
    applicants: db.applicants.map((a) => (a.id === id ? { ...a, ...patch } : a))
  });
}

export function demoDeleteApplicant(id: string) {
  const db = demoGet();
  demoSet({
    ...db,
    applicants: db.applicants.filter((a) => a.id !== id),
    applicant_status_events: db.applicant_status_events.filter((e) => e.applicant_id !== id)
  });
}

export function demoChangeApplicantStatus(args: {
  applicant_id: string;
  to_status: ApplicantStatus;
  reason?: string;
}) {
  const db = demoGet();
  const a = db.applicants.find((x) => x.id === args.applicant_id);
  if (!a) return;
  if (a.status === args.to_status) return;
  const event: ApplicantStatusEvent = {
    id: makeId('ase'),
    tenant_id: db.tenant_id,
    applicant_id: a.id,
    from_status: a.status,
    to_status: args.to_status,
    reason: args.reason,
    changed_at: nowIso()
  };
  demoSet({
    ...db,
    applicants: db.applicants.map((x) => (x.id === a.id ? { ...x, status: args.to_status } : x)),
    applicant_status_events: [event, ...db.applicant_status_events]
  });
}

export function demoFindApplicantDuplicates(candidate: Pick<Applicant, 'email' | 'phone' | 'national_id'>) {
  const db = demoGet();
  const email = candidate.email?.trim().toLowerCase();
  const phone = candidate.phone?.trim();
  const national_id = candidate.national_id?.trim();
  return db.applicants.filter((a) => {
    if (email && a.email?.toLowerCase() === email) return true;
    if (phone && a.phone === phone) return true;
    if (national_id && a.national_id === national_id) return true;
    return false;
  });
}

// Learners
export function demoAddLearner(input: Omit<Learner, 'id' | 'created_at'> & { created_at?: string }) {
  const db = demoGet();
  const next: Learner = {
    id: makeId('lrn'),
    created_at: input.created_at ?? nowIso(),
    ...input
  };
  demoSet({
    ...db,
    learners: [next, ...db.learners],
    learner_status_events: [
      {
        id: makeId('lse'),
        tenant_id: db.tenant_id,
        learner_id: next.id,
        to_status: next.status,
        reason: 'Created',
        changed_at: nowIso()
      },
      ...db.learner_status_events
    ]
  });
  return next;
}

export function demoUpdateLearner(id: string, patch: Partial<Learner>) {
  const db = demoGet();
  demoSet({ ...db, learners: db.learners.map((l) => (l.id === id ? { ...l, ...patch } : l)) });
}

export function demoDeleteLearner(id: string) {
  const db = demoGet();
  demoSet({
    ...db,
    learners: db.learners.filter((l) => l.id !== id),
    learner_status_events: db.learner_status_events.filter((e) => e.learner_id !== id),
    attendance_sessions: db.attendance_sessions.filter((s) => s.learner_id !== id)
  });
}

export function demoChangeLearnerStatus(args: {
  learner_id: string;
  to_status: LearnerStatus;
  reason?: string;
  allow_override?: boolean;
}) {
  const db = demoGet();
  const l = db.learners.find((x) => x.id === args.learner_id);
  if (!l) return;
  if (l.status === args.to_status) return;
  if (l.status_locked && !args.allow_override) {
    throw new Error('Learner status is locked (completed). Use override to change.');
  }

  // compliance rules
  const requiredDocs = l.onboarding_checklist;
  const docs = l.document_verification;
  const missingRequired =
    (requiredDocs.id_copy_required && docs.id_copy !== 'verified') ||
    (requiredDocs.cv_required && docs.cv !== 'verified') ||
    (requiredDocs.proof_of_address_required && docs.proof_of_address !== 'verified') ||
    (requiredDocs.bank_confirmation_required && docs.bank_confirmation !== 'verified');

  if ((args.to_status === 'active' || args.to_status === 'completed') && missingRequired) {
    throw new Error('Cannot set to Active/Completed until required documents are verified.');
  }

  // compute attendance rate from sessions when available
  const sessions = db.attendance_sessions.filter((s) => s.learner_id === l.id);
  const attendanceRate =
    sessions.length > 0
      ? Math.round((sessions.filter((s) => s.present).length / sessions.length) * 100)
      : l.attendance_rate;
  if (args.to_status === 'completed' && attendanceRate != null && attendanceRate < 80) {
    throw new Error('Cannot complete learner: attendance must be at least 80% (demo rule).');
  }

  const changedAt = nowIso();
  const event: LearnerStatusEvent = {
    id: makeId('lse'),
    tenant_id: db.tenant_id,
    learner_id: l.id,
    from_status: l.status,
    to_status: args.to_status,
    reason: args.reason,
    changed_at: changedAt
  };

  const completedAt =
    args.to_status === 'completed' ? (l.completed_at ?? changedAt) : l.completed_at;
  const terminatedAt =
    args.to_status === 'terminated' ? (l.terminated_at ?? changedAt) : l.terminated_at;

  const retentionExpires =
    args.to_status === 'completed'
      ? new Date(new Date(completedAt ?? changedAt).getTime() + 1000 * 60 * 60 * 24 * 365 * 5).toISOString()
      : l.retention_expires_at;

  const statusLocked = args.to_status === 'completed' ? true : l.status_locked;

  demoSet({
    ...db,
    learners: db.learners.map((x) =>
      x.id === l.id
        ? {
            ...x,
            status: args.to_status,
            attendance_rate: attendanceRate,
            completed_at: completedAt,
            terminated_at: terminatedAt,
            retention_expires_at: retentionExpires,
            status_locked: statusLocked,
            onboarding_complete: !missingRequired
          }
        : x
    ),
    learner_status_events: [event, ...db.learner_status_events]
  });
}

export function demoSetLearnerDocumentStatus(args: {
  learner_id: string;
  doc: keyof Learner['document_verification'];
  status: NonNullable<Learner['document_verification'][keyof Learner['document_verification']]>;
}) {
  const db = demoGet();
  const l = db.learners.find((x) => x.id === args.learner_id);
  if (!l) return;
  const nextDocs = { ...l.document_verification, [args.doc]: args.status };

  const requiredDocs = l.onboarding_checklist;
  const missingRequired =
    (requiredDocs.id_copy_required && nextDocs.id_copy !== 'verified') ||
    (requiredDocs.cv_required && nextDocs.cv !== 'verified') ||
    (requiredDocs.proof_of_address_required && nextDocs.proof_of_address !== 'verified') ||
    (requiredDocs.bank_confirmation_required && nextDocs.bank_confirmation !== 'verified');

  const updatedDb = {
    ...db,
    learners: db.learners.map((x) =>
      x.id === l.id ? { ...x, document_verification: nextDocs, onboarding_complete: !missingRequired } : x
    )
  };

  const learnerName = `${l.first_name} ${l.last_name}`;
  const existing = updatedDb.documents.find(
    (d) => d.owner_type === 'learner' && d.owner_id === l.id && d.doc_type === args.doc
  );
  const docStatus: DocStatus = args.status === 'verified' ? 'verified' : args.status === 'rejected' ? 'rejected' : 'uploaded';

  if (existing) {
    updatedDb.documents = updatedDb.documents.map((d) =>
      d.id === existing.id
        ? {
            ...d,
            status: docStatus,
            ...(docStatus === 'verified' || docStatus === 'rejected'
              ? { verified_at: nowIso(), verified_by: 'Admin' }
              : {})
          }
        : d
    );
  } else if (args.status !== 'missing') {
    updatedDb.documents = [
      {
        id: makeId('doc'),
        tenant_id: l.tenant_id,
        owner_type: 'learner' as DocOwnerType,
        owner_id: l.id,
        owner_name: learnerName,
        doc_type: args.doc,
        file_name: `${l.first_name.toLowerCase()}_${args.doc}.pdf`,
        status: docStatus,
        uploaded_at: nowIso(),
        uploaded_by: learnerName,
        ...(docStatus === 'verified' || docStatus === 'rejected'
          ? { verified_at: nowIso(), verified_by: 'Admin' }
          : {})
      },
      ...updatedDb.documents
    ];
  }

  demoSet(updatedDb);
}

export function demoAddAttendanceSession(input: Omit<AttendanceSession, 'id' | 'created_at'> & { created_at?: string }) {
  const db = demoGet();
  const next: AttendanceSession = {
    id: makeId('att'),
    created_at: input.created_at ?? nowIso(),
    ...input
  };

  const sessions = [next, ...db.attendance_sessions];
  const forLearner = sessions.filter((s) => s.learner_id === next.learner_id);
  const rate = forLearner.length
    ? Math.round((forLearner.filter((s) => s.present).length / forLearner.length) * 100)
    : undefined;

  demoSet({
    ...db,
    attendance_sessions: sessions,
    learners: db.learners.map((l) => (l.id === next.learner_id ? { ...l, attendance_rate: rate } : l))
  });
  return next;
}

export function demoDeleteAttendanceSession(id: string) {
  const db = demoGet();
  const session = db.attendance_sessions.find((s) => s.id === id);
  const sessions = db.attendance_sessions.filter((s) => s.id !== id);
  if (!session) {
    demoSet({ ...db, attendance_sessions: sessions });
    return;
  }
  const forLearner = sessions.filter((s) => s.learner_id === session.learner_id);
  const rate = forLearner.length
    ? Math.round((forLearner.filter((s) => s.present).length / forLearner.length) * 100)
    : undefined;
  demoSet({
    ...db,
    attendance_sessions: sessions,
    learners: db.learners.map((l) => (l.id === session.learner_id ? { ...l, attendance_rate: rate } : l))
  });
}

// Companies
export function demoAddCompany(input: Omit<Company, 'id' | 'created_at'> & { created_at?: string }) {
  const db = demoGet();
  const next: Company = {
    id: makeId('co'),
    created_at: input.created_at ?? nowIso(),
    ...input
  };
  demoSet({ ...db, companies: [next, ...db.companies] });
  return next;
}

export function demoUpdateCompany(id: string, patch: Partial<Company>) {
  const db = demoGet();
  demoSet({ ...db, companies: db.companies.map((c) => (c.id === id ? { ...c, ...patch } : c)) });
}

export function demoDeleteCompany(id: string) {
  const db = demoGet();
  demoSet({ ...db, companies: db.companies.filter((c) => c.id !== id) });
}

// Invoices
export function demoAddInvoice(input: Omit<Invoice, 'id' | 'created_at' | 'vat' | 'total'> & { created_at?: string }) {
  const db = demoGet();
  const vat = Math.round(input.subtotal * 0.15 * 100) / 100;
  const total = Math.round((input.subtotal + vat) * 100) / 100;
  const next: Invoice = {
    id: makeId('inv'),
    created_at: input.created_at ?? nowIso(),
    ...input,
    vat,
    total
  };
  demoSet({ ...db, invoices: [next, ...db.invoices] });
  return next;
}

export function demoUpdateInvoice(id: string, patch: Partial<Invoice>) {
  const db = demoGet();
  demoSet({ ...db, invoices: db.invoices.map((i) => (i.id === id ? { ...i, ...patch } : i)) });
}

export function demoDeleteInvoice(id: string) {
  const db = demoGet();
  demoSet({ ...db, invoices: db.invoices.filter((i) => i.id !== id) });
}

// Contacts
export function demoAddContact(input: Omit<Contact, 'id' | 'created_at'> & { created_at?: string }) {
  const db = demoGet();
  const next: Contact = {
    id: makeId('ct'),
    created_at: input.created_at ?? nowIso(),
    ...input
  };
  demoSet({ ...db, contacts: [next, ...db.contacts] });
  return next;
}

export function demoUpdateContact(id: string, patch: Partial<Contact>) {
  const db = demoGet();
  demoSet({
    ...db,
    contacts: db.contacts.map((c) => (c.id === id ? { ...c, ...patch } : c))
  });
}

export function demoDeleteContact(id: string) {
  const db = demoGet();
  demoSet({ ...db, contacts: db.contacts.filter((c) => c.id !== id) });
}

// Opportunities
export function demoAddOpportunity(
  input: Omit<Opportunity, 'id' | 'created_at'> & { created_at?: string }
) {
  const db = demoGet();
  const next: Opportunity = {
    id: makeId('op'),
    created_at: input.created_at ?? nowIso(),
    ...input
  };
  demoSet({ ...db, opportunities: [next, ...db.opportunities] });
  return next;
}

export function demoUpdateOpportunity(id: string, patch: Partial<Opportunity>) {
  const db = demoGet();
  demoSet({
    ...db,
    opportunities: db.opportunities.map((o) => (o.id === id ? { ...o, ...patch } : o))
  });
}

export function demoDeleteOpportunity(id: string) {
  const db = demoGet();
  demoSet({ ...db, opportunities: db.opportunities.filter((o) => o.id !== id) });
}

// Contracts
export function demoAddContract(input: Omit<Contract, 'id' | 'created_at'> & { created_at?: string }) {
  const db = demoGet();
  const next: Contract = {
    id: makeId('ctrt'),
    created_at: input.created_at ?? nowIso(),
    ...input
  };
  demoSet({ ...db, contracts: [next, ...db.contracts] });
  return next;
}

export function demoUpdateContract(id: string, patch: Partial<Contract>) {
  const db = demoGet();
  demoSet({
    ...db,
    contracts: db.contracts.map((c) => (c.id === id ? { ...c, ...patch } : c))
  });
}

export function demoDeleteContract(id: string) {
  const db = demoGet();
  demoSet({ ...db, contracts: db.contracts.filter((c) => c.id !== id) });
}

// Payments
export function demoAddPayment(input: Omit<Payment, 'id' | 'created_at'> & { created_at?: string }) {
  const db = demoGet();
  const next: Payment = {
    id: makeId('pmt'),
    created_at: input.created_at ?? nowIso(),
    ...input
  };
  demoSet({ ...db, payments: [next, ...db.payments] });

  // Auto-update invoice status to "paid" if full payment
  const invoice = db.invoices.find((i) => i.id === input.invoice_id);
  if (invoice && input.amount >= invoice.total) {
    demoUpdateInvoice(input.invoice_id, { status: 'paid' });
  }

  return next;
}

export function demoUpdatePayment(id: string, patch: Partial<Payment>) {
  const db = demoGet();
  demoSet({
    ...db,
    payments: db.payments.map((p) => (p.id === id ? { ...p, ...patch } : p))
  });
}

export function demoDeletePayment(id: string) {
  const db = demoGet();
  demoSet({ ...db, payments: db.payments.filter((p) => p.id !== id) });
}

// Expenses
export function demoAddExpense(input: Omit<Expense, 'id' | 'created_at'> & { created_at?: string }) {
  const db = demoGet();
  const next: Expense = {
    id: makeId('exp'),
    created_at: input.created_at ?? nowIso(),
    ...input
  };
  demoSet({ ...db, expenses: [next, ...db.expenses] });
  return next;
}

export function demoUpdateExpense(id: string, patch: Partial<Expense>) {
  const db = demoGet();
  demoSet({
    ...db,
    expenses: db.expenses.map((e) => (e.id === id ? { ...e, ...patch } : e))
  });
}

export function demoDeleteExpense(id: string) {
  const db = demoGet();
  demoSet({ ...db, expenses: db.expenses.filter((e) => e.id !== id) });
}

// ===================== Documents =====================

export function demoAddDocument(
  input: Omit<DemoDocument, 'id' | 'uploaded_at'> & { uploaded_at?: string }
): DemoDocument {
  const db = demoGet();
  const next: DemoDocument = {
    id: makeId('doc'),
    uploaded_at: input.uploaded_at ?? nowIso(),
    ...input
  };
  demoSet({ ...db, documents: [next, ...db.documents] });
  return next;
}

export function demoUpdateDocument(id: string, patch: Partial<DemoDocument>) {
  const db = demoGet();
  demoSet({
    ...db,
    documents: db.documents.map((d) => (d.id === id ? { ...d, ...patch } : d))
  });
}

export function demoDeleteDocument(id: string) {
  const db = demoGet();
  demoSet({ ...db, documents: db.documents.filter((d) => d.id !== id) });
}

export function demoVerifyDocument(id: string, verifier: string) {
  demoUpdateDocument(id, {
    status: 'verified',
    verified_at: nowIso(),
    verified_by: verifier
  });
}

export function demoRejectDocument(id: string, verifier: string, notes?: string) {
  demoUpdateDocument(id, {
    status: 'rejected',
    verified_at: nowIso(),
    verified_by: verifier,
    notes: notes ?? undefined
  });
}

export function demoGetDocumentsForOwner(ownerType: DocOwnerType, ownerId: string): DemoDocument[] {
  return demoGet().documents.filter(
    (d) => d.owner_type === ownerType && d.owner_id === ownerId
  );
}

import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { IconArrowLeft } from '../components/ui/Icons';
import {
  Company,
  Contact,
  Contract,
  Opportunity,
  OpportunityStage,
  ContractStatus,
  demoAddContact,
  demoAddContract,
  demoAddOpportunity,
  demoDeleteContact,
  demoDeleteContract,
  demoDeleteOpportunity,
  demoGet,
  demoSeedIfEmpty,
  demoUpdateContact,
  demoUpdateContract,
  demoUpdateOpportunity
} from '../lib/demoStore';
import { Modal } from '../components/ui/Modal';

type Tab = 'overview' | 'contacts' | 'opps' | 'contracts';

function titleCase(s: string) {
  return s.slice(0, 1).toUpperCase() + s.slice(1);
}

function titleCaseStage(s: string) {
  return s
    .split('_')
    .map((p) => p.slice(0, 1).toUpperCase() + p.slice(1))
    .join(' ');
}

const stageOrder: OpportunityStage[] = ['lead', 'qualified', 'proposal', 'negotiation', 'won', 'lost'];

export function CompanyDetailsPage() {
  demoSeedIfEmpty();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const db = demoGet();

  const company = db.companies.find((c) => c.id === id);
  const contacts = db.contacts.filter((c) => c.company_id === id);
  const opportunities = db.opportunities.filter((o) => o.company_id === id);
  const contracts = db.contracts.filter((c) => c.company_id === id);
  const invoices = db.invoices.filter((i) => i.company === (company?.name ?? ''));

  const [tab, setTab] = useState<Tab>('overview');

  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [editingContact, setEditingContact] = useState<Contact | null>(null);
  const [contactFirstName, setContactFirstName] = useState('');
  const [contactLastName, setContactLastName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactRole, setContactRole] = useState('');
  const [contactDecisionMaker, setContactDecisionMaker] = useState(false);

  const [oppModalOpen, setOppModalOpen] = useState(false);
  const [editingOpp, setEditingOpp] = useState<Opportunity | null>(null);
  const [oppName, setOppName] = useState('');
  const [oppAmount, setOppAmount] = useState('100000');
  const [oppProbability, setOppProbability] = useState('50');
  const [oppStage, setOppStage] = useState<OpportunityStage>('lead');
  const [oppExpectedClose, setOppExpectedClose] = useState('');

  const [contractModalOpen, setContractModalOpen] = useState(false);
  const [editingContract, setEditingContract] = useState<Contract | null>(null);
  const [contractNumber, setContractNumber] = useState('');
  const [contractName, setContractName] = useState('');
  const [contractValue, setContractValue] = useState('250000');
  const [contractStart, setContractStart] = useState('');
  const [contractEnd, setContractEnd] = useState('');
  const [contractStatus, setContractStatus] = useState<ContractStatus>('draft');

  const totals = useMemo(() => {
    const revenue = invoices.reduce((sum, i) => sum + (i.total ?? 0), 0);
    const outstanding = invoices
      .filter((i) => i.status !== 'paid' && i.status !== 'cancelled')
      .reduce((sum, i) => sum + (i.total ?? 0), 0);
    return { revenue, outstanding };
  }, [invoices]);

  const formatMoneyZar = (amount: number) =>
    new Intl.NumberFormat('en-ZA', { style: 'currency', currency: 'ZAR' }).format(amount);

  if (!company) {
    return (
      <div className="space-y-4">
        <button
          className="text-xs text-slate-400 hover:text-white inline-flex items-center gap-2"
          onClick={() => navigate('/crm/companies')}
        >
          <IconArrowLeft className="w-4 h-4" /> Back to companies
        </button>
        <p className="text-sm text-slate-300">Company not found.</p>
      </div>
    );
  }

  function openNewContact() {
    setEditingContact(null);
    setContactFirstName('');
    setContactLastName('');
    setContactEmail('');
    setContactPhone('');
    setContactRole('');
    setContactDecisionMaker(false);
    setContactModalOpen(true);
  }

  function openEditContact(c: Contact) {
    setEditingContact(c);
    setContactFirstName(c.first_name);
    setContactLastName(c.last_name);
    setContactEmail(c.email ?? '');
    setContactPhone(c.phone ?? '');
    setContactRole(c.role ?? '');
    setContactDecisionMaker(c.is_decision_maker);
    setContactModalOpen(true);
  }

  function submitContact() {
    if (editingContact) {
      demoUpdateContact(editingContact.id, {
        first_name: contactFirstName.trim() || editingContact.first_name,
        last_name: contactLastName.trim() || editingContact.last_name,
        email: contactEmail.trim() || undefined,
        phone: contactPhone.trim() || undefined,
        role: contactRole.trim() || undefined,
        is_decision_maker: contactDecisionMaker
      });
    } else {
      demoAddContact({
        tenant_id: company.tenant_id,
        company_id: company.id,
        first_name: contactFirstName.trim() || 'New',
        last_name: contactLastName.trim() || 'Contact',
        email: contactEmail.trim() || undefined,
        phone: contactPhone.trim() || undefined,
        role: contactRole.trim() || undefined,
        is_decision_maker: contactDecisionMaker
      });
    }
    setContactModalOpen(false);
    window.location.reload();
  }

  function openNewOpportunity() {
    setEditingOpp(null);
    setOppName(`${company.name} Programme`);
    setOppAmount('250000');
    setOppProbability('60');
    setOppStage('lead');
    setOppExpectedClose('');
    setOppModalOpen(true);
  }

  function openEditOpportunity(o: Opportunity) {
    setEditingOpp(o);
    setOppName(o.name);
    setOppAmount(String(o.amount ?? 0));
    setOppProbability(String(o.probability ?? 0));
    setOppStage(o.stage);
    setOppExpectedClose(o.expected_close_date ?? '');
    setOppModalOpen(true);
  }

  function submitOpportunity() {
    const amount = Number(oppAmount);
    const probability = Number(oppProbability);
    if (editingOpp) {
      demoUpdateOpportunity(editingOpp.id, {
        name: oppName.trim() || editingOpp.name,
        amount: Number.isFinite(amount) ? amount : editingOpp.amount,
        probability: Number.isFinite(probability) ? probability : editingOpp.probability,
        stage: oppStage,
        expected_close_date: oppExpectedClose || undefined
      });
    } else {
      demoAddOpportunity({
        tenant_id: company.tenant_id,
        company_id: company.id,
        name: oppName.trim() || `${company.name} Programme`,
        amount: Number.isFinite(amount) ? amount : 0,
        probability: Number.isFinite(probability) ? probability : 50,
        stage: oppStage,
        expected_close_date: oppExpectedClose || undefined
      });
    }
    setOppModalOpen(false);
    window.location.reload();
  }

  function markOpportunityWon(o: Opportunity) {
    // update opportunity stage
    demoUpdateOpportunity(o.id, { stage: 'won' });
    // create a simple contract from it
    const today = new Date();
    const start = today.toISOString().slice(0, 10);
    const end = new Date(today.getFullYear(), today.getMonth() + 12, today.getDate())
      .toISOString()
      .slice(0, 10);
    demoAddContract({
      tenant_id: company.tenant_id,
      company_id: company.id,
      opportunity_id: o.id,
      contract_number: `CT-${today.getFullYear()}-${String(contracts.length + 1).padStart(3, '0')}`,
      name: o.name,
      value: o.amount,
      start_date: start,
      end_date: end,
      status: 'active'
    });
    window.location.reload();
  }

  function openNewContract() {
    setEditingContract(null);
    setContractNumber(`CT-${new Date().getFullYear()}-${String(contracts.length + 1).padStart(3, '0')}`);
    setContractName(`${company.name} Skills Programme`);
    setContractValue('250000');
    setContractStart(new Date().toISOString().slice(0, 10));
    setContractEnd('');
    setContractStatus('draft');
    setContractModalOpen(true);
  }

  function openEditContract(c: Contract) {
    setEditingContract(c);
    setContractNumber(c.contract_number);
    setContractName(c.name);
    setContractValue(String(c.value ?? 0));
    setContractStart(c.start_date);
    setContractEnd(c.end_date ?? '');
    setContractStatus(c.status);
    setContractModalOpen(true);
  }

  function submitContract() {
    const valueNum = Number(contractValue);
    if (editingContract) {
      demoUpdateContract(editingContract.id, {
        contract_number: contractNumber.trim() || editingContract.contract_number,
        name: contractName.trim() || editingContract.name,
        value: Number.isFinite(valueNum) ? valueNum : editingContract.value,
        start_date: contractStart,
        end_date: contractEnd || undefined,
        status: contractStatus
      });
    } else {
      demoAddContract({
        tenant_id: company.tenant_id,
        company_id: company.id,
        contract_number: contractNumber.trim() || `CT-${Date.now()}`,
        name: contractName.trim() || `${company.name} Skills Programme`,
        value: Number.isFinite(valueNum) ? valueNum : 0,
        start_date: contractStart,
        end_date: contractEnd || undefined,
        status: contractStatus
      });
    }
    setContractModalOpen(false);
    window.location.reload();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <button
            className="text-xs text-slate-400 hover:text-white mb-1 inline-flex items-center gap-2"
            onClick={() => navigate('/crm/companies')}
          >
            <IconArrowLeft className="w-4 h-4" /> Back to companies
          </button>
          <h1 className="text-2xl font-semibold tracking-tight">{company.name}</h1>
          <p className="text-sm text-slate-400">
            {company.industry ?? 'No industry set'} · {titleCase(company.status)}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-3 border-b border-border text-xs">
        {[
          { id: 'overview', label: 'Overview' },
          { id: 'contacts', label: 'Contacts' },
          { id: 'opps', label: 'Opportunities' },
          { id: 'contracts', label: 'Contracts' }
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

      {tab === 'overview' && (
        <section className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-xl border border-border bg-surface p-4">
              <p className="text-xs uppercase text-slate-400">Total learners</p>
              <p className="mt-2 text-2xl font-semibold">{company.learners}</p>
            </div>
            <div className="rounded-xl border border-border bg-surface p-4">
              <p className="text-xs uppercase text-slate-400">Total contracts</p>
              <p className="mt-2 text-2xl font-semibold">{contracts.length}</p>
            </div>
            <div className="rounded-xl border border-border bg-surface p-4">
              <p className="text-xs uppercase text-slate-400">Revenue (all time)</p>
              <p className="mt-2 text-2xl font-semibold text-emerald-400">
                {formatMoneyZar(totals.revenue)}
              </p>
            </div>
          </div>
          <div className="rounded-xl border border-border bg-surface p-4">
            <p className="text-xs uppercase text-slate-400 mb-2">Outstanding invoices</p>
            <p className="text-2xl font-semibold text-amber-400">
              {formatMoneyZar(totals.outstanding)}
            </p>
          </div>
        </section>
      )}

      {tab === 'contacts' && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold tracking-tight text-slate-200">Contacts</h2>
            <button
              className="px-3 py-1.5 rounded-md bg-primary text-white text-xs hover:bg-primary/90"
              onClick={openNewContact}
            >
              New Contact
            </button>
          </div>
          <div className="rounded-xl border border-border bg-surface p-4">
            {contacts.length === 0 ? (
              <p className="text-sm text-slate-400">No contacts yet.</p>
            ) : (
              <table className="w-full text-sm">
                <thead className="text-xs uppercase text-slate-400 border-b border-border">
                  <tr>
                    <th className="py-2 text-left font-medium">Name</th>
                    <th className="py-2 text-left font-medium">Role</th>
                    <th className="py-2 text-left font-medium">Email</th>
                    <th className="py-2 text-left font-medium">Phone</th>
                    <th className="py-2 text-left font-medium">Decision maker</th>
                    <th className="py-2 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {contacts.map((c) => (
                    <tr key={c.id} className="border-b border-slate-800/60 last:border-0">
                      <td className="py-2">
                        {c.first_name} {c.last_name}
                      </td>
                      <td className="py-2 text-slate-300">{c.role ?? '-'}</td>
                      <td className="py-2 text-slate-300">{c.email ?? '-'}</td>
                      <td className="py-2 text-slate-300">{c.phone ?? '-'}</td>
                      <td className="py-2 text-slate-300">
                        {c.is_decision_maker ? 'Yes' : 'No'}
                      </td>
                      <td className="py-2 text-right">
                        <div className="inline-flex gap-2">
                          <button
                            className="px-2 py-1 rounded-md bg-background border border-border text-xs hover:bg-slate-800/60"
                            onClick={() => openEditContact(c)}
                          >
                            Edit
                          </button>
                          <button
                            className="px-2 py-1 rounded-md bg-background border border-border text-xs text-red-300 hover:bg-red-500/10 hover:border-red-500/40"
                            onClick={() => {
                              demoDeleteContact(c.id);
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
        </section>
      )}

      {tab === 'opps' && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold tracking-tight text-slate-200">Opportunities</h2>
            <button
              className="px-3 py-1.5 rounded-md bg-primary text-white text-xs hover:bg-primary/90"
              onClick={openNewOpportunity}
            >
              New Opportunity
            </button>
          </div>
          <div className="rounded-xl border border-border bg-surface p-4 overflow-x-auto">
            {opportunities.length === 0 ? (
              <p className="text-sm text-slate-400">No opportunities yet.</p>
            ) : (
              <table className="w-full text-sm">
                <thead className="text-xs uppercase text-slate-400 border-b border-border">
                  <tr>
                    <th className="py-2 text-left font-medium">Name</th>
                    <th className="py-2 text-left font-medium">Stage</th>
                    <th className="py-2 text-left font-medium">Amount</th>
                    <th className="py-2 text-left font-medium">Probability</th>
                    <th className="py-2 text-left font-medium">Expected close</th>
                    <th className="py-2 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {opportunities
                    .slice()
                    .sort(
                      (a, b) =>
                        stageOrder.indexOf(a.stage) - stageOrder.indexOf(b.stage) ||
                        b.amount - a.amount
                    )
                    .map((o) => (
                      <tr key={o.id} className="border-b border-slate-800/60 last:border-0">
                        <td className="py-2">{o.name}</td>
                        <td className="py-2 text-slate-300">{titleCaseStage(o.stage)}</td>
                        <td className="py-2 text-slate-300">{formatMoneyZar(o.amount)}</td>
                        <td className="py-2 text-slate-300">{o.probability}%</td>
                        <td className="py-2 text-slate-300">{o.expected_close_date ?? '-'}</td>
                        <td className="py-2 text-right">
                          <div className="inline-flex gap-2">
                            <button
                              className="px-2 py-1 rounded-md bg-background border border-border text-xs hover:bg-slate-800/60"
                              onClick={() => openEditOpportunity(o)}
                            >
                              Edit
                            </button>
                            {o.stage !== 'won' && o.stage !== 'lost' && (
                              <button
                                className="px-2 py-1 rounded-md bg-background border border-emerald-500 text-xs text-emerald-300 hover:bg-emerald-500/10"
                                onClick={() => markOpportunityWon(o)}
                              >
                                Mark won & contract
                              </button>
                            )}
                            <button
                              className="px-2 py-1 rounded-md bg-background border border-border text-xs text-red-300 hover:bg-red-500/10 hover:border-red-500/40"
                              onClick={() => {
                                demoDeleteOpportunity(o.id);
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
        </section>
      )}

      {tab === 'contracts' && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold tracking-tight text-slate-200">Contracts</h2>
            <button
              className="px-3 py-1.5 rounded-md bg-primary text-white text-xs hover:bg-primary/90"
              onClick={openNewContract}
            >
              New Contract
            </button>
          </div>
          <div className="rounded-xl border border-border bg-surface p-4 overflow-x-auto">
            {contracts.length === 0 ? (
              <p className="text-sm text-slate-400">No contracts yet.</p>
            ) : (
              <table className="w-full text-sm">
                <thead className="text-xs uppercase text-slate-400 border-b border-border">
                  <tr>
                    <th className="py-2 text-left font-medium">Contract</th>
                    <th className="py-2 text-left font-medium">Name</th>
                    <th className="py-2 text-left font-medium">Value</th>
                    <th className="py-2 text-left font-medium">Start</th>
                    <th className="py-2 text-left font-medium">End</th>
                    <th className="py-2 text-left font-medium">Status</th>
                    <th className="py-2 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {contracts.map((c) => (
                    <tr key={c.id} className="border-b border-slate-800/60 last:border-0">
                      <td className="py-2">{c.contract_number}</td>
                      <td className="py-2 text-slate-300">{c.name}</td>
                      <td className="py-2 text-slate-300">{formatMoneyZar(c.value)}</td>
                      <td className="py-2 text-slate-300">{c.start_date}</td>
                      <td className="py-2 text-slate-300">{c.end_date ?? '-'}</td>
                      <td className="py-2 text-slate-300">{titleCase(c.status)}</td>
                      <td className="py-2 text-right">
                        <div className="inline-flex gap-2">
                          <button
                            className="px-2 py-1 rounded-md bg-background border border-border text-xs hover:bg-slate-800/60"
                            onClick={() => openEditContract(c)}
                          >
                            Edit
                          </button>
                          <button
                            className="px-2 py-1 rounded-md bg-background border border-border text-xs text-red-300 hover:bg-red-500/10 hover:border-red-500/40"
                            onClick={() => {
                              demoDeleteContract(c.id);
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
        </section>
      )}

      {/* Contact modal */}
      <Modal
        open={contactModalOpen}
        title={editingContact ? 'Edit Contact' : 'New Contact'}
        onClose={() => setContactModalOpen(false)}
        footer={
          <div className="flex justify-end gap-2">
            <button
              className="px-3 py-1.5 rounded-md bg-background border border-border text-sm hover:bg-slate-800/60"
              onClick={() => setContactModalOpen(false)}
            >
              Cancel
            </button>
            <button
              className="px-3 py-1.5 rounded-md bg-primary text-white text-sm hover:bg-primary/90"
              onClick={submitContact}
            >
              {editingContact ? 'Save' : 'Create'}
            </button>
          </div>
        }
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-slate-400 mb-1">First name</label>
            <input
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
              value={contactFirstName}
              onChange={(e) => setContactFirstName(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Last name</label>
            <input
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
              value={contactLastName}
              onChange={(e) => setContactLastName(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Email</label>
            <input
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Phone</label>
            <input
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs text-slate-400 mb-1">Role / title</label>
            <input
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
              value={contactRole}
              onChange={(e) => setContactRole(e.target.value)}
            />
          </div>
          <div className="md:col-span-2 flex items-center gap-2 text-xs text-slate-300">
            <input
              id="decision-maker"
              type="checkbox"
              className="w-4 h-4 rounded border border-border bg-background"
              checked={contactDecisionMaker}
              onChange={(e) => setContactDecisionMaker(e.target.checked)}
            />
            <label htmlFor="decision-maker">Decision maker</label>
          </div>
        </div>
      </Modal>

      {/* Opportunity modal */}
      <Modal
        open={oppModalOpen}
        title={editingOpp ? 'Edit Opportunity' : 'New Opportunity'}
        onClose={() => setOppModalOpen(false)}
        footer={
          <div className="flex justify-end gap-2">
            <button
              className="px-3 py-1.5 rounded-md bg-background border border-border text-sm hover:bg-slate-800/60"
              onClick={() => setOppModalOpen(false)}
            >
              Cancel
            </button>
            <button
              className="px-3 py-1.5 rounded-md bg-primary text-white text-sm hover:bg-primary/90"
              onClick={submitOpportunity}
            >
              {editingOpp ? 'Save' : 'Create'}
            </button>
          </div>
        }
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="md:col-span-2">
            <label className="block text-xs text-slate-400 mb-1">Name</label>
            <input
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
              value={oppName}
              onChange={(e) => setOppName(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Amount</label>
            <input
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
              value={oppAmount}
              onChange={(e) => setOppAmount(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Probability %</label>
            <input
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
              value={oppProbability}
              onChange={(e) => setOppProbability(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Stage</label>
            <select
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
              value={oppStage}
              onChange={(e) => setOppStage(e.target.value as OpportunityStage)}
            >
              <option value="lead">Lead</option>
              <option value="qualified">Qualified</option>
              <option value="proposal">Proposal</option>
              <option value="negotiation">Negotiation</option>
              <option value="won">Won</option>
              <option value="lost">Lost</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Expected close</label>
            <input
              type="date"
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
              value={oppExpectedClose}
              onChange={(e) => setOppExpectedClose(e.target.value)}
            />
          </div>
        </div>
      </Modal>

      {/* Contract modal */}
      <Modal
        open={contractModalOpen}
        title={editingContract ? 'Edit Contract' : 'New Contract'}
        onClose={() => setContractModalOpen(false)}
        footer={
          <div className="flex justify-end gap-2">
            <button
              className="px-3 py-1.5 rounded-md bg-background border border-border text-sm hover:bg-slate-800/60"
              onClick={() => setContractModalOpen(false)}
            >
              Cancel
            </button>
            <button
              className="px-3 py-1.5 rounded-md bg-primary text-white text-sm hover:bg-primary/90"
              onClick={submitContract}
            >
              {editingContract ? 'Save' : 'Create'}
            </button>
          </div>
        }
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-slate-400 mb-1">Contract number</label>
            <input
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
              value={contractNumber}
              onChange={(e) => setContractNumber(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Name</label>
            <input
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
              value={contractName}
              onChange={(e) => setContractName(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Value</label>
            <input
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
              value={contractValue}
              onChange={(e) => setContractValue(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Start date</label>
            <input
              type="date"
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
              value={contractStart}
              onChange={(e) => setContractStart(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">End date</label>
            <input
              type="date"
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
              value={contractEnd}
              onChange={(e) => setContractEnd(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Status</label>
            <select
              className="w-full px-3 py-2 rounded-md bg-background border border-border text-sm"
              value={contractStatus}
              onChange={(e) => setContractStatus(e.target.value as ContractStatus)}
            >
              <option value="draft">Draft</option>
              <option value="active">Active</option>
              <option value="expired">Expired</option>
              <option value="terminated">Terminated</option>
            </select>
          </div>
        </div>
      </Modal>
    </div>
  );
}


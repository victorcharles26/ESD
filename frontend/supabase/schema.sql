-- =============================================================================
-- ESD Ops - Full Supabase Schema
-- Run this in Supabase SQL Editor (or via supabase db push)
-- =============================================================================

-- Extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- =============================================================================
-- ENUMS
-- =============================================================================

DO $$ BEGIN
  CREATE TYPE applicant_status AS ENUM ('received', 'screened', 'interview', 'selected', 'rejected', 'waitlisted');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE learner_status AS ENUM ('enrolled', 'onboarding_pending', 'active', 'completed', 'terminated', 'archived');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE opportunity_status AS ENUM ('lead', 'qualified', 'proposal', 'negotiation', 'won', 'lost');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE contract_status AS ENUM ('draft', 'active', 'expired', 'terminated');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE invoice_status AS ENUM ('draft', 'sent', 'paid', 'overdue', 'cancelled');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE payment_method AS ENUM ('eft', 'cheque', 'cash', 'bank_transfer', 'other');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- =============================================================================
-- CORE TABLES (no FKs to other app tables)
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.tenants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  status text NOT NULL DEFAULT 'active',
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.user_profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text,
  phone text,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.tenant_memberships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE (tenant_id, user_id)
);

-- =============================================================================
-- COMPANIES
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.companies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  name text NOT NULL,
  industry text,
  status text DEFAULT 'active',
  created_at timestamptz DEFAULT now(),
  created_by uuid REFERENCES auth.users(id),
  deleted_at timestamptz
);

-- =============================================================================
-- OPPORTUNITIES (before contracts - contracts reference opportunities)
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.opportunities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  company_id uuid NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  name text NOT NULL,
  amount numeric,
  probability integer CHECK (probability >= 0 AND probability <= 100),
  status opportunity_status NOT NULL DEFAULT 'lead',
  expected_close_date date,
  created_at timestamptz DEFAULT now(),
  created_by uuid REFERENCES auth.users(id),
  deleted_at timestamptz
);

-- =============================================================================
-- CONTRACTS (before cohorts - cohorts reference contracts)
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.contracts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  company_id uuid NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  opportunity_id uuid REFERENCES public.opportunities(id),
  contract_number text,
  name text NOT NULL,
  value numeric NOT NULL,
  start_date date NOT NULL,
  end_date date,
  status contract_status NOT NULL DEFAULT 'draft',
  created_at timestamptz DEFAULT now(),
  created_by uuid REFERENCES auth.users(id),
  deleted_at timestamptz
);

-- =============================================================================
-- COHORTS
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.cohorts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  client_company_id uuid REFERENCES public.companies(id),
  contract_id uuid REFERENCES public.contracts(id),
  start_date date,
  end_date date,
  status text DEFAULT 'planned',
  created_at timestamptz DEFAULT now(),
  created_by uuid REFERENCES auth.users(id),
  deleted_at timestamptz
);

-- =============================================================================
-- APPLICANTS
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.applicants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  cohort_id uuid REFERENCES public.cohorts(id),
  first_name text NOT NULL,
  last_name text NOT NULL,
  email text,
  phone text,
  national_id text,
  source text,
  status applicant_status NOT NULL DEFAULT 'received',
  notes text,
  applied_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now(),
  created_by uuid REFERENCES auth.users(id),
  deleted_at timestamptz
);

-- =============================================================================
-- LEARNERS
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.learners (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  cohort_id uuid REFERENCES public.cohorts(id),
  applicant_id uuid REFERENCES public.applicants(id),
  first_name text NOT NULL,
  last_name text NOT NULL,
  email text,
  phone text,
  national_id text,
  status learner_status NOT NULL DEFAULT 'enrolled',
  onboarding_complete boolean DEFAULT false,
  onboarding_checklist jsonb DEFAULT '{}',
  completed_at timestamptz,
  terminated_at timestamptz,
  retention_expires_at timestamptz,
  created_at timestamptz DEFAULT now(),
  created_by uuid REFERENCES auth.users(id),
  deleted_at timestamptz
);

-- =============================================================================
-- CONTACTS
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.contacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  company_id uuid REFERENCES public.companies(id) ON DELETE CASCADE,
  first_name text NOT NULL,
  last_name text NOT NULL,
  email text,
  phone text,
  role text,
  is_decision_maker boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  created_by uuid REFERENCES auth.users(id),
  deleted_at timestamptz
);

-- =============================================================================
-- INVOICES
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.invoices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  company_id uuid NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  contract_id uuid REFERENCES public.contracts(id),
  cohort_id uuid REFERENCES public.cohorts(id),
  invoice_number text,
  issue_date date NOT NULL DEFAULT CURRENT_DATE,
  due_date date,
  status invoice_status NOT NULL DEFAULT 'draft',
  subtotal numeric NOT NULL DEFAULT 0,
  vat_amount numeric NOT NULL DEFAULT 0,
  total_amount numeric NOT NULL DEFAULT 0,
  notes text,
  pdf_url text,
  created_at timestamptz DEFAULT now(),
  created_by uuid REFERENCES auth.users(id),
  deleted_at timestamptz
);

-- =============================================================================
-- INVOICE ITEMS
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.invoice_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  invoice_id uuid NOT NULL REFERENCES public.invoices(id) ON DELETE CASCADE,
  description text NOT NULL,
  quantity numeric NOT NULL DEFAULT 1,
  unit_price numeric NOT NULL DEFAULT 0,
  line_total numeric NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- =============================================================================
-- PAYMENTS
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  invoice_id uuid NOT NULL REFERENCES public.invoices(id) ON DELETE CASCADE,
  amount numeric NOT NULL,
  payment_date date NOT NULL DEFAULT CURRENT_DATE,
  method payment_method DEFAULT 'eft',
  reference text,
  proof_url text,
  created_at timestamptz DEFAULT now(),
  created_by uuid REFERENCES auth.users(id),
  deleted_at timestamptz
);

-- =============================================================================
-- EXPENSES
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.expenses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  description text NOT NULL,
  category text,
  amount numeric NOT NULL,
  expense_date date NOT NULL DEFAULT CURRENT_DATE,
  receipt_url text,
  created_at timestamptz DEFAULT now(),
  created_by uuid REFERENCES auth.users(id),
  deleted_at timestamptz
);

-- =============================================================================
-- DOCUMENTS
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  owner_type text NOT NULL,
  owner_id uuid NOT NULL,
  path text NOT NULL,
  doc_type text,
  uploaded_at timestamptz DEFAULT now(),
  uploaded_by uuid REFERENCES auth.users(id),
  verified_at timestamptz,
  verified_by uuid REFERENCES auth.users(id),
  deleted_at timestamptz
);

-- =============================================================================
-- HISTORY / AUDIT TABLES
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.applicant_status_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  applicant_id uuid NOT NULL REFERENCES public.applicants(id) ON DELETE CASCADE,
  from_status applicant_status,
  to_status applicant_status NOT NULL,
  changed_at timestamptz DEFAULT now(),
  changed_by uuid REFERENCES auth.users(id),
  reason text
);

CREATE TABLE IF NOT EXISTS public.learner_status_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  learner_id uuid NOT NULL REFERENCES public.learners(id) ON DELETE CASCADE,
  from_status learner_status,
  to_status learner_status NOT NULL,
  changed_at timestamptz DEFAULT now(),
  changed_by uuid REFERENCES auth.users(id),
  reason text
);

CREATE TABLE IF NOT EXISTS public.attendance_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  learner_id uuid NOT NULL REFERENCES public.learners(id) ON DELETE CASCADE,
  cohort_id uuid REFERENCES public.cohorts(id),
  session_date date NOT NULL,
  present boolean NOT NULL,
  created_at timestamptz DEFAULT now(),
  created_by uuid REFERENCES auth.users(id)
);

CREATE TABLE IF NOT EXISTS public.audit_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES public.tenants(id) ON DELETE SET NULL,
  user_id uuid REFERENCES auth.users(id),
  entity_type text NOT NULL,
  entity_id uuid,
  action text NOT NULL,
  metadata jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

-- =============================================================================
-- RLS HELPER
-- =============================================================================

CREATE OR REPLACE FUNCTION public.is_tenant_member(p_tenant_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.tenant_memberships m
    WHERE m.tenant_id = p_tenant_id AND m.user_id = auth.uid()
  );
END;
$$;

-- =============================================================================
-- ROW LEVEL SECURITY
-- =============================================================================

ALTER TABLE public.tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tenant_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.opportunities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contracts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cohorts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.applicants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoice_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.applicant_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learner_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_log ENABLE ROW LEVEL SECURITY;

-- User profiles: own profile only
DROP POLICY IF EXISTS "users_select_own_profile" ON public.user_profiles;
CREATE POLICY "users_select_own_profile" ON public.user_profiles FOR SELECT USING (auth.uid() = id);
DROP POLICY IF EXISTS "users_update_own_profile" ON public.user_profiles;
CREATE POLICY "users_update_own_profile" ON public.user_profiles FOR UPDATE USING (auth.uid() = id);
DROP POLICY IF EXISTS "users_insert_own_profile" ON public.user_profiles;
CREATE POLICY "users_insert_own_profile" ON public.user_profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Tenant memberships: own memberships only
DROP POLICY IF EXISTS "memberships_select_own" ON public.tenant_memberships;
CREATE POLICY "memberships_select_own" ON public.tenant_memberships FOR SELECT USING (auth.uid() = user_id);

-- Tenants: members can select
DROP POLICY IF EXISTS "tenants_select_members" ON public.tenants;
CREATE POLICY "tenants_select_members" ON public.tenants FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.tenant_memberships m WHERE m.tenant_id = id AND m.user_id = auth.uid())
);

-- Generic tenant-scoped policies (select, insert, update, delete for members)
DO $$
DECLARE
  t text;
  tables text[] := ARRAY['companies','opportunities','contracts','cohorts','applicants','learners','contacts','invoices','invoice_items','payments','expenses','documents','applicant_status_history','learner_status_history','attendance_records'];
BEGIN
  FOREACH t IN ARRAY tables
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS "select_tenant" ON public.%I', t);
    EXECUTE format('CREATE POLICY "select_tenant" ON public.%I FOR SELECT USING (public.is_tenant_member(tenant_id))', t);
    EXECUTE format('DROP POLICY IF EXISTS "insert_tenant" ON public.%I', t);
    EXECUTE format('CREATE POLICY "insert_tenant" ON public.%I FOR INSERT WITH CHECK (public.is_tenant_member(tenant_id))', t);
    EXECUTE format('DROP POLICY IF EXISTS "update_tenant" ON public.%I', t);
    EXECUTE format('CREATE POLICY "update_tenant" ON public.%I FOR UPDATE USING (public.is_tenant_member(tenant_id))', t);
    EXECUTE format('DROP POLICY IF EXISTS "delete_tenant" ON public.%I', t);
    EXECUTE format('CREATE POLICY "delete_tenant" ON public.%I FOR DELETE USING (public.is_tenant_member(tenant_id))', t);
  END LOOP;
END $$;

-- Audit log: members can select/insert for their tenants
DROP POLICY IF EXISTS "audit_select" ON public.audit_log;
CREATE POLICY "audit_select" ON public.audit_log FOR SELECT USING (
  tenant_id IS NULL OR public.is_tenant_member(tenant_id)
);
DROP POLICY IF EXISTS "audit_insert" ON public.audit_log;
CREATE POLICY "audit_insert" ON public.audit_log FOR INSERT WITH CHECK (
  tenant_id IS NULL OR public.is_tenant_member(tenant_id)
);

-- =============================================================================
-- SEED DATA (optional - for demo)
-- =============================================================================

-- Seed demo tenant (run once; safe to skip if already exists)
INSERT INTO public.tenants (id, name, status)
SELECT '00000000-0000-0000-0000-000000000001'::uuid, 'ESD Test Tenant', 'active'
WHERE NOT EXISTS (SELECT 1 FROM public.tenants WHERE id = '00000000-0000-0000-0000-000000000001'::uuid);

import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from './components/ProtectedRoute';
import { LoginPage } from './pages/LoginPage';
import { AppLayout } from './layout/AppLayout';
import { DashboardPage } from './pages/DashboardPage';
import { ApplicantsPage } from './pages/ApplicantsPage';
import { LearnersPage } from './pages/LearnersPage';
import { LearnerDetailsPage } from './pages/LearnerDetailsPage';
import { CompaniesPage } from './pages/CompaniesPage';
import { CompanyDetailsPage } from './pages/CompanyDetailsPage';
import { FinanceLayout } from './layout/FinanceLayout';
import { InvoicesPage } from './pages/InvoicesPage';
import { PaymentsPage } from './pages/PaymentsPage';
import { ExpensesPage } from './pages/ExpensesPage';
import { ReportsPage } from './pages/ReportsPage';
import DocumentsPage from './pages/DocumentsPage';
import { ApplyPage } from './pages/ApplyPage';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/recruitment/applicants" element={<ApplicantsPage />} />
            <Route path="/learners" element={<LearnersPage />} />
            <Route path="/learners/:id" element={<LearnerDetailsPage />} />
            <Route path="/crm/companies" element={<CompaniesPage />} />
            <Route path="/crm/companies/:id" element={<CompanyDetailsPage />} />
            <Route path="/finance" element={<FinanceLayout />}>
              <Route index element={<Navigate to="/finance/invoices" replace />} />
              <Route path="invoices" element={<InvoicesPage />} />
              <Route path="payments" element={<PaymentsPage />} />
              <Route path="expenses" element={<ExpensesPage />} />
            </Route>
            <Route path="/documents" element={<DocumentsPage />} />
            <Route path="/reports" element={<ReportsPage />} />
          </Route>
        </Route>
        <Route path="/apply/:cohort" element={<ApplyPage />} />
      </Routes>
    </BrowserRouter>
  );
}


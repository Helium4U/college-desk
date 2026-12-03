/*
 * CollegeDesk — main application shell with React Router.
 * Defines public and protected routes with role-based access control.
 */

import * as React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import './index.css';
import { Providers } from '@/providers';
import { PublicShell } from '@/components/layout/public-shell';
import { MainLayout } from '@/components/layout/main-layout';
import { RequireAuth } from '@/components/layout/require-auth';
import { GuestOnly } from '@/components/layout/guest-only';
import { ROUTES } from '@/router/routes';

// Public pages
const Home = React.lazy(() => import('@/features/public/pages/home'));
const About = React.lazy(() => import('@/features/public/pages/about'));
const Services = React.lazy(() => import('@/features/public/pages/services'));
const Contact = React.lazy(() => import('@/features/public/pages/contact'));
const FAQ = React.lazy(() => import('@/features/public/pages/faq'));
const Privacy = React.lazy(() => import('@/features/public/pages/privacy'));
const Terms = React.lazy(() => import('@/features/public/pages/terms'));

// Public service pages
const AdmissionEnquiry = React.lazy(() => import('@/features/admissions/enquiry-page'));
const BookAppointment = React.lazy(() => import('@/features/appointments/book-page'));
const Track = React.lazy(() => import('@/features/service-requests/track-page'));

// Auth pages
const StaffLogin = React.lazy(() => import('@/features/auth/pages/staff-login'));
const StudentLogin = React.lazy(() => import('@/features/auth/pages/student-login'));
const StudentRegister = React.lazy(() => import('@/features/auth/pages/student-register'));
const ResetPassword = React.lazy(() => import('@/features/auth/pages/reset-password'));
const Unauthorized = React.lazy(() => import('@/features/auth/pages/unauthorized'));
const SessionExpired = React.lazy(() => import('@/features/auth/pages/session-expired'));

// Student pages
const StudentDashboard = React.lazy(() => import('@/features/students/dashboard'));
const StudentProfile = React.lazy(() => import('@/features/students/profile'));
const StudentFees = React.lazy(() => import('@/features/students/fees'));
const StudentReceipts = React.lazy(() => import('@/features/students/receipts'));
const StudentAppointments = React.lazy(() => import('@/features/students/appointments'));
const StudentCertificates = React.lazy(() => import('@/features/students/certificates'));
const StudentServiceRequests = React.lazy(() => import('@/features/students/service-requests'));
const StudentNotifications = React.lazy(() => import('@/features/students/notifications'));

// Staff / role dashboards
const AdmissionDashboard = React.lazy(() => import('@/features/admissions/dashboard'));
const AccountsDashboard = React.lazy(() => import('@/features/fees/accounts-dashboard'));
const OfficeDashboard = React.lazy(() => import('@/features/service-requests/office-dashboard'));
const DepartmentDashboard = React.lazy(() => import('@/features/departments/dashboard'));

// Admin pages
const AdminDashboard = React.lazy(() => import('@/features/administration/dashboard'));
const AdminStaff = React.lazy(() => import('@/features/administration/staff-manager'));
const AdminRoles = React.lazy(() => import('@/features/administration/roles'));
const AdminInstitution = React.lazy(() => import('@/features/administration/institution'));
const AdminCourses = React.lazy(() => import('@/features/administration/courses'));
const AdminDepartments = React.lazy(() => import('@/features/administration/departments'));
const AdminAcademicYears = React.lazy(() => import('@/features/administration/academic-years'));
const AdminAdmissionCategories = React.lazy(() => import('@/features/administration/admission-categories'));
const AdminServiceCatalogue = React.lazy(() => import('@/features/administration/service-catalogue'));
const AdminAppointmentSettings = React.lazy(() => import('@/features/administration/appointment-settings'));
const AdminHolidays = React.lazy(() => import('@/features/administration/holidays'));
const AdminFeeCategories = React.lazy(() => import('@/features/administration/fee-categories'));
const AdminFeeStructure = React.lazy(() => import('@/features/administration/fee-structure'));
const AdminNotifications = React.lazy(() => import('@/features/administration/notifications'));
const AdminDocumentRequirements = React.lazy(() => import('@/features/administration/document-requirements'));
const AdminReceiptConfig = React.lazy(() => import('@/features/administration/receipt-config'));
const AdminDataRetention = React.lazy(() => import('@/features/administration/data-retention'));
const AdminAuditLogs = React.lazy(() => import('@/features/administration/audit-logs'));
const AdminReports = React.lazy(() => import('@/features/reports/reports'));
const AdminSystemHealth = React.lazy(() => import('@/features/administration/system-health'));

function PublicLayout() {
  return (
    <PublicShell>
      <React.Suspense
        fallback={
          <div className="flex items-center justify-center py-24">
            <div className="h-8 w-8 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" />
          </div>
        }
      >
        <Outlet />
      </React.Suspense>
    </PublicShell>
  );
}

function Suspense({ children }: { children: React.ReactNode }) {
  return (
    <React.Suspense
      fallback={
        <div className="flex items-center justify-center py-24">
          <div className="h-8 w-8 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      {children}
    </React.Suspense>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Providers>
        <Routes>
          {/* Public routes with shell */}
          <Route element={<PublicLayout />}>
            <Route path={ROUTES.home} element={<Home />} />
            <Route path={ROUTES.about} element={<About />} />
            <Route path={ROUTES.services} element={<Services />} />
            <Route path={ROUTES.admission} element={<AdmissionEnquiry />} />
            <Route path={ROUTES.appointment} element={<BookAppointment />} />
            <Route path={ROUTES.track} element={<Track />} />
            <Route path={ROUTES.contact} element={<Contact />} />
            <Route path={ROUTES.faq} element={<FAQ />} />
            <Route path={ROUTES.privacy} element={<Privacy />} />
            <Route path={ROUTES.terms} element={<Terms />} />
          </Route>

          {/* Auth routes */}
          <Route path={ROUTES.staffLogin} element={<GuestOnly><StaffLogin /></GuestOnly>} />
          <Route path={ROUTES.studentLogin} element={<GuestOnly><StudentLogin /></GuestOnly>} />
          <Route path={ROUTES.studentRegister} element={<GuestOnly><StudentRegister /></GuestOnly>} />
          <Route path={ROUTES.resetPassword} element={<ResetPassword />} />

          {/* Unauthorized / session */}
          <Route path={ROUTES.unauthorized} element={<Unauthorized />} />
          <Route path={ROUTES.sessionExpired} element={<SessionExpired />} />

          {/* Student routes */}
          <Route
            path="/student/*"
            element={
              <RequireAuth allowedRoles={['student', 'parent', 'applicant']}>
                <MainLayout>
                  <Suspense>
                    <Routes>
                      <Route path="dashboard" element={<StudentDashboard />} />
                      <Route path="profile" element={<StudentProfile />} />
                      <Route path="fees" element={<StudentFees />} />
                      <Route path="receipts" element={<StudentReceipts />} />
                      <Route path="appointments" element={<StudentAppointments />} />
                      <Route path="certificates" element={<StudentCertificates />} />
                      <Route path="service-requests" element={<StudentServiceRequests />} />
                      <Route path="notifications" element={<StudentNotifications />} />
                      <Route path="*" element={<Navigate to="dashboard" replace />} />
                    </Routes>
                  </Suspense>
                </MainLayout>
              </RequireAuth>
            }
          />

          {/* Admission officer routes */}
          <Route
            path="/admission/*"
            element={
              <RequireAuth allowedRoles={['admission_officer', 'administrator', 'super_admin']}>
                <MainLayout>
                  <Suspense>
                    <Routes>
                      <Route path="dashboard" element={<AdmissionDashboard />} />
                      <Route path="enquiries" element={<AdmissionDashboard />} />
                      <Route path="*" element={<Navigate to="dashboard" replace />} />
                    </Routes>
                  </Suspense>
                </MainLayout>
              </RequireAuth>
            }
          />

          {/* Accountant routes */}
          <Route
            path="/accounts/*"
            element={
              <RequireAuth allowedRoles={['accountant', 'administrator', 'super_admin']}>
                <MainLayout>
                  <Suspense>
                    <Routes>
                      <Route path="dashboard" element={<AccountsDashboard />} />
                      <Route path="*" element={<Navigate to="dashboard" replace />} />
                    </Routes>
                  </Suspense>
                </MainLayout>
              </RequireAuth>
            }
          />

          {/* Office staff routes */}
          <Route
            path="/office/*"
            element={
              <RequireAuth allowedRoles={['office_staff', 'department_staff', 'head_of_department', 'administrator', 'super_admin']}>
                <MainLayout>
                  <Suspense>
                    <Routes>
                      <Route path="dashboard" element={<OfficeDashboard />} />
                      <Route path="*" element={<Navigate to="dashboard" replace />} />
                    </Routes>
                  </Suspense>
                </MainLayout>
              </RequireAuth>
            }
          />

          {/* Department routes */}
          <Route
            path="/department/*"
            element={
              <RequireAuth allowedRoles={['department_staff', 'head_of_department', 'administrator', 'super_admin']}>
                <MainLayout>
                  <Suspense>
                    <Routes>
                      <Route path="dashboard" element={<DepartmentDashboard />} />
                      <Route path="*" element={<Navigate to="dashboard" replace />} />
                    </Routes>
                  </Suspense>
                </MainLayout>
              </RequireAuth>
            }
          />

          {/* Administrator routes */}
          <Route
            path="/admin/*"
            element={
              <RequireAuth allowedRoles={['administrator', 'super_admin']}>
                <MainLayout>
                  <Suspense>
                    <Routes>
                      <Route path="dashboard" element={<AdminDashboard />} />
                      <Route path="staff" element={<AdminStaff />} />
                      <Route path="roles" element={<AdminRoles />} />
                      <Route path="institution" element={<AdminInstitution />} />
                      <Route path="courses" element={<AdminCourses />} />
                      <Route path="departments" element={<AdminDepartments />} />
                      <Route path="academic-years" element={<AdminAcademicYears />} />
                      <Route path="admission-categories" element={<AdminAdmissionCategories />} />
                      <Route path="service-catalogue" element={<AdminServiceCatalogue />} />
                      <Route path="appointment-settings" element={<AdminAppointmentSettings />} />
                      <Route path="holidays" element={<AdminHolidays />} />
                      <Route path="fee-categories" element={<AdminFeeCategories />} />
                      <Route path="fee-structure" element={<AdminFeeStructure />} />
                      <Route path="notifications" element={<AdminNotifications />} />
                      <Route path="document-requirements" element={<AdminDocumentRequirements />} />
                      <Route path="receipt-config" element={<AdminReceiptConfig />} />
                      <Route path="data-retention" element={<AdminDataRetention />} />
                      <Route path="audit-logs" element={<AdminAuditLogs />} />
                      <Route path="reports" element={<AdminReports />} />
                      <Route path="system-health" element={<AdminSystemHealth />} />
                      <Route path="*" element={<Navigate to="dashboard" replace />} />
                    </Routes>
                  </Suspense>
                </MainLayout>
              </RequireAuth>
            }
          />

          {/* Catch-all */}
          <Route path="*" element={<Navigate to={ROUTES.home} replace />} />
        </Routes>
      </Providers>
    </BrowserRouter>
  );
}

export default App;

/*
 * Application route definitions for CollegeDesk.
 */

export const ROUTES = {
  // Public
  home: '/',
  about: '/about',
  services: '/services',
  admission: '/admission',
  appointment: '/book-appointment',
  track: '/track',
  contact: '/contact',
  faq: '/faq',
  privacy: '/privacy',
  terms: '/terms',
  staffLogin: '/staff/login',
  studentLogin: '/student/login',
  studentRegister: '/student/register',
  resetPassword: '/reset-password',

  // Student
  studentDashboard: '/student/dashboard',
  studentProfile: '/student/profile',
  studentFees: '/student/fees',
  studentReceipts: '/student/receipts',
  studentAppointments: '/student/appointments',
  studentCertificates: '/student/certificates',
  studentServiceRequests: '/student/service-requests',
  studentNotifications: '/student/notifications',

  // Staff / role dashboards
  admissionDashboard: '/admission/dashboard',
  accountsDashboard: '/accounts/dashboard',
  officeDashboard: '/office/dashboard',
  departmentDashboard: '/department/dashboard',

  // Admin
  adminDashboard: '/admin/dashboard',
  adminStaff: '/admin/staff',
  adminRoles: '/admin/roles',
  adminInstitution: '/admin/institution',
  adminCourses: '/admin/courses',
  adminDepartments: '/admin/departments',
  adminAcademicYears: '/admin/academic-years',
  adminAdmissionCategories: '/admin/admission-categories',
  adminServiceCatalogue: '/admin/service-catalogue',
  adminAppointmentSettings: '/admin/appointment-settings',
  adminHolidays: '/admin/holidays',
  adminFeeCategories: '/admin/fee-categories',
  adminFeeStructure: '/admin/fee-structure',
  adminNotifications: '/admin/notifications',
  adminDocumentRequirements: '/admin/document-requirements',
  adminReceiptConfig: '/admin/receipt-config',
  adminDataRetention: '/admin/data-retention',
  adminAuditLogs: '/admin/audit-logs',
  adminReports: '/admin/reports',
  adminSystemHealth: '/admin/system-health',

  // Unauthorized / session
  unauthorized: '/unauthorized',
  sessionExpired: '/session-expired',
} as const;

export type RouteName = keyof typeof ROUTES;

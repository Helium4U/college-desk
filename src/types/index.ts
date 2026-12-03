/* Shared application types for CollegeDesk */

export type Role =
  | 'super_admin'
  | 'administrator'
  | 'accountant'
  | 'admission_officer'
  | 'department_staff'
  | 'head_of_department'
  | 'office_staff'
  | 'student'
  | 'parent'
  | 'applicant';

export type UserStatus = 'active' | 'inactive' | 'invited' | 'deactivated';

export interface UserProfile {
  id: string;
  email: string | null;
  full_name: string | null;
  phone: string | null;
  role: Role | null;
  status: UserStatus;
  student_id: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface RolePermission {
  role: Role;
  resource: string;
  can_create: boolean;
  can_read: boolean;
  can_update: boolean;
  can_delete: boolean;
}

export interface Institution {
  id: string;
  name: string;
  address: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  logo_url: string | null;
  timezone: string;
  academic_year: string;
  receipt_prefix: string;
  created_at: string;
  updated_at: string;
}

export interface Course {
  id: string;
  name: string;
  code: string | null;
  department_id: string | null;
  is_active: boolean;
  created_at: string;
}

export interface Department {
  id: string;
  name: string;
  code: string | null;
  head_id: string | null;
  is_active: boolean;
  created_at: string;
}

export interface AcademicYear {
  id: string;
  name: string;
  start_date: string | null;
  end_date: string | null;
  is_current: boolean;
}

export interface AdmissionCategory {
  id: string;
  name: string;
  description: string | null;
  is_active: boolean;
  sort_order: number;
  created_at: string;
}

export interface Student {
  id: string;
  user_id: string | null;
  student_id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  course_id: string | null;
  department_id: string | null;
  academic_year_id: string | null;
  admission_category: string | null;
  admission_number: string | null;
  date_of_birth: string | null;
  gender: string | null;
  address: string | null;
  parent_name: string | null;
  parent_phone: string | null;
  photo_url: string | null;
  status: 'active' | 'inactive' | 'graduated' | 'withdrawn';
  created_at: string;
  updated_at: string;
}

export interface Applicant {
  id: string;
  reference_number: string;
  full_name: string;
  mobile: string;
  email: string | null;
  parent_name: string | null;
  parent_phone: string | null;
  course_id: string | null;
  admission_category: string | null;
  entrance_exam: string | null;
  entrance_rank: string | null;
  previous_qualification: string | null;
  passing_year: number | null;
  enquiry_source: string | null;
  preferred_appointment_date: string | null;
  description: string | null;
  status: string;
  assigned_to: string | null;
  created_at: string;
  updated_at: string;
}

export interface AppointmentType {
  id: string;
  name: string;
  description: string | null;
  department_id: string | null;
  slot_duration_minutes: number;
  max_bookings_per_slot: number;
  is_active: boolean;
  color: string | null;
  created_at: string;
}

export interface AppointmentSlot {
  id: string;
  appointment_type_id: string | null;
  date: string;
  start_time: string;
  end_time: string;
  capacity: number;
  booked_count: number;
  is_available: boolean;
  created_at: string;
}

export interface Appointment {
  id: string;
  appointment_number: string;
  applicant_id: string | null;
  student_id: string | null;
  appointment_type_id: string | null;
  department_id: string | null;
  purpose: string | null;
  appointment_date: string;
  start_time: string;
  end_time: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed' | 'no_show';
  assigned_staff_id: string | null;
  remarks: string | null;
  check_in_at: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface FeeCategory {
  id: string;
  name: string;
  description: string | null;
  is_active: boolean;
  sort_order: number;
  created_at: string;
}

export interface FeeStructure {
  id: string;
  academic_year_id: string;
  course_id: string;
  semester: string | null;
  student_category: string | null;
  fee_category_id: string;
  amount_paise: number;
  due_date: string | null;
  installments: number;
  concession_paise: number;
  scholarship_paise: number;
  is_active: boolean;
  created_at: string;
}

export interface StudentFeeAssignment {
  id: string;
  student_id: string;
  fee_structure_id: string;
  amount_paise: number;
  paid_paise: number;
  adjustment_paise: number;
  due_date: string | null;
  status: 'pending' | 'partial' | 'paid' | 'overdue' | 'waived';
  created_at: string;
  updated_at: string;
}

export interface Payment {
  id: string;
  transaction_id: string;
  student_id: string | null;
  applicant_id: string | null;
  fee_assignment_id: string | null;
  amount_paise: number;
  currency: string;
  mode: 'cash' | 'bank_transfer' | 'upi' | 'card' | 'cheque' | 'online' | 'other';
  reference_number: string | null;
  gateway_payment_id: string | null;
  status: 'pending' | 'verified' | 'failed' | 'refunded' | 'reversed';
  verified_by: string | null;
  verified_at: string | null;
  receipt_id: string | null;
  paid_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface PaymentEvent {
  id: string;
  payment_id: string;
  event_type: 'created' | 'verified' | 'failed' | 'refunded' | 'reversed';
  event_data: Record<string, unknown> | null;
  created_by: string | null;
  created_at: string;
}

export interface Receipt {
  id: string;
  receipt_number: string;
  payment_id: string;
  student_id: string | null;
  applicant_id: string | null;
  amount_paise: number;
  issued_at: string;
  issued_by: string | null;
  is_cancelled: boolean;
  cancelled_at: string | null;
  cancelled_by: string | null;
  reversal_reason: string | null;
  created_at: string;
}

export interface CertificateType {
  id: string;
  name: string;
  description: string | null;
  department_id: string | null;
  processing_days: number;
  fee_paise: number;
  is_active: boolean;
  requires_documents: boolean;
  created_at: string;
}

export interface CertificateRequest {
  id: string;
  request_number: string;
  student_id: string;
  certificate_type_id: string;
  purpose: string | null;
  required_by_date: string | null;
  application_date: string;
  delivery_preference: 'collection' | 'delivery';
  processing_department_id: string | null;
  assigned_staff_id: string | null;
  status: 'submitted' | 'under_review' | 'additional_info_required' | 'approved' | 'processing' | 'ready_for_collection' | 'completed' | 'rejected' | 'cancelled';
  internal_notes: string | null;
  student_visible_remarks: string | null;
  completion_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface ServiceCategory {
  id: string;
  name: string;
  description: string | null;
  department_id: string | null;
  is_active: boolean;
  sort_order: number;
  created_at: string;
}

export interface ServiceRequest {
  id: string;
  reference_number: string;
  requester_id: string;
  requester_type: 'student' | 'applicant' | 'parent' | 'staff';
  service_category_id: string;
  subject: string;
  description: string | null;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  assigned_department_id: string | null;
  assigned_staff_id: string | null;
  status: 'submitted' | 'assigned' | 'under_review' | 'waiting_for_student' | 'in_progress' | 'resolved' | 'closed' | 'reopened';
  target_response_date: string | null;
  resolution_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface ServiceRequestComment {
  id: string;
  service_request_id: string;
  author_id: string | null;
  author_type: 'staff' | 'student' | 'applicant';
  comment: string;
  is_internal: boolean;
  created_at: string;
}

export interface DocumentRequirement {
  id: string;
  service_type: string;
  service_subtype: string | null;
  document_name: string;
  is_required: boolean;
  accepted_types: string | null;
  max_size_mb: number;
  created_at: string;
}

export interface UploadedDocument {
  id: string;
  entity_type: 'admission_enquiry' | 'certificate_request' | 'service_request' | 'student_profile' | 'payment';
  entity_id: string;
  student_id: string | null;
  file_name: string;
  file_path: string;
  file_size: number;
  mime_type: string;
  uploaded_by: string | null;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  type: string;
  title: string;
  message: string | null;
  data: Record<string, unknown> | null;
  is_read: boolean;
  read_at: string | null;
  created_at: string;
}

export interface NotificationPreference {
  id: string;
  user_id: string;
  email_enabled: boolean;
  sms_enabled: boolean;
  whatsapp_enabled: boolean;
  in_app_enabled: boolean;
  created_at: string;
  updated_at: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string | null;
  audience: 'all' | 'students' | 'staff' | 'applicants';
  published: boolean;
  published_at: string | null;
  expires_at: string | null;
  created_by: string | null;
  created_at: string;
}

export interface AuditLog {
  id: string;
  user_id: string | null;
  action: string;
  resource_type: string | null;
  resource_id: string | null;
  details: Record<string, unknown> | null;
  ip_address: string | null;
  created_at: string;
}

export interface Holiday {
  id: string;
  name: string;
  date: string;
  is_recurring: boolean;
  created_at: string;
}

export interface StaffAssignment {
  id: string;
  staff_id: string;
  department_id: string | null;
  is_primary: boolean;
  created_at: string;
}

export interface InstitutionSetting {
  id: string;
  key: string;
  value: string | null;
  updated_at: string;
}

export interface PaginationParams {
  page: number;
  pageSize: number;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface AuthUser {
  id: string;
  email: string | null;
  full_name: string | null;
  phone: string | null;
  role: Role | null;
  student_id: string | null;
  status: UserStatus;
  avatar_url: string | null;
}

/*
 * Shared Zod validation schemas for CollegeDesk forms.
 * All user inputs must be validated both on the client and on the server.
 */

import { z } from 'zod';

// Common reusable patterns
const email = z.string().email('Enter a valid email address');
const mobile = z
  .string()
  .min(10, 'Mobile number must be at least 10 digits')
  .max(15, 'Mobile number is too long')
  .regex(/^[0-9+\-\s()]+$/, 'Enter a valid mobile number');
const name = z
  .string()
  .min(2, 'Name must be at least 2 characters')
  .max(100, 'Name is too long')
  .trim();

// Authentication
export const registerSchema = z.object({
  full_name: name,
  email,
  mobile,
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password is too long'),
  confirm_password: z.string(),
  role: z.enum(['student', 'parent', 'applicant']).default('student'),
}).refine((data) => data.password === data.confirm_password, {
  message: 'Passwords do not match',
  path: ['confirm_password'],
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Enter your password'),
});

export const forgotPasswordSchema = z.object({
  email,
});

export const resetPasswordSchema = z.object({
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password is too long'),
  confirm_password: z.string(),
}).refine((data) => data.password === data.confirm_password, {
  message: 'Passwords do not match',
  path: ['confirm_password'],
});

// Profile
export const profileSchema = z.object({
  full_name: name.optional(),
  phone: mobile.optional(),
  address: z.string().max(500, 'Address is too long').optional().or(z.literal('')),
  date_of_birth: z.string().optional().or(z.literal('')),
  gender: z.enum(['male', 'female', 'other', 'prefer_not_to_say']).optional(),
  parent_name: z.string().max(100, 'Name is too long').optional().or(z.literal('')),
  parent_phone: mobile.optional().or(z.literal('')),
});

// Admission enquiry
export const admissionEnquirySchema = z.object({
  full_name: name,
  mobile,
  email: email.optional().or(z.literal('')),
  parent_name: z.string().max(100, 'Name is too long').optional().or(z.literal('')),
  parent_phone: mobile.optional().or(z.literal('')),
  course_id: z.string().uuid('Select a valid course'),
  admission_category: z.string().min(1, 'Select an admission category'),
  entrance_exam: z.string().optional().or(z.literal('')),
  entrance_rank: z.string().optional().or(z.literal('')),
  previous_qualification: z.string().max(200).optional().or(z.literal('')),
  passing_year: z
    .number({ message: 'Enter a valid year' })
    .min(1900)
    .max(2100)
    .optional(),
  enquiry_source: z.string().optional().or(z.literal('')),
  preferred_appointment_date: z.string().optional().or(z.literal('')),
  description: z.string().max(2000, 'Description is too long').optional().or(z.literal('')),
  consent: z.literal(true, {
    message: 'You must consent to the privacy notice',
  }),
});

// Appointment booking
export const appointmentSchema = z.object({
  appointment_type_id: z.string().uuid('Select an appointment type'),
  department_id: z.string().uuid('Select a department').optional(),
  purpose: z.string().min(3, 'Purpose must be at least 3 characters').max(500),
  appointment_date: z.string().min(1, 'Select a date'),
  start_time: z.string().min(1, 'Select a time slot'),
  remarks: z.string().max(1000).optional().or(z.literal('')),
  consent: z.literal(true, {
    message: 'You must consent to booking-related notifications',
  }),
});

// Certificate request
export const certificateRequestSchema = z.object({
  certificate_type_id: z.string().uuid('Select a certificate type'),
  purpose: z.string().min(3, 'Purpose must be at least 3 characters').max(500),
  required_by_date: z.string().optional().or(z.literal('')),
  delivery_preference: z.enum(['collection', 'delivery']).default('collection'),
});

// Service request
export const serviceRequestSchema = z.object({
  service_category_id: z.string().uuid('Select a service category'),
  subject: z.string().min(3, 'Subject must be at least 3 characters').max(200),
  description: z.string().min(10, 'Description must be at least 10 characters').max(2000),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).default('medium'),
});

// Fee structure
export const feeStructureSchema = z.object({
  academic_year_id: z.string().uuid('Select an academic year'),
  course_id: z.string().uuid('Select a course'),
  semester: z.string().optional().or(z.literal('')),
  student_category: z.string().optional().or(z.literal('')),
  fee_category_id: z.string().uuid('Select a fee category'),
  amount_paise: z
    .number({ message: 'Enter a valid amount' })
    .min(0, 'Amount cannot be negative'),
  due_date: z.string().optional().or(z.literal('')),
  installments: z
    .number({ message: 'Enter a valid number' })
    .min(1, 'Installments must be at least 1')
    .max(24, 'Installments cannot exceed 24')
    .default(1),
  concession_paise: z
    .number({ message: 'Enter a valid amount' })
    .min(0, 'Concession cannot be negative')
    .default(0),
  scholarship_paise: z
    .number({ message: 'Enter a valid amount' })
    .min(0, 'Scholarship cannot be negative')
    .default(0),
});

// Payment recording
export const paymentRecordSchema = z.object({
  student_id: z.string().uuid('Select a valid student').optional(),
  applicant_id: z.string().uuid('Select a valid applicant').optional(),
  fee_assignment_id: z.string().uuid('Select a fee assignment').optional(),
  amount_paise: z
    .number({ message: 'Enter a valid amount' })
    .positive('Amount must be greater than zero'),
  mode: z.enum([
    'cash', 'bank_transfer', 'upi', 'card', 'cheque', 'online', 'other',
  ]),
  reference_number: z.string().max(200).optional().or(z.literal('')),
  paid_at: z.string().min(1, 'Select a payment date'),
});

// Receipt cancellation
export const receiptCancellationSchema = z.object({
  reversal_reason: z
    .string()
    .min(5, 'Reason must be at least 5 characters')
    .max(500, 'Reason is too long'),
});

// Export type helpers
export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type ProfileInput = z.infer<typeof profileSchema>;
export type AdmissionEnquiryInput = z.infer<typeof admissionEnquirySchema>;
export type AppointmentInput = z.infer<typeof appointmentSchema>;
export type CertificateRequestInput = z.infer<typeof certificateRequestSchema>;
export type ServiceRequestInput = z.infer<typeof serviceRequestSchema>;
export type FeeStructureInput = z.infer<typeof feeStructureSchema>;
export type PaymentRecordInput = z.infer<typeof paymentRecordSchema>;
export type ReceiptCancellationInput = z.infer<typeof receiptCancellationSchema>;

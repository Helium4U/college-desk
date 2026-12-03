import { describe, expect, it } from 'vitest';
import {
  admissionEnquirySchema,
  appointmentSchema,
  certificateRequestSchema,
  feeStructureSchema,
  loginSchema,
  paymentRecordSchema,
  receiptCancellationSchema,
  registerSchema,
  serviceRequestSchema,
} from '@/validation';

const UUID = '11111111-2222-4333-8444-555555555555';

describe('registerSchema', () => {
  const valid = {
    full_name: 'Anita Sharma',
    email: 'anita@example.com',
    mobile: '9876543210',
    password: 'correct-horse',
    confirm_password: 'correct-horse',
  };

  it('accepts valid student registration and defaults the role', () => {
    const result = registerSchema.safeParse(valid);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.role).toBe('student');
    }
  });

  it('rejects mismatched passwords on the confirm field', () => {
    const result = registerSchema.safeParse({ ...valid, confirm_password: 'different' });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.path).toEqual(['confirm_password']);
    }
  });

  it('does not allow public registration of staff roles', () => {
    const result = registerSchema.safeParse({ ...valid, role: 'administrator' });
    expect(result.success).toBe(false);
  });

  it('rejects short passwords and invalid emails', () => {
    expect(registerSchema.safeParse({ ...valid, password: 'short', confirm_password: 'short' }).success).toBe(false);
    expect(registerSchema.safeParse({ ...valid, email: 'not-an-email' }).success).toBe(false);
  });
});

describe('loginSchema', () => {
  it('requires an email and a password', () => {
    expect(loginSchema.safeParse({ email: 'a@b.com', password: 'x' }).success).toBe(true);
    expect(loginSchema.safeParse({ email: 'a@b.com', password: '' }).success).toBe(false);
    expect(loginSchema.safeParse({ email: 'nope', password: 'x' }).success).toBe(false);
  });
});

describe('admissionEnquirySchema', () => {
  const valid = {
    full_name: 'Ravi Kumar',
    mobile: '9876543210',
    course_id: UUID,
    admission_category: 'general',
    consent: true as const,
  };

  it('accepts a minimal valid enquiry', () => {
    expect(admissionEnquirySchema.safeParse(valid).success).toBe(true);
  });

  it('requires explicit consent', () => {
    const result = admissionEnquirySchema.safeParse({ ...valid, consent: false });
    expect(result.success).toBe(false);
  });

  it('requires a valid course uuid', () => {
    expect(admissionEnquirySchema.safeParse({ ...valid, course_id: 'not-a-uuid' }).success).toBe(false);
  });
});

describe('appointmentSchema', () => {
  const valid = {
    appointment_type_id: UUID,
    purpose: 'Discuss admission documents',
    appointment_date: '2026-11-02',
    start_time: '10:00',
    consent: true as const,
  };

  it('accepts a valid booking', () => {
    expect(appointmentSchema.safeParse(valid).success).toBe(true);
  });

  it('rejects a missing consent flag', () => {
    expect(appointmentSchema.safeParse({ ...valid, consent: false }).success).toBe(false);
  });

  it('requires a purpose of at least 3 characters', () => {
    expect(appointmentSchema.safeParse({ ...valid, purpose: 'hi' }).success).toBe(false);
  });
});

describe('certificateRequestSchema', () => {
  it('defaults delivery to collection', () => {
    const result = certificateRequestSchema.safeParse({
      certificate_type_id: UUID,
      purpose: 'Higher studies',
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.delivery_preference).toBe('collection');
    }
  });
});

describe('serviceRequestSchema', () => {
  it('enforces minimum subject and description lengths', () => {
    const base = { service_category_id: UUID, subject: 'Fees', description: 'short' };
    expect(serviceRequestSchema.safeParse(base).success).toBe(false);
    expect(
      serviceRequestSchema.safeParse({ ...base, description: 'A sufficiently detailed description' }).success,
    ).toBe(true);
  });
});

describe('feeStructureSchema', () => {
  const valid = {
    academic_year_id: UUID,
    course_id: UUID,
    fee_category_id: UUID,
    amount_paise: 500000,
  };

  it('applies sensible defaults', () => {
    const result = feeStructureSchema.safeParse(valid);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.installments).toBe(1);
      expect(result.data.concession_paise).toBe(0);
      expect(result.data.scholarship_paise).toBe(0);
    }
  });

  it('rejects negative amounts and out-of-range installments', () => {
    expect(feeStructureSchema.safeParse({ ...valid, amount_paise: -1 }).success).toBe(false);
    expect(feeStructureSchema.safeParse({ ...valid, installments: 25 }).success).toBe(false);
  });
});

describe('paymentRecordSchema', () => {
  const valid = {
    amount_paise: 10000,
    mode: 'cash' as const,
    paid_at: '2026-10-25',
  };

  it('accepts a positive payment', () => {
    expect(paymentRecordSchema.safeParse(valid).success).toBe(true);
  });

  it('rejects zero and negative payments', () => {
    expect(paymentRecordSchema.safeParse({ ...valid, amount_paise: 0 }).success).toBe(false);
    expect(paymentRecordSchema.safeParse({ ...valid, amount_paise: -100 }).success).toBe(false);
  });

  it('rejects unsupported payment modes', () => {
    expect(paymentRecordSchema.safeParse({ ...valid, mode: 'bitcoin' }).success).toBe(false);
  });
});

describe('receiptCancellationSchema', () => {
  it('requires a meaningful reversal reason', () => {
    expect(receiptCancellationSchema.safeParse({ reversal_reason: 'oops' }).success).toBe(false);
    expect(
      receiptCancellationSchema.safeParse({ reversal_reason: 'Duplicate receipt entry' }).success,
    ).toBe(true);
  });
});

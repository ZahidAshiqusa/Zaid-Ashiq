export interface ContactFormInput {
  name: string;
  email: string;
  phone?: string;
  message: string;
}

export interface ContactValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof ContactFormInput, string>>;
  normalizedPhone?: string;
}

export function normalizePakistaniPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('03') && digits.length === 11) {
    return `92${digits.slice(1)}`;
  }
  if (digits.startsWith('923') && digits.length === 12) {
    return digits;
  }
  if (digits.startsWith('00923') && digits.length === 14) {
    return digits.slice(2);
  }
  return digits;
}

export function validateContactForm(
  input: ContactFormInput,
): ContactValidationResult {
  const errors: Partial<Record<keyof ContactFormInput, string>> = {};

  const trimmedName = input.name.trim();
  const trimmedEmail = input.email.trim();
  const trimmedMessage = input.message.trim();
  const trimmedPhone = (input.phone ?? '').trim();

  if (trimmedName.length < 2) {
    errors.name = 'Please enter your full name (at least 2 characters).';
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!emailPattern.test(trimmedEmail)) {
    errors.email = 'Please provide a valid email address.';
  }

  let normalizedPhone: string | undefined;
  if (trimmedPhone.length > 0) {
    const normalized = normalizePakistaniPhone(trimmedPhone);
    if (normalized.length < 10 || normalized.length > 15) {
      errors.phone = 'Enter a valid phone / WhatsApp number (e.g., 0300 1234567).';
    } else {
      normalizedPhone = normalized;
    }
  }

  if (trimmedMessage.length < 10) {
    errors.message = 'Please share a brief message (at least 10 characters).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    normalizedPhone,
  };
}

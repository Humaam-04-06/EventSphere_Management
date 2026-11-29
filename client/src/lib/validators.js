export const NAME_REGEX = /^[A-Za-z][A-Za-z\s'.-]{1,49}$/;
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const PHONE_REGEX = /^\+?[0-9\s().-]{7,20}$/;
export const COMPANY_REGEX = /^[A-Za-z0-9][A-Za-z0-9\s&.,'/-]{1,99}$/;
export const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*([0-9]|[^A-Za-z0-9])).{8,128}$/;
export const OTP_6_DIGIT_REGEX = /^\d{6}$/;

export function validatePersonName(value, label = 'Name') {
  const trimmed = String(value || '').trim();
  if (!trimmed) return `${label} is required.`;
  if (!NAME_REGEX.test(trimmed)) {
    return `${label} must be 2–50 characters and contain only letters, spaces, hyphens, or apostrophes.`;
  }
  return '';
}

export function validateCompanyName(value) {
  const trimmed = String(value || '').trim();
  if (!trimmed) return 'Company name is required.';
  if (!COMPANY_REGEX.test(trimmed)) {
    return 'Company name must be 2–100 valid characters starting with a letter or number.';
  }
  return '';
}

export function validatePhoneOptional(value) {
  const trimmed = String(value || '').trim();
  if (!trimmed) return '';
  const digitsCount = (trimmed.match(/\d/g) || []).length;
  if (!PHONE_REGEX.test(trimmed) || digitsCount < 7) {
    return 'Please enter a valid phone number (7–20 characters, e.g. +1 415-555-0192).';
  }
  return '';
}

export function validateEmail(value) {
  const trimmed = String(value || '').trim();
  if (!trimmed) return 'Email address is required.';
  if (!EMAIL_REGEX.test(trimmed)) {
    return 'Please enter a valid email address (e.g. name@company.com).';
  }
  return '';
}

export function validateStrongPassword(value) {
  const raw = String(value || '');
  if (!PASSWORD_REGEX.test(raw)) {
    return 'Password must be at least 8 characters and include uppercase, lowercase, and a number or symbol.';
  }
  return '';
}

export function validateSixDigitCode(value, label = 'Verification code') {
  const trimmed = String(value || '').trim();
  if (!OTP_6_DIGIT_REGEX.test(trimmed)) {
    return `${label} must be an exact 6-digit numeric code.`;
  }
  return '';
}

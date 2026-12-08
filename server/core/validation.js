/**
 * Shared validation and reference code generation helpers.
 */

export class ValidationError extends Error {
  constructor(message, details = null) {
    super(message);
    this.statusCode = 400;
    this.details = details;
  }
}

export function cleanStr(val, fieldName, { required = true, min = 1, max = 500 } = {}) {
  if (val === undefined || val === null) {
    if (required) throw new ValidationError(`${fieldName} is required.`);
    return '';
  }
  const str = String(val).trim();
  if (!str) {
    if (required) throw new ValidationError(`${fieldName} is required.`);
    return '';
  }
  if (str.length < min) {
    throw new ValidationError(`${fieldName} must be at least ${min} characters.`);
  }
  if (str.length > max) {
    throw new ValidationError(`${fieldName} must be at most ${max} characters.`);
  }
  return str;
}

export function validateEmail(val, fieldName = 'Email') {
  const str = cleanStr(val, fieldName, { max: 160 }).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(str)) {
    throw new ValidationError(`${fieldName} must be a valid email address.`);
  }
  return str;
}

export function validatePhone(val, fieldName = 'Phone') {
  const digits = String(val || '').replace(/[^\d]/g, '');
  const normalized = digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits;
  if (!/^[6-9]\d{9}$/.test(normalized)) {
    throw new ValidationError(`${fieldName} must be a valid 10-digit Indian mobile number.`);
  }
  return normalized;
}

export function validateEnum(val, allowed, fieldName) {
  const str = cleanStr(val, fieldName);
  if (!allowed.includes(str)) {
    throw new ValidationError(`${fieldName} must be one of: ${allowed.join(', ')}.`);
  }
  return str;
}

export function validateNumber(val, fieldName, { min = -Infinity, max = Infinity, integer = false } = {}) {
  const num = Number(val);
  if (!Number.isFinite(num)) {
    throw new ValidationError(`${fieldName} must be a valid number.`);
  }
  if (integer && !Number.isInteger(num)) {
    throw new ValidationError(`${fieldName} must be an integer.`);
  }
  if (num < min || num > max) {
    throw new ValidationError(`${fieldName} must be between ${min} and ${max}.`);
  }
  return num;
}

export function makeRefCode(prefix) {
  const year = new Date().getFullYear();
  const rand = Math.floor(1000 + Math.random() * 9000);
  const suffix = Date.now().toString(36).slice(-3).toUpperCase();
  return `${prefix}-${year}-${rand}${suffix}`;
}

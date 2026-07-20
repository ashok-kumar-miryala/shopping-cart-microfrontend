/**
 * checkout/src/utils/validation.js
 *
 * All checkout validation rules live here.
 * Each validator returns a string error message or '' (empty = valid).
 * validateStep() returns a { fieldName: errorMsg } errors object.
 */

// ── Field validators ──────────────────────────────────────────────────────────

export const required = (label) => (v) =>
  !v?.trim() ? `${label} is required` : '';

export const email = (v) => {
  if (!v?.trim()) return 'Email is required';
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())
    ? ''
    : 'Enter a valid email address';
};

export const phone = (v) => {
  if (!v?.trim()) return '';               // optional
  return /^[+\d\s\-().]{7,20}$/.test(v.trim()) ? '' : 'Enter a valid phone number';
};

export const zipCode = (v) => {
  if (!v?.trim()) return 'ZIP / Postal code is required';
  return /^[\d\w\s\-]{3,10}$/.test(v.trim()) ? '' : 'Enter a valid ZIP / postal code';
};

// 16-digit card number (spaces allowed)
export const cardNumber = (v) => {
  if (!v?.trim()) return 'Card number is required';
  const digits = v.replace(/\s/g, '');
  if (!/^\d{16}$/.test(digits)) return 'Enter a valid 16-digit card number';
  return luhn(digits) ? '' : 'Card number is invalid';
};

// MM/YY
export const expiryDate = (v) => {
  if (!v?.trim()) return 'Expiry date is required';
  if (!/^\d{2}\/\d{2}$/.test(v.trim())) return 'Format must be MM/YY';
  const [mm, yy] = v.split('/').map(Number);
  if (mm < 1 || mm > 12) return 'Invalid month';
  const expiry = new Date(2000 + yy, mm - 1, 1);
  const now = new Date();
  now.setDate(1); now.setHours(0, 0, 0, 0);
  return expiry < now ? 'Card has expired' : '';
};

export const cvv = (v) => {
  if (!v?.trim()) return 'CVV is required';
  return /^\d{3,4}$/.test(v.trim()) ? '' : 'CVV must be 3 or 4 digits';
};

// ── Step validators ───────────────────────────────────────────────────────────

/**
 * validateShipping
 * Returns errors object for all shipping fields.
 * An empty object {} means the form is valid.
 */
export const validateShipping = (info) => {
  const errors = {};
  const check = (key, validator) => {
    const msg = validator(info[key]);
    if (msg) errors[key] = msg;
  };

  check('firstName', required('First name'));
  check('lastName', required('Last name'));
  check('email', email);
  check('phone', phone);
  check('address', required('Street address'));
  check('city', required('City'));
  check('state', required('State / Province'));
  check('zipCode', zipCode);
  check('country', required('Country'));

  return errors;
};

/**
 * validateBilling
 * Only validates when billing differs from shipping (billingSameAsShipping = false).
 */
export const validateBilling = (info) => {
  const errors = {};
  const check = (key, validator) => {
    const msg = validator(info[key]);
    if (msg) errors[key] = msg;
  };

  check('billingFirstName', required('First name'));
  check('billingLastName', required('Last name'));
  check('billingAddress', required('Street address'));
  check('billingCity', required('City'));
  check('billingState', required('State / Province'));
  check('billingZipCode', zipCode);

  return errors;
};

/**
 * validatePayment
 * Validates card details (skipped for PayPal / bank transfer).
 */
export const validatePayment = (info) => {
  const errors = {};
  if (info.method === 'paypal' || info.method === 'bank_transfer') return errors;

  const check = (key, validator) => {
    const msg = validator(info[key]);
    if (msg) errors[key] = msg;
  };

  check('cardNumber', cardNumber);
  check('cardholderName', required('Cardholder name'));
  check('expiryDate', expiryDate);
  check('cvv', cvv);

  return errors;
};

// ── Luhn algorithm ────────────────────────────────────────────────────────────

function luhn(digits) {
  let sum = 0;
  let alt = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let n = parseInt(digits[i], 10);
    if (alt) { n *= 2; if (n > 9) n -= 9; }
    sum += n;
    alt = !alt;
  }
  return sum % 10 === 0;
}

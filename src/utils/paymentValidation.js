export const DEMO_ADDRESSES = [
  {
    id: 'addr-demo-thane',
    fullName: 'Dhiraj Jadhav',
    phone: '9820112233',
    addressLine: 'Flat 402, Heritage Residency, Ghodbunder Road (Demo Address)',
    city: 'Thane',
    state: 'Maharashtra',
    pincode: '400601',
    isDemo: true,
  },
];

export const QUICK_BANKS = [
  { id: 'sbi', name: 'SBI', fullName: 'State Bank of India' },
  { id: 'hdfc', name: 'HDFC Bank', fullName: 'HDFC Bank' },
  { id: 'icici', name: 'ICICI Bank', fullName: 'ICICI Bank' },
  { id: 'axis', name: 'Axis Bank', fullName: 'Axis Bank' },
  { id: 'kotak', name: 'Kotak Mahindra Bank', fullName: 'Kotak Mahindra Bank' },
];

export const OTHER_BANKS = [
  'Bank of Baroda',
  'Canara Bank',
  'Federal Bank',
  'IDFC FIRST Bank',
  'IndusInd Bank',
  'Punjab National Bank',
  'Union Bank of India',
  'Yes Bank',
];

export function validateAddress(form) {
  const errors = {};
  const fullName = String(form.fullName || '').trim();
  const phone = String(form.phone || '').replace(/\D/g, '');
  const addressLine = String(form.addressLine || '').trim();
  const city = String(form.city || '').trim();
  const state = String(form.state || '').trim();
  const pincode = String(form.pincode || '').replace(/\D/g, '');

  if (fullName.length < 2) {
    errors.fullName = 'Please enter a valid full name.';
  }
  if (!/^[6-9]\d{9}$/.test(phone)) {
    errors.phone = 'Enter a valid 10-digit Indian mobile number.';
  }
  if (addressLine.length < 8) {
    errors.addressLine = 'Please enter a complete street / flat address.';
  }
  if (city.length < 2) {
    errors.city = 'City is required.';
  }
  if (state.length < 2) {
    errors.state = 'State is required.';
  }
  if (!/^\d{6}$/.test(pincode)) {
    errors.pincode = 'Enter a valid 6-digit PIN code.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateUpiId(rawUpi) {
  const value = String(rawUpi || '').trim();
  if (!value) {
    return { valid: false, message: 'Enter a UPI ID (e.g. demo@upi).' };
  }
  if (!/^[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}$/.test(value)) {
    return {
      valid: false,
      message: 'Enter a valid UPI ID format like demo@upi or name@okaxis.',
    };
  }
  return { valid: true, message: '' };
}

export function formatCardNumber(rawValue) {
  const digits = String(rawValue || '')
    .replace(/\D/g, '')
    .slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

export function detectCardNetwork(rawValue) {
  const digits = String(rawValue || '').replace(/\D/g, '');
  if (!digits) return null;
  if (/^4/.test(digits)) return 'Visa';
  if (/^(60|6521|6522|81|82|508)/.test(digits)) return 'RuPay';
  if (/^(5[1-5]|2(22[1-9]|2[3-9]|[3-6]\d|7[01]|720))/.test(digits)) return 'Mastercard';
  return null;
}

export function passesLuhnCheck(rawValue) {
  const digits = String(rawValue || '').replace(/\D/g, '');
  if (digits.length < 13 || digits.length > 19) return false;

  let sum = 0;
  let shouldDouble = false;

  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let digit = Number(digits[i]);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }

  return sum % 10 === 0;
}

export function formatExpiryInput(rawValue) {
  const digits = String(rawValue || '')
    .replace(/\D/g, '')
    .slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export function validateCardDetails(card, referenceDate = new Date()) {
  const errors = {};
  const digits = String(card.number || '').replace(/\D/g, '');
  const holder = String(card.holder || '').trim();
  const expiry = String(card.expiry || '').trim();
  const cvv = String(card.cvv || '').replace(/\D/g, '');

  if (digits.length !== 16 || !passesLuhnCheck(digits)) {
    errors.number = 'Enter a valid 16-digit test card number.';
  }

  if (holder.length < 2) {
    errors.holder = 'Enter the cardholder name.';
  }

  const expiryMatch = /^(\d{2})\/(\d{2})$/.exec(expiry);
  if (!expiryMatch) {
    errors.expiry = 'Use MM/YY format.';
  } else {
    const month = Number(expiryMatch[1]);
    const year = 2000 + Number(expiryMatch[2]);
    const currentYear = referenceDate.getFullYear();
    const currentMonth = referenceDate.getMonth() + 1;

    if (month < 1 || month > 12) {
      errors.expiry = 'Invalid month (01–12).';
    } else if (year < currentYear || (year === currentYear && month < currentMonth)) {
      errors.expiry = 'Card expiry date is in the past.';
    }
  }

  if (!/^\d{3}$/.test(cvv)) {
    errors.cvv = 'Enter a 3-digit CVV.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    network: detectCardNetwork(digits),
  };
}

export function generateOrderId() {
  const randomPart = Math.floor(1000 + Math.random() * 9000);
  return `S64-${randomPart}`;
}

export function formatIndianDateTime(date = new Date()) {
  const datePart = new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  }).format(date);

  const timePart = new Intl.DateTimeFormat('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Asia/Kolkata',
  })
    .format(date)
    .toUpperCase();

  return `${datePart} ${timePart} IST`;
}

export function getEstimatedDeliveryDate(orderDate = new Date(), daysAhead = 4) {
  const target = new Date(orderDate.getTime());
  target.setDate(target.getDate() + daysAhead);
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  }).format(target);
}

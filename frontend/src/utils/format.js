export function roundMoney(n) {
  const num = Number(n);
  if (!Number.isFinite(num)) return 0;
  return Math.round((num + Number.EPSILON) * 100) / 100;
}

export function safeNonNegMoney(n) {
  return Math.max(0, roundMoney(n));
}

export function formatINR(n) {
  const val = roundMoney(n);
  return '₹' + val.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function formatINRCompact(n) {
  const val = roundMoney(n);
  return '₹' + val.toLocaleString('en-IN', { maximumFractionDigits: 2 });
}

export function amountInWords(amount) {
  let num = Math.floor(Math.max(0, Number(amount) || 0));
  if (num === 0) return 'Rupees Zero Only';
  const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
    'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  const twoDigits = (n) => (n < 20 ? ones[n] : tens[Math.floor(n / 10)] + (n % 10 ? ' ' + ones[n % 10] : ''));
  const threeDigits = (n) => {
    const h = Math.floor(n / 100);
    const rem = n % 100;
    return (h ? ones[h] + ' Hundred' + (rem ? ' ' : '') : '') + (rem ? twoDigits(rem) : '');
  };
  const parts = [];
  const crore = Math.floor(num / 10000000); num %= 10000000;
  const lakh = Math.floor(num / 100000); num %= 100000;
  const thousand = Math.floor(num / 1000); num %= 1000;
  if (crore) parts.push(twoDigits(crore) + ' Crore');
  if (lakh) parts.push(twoDigits(lakh) + ' Lakh');
  if (thousand) parts.push(twoDigits(thousand) + ' Thousand');
  if (num) parts.push(threeDigits(num));
  return 'Rupees ' + parts.join(' ') + ' Only';
}

export function cleanText(str) {
  return String(str == null ? '' : str).trim();
}

export function cleanDigits(str, maxLen = 10) {
  const d = String(str == null ? '' : str).replace(/\D/g, '');
  return maxLen ? d.slice(0, maxLen) : d;
}

export function localDateISO(d = new Date()) {
  const dt = d instanceof Date ? d : new Date();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const day = String(dt.getDate()).padStart(2, '0');
  return `${dt.getFullYear()}-${m}-${day}`;
}

export function buildWhatsAppUrl(phone, text, fallback = '9537272718') {
  let digits = String(phone || fallback).replace(/\D/g, '');
  if (digits.length === 10) digits = '91' + digits;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text || '')}`;
}

export function digitsOnlyProps(onValue) {
  return {
    type: 'tel',
    inputMode: 'numeric',
    maxLength: 10,
    onChange: (e) => onValue(cleanDigits(e.target.value, 10))
  };
}

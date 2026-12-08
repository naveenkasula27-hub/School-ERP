// Digits only, with India's country code added to plain 10-digit mobile numbers.
// "+91 98765-11001", "919876511001" and "9876511001" all give "919876511001".
export function normalizePhone(phone: string) {
  const digits = phone.replace(/\D/g, "").replace(/^0+/, "");
  return digits.length === 10 ? `91${digits}` : digits;
}

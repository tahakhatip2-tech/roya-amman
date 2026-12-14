export const STAFF_LOGIN_DOMAIN = "staff.roya-amman.app";

/**
 * Canonicalises a phone number for use as the employee login identity.
 * Jordanian local numbers (07xxxxxxxx) are converted to the 962 country code.
 * Returns `null` when there are no digits.
 */
export function normalizePhone(raw: string): string | null {
  let digits = raw.replace(/[^\d]/g, "");
  if (!digits) return null;
  if (digits.startsWith("00")) digits = digits.slice(2);
  if (digits.startsWith("0")) digits = `962${digits.slice(1)}`;
  return digits;
}

export function isValidPhone(raw: string): boolean {
  const phone = normalizePhone(raw);
  return !!phone && phone.length >= 8 && phone.length <= 15;
}

/**
 * Employees sign in with their phone number. Supabase Auth needs an email, so
 * we derive a deterministic, non-routable login email from the phone. The same
 * function runs on the server (account creation) and the client (sign in).
 */
export function phoneToLoginEmail(raw: string): string | null {
  const phone = normalizePhone(raw);
  if (!phone) return null;
  return `${phone}@${STAFF_LOGIN_DOMAIN}`;
}

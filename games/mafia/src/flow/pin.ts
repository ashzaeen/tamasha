/** Host PIN (spec "Setup and dealing" step 4; "Host mode"). Four digits, kept on the device. */
export const PIN_LENGTH = 4;

/** Keeps only digits, up to the PIN length, so a paste or a stray letter cannot break entry. */
export function cleanPin(input: string): string {
  // A Bangla keyboard types ০-৯; treat them as the same digits.
  const ascii = input.replace(/[০-৯]/g, (d) => String(d.charCodeAt(0) - 0x09e6));
  return ascii.replace(/\D/g, '').slice(0, PIN_LENGTH);
}

export function isValidPin(pin: string): boolean {
  return new RegExp(`^\\d{${PIN_LENGTH}}$`).test(pin);
}

export function pinMatches(pin: string, attempt: string): boolean {
  return isValidPin(pin) && pin === cleanPin(attempt);
}

import { onlyDigits } from "./digits";

export function isValidCpf(value: string): boolean {
  const digits = onlyDigits(value);
  if (digits.length !== 11 || /^(\d)\1{10}$/.test(digits)) return false;

  for (let position = 9; position < 11; position++) {
    let sum = 0;
    for (let index = 0; index < position; index++) {
      sum += Number(digits[index]) * (position + 1 - index);
    }
    const remainder = (sum * 10) % 11;
    if ((remainder === 10 ? 0 : remainder) !== Number(digits[position])) return false;
  }
  return true;
}

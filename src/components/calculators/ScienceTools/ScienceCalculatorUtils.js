export const formatScientificNumber = (value) => {
  if (!Number.isFinite(value)) return "—";
  if (value !== 0 && (Math.abs(value) >= 1e9 || Math.abs(value) < 1e-6)) {
    const [mantissa, exponent] = value.toExponential(3).split("e");
    return `${Number(mantissa)} × 10^${Number(exponent)}`;
  }
  return new Intl.NumberFormat(undefined, { maximumSignificantDigits: 8 }).format(value);
};

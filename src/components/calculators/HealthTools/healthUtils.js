export const activityLevels = [
  { value: 1.2, label: "Sedentary (little or no exercise)" },
  { value: 1.375, label: "Lightly active (1–3 days/week)" },
  { value: 1.55, label: "Moderately active (3–5 days/week)" },
  { value: 1.725, label: "Very active (6–7 days/week)" },
  { value: 1.9, label: "Extra active (physical job or intense training)" },
];

export const toKilograms = (weight, unit) => unit === "lb" ? weight * 0.45359237 : weight;

export const calculateBmr = (weightKg, heightCm, age, gender) =>
  10 * weightKg + 6.25 * heightCm - 5 * age + (gender === "male" ? 5 : -161);

export const formatHealthValue = (value, digits = 0) =>
  new Intl.NumberFormat(undefined, { maximumFractionDigits: digits }).format(value);

import AutomotiveCalculatorLayout from "../AutomotiveShared/AutomotiveCalculatorLayout";
import { formatNumber, useAutomotiveCalculator } from "../AutomotiveShared/useAutomotiveCalculator";
import styles from "./LiftHeightCalculator.module.scss";

const initialValues = { currentTire: "30", desiredTire: "35", availableClearance: "2", safetyClearance: "1" };
const calculate = ({ currentTire, desiredTire, availableClearance, safetyClearance }) => {
  if (currentTire <= 0 || desiredTire <= 0 || availableClearance < 0 || safetyClearance < 0) return { error: "Tire diameters must be positive and clearance values cannot be negative." };
  const lift = Math.max(0, (desiredTire - currentTire) / 2 + safetyClearance - availableClearance);
  return [
    { label: "Estimated additional lift needed", value: `${formatNumber(lift)} in` },
    { label: "Tire radius increase", value: `${formatNumber((desiredTire - currentTire) / 2)} in` },
  ];
};

export default function LiftHeightCalculator() {
  const form = useAutomotiveCalculator(initialValues, calculate);
  const fields = [
    { name: "currentTire", label: "Current tire diameter", unit: "in", value: form.values.currentTire, onChange: form.handleChange },
    { name: "desiredTire", label: "Desired tire diameter", unit: "in", value: form.values.desiredTire, onChange: form.handleChange },
    { name: "availableClearance", label: "Available vertical clearance", unit: "in", value: form.values.availableClearance, onChange: form.handleChange },
    { name: "safetyClearance", label: "Desired safety clearance", unit: "in", value: form.values.safetyClearance, onChange: form.handleChange },
  ];
  return <AutomotiveCalculatorLayout styles={styles} title="Lift Height Calculator" description="Estimate additional lift needed for a larger tire using measured clearance." note="A simplified static estimate only. Articulation, steering, offset, fender shape, and suspension geometry can require additional clearance." fields={fields} onSubmit={form.handleSubmit} onReset={form.handleReset} results={form.results} error={form.error} />;
}

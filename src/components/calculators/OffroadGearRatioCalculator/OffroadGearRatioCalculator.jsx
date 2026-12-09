import AutomotiveCalculatorLayout from "../AutomotiveShared/AutomotiveCalculatorLayout";
import { formatNumber, useAutomotiveCalculator } from "../AutomotiveShared/useAutomotiveCalculator";
import styles from "./OffroadGearRatioCalculator.module.scss";

const initialValues = { currentRatio: "3.73", oldTire: "30", newTire: "35" };
const calculate = ({ currentRatio, oldTire, newTire }) => {
  if (currentRatio <= 0 || oldTire <= 0 || newTire <= 0) return { error: "Ratios and tire diameters must be greater than zero." };
  const recommended = currentRatio * newTire / oldTire;
  return [
    { label: "Equivalent axle ratio", value: `${formatNumber(recommended)}:1` },
    { label: "Tire diameter increase", value: `${formatNumber((newTire / oldTire - 1) * 100)}%` },
  ];
};

export default function OffroadGearRatioCalculator() {
  const form = useAutomotiveCalculator(initialValues, calculate);
  const fields = [
    { name: "currentRatio", label: "Current axle ratio", min: 0.01, value: form.values.currentRatio, onChange: form.handleChange },
    { name: "oldTire", label: "Original tire diameter", unit: "in", min: 0.1, value: form.values.oldTire, onChange: form.handleChange },
    { name: "newTire", label: "New tire diameter", unit: "in", min: 0.1, value: form.values.newTire, onChange: form.handleChange },
  ];
  return <AutomotiveCalculatorLayout styles={styles} title="Off-Road Gear Ratio Calculator" description="Estimate an axle ratio that compensates for a change in tire diameter." note="This preserves approximate gearing relative to the original tire size; available gear sets and vehicle-specific limits vary." fields={fields} onSubmit={form.handleSubmit} onReset={form.handleReset} results={form.results} error={form.error} />;
}

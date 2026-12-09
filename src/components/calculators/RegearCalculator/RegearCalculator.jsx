import AutomotiveCalculatorLayout from "../AutomotiveShared/AutomotiveCalculatorLayout";
import { formatNumber, useAutomotiveCalculator } from "../AutomotiveShared/useAutomotiveCalculator";
import styles from "./RegearCalculator.module.scss";

const initialValues = { axleRatio: "3.73", stockTire: "30", newTire: "35", targetRpm: "2000" };
const calculate = ({ axleRatio, stockTire, newTire, targetRpm }) => {
  if (axleRatio <= 0 || stockTire <= 0 || newTire <= 0 || targetRpm <= 0) return { error: "Enter positive ratios, tire sizes, and target RPM." };
  const recommendedRatio = axleRatio * newTire / stockTire;
  return [
    { label: "Equivalent axle ratio", value: `${formatNumber(recommendedRatio)}:1` },
    { label: "Estimated RPM with current gearing", value: `${formatNumber(targetRpm * stockTire / newTire, 0)} rpm` },
    { label: "Estimated RPM after regear", value: `${formatNumber(targetRpm, 0)} rpm` },
  ];
};

export default function RegearCalculator() {
  const form = useAutomotiveCalculator(initialValues, calculate);
  const fields = [
    { name: "axleRatio", label: "Current axle ratio", value: form.values.axleRatio, onChange: form.handleChange },
    { name: "stockTire", label: "Original tire diameter", unit: "in", value: form.values.stockTire, onChange: form.handleChange },
    { name: "newTire", label: "New tire diameter", unit: "in", value: form.values.newTire, onChange: form.handleChange },
    { name: "targetRpm", label: "Current cruise RPM", unit: "rpm", value: form.values.targetRpm, onChange: form.handleChange },
  ];
  return <AutomotiveCalculatorLayout styles={styles} title="Regear Calculator" description="Estimate axle gearing to restore the effective gearing after installing larger tires." note="Ratio is calculated to preserve the original tire-to-axle relationship. Confirm the closest available gear set and vehicle limits with a qualified shop." fields={fields} onSubmit={form.handleSubmit} onReset={form.handleReset} results={form.results} error={form.error} />;
}

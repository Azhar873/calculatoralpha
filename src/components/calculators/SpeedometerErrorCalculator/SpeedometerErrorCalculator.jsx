import AutomotiveCalculatorLayout from "../AutomotiveShared/AutomotiveCalculatorLayout";
import { formatNumber, useAutomotiveCalculator } from "../AutomotiveShared/useAutomotiveCalculator";
import styles from "./SpeedometerErrorCalculator.module.scss";

const initialValues = { oldTire: "30", newTire: "35", indicatedSpeed: "60" };
const calculate = ({ oldTire, newTire, indicatedSpeed }) => {
  if ([oldTire, newTire, indicatedSpeed].some((value) => value <= 0)) return { error: "Tire diameters and indicated speed must be greater than zero." };
  const actualSpeed = indicatedSpeed * newTire / oldTire;
  return [
    { label: "Estimated actual speed", value: `${formatNumber(actualSpeed)} mph` },
    { label: "Speedometer difference", value: `${formatNumber(actualSpeed - indicatedSpeed)} mph` },
    { label: "Percentage error", value: `${formatNumber((actualSpeed / indicatedSpeed - 1) * 100)}%` },
  ];
};

export default function SpeedometerErrorCalculator() {
  const form = useAutomotiveCalculator(initialValues, calculate);
  const fields = [
    { name: "oldTire", label: "Calibrated tire diameter", unit: "in", value: form.values.oldTire, onChange: form.handleChange },
    { name: "newTire", label: "Current tire diameter", unit: "in", value: form.values.newTire, onChange: form.handleChange },
    { name: "indicatedSpeed", label: "Speedometer reading", unit: "mph", value: form.values.indicatedSpeed, onChange: form.handleChange },
  ];
  return <AutomotiveCalculatorLayout styles={styles} title="Speedometer Error Calculator" description="Estimate actual road speed after a tire-size change." note="Assumes the speedometer was accurate with the calibrated tire diameter and that tire growth/slip is negligible." fields={fields} onSubmit={form.handleSubmit} onReset={form.handleReset} results={form.results} error={form.error} />;
}

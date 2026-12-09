import AutomotiveCalculatorLayout from "../AutomotiveShared/AutomotiveCalculatorLayout";
import { formatNumber, useAutomotiveCalculator } from "../AutomotiveShared/useAutomotiveCalculator";
import styles from "./WinchSizeCalculator.module.scss";

const initialValues = { vehicleWeight: "5500", recoveryFactor: "1.5", safetyMargin: "20" };
const calculate = ({ vehicleWeight, recoveryFactor, safetyMargin }) => {
  if (vehicleWeight <= 0 || recoveryFactor < 1 || safetyMargin < 0 || safetyMargin > 100) return { error: "Use positive vehicle weight, a recovery factor of at least 1, and a safety margin from 0% to 100%." };
  const required = vehicleWeight * recoveryFactor * (1 + safetyMargin / 100);
  return [
    { label: "Estimated minimum rated line pull", value: `${formatNumber(required, 0)} lb` },
    { label: "Baseline pull before margin", value: `${formatNumber(vehicleWeight * recoveryFactor, 0)} lb` },
  ];
};

export default function WinchSizeCalculator() {
  const form = useAutomotiveCalculator(initialValues, calculate);
  const fields = [
    { name: "vehicleWeight", label: "Loaded vehicle weight", unit: "lb", value: form.values.vehicleWeight, onChange: form.handleChange },
    { name: "recoveryFactor", label: "Recovery factor", min: 1, value: form.values.recoveryFactor, onChange: form.handleChange },
    { name: "safetyMargin", label: "Safety margin", unit: "%", min: 0, max: 100, value: form.values.safetyMargin, onChange: form.handleChange },
  ];
  return <AutomotiveCalculatorLayout styles={styles} title="Winch Size Calculator" description="Estimate a minimum winch line-pull rating from vehicle weight and a chosen recovery factor." note="Recovery loads can greatly exceed vehicle weight. Follow winch and rigging manufacturers' instructions; this estimate does not replace a recovery plan or account for every terrain and anchor condition." fields={fields} onSubmit={form.handleSubmit} onReset={form.handleReset} results={form.results} error={form.error} />;
}

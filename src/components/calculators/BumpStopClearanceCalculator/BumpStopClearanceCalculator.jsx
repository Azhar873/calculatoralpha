import AutomotiveCalculatorLayout from "../AutomotiveShared/AutomotiveCalculatorLayout";
import { formatNumber, useAutomotiveCalculator } from "../AutomotiveShared/useAutomotiveCalculator";
import styles from "./BumpStopClearanceCalculator.module.scss";

const initialValues = { currentGap: "3", spacerHeight: "1", desiredGap: "0.5" };
const calculate = ({ currentGap, spacerHeight, desiredGap }) => {
  if (currentGap < 0 || spacerHeight < 0 || desiredGap < 0) return { error: "Clearance, spacer, and desired gap cannot be negative." };
  const remaining = currentGap - spacerHeight;
  return [
    { label: "Remaining bump-stop gap", value: `${formatNumber(remaining)} in` },
    { label: "Gap versus desired minimum", value: `${formatNumber(remaining - desiredGap)} in` },
  ];
};

export default function BumpStopClearanceCalculator() {
  const form = useAutomotiveCalculator(initialValues, calculate);
  const fields = [
    { name: "currentGap", label: "Current measured bump-stop gap", unit: "in", value: form.values.currentGap, onChange: form.handleChange },
    { name: "spacerHeight", label: "Planned bump-stop extension", unit: "in", value: form.values.spacerHeight, onChange: form.handleChange },
    { name: "desiredGap", label: "Desired remaining gap", unit: "in", value: form.values.desiredGap, onChange: form.handleChange },
  ];
  return <AutomotiveCalculatorLayout styles={styles} title="Bump Stop Clearance Calculator" description="Estimate remaining clearance after adding a bump-stop extension." note="A negative remaining gap indicates interference in this simplified measurement. Check full bump, steering, and articulation clearances safely before driving." fields={fields} onSubmit={form.handleSubmit} onReset={form.handleReset} results={form.results} error={form.error} />;
}

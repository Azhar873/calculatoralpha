import AutomotiveCalculatorLayout from "../AutomotiveShared/AutomotiveCalculatorLayout";
import { formatNumber, useAutomotiveCalculator } from "../AutomotiveShared/useAutomotiveCalculator";
import styles from "./AutomotiveFuseSizeCalculator.module.scss";

const initialValues = { loadCurrent: "12", wireAmpacity: "20" };
const fuseRatings = [1, 2, 3, 5, 7.5, 10, 15, 20, 25, 30, 40, 50, 60, 70, 80, 100, 125, 150, 200];
const calculate = ({ loadCurrent, wireAmpacity }) => {
  if (loadCurrent <= 0 || wireAmpacity <= 0) return { error: "Load current and wire ampacity must be greater than zero." };
  if (loadCurrent * 1.25 > wireAmpacity) return { error: "The wire's stated ampacity is insufficient for the load plus the 25% continuous-load margin." };
  const selected = fuseRatings.find((rating) => rating >= loadCurrent * 1.25);
  if (!selected || selected > wireAmpacity) return { error: "No listed fuse rating safely protects this wire for the entered load. Choose a suitable wire and protection design." };
  return [
    { label: "Suggested standard fuse rating", value: `${formatNumber(selected)} A` },
    { label: "Load current with 25% margin", value: `${formatNumber(loadCurrent * 1.25)} A` },
  ];
};

export default function AutomotiveFuseSizeCalculator() {
  const form = useAutomotiveCalculator(initialValues, calculate);
  const fields = [
    { name: "loadCurrent", label: "Continuous load current", unit: "A", value: form.values.loadCurrent, onChange: form.handleChange },
    { name: "wireAmpacity", label: "Wire's rated ampacity", unit: "A", value: form.values.wireAmpacity, onChange: form.handleChange },
  ];
  return <AutomotiveCalculatorLayout styles={styles} title="Automotive Fuse Size Calculator" description="Estimate a standard fuse rating while checking it against the wire's stated ampacity." note="Uses a 125% continuous-load allowance and standard fuse sizes. Follow component and wire manufacturer guidance; fuse selection must protect the circuit conductors." fields={fields} onSubmit={form.handleSubmit} onReset={form.handleReset} results={form.results} error={form.error} />;
}

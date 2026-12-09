import AutomotiveCalculatorLayout from "../AutomotiveShared/AutomotiveCalculatorLayout";
import { formatNumber, useAutomotiveCalculator } from "../AutomotiveShared/useAutomotiveCalculator";
import styles from "./TireSizeCalculator.module.scss";

const initialValues = { width: "285", aspect: "70", rim: "17" };
const calculate = ({ width, aspect, rim }) => {
  if (width <= 0 || aspect <= 0 || aspect > 100 || rim <= 0) return { error: "Use positive dimensions and an aspect ratio no greater than 100%." };
  const sidewall = width * aspect / 100 / 25.4;
  const diameter = rim + sidewall * 2;
  return [
    { label: "Overall diameter", value: `${formatNumber(diameter)} in` },
    { label: "Sidewall height", value: `${formatNumber(sidewall)} in` },
    { label: "Circumference", value: `${formatNumber(diameter * Math.PI)} in` },
    { label: "Revolutions per mile", value: `${formatNumber(63360 / (diameter * Math.PI), 0)}` },
  ];
};

export default function TireSizeCalculator() {
  const form = useAutomotiveCalculator(initialValues, calculate);
  const fields = [
    { name: "width", label: "Tire width", unit: "mm", min: 1, value: form.values.width, onChange: form.handleChange },
    { name: "aspect", label: "Aspect ratio", unit: "%", min: 1, max: 100, value: form.values.aspect, onChange: form.handleChange },
    { name: "rim", label: "Wheel diameter", unit: "in", min: 1, value: form.values.rim, onChange: form.handleChange },
  ];
  return <AutomotiveCalculatorLayout styles={styles} title="Tire Size Calculator" description="Estimate tire dimensions from a metric tire size." note="Nominal dimensions are estimates; actual tire dimensions vary by manufacturer and model." fields={fields} onSubmit={form.handleSubmit} onReset={form.handleReset} results={form.results} error={form.error} />;
}

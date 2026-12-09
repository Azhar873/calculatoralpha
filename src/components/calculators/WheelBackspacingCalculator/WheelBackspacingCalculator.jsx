import AutomotiveCalculatorLayout from "../AutomotiveShared/AutomotiveCalculatorLayout";
import { formatNumber, useAutomotiveCalculator } from "../AutomotiveShared/useAutomotiveCalculator";
import styles from "./WheelBackspacingCalculator.module.scss";

const initialValues = { width: "9", offset: "-12" };
const calculate = ({ width, offset }) => {
  if (width <= 0) return { error: "Wheel width must be greater than zero." };
  const backspacing = width / 2 + offset / 25.4;
  return [
    { label: "Estimated backspacing", value: `${formatNumber(backspacing)} in` },
    { label: "Estimated backspacing", value: `${formatNumber(backspacing * 25.4)} mm` },
  ];
};

export default function WheelBackspacingCalculator() {
  const form = useAutomotiveCalculator(initialValues, calculate);
  const fields = [
    { name: "width", label: "Wheel width", unit: "in", min: 1, value: form.values.width, onChange: form.handleChange },
    { name: "offset", label: "Wheel offset", unit: "mm", value: form.values.offset, onChange: form.handleChange },
  ];
  return <AutomotiveCalculatorLayout styles={styles} title="Wheel Backspacing Calculator" description="Convert wheel width and offset into an estimated backspacing measurement." note="This estimate treats the entered wheel width as the bead-seat width; flange shape and measurement conventions may affect actual backspacing." fields={fields} onSubmit={form.handleSubmit} onReset={form.handleReset} results={form.results} error={form.error} />;
}

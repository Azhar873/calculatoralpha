import AutomotiveCalculatorLayout from "../AutomotiveShared/AutomotiveCalculatorLayout";
import { formatNumber, useAutomotiveCalculator } from "../AutomotiveShared/useAutomotiveCalculator";
import styles from "./WheelOffsetCalculator.module.scss";

const initialValues = { oldWidth: "8", oldOffset: "0", newWidth: "9", newOffset: "-12" };
const calculate = (v) => {
  if (v.oldWidth <= 0 || v.newWidth <= 0) return { error: "Wheel widths must be greater than zero." };
  const widthChange = (v.newWidth - v.oldWidth) * 25.4;
  const offsetChange = v.newOffset - v.oldOffset;
  const inward = widthChange / 2 + offsetChange;
  const outward = widthChange / 2 - offsetChange;
  return [
    { label: "Inner clearance change", value: `${formatNumber(-inward)} mm` },
    { label: "Outer position change", value: `${formatNumber(outward)} mm` },
    { label: "Track width change", value: `${formatNumber(-2 * offsetChange)} mm` },
  ];
};

export default function WheelOffsetCalculator() {
  const form = useAutomotiveCalculator(initialValues, calculate);
  const fields = [
    { name: "oldWidth", label: "Current wheel width", unit: "in", value: form.values.oldWidth, onChange: form.handleChange },
    { name: "oldOffset", label: "Current offset", unit: "mm", value: form.values.oldOffset, onChange: form.handleChange },
    { name: "newWidth", label: "New wheel width", unit: "in", value: form.values.newWidth, onChange: form.handleChange },
    { name: "newOffset", label: "New offset", unit: "mm", value: form.values.newOffset, onChange: form.handleChange },
  ];
  return <AutomotiveCalculatorLayout styles={styles} title="Wheel Offset Calculator" description="Estimate how a wheel width and offset change affect inner and outer wheel position." note="Negative inner-clearance change means the wheel moves closer to suspension components. Verify fitment and clearance on the vehicle." fields={fields} onSubmit={form.handleSubmit} onReset={form.handleReset} results={form.results} error={form.error} />;
}

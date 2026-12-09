import AutomotiveCalculatorLayout from "../AutomotiveShared/AutomotiveCalculatorLayout";
import { formatNumber, useAutomotiveCalculator } from "../AutomotiveShared/useAutomotiveCalculator";
import styles from "./CamberAngleCalculator.module.scss";

const initialValues = { topOffset: "-8", verticalMeasurement: "450" };
const calculate = ({ topOffset, verticalMeasurement }) => {
  if (verticalMeasurement <= 0) return { error: "Vertical measurement must be greater than zero." };
  const angle = Math.atan(topOffset / verticalMeasurement) * 180 / Math.PI;
  return [
    { label: "Estimated camber angle", value: `${formatNumber(angle)}°` },
    { label: "Top offset", value: `${formatNumber(topOffset)} mm` },
  ];
};

export default function CamberAngleCalculator() {
  const form = useAutomotiveCalculator(initialValues, calculate);
  const fields = [
    { name: "topOffset", label: "Top-of-wheel offset from bottom", unit: "mm", value: form.values.topOffset, onChange: form.handleChange },
    { name: "verticalMeasurement", label: "Vertical measurement distance", unit: "mm", min: 0.1, value: form.values.verticalMeasurement, onChange: form.handleChange },
  ];
  return <AutomotiveCalculatorLayout styles={styles} title="Camber Angle Calculator" description="Estimate wheel camber from top-to-bottom offset over a measured vertical distance." note="A negative offset means the top is farther inward than the bottom. Measure with the vehicle on level ground; confirm with an alignment gauge." fields={fields} onSubmit={form.handleSubmit} onReset={form.handleReset} results={form.results} error={form.error} />;
}

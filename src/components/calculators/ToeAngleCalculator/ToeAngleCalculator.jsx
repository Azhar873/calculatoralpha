import AutomotiveCalculatorLayout from "../AutomotiveShared/AutomotiveCalculatorLayout";
import { formatNumber, useAutomotiveCalculator } from "../AutomotiveShared/useAutomotiveCalculator";
import styles from "./ToeAngleCalculator.module.scss";

const initialValues = { frontDistance: "1500", rearDistance: "1504", trackWidth: "1500" };
const calculate = ({ frontDistance, rearDistance, trackWidth }) => {
  if (trackWidth <= 0) return { error: "Track width must be greater than zero." };
  const difference = rearDistance - frontDistance;
  const totalAngle = Math.atan(difference / trackWidth) * 180 / Math.PI;
  return [
    { label: "Total toe angle", value: `${formatNumber(totalAngle)}°` },
    { label: "Approximate toe per side", value: `${formatNumber(totalAngle / 2)}°` },
    { label: "Toe difference", value: `${formatNumber(difference)} mm` },
  ];
};

export default function ToeAngleCalculator() {
  const form = useAutomotiveCalculator(initialValues, calculate);
  const fields = [
    { name: "frontDistance", label: "Distance across tires at front", unit: "mm", value: form.values.frontDistance, onChange: form.handleChange },
    { name: "rearDistance", label: "Distance across tires at rear", unit: "mm", value: form.values.rearDistance, onChange: form.handleChange },
    { name: "trackWidth", label: "Measurement track width", unit: "mm", min: 0.1, value: form.values.trackWidth, onChange: form.handleChange },
  ];
  return <AutomotiveCalculatorLayout styles={styles} title="Toe Angle Calculator" description="Estimate total toe from front and rear measurements across the tires." note="Measurement points must be at the same height and tire locations. This simplified estimate is not a substitute for an alignment system." fields={fields} onSubmit={form.handleSubmit} onReset={form.handleReset} results={form.results} error={form.error} />;
}

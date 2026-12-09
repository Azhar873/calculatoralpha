import AutomotiveCalculatorLayout from "../AutomotiveShared/AutomotiveCalculatorLayout";
import { formatNumber, useAutomotiveCalculator } from "../AutomotiveShared/useAutomotiveCalculator";
import styles from "./ScrubRadiusCalculator.module.scss";

const initialValues = { tireCenterPosition: "0", steeringAxisPosition: "15" };
const calculate = ({ tireCenterPosition, steeringAxisPosition }) => {
  const scrub = tireCenterPosition - steeringAxisPosition;
  return [
    { label: "Estimated scrub radius", value: `${formatNumber(scrub)} mm` },
    { label: "Magnitude", value: `${formatNumber(Math.abs(scrub))} mm` },
  ];
};

export default function ScrubRadiusCalculator() {
  const form = useAutomotiveCalculator(initialValues, calculate);
  const fields = [
    { name: "tireCenterPosition", label: "Tire contact center position", unit: "mm", value: form.values.tireCenterPosition, onChange: form.handleChange },
    { name: "steeringAxisPosition", label: "Steering-axis ground position", unit: "mm", value: form.values.steeringAxisPosition, onChange: form.handleChange },
  ];
  return <AutomotiveCalculatorLayout styles={styles} title="Scrub Radius Calculator" description="Calculate the lateral distance between the tire contact center and steering-axis ground intersection." note="Measure both positions from the same reference plane, with positive values in the same outward direction. Sign convention affects the result." fields={fields} onSubmit={form.handleSubmit} onReset={form.handleReset} results={form.results} error={form.error} />;
}

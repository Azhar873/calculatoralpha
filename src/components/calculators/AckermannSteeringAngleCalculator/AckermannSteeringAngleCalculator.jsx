import AutomotiveCalculatorLayout from "../AutomotiveShared/AutomotiveCalculatorLayout";
import { formatNumber, useAutomotiveCalculator } from "../AutomotiveShared/useAutomotiveCalculator";
import styles from "./AckermannSteeringAngleCalculator.module.scss";

const initialValues = { wheelbase: "100", track: "60", innerAngle: "35" };
const calculate = ({ wheelbase, track, innerAngle }) => {
  if (wheelbase <= 0 || track <= 0 || innerAngle <= 0 || innerAngle >= 90) return { error: "Wheelbase and track must be positive; inside steering angle must be between 0° and 90°." };
  const innerRadians = innerAngle * Math.PI / 180;
  const outerAngle = Math.atan(1 / (1 / Math.tan(innerRadians) + track / wheelbase)) * 180 / Math.PI;
  return [
    { label: "Ideal outer wheel angle", value: `${formatNumber(outerAngle)}°` },
    { label: "Inner-to-outer angle difference", value: `${formatNumber(innerAngle - outerAngle)}°` },
  ];
};

export default function AckermannSteeringAngleCalculator() {
  const form = useAutomotiveCalculator(initialValues, calculate);
  const fields = [
    { name: "wheelbase", label: "Wheelbase", unit: "in", value: form.values.wheelbase, onChange: form.handleChange },
    { name: "track", label: "Front track width", unit: "in", value: form.values.track, onChange: form.handleChange },
    { name: "innerAngle", label: "Inside wheel angle", unit: "degrees", value: form.values.innerAngle, onChange: form.handleChange },
  ];
  return <AutomotiveCalculatorLayout styles={styles} title="Ackermann Steering Angle Calculator" description="Estimate the ideal outside wheel angle from wheelbase, track, and inside wheel angle." note="Uses ideal low-speed Ackermann geometry and does not model steering linkage, tire slip, or suspension effects." fields={fields} onSubmit={form.handleSubmit} onReset={form.handleReset} results={form.results} error={form.error} />;
}

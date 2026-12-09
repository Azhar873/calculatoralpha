import AutomotiveCalculatorLayout from "../AutomotiveShared/AutomotiveCalculatorLayout";
import { formatNumber, useAutomotiveCalculator } from "../AutomotiveShared/useAutomotiveCalculator";
import styles from "./GroundClearanceCalculator.module.scss";

const initialValues = { currentClearance: "10", currentChassisClearance: "18", oldTire: "30", newTire: "33", suspensionLift: "2" };
const calculate = ({ currentClearance, currentChassisClearance, oldTire, newTire, suspensionLift }) => {
  if (currentClearance < 0 || currentChassisClearance < 0 || oldTire <= 0 || newTire <= 0 || suspensionLift < 0) return { error: "Clearance and lift cannot be negative; tire diameters must be positive." };
  return [
    { label: "Estimated axle clearance", value: `${formatNumber(currentClearance + (newTire - oldTire) / 2)} in` },
    { label: "Estimated chassis clearance", value: `${formatNumber(currentChassisClearance + suspensionLift)} in` },
    { label: "Axle clearance gain from tires", value: `${formatNumber((newTire - oldTire) / 2)} in` },
  ];
};

export default function GroundClearanceCalculator() {
  const form = useAutomotiveCalculator(initialValues, calculate);
  const fields = [
    { name: "currentClearance", label: "Current axle clearance", unit: "in", value: form.values.currentClearance, onChange: form.handleChange },
    { name: "currentChassisClearance", label: "Current chassis clearance", unit: "in", value: form.values.currentChassisClearance, onChange: form.handleChange },
    { name: "oldTire", label: "Current tire diameter", unit: "in", value: form.values.oldTire, onChange: form.handleChange },
    { name: "newTire", label: "New tire diameter", unit: "in", value: form.values.newTire, onChange: form.handleChange },
    { name: "suspensionLift", label: "Suspension lift", unit: "in", value: form.values.suspensionLift, onChange: form.handleChange },
  ];
  return <AutomotiveCalculatorLayout styles={styles} title="Ground Clearance Calculator" description="Estimate axle clearance gained from tires and chassis clearance gained from suspension lift." note="Axle clearance changes by half the tire-diameter difference. Actual vehicle clearance depends on the lowest component and suspension geometry." fields={fields} onSubmit={form.handleSubmit} onReset={form.handleReset} results={form.results} error={form.error} />;
}

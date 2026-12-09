import AutomotiveCalculatorLayout from "../AutomotiveShared/AutomotiveCalculatorLayout";
import { formatNumber, useAutomotiveCalculator } from "../AutomotiveShared/useAutomotiveCalculator";
import styles from "./SuspensionTravelCalculator.module.scss";

const initialValues = { bumpTravel: "4", droopTravel: "6" };
const calculate = ({ bumpTravel, droopTravel }) => {
  if (bumpTravel < 0 || droopTravel < 0 || bumpTravel + droopTravel <= 0) return { error: "Travel values cannot be negative and total travel must be greater than zero." };
  return [
    { label: "Total wheel travel", value: `${formatNumber(bumpTravel + droopTravel)} in` },
    { label: "Compression share", value: `${formatNumber(bumpTravel / (bumpTravel + droopTravel) * 100)}%` },
    { label: "Droop share", value: `${formatNumber(droopTravel / (bumpTravel + droopTravel) * 100)}%` },
  ];
};

export default function SuspensionTravelCalculator() {
  const form = useAutomotiveCalculator(initialValues, calculate);
  const fields = [
    { name: "bumpTravel", label: "Available compression travel", unit: "in", value: form.values.bumpTravel, onChange: form.handleChange },
    { name: "droopTravel", label: "Available droop travel", unit: "in", value: form.values.droopTravel, onChange: form.handleChange },
  ];
  return <AutomotiveCalculatorLayout styles={styles} title="Suspension Travel Calculator" description="Add available compression and droop to estimate total wheel travel." note="Measure at the wheel through the actual suspension arc. Shock travel and wheel travel may differ because of motion ratio." fields={fields} onSubmit={form.handleSubmit} onReset={form.handleReset} results={form.results} error={form.error} />;
}

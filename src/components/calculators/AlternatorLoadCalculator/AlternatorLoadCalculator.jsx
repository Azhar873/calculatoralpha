import AutomotiveCalculatorLayout from "../AutomotiveShared/AutomotiveCalculatorLayout";
import { formatNumber, useAutomotiveCalculator } from "../AutomotiveShared/useAutomotiveCalculator";
import styles from "./AlternatorLoadCalculator.module.scss";

const initialValues = { ratedOutput: "150", availablePercent: "60", existingLoad: "55", addedLoad: "30" };
const calculate = ({ ratedOutput, availablePercent, existingLoad, addedLoad }) => {
  if (ratedOutput <= 0 || availablePercent <= 0 || availablePercent > 100 || existingLoad < 0 || addedLoad < 0) return { error: "Alternator output must be positive, available output must be 1–100%, and loads cannot be negative." };
  const available = ratedOutput * availablePercent / 100;
  return [
    { label: "Estimated available output", value: `${formatNumber(available)} A` },
    { label: "Estimated remaining capacity", value: `${formatNumber(available - existingLoad - addedLoad)} A` },
    { label: "Estimated load utilization", value: `${formatNumber((existingLoad + addedLoad) / available * 100)}%` },
  ];
};

export default function AlternatorLoadCalculator() {
  const form = useAutomotiveCalculator(initialValues, calculate);
  const fields = [
    { name: "ratedOutput", label: "Alternator rated output", unit: "A", value: form.values.ratedOutput, onChange: form.handleChange },
    { name: "availablePercent", label: "Output available at operating RPM", unit: "%", min: 0.1, max: 100, value: form.values.availablePercent, onChange: form.handleChange },
    { name: "existingLoad", label: "Existing electrical load", unit: "A", value: form.values.existingLoad, onChange: form.handleChange },
    { name: "addedLoad", label: "Additional accessory load", unit: "A", value: form.values.addedLoad, onChange: form.handleChange },
  ];
  return <AutomotiveCalculatorLayout styles={styles} title="Alternator Load Calculator" description="Compare estimated alternator output at operating speed with existing and added electrical loads." note="Alternator output varies with RPM, temperature, and equipment. Use manufacturer output curves and maintain charging reserve; a negative remaining capacity indicates estimated demand exceeds available output." fields={fields} onSubmit={form.handleSubmit} onReset={form.handleReset} results={form.results} error={form.error} />;
}

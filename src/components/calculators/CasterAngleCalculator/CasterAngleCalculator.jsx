import AutomotiveCalculatorLayout from "../AutomotiveShared/AutomotiveCalculatorLayout";
import { formatNumber, useAutomotiveCalculator } from "../AutomotiveShared/useAutomotiveCalculator";
import styles from "./CasterAngleCalculator.module.scss";

const initialValues = { foreAftOffset: "25", verticalSeparation: "100" };
const calculate = ({ foreAftOffset, verticalSeparation }) => {
  if (verticalSeparation <= 0) return { error: "Vertical separation must be greater than zero." };
  const angle = Math.atan(foreAftOffset / verticalSeparation) * 180 / Math.PI;
  return [{ label: "Estimated caster angle", value: `${formatNumber(angle)}°` }];
};

export default function CasterAngleCalculator() {
  const form = useAutomotiveCalculator(initialValues, calculate);
  const fields = [
    { name: "foreAftOffset", label: "Upper-to-lower joint fore/aft offset", unit: "mm", value: form.values.foreAftOffset, onChange: form.handleChange },
    { name: "verticalSeparation", label: "Vertical joint separation", unit: "mm", min: 0.1, value: form.values.verticalSeparation, onChange: form.handleChange },
  ];
  return <AutomotiveCalculatorLayout styles={styles} title="Caster Angle Calculator" description="Estimate steering-axis caster from the fore/aft and vertical separation of suspension joints." note="The result is a geometric estimate; use an alignment machine and vehicle-specific service specifications for final adjustment." fields={fields} onSubmit={form.handleSubmit} onReset={form.handleReset} results={form.results} error={form.error} />;
}

import AutomotiveCalculatorLayout from "../AutomotiveShared/AutomotiveCalculatorLayout";
import { formatNumber, useAutomotiveCalculator } from "../AutomotiveShared/useAutomotiveCalculator";
import styles from "./TirePressureCalculator.module.scss";

const initialValues = { pressure1: "20", load1: "1800", pressure2: "30", load2: "2400", targetLoad: "2100" };
const calculate = ({ pressure1, load1, pressure2, load2, targetLoad }) => {
  if (pressure1 < 0 || pressure2 <= pressure1 || load1 < 0 || load2 <= load1 || targetLoad < load1 || targetLoad > load2) {
    return { error: "Enter increasing pressure/load table points and a target load between the two load capacities." };
  }
  const pressure = pressure1 + (targetLoad - load1) * (pressure2 - pressure1) / (load2 - load1);
  return [{ label: "Interpolated pressure", value: `${formatNumber(pressure)} psi` }];
};

export default function TirePressureCalculator() {
  const form = useAutomotiveCalculator(initialValues, calculate);
  const fields = [
    { name: "pressure1", label: "Table pressure point 1", unit: "psi", value: form.values.pressure1, onChange: form.handleChange },
    { name: "load1", label: "Load capacity at point 1", unit: "lb per tire", value: form.values.load1, onChange: form.handleChange },
    { name: "pressure2", label: "Table pressure point 2", unit: "psi", value: form.values.pressure2, onChange: form.handleChange },
    { name: "load2", label: "Load capacity at point 2", unit: "lb per tire", value: form.values.load2, onChange: form.handleChange },
    { name: "targetLoad", label: "Target load", unit: "lb per tire", value: form.values.targetLoad, onChange: form.handleChange },
  ];
  return <AutomotiveCalculatorLayout styles={styles} title="Tire Pressure Calculator" description="Interpolate a pressure from two load-capacity points on your tire manufacturer's load table." note="Use only load-table data for your exact tire. This linear interpolation is limited to the entered points and is not a universal off-road pressure recommendation." fields={fields} onSubmit={form.handleSubmit} onReset={form.handleReset} results={form.results} error={form.error} />;
}

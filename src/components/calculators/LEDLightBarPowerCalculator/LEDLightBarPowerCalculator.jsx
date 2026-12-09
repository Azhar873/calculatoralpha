import AutomotiveCalculatorLayout from "../AutomotiveShared/AutomotiveCalculatorLayout";
import { formatNumber, useAutomotiveCalculator } from "../AutomotiveShared/useAutomotiveCalculator";
import styles from "./LEDLightBarPowerCalculator.module.scss";

const initialValues = { power: "120", voltage: "13.8", efficiency: "90" };
const calculate = ({ power, voltage, efficiency }) => {
  if (power <= 0 || voltage <= 0 || efficiency <= 0 || efficiency > 100) return { error: "Power and voltage must be positive; efficiency must be greater than 0% and no more than 100%." };
  return [
    { label: "Estimated current draw", value: `${formatNumber(power / (voltage * efficiency / 100))} A` },
    { label: "Input electrical power", value: `${formatNumber(power / (efficiency / 100))} W` },
  ];
};

export default function LEDLightBarPowerCalculator() {
  const form = useAutomotiveCalculator(initialValues, calculate);
  const fields = [
    { name: "power", label: "Light output power", unit: "W", value: form.values.power, onChange: form.handleChange },
    { name: "voltage", label: "System voltage", unit: "V", value: form.values.voltage, onChange: form.handleChange },
    { name: "efficiency", label: "Driver efficiency", unit: "%", min: 0.1, max: 100, value: form.values.efficiency, onChange: form.handleChange },
  ];
  return <AutomotiveCalculatorLayout styles={styles} title="LED Light Bar Power Calculator" description="Estimate current draw from light power, vehicle voltage, and driver efficiency." note="Check the manufacturer's rated input current and actual charging-system voltage; this estimate does not select wiring or a fuse." fields={fields} onSubmit={form.handleSubmit} onReset={form.handleReset} results={form.results} error={form.error} />;
}

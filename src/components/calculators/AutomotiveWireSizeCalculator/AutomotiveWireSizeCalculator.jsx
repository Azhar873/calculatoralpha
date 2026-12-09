import AutomotiveCalculatorLayout from "../AutomotiveShared/AutomotiveCalculatorLayout";
import { formatNumber, useAutomotiveCalculator } from "../AutomotiveShared/useAutomotiveCalculator";
import styles from "./AutomotiveWireSizeCalculator.module.scss";

const initialValues = { current: "20", oneWayLength: "15", voltage: "12", dropPercent: "3" };
const wireSizes = [
  { gauge: "22 AWG", area: 0.326 }, { gauge: "20 AWG", area: 0.518 },
  { gauge: "18 AWG", area: 0.823 }, { gauge: "16 AWG", area: 1.31 },
  { gauge: "14 AWG", area: 2.08 }, { gauge: "12 AWG", area: 3.31 },
  { gauge: "10 AWG", area: 5.26 }, { gauge: "8 AWG", area: 8.37 },
  { gauge: "6 AWG", area: 13.3 }, { gauge: "4 AWG", area: 21.2 },
  { gauge: "2 AWG", area: 33.6 }, { gauge: "1 AWG", area: 42.4 },
  { gauge: "1/0 AWG", area: 53.5 },
];
const calculate = ({ current, oneWayLength, voltage, dropPercent }) => {
  if (current <= 0 || oneWayLength <= 0 || voltage <= 0 || dropPercent <= 0 || dropPercent > 100) return { error: "Current, length, and voltage must be positive; voltage-drop limit must be from 0% to 100%." };
  const dropVolts = voltage * dropPercent / 100;
  const requiredArea = 0.01724 * (oneWayLength * 0.3048) * 2 * current / dropVolts;
  const size = wireSizes.find((item) => item.area >= requiredArea);
  return [
    { label: "Minimum copper area", value: `${formatNumber(requiredArea, 3)} mm²` },
    { label: "Estimated minimum wire size", value: size ? size.gauge : "Larger than 1/0 AWG" },
    { label: "Voltage-drop limit", value: `${formatNumber(dropVolts)} V` },
  ];
};

export default function AutomotiveWireSizeCalculator() {
  const form = useAutomotiveCalculator(initialValues, calculate);
  const fields = [
    { name: "current", label: "Circuit current", unit: "A", value: form.values.current, onChange: form.handleChange },
    { name: "oneWayLength", label: "One-way wire length", unit: "ft", value: form.values.oneWayLength, onChange: form.handleChange },
    { name: "voltage", label: "System voltage", unit: "V", value: form.values.voltage, onChange: form.handleChange },
    { name: "dropPercent", label: "Maximum voltage drop", unit: "%", min: 0.1, max: 100, value: form.values.dropPercent, onChange: form.handleChange },
  ];
  return <AutomotiveCalculatorLayout styles={styles} title="Automotive Wire Size Calculator" description="Estimate copper wire gauge needed to stay within a selected voltage-drop limit." note="Voltage-drop sizing only: this does not verify ampacity, insulation temperature, bundling, fuse protection, or local code. Have the circuit checked before installation." fields={fields} onSubmit={form.handleSubmit} onReset={form.handleReset} results={form.results} error={form.error} />;
}

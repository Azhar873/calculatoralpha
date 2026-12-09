import AutomotiveCalculatorLayout from "../AutomotiveShared/AutomotiveCalculatorLayout";
import { formatNumber, useAutomotiveCalculator } from "../AutomotiveShared/useAutomotiveCalculator";
import styles from "./TireSizeComparisonCalculator.module.scss";

const initialValues = { oldWidth: "265", oldAspect: "70", oldRim: "17", newWidth: "285", newAspect: "70", newRim: "17" };
const calculate = (v) => {
  const dimensions = [
    [v.oldWidth, v.oldAspect, v.oldRim],
    [v.newWidth, v.newAspect, v.newRim],
  ];
  if (dimensions.some(([width, aspect, rim]) => width <= 0 || aspect <= 0 || aspect > 100 || rim <= 0)) return { error: "Enter positive tire dimensions and aspect ratios up to 100%." };
  const diameter = ([width, aspect, rim]) => rim + 2 * width * aspect / 2540;
  const oldDiameter = diameter(dimensions[0]);
  const newDiameter = diameter(dimensions[1]);
  const change = (newDiameter / oldDiameter - 1) * 100;
  return [
    { label: "Current tire diameter", value: `${formatNumber(oldDiameter)} in` },
    { label: "New tire diameter", value: `${formatNumber(newDiameter)} in` },
    { label: "Diameter change", value: `${formatNumber(newDiameter - oldDiameter)} in (${formatNumber(change)}%)` },
    { label: "Actual speed at indicated 60 mph", value: `${formatNumber(60 * newDiameter / oldDiameter)} mph` },
  ];
};

export default function TireSizeComparisonCalculator() {
  const form = useAutomotiveCalculator(initialValues, calculate);
  const fields = [
    { name: "oldWidth", label: "Current tire width", unit: "mm", value: form.values.oldWidth, onChange: form.handleChange },
    { name: "oldAspect", label: "Current aspect ratio", unit: "%", value: form.values.oldAspect, onChange: form.handleChange },
    { name: "oldRim", label: "Current wheel diameter", unit: "in", value: form.values.oldRim, onChange: form.handleChange },
    { name: "newWidth", label: "New tire width", unit: "mm", value: form.values.newWidth, onChange: form.handleChange },
    { name: "newAspect", label: "New aspect ratio", unit: "%", value: form.values.newAspect, onChange: form.handleChange },
    { name: "newRim", label: "New wheel diameter", unit: "in", value: form.values.newRim, onChange: form.handleChange },
  ];
  return <AutomotiveCalculatorLayout styles={styles} title="Tire Size Comparison Calculator" description="Compare two metric tire sizes and estimate the speedometer change." note="Speed estimate assumes the current tire size is the speedometer calibration baseline." fields={fields} onSubmit={form.handleSubmit} onReset={form.handleReset} results={form.results} error={form.error} />;
}

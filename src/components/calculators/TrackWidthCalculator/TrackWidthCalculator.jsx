import AutomotiveCalculatorLayout from "../AutomotiveShared/AutomotiveCalculatorLayout";
import { formatNumber, useAutomotiveCalculator } from "../AutomotiveShared/useAutomotiveCalculator";
import styles from "./TrackWidthCalculator.module.scss";

const initialValues = { currentTrack: "64", oldOffset: "0", newOffset: "-12", spacer: "0" };
const calculate = ({ currentTrack, oldOffset, newOffset, spacer }) => {
  if (currentTrack <= 0 || spacer < 0) return { error: "Track width must be positive and spacer thickness cannot be negative." };
  const changePerSide = (oldOffset - newOffset) / 25.4 + spacer;
  return [
    { label: "Estimated new track width", value: `${formatNumber(currentTrack + 2 * changePerSide)} in` },
    { label: "Track width change", value: `${formatNumber(2 * changePerSide)} in` },
  ];
};

export default function TrackWidthCalculator() {
  const form = useAutomotiveCalculator(initialValues, calculate);
  const fields = [
    { name: "currentTrack", label: "Current track width", unit: "in", value: form.values.currentTrack, onChange: form.handleChange },
    { name: "oldOffset", label: "Current wheel offset", unit: "mm", value: form.values.oldOffset, onChange: form.handleChange },
    { name: "newOffset", label: "New wheel offset", unit: "mm", value: form.values.newOffset, onChange: form.handleChange },
    { name: "spacer", label: "Spacer thickness per side", unit: "in", value: form.values.spacer, onChange: form.handleChange },
  ];
  return <AutomotiveCalculatorLayout styles={styles} title="Track Width Calculator" description="Estimate track width after changing wheel offset or adding equal wheel spacers." note="Offset values are converted from millimeters to inches. This assumes symmetric fitment and does not account for tire bulge or suspension geometry." fields={fields} onSubmit={form.handleSubmit} onReset={form.handleReset} results={form.results} error={form.error} />;
}

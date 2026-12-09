import AutomotiveCalculatorLayout from "../AutomotiveShared/AutomotiveCalculatorLayout";
import { formatNumber, useAutomotiveCalculator } from "../AutomotiveShared/useAutomotiveCalculator";
import styles from "./CrawlRatioCalculator.module.scss";

const initialValues = { transmission: "3.83", transferCase: "2.72", axle: "4.10" };
const calculate = ({ transmission, transferCase, axle }) => {
  if ([transmission, transferCase, axle].some((value) => value <= 0)) return { error: "All gear ratios must be greater than zero." };
  return [{ label: "Overall crawl ratio", value: `${formatNumber(transmission * transferCase * axle)}:1` }];
};

export default function CrawlRatioCalculator() {
  const form = useAutomotiveCalculator(initialValues, calculate);
  const fields = [
    { name: "transmission", label: "Transmission 1st gear ratio", min: 0.01, value: form.values.transmission, onChange: form.handleChange },
    { name: "transferCase", label: "Transfer case low range ratio", min: 0.01, value: form.values.transferCase, onChange: form.handleChange },
    { name: "axle", label: "Axle ratio", min: 0.01, value: form.values.axle, onChange: form.handleChange },
  ];
  return <AutomotiveCalculatorLayout styles={styles} title="Crawl Ratio Calculator" description="Multiply low-range transmission, transfer case, and axle ratios to estimate overall crawl ratio." note="This uses the selected transmission gear and low-range transfer case ratio; drivetrain losses and tire size are not included." fields={fields} onSubmit={form.handleSubmit} onReset={form.handleReset} results={form.results} error={form.error} />;
}

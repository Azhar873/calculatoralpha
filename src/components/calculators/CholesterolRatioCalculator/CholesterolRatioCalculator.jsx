import CalculatorPageHeading from "../../CalculatorPageHeading";
import { useState } from "react";
import styles from "../ScienceTools/ScienceTools.module.scss";
import { formatHealthValue } from "../HealthTools/healthUtils";

const analytes = [
  { key: "total", label: "Total Cholesterol", mgPerMmol: 38.67 },
  { key: "hdl", label: "HDL Cholesterol", mgPerMmol: 38.67 },
  { key: "ldl", label: "LDL Cholesterol", mgPerMmol: 38.67 },
  { key: "triglycerides", label: "Triglycerides", mgPerMmol: 88.57 },
];

const CholesterolRatioCalculator = () => {
  const [values, setValues] = useState({ total: "", hdl: "", ldl: "", triglycerides: "" });
  const [units, setUnits] = useState({ total: "mg/dL", hdl: "mg/dL", ldl: "mg/dL", triglycerides: "mg/dL" });
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const updateValue = (key, value) => {
    setValues((current) => ({ ...current, [key]: value }));
    setResult(null);
    setError("");
  };
  const updateUnit = (key, value) => {
    setUnits((current) => ({ ...current, [key]: value }));
    setResult(null);
    setError("");
  };

  const calculate = (event) => {
    event.preventDefault();
    const raw = Object.values(values).map(Number);
    if (
      Object.values(values).some((value) => value.trim() === "") ||
      !raw.every((value) => Number.isFinite(value) && value > 0)
    ) {
      setError("Enter positive, valid values for all cholesterol measurements.");
      setResult(null);
      return;
    }

    const mgPerDl = Object.fromEntries(analytes.map((item) => {
      const value = Number(values[item.key]);
      return [item.key, units[item.key] === "mmol/L" ? value * item.mgPerMmol : value];
    }));
    if (Object.values(mgPerDl).some((value) => !Number.isFinite(value)) || mgPerDl.hdl <= 0) {
      setError("The entered measurements are outside the supported calculation range.");
      setResult(null);
      return;
    }
    setError("");
    setResult({
      totalHdl: mgPerDl.total / mgPerDl.hdl,
      ldlHdl: mgPerDl.ldl / mgPerDl.hdl,
      nonHdlHdl: (mgPerDl.total - mgPerDl.hdl) / mgPerDl.hdl,
      triglycerideHdl: mgPerDl.triglycerides / mgPerDl.hdl,
    });
  };

  return (
    <div className={styles.container}>
      <form className={styles.calculator} onSubmit={calculate} noValidate>
        <div className={styles.header}>
          <CalculatorPageHeading>Cholesterol Ratio Calculator</CalculatorPageHeading>
          <p>Calculate common cholesterol ratios from your lab values</p>
        </div>
        {analytes.map((item) => (
          <div className={styles.inputGroup} key={item.key}>
            <label htmlFor={`cholesterol-${item.key}`}>{item.label}</label>
            <div className={styles.withUnit}>
              <input id={`cholesterol-${item.key}`} type="number" min="0" step="any" value={values[item.key]} onChange={(event) => updateValue(item.key, event.target.value)} placeholder={`Enter ${item.label.toLowerCase()}`} />
              <select value={units[item.key]} onChange={(event) => updateUnit(item.key, event.target.value)} aria-label={`${item.label} unit`}>
                <option value="mg/dL">mg/dL</option>
                <option value="mmol/L">mmol/L</option>
              </select>
            </div>
          </div>
        ))}
        {error && <p className={styles.error} role="alert">{error}</p>}
        <button className={styles.calculateBtn} type="submit">Calculate Ratios</button>
        {result && (
          <div className={styles.resultContainer} aria-live="polite">
            <div className={styles.resultLabel}>Cholesterol Ratios</div>
            <div className={styles.resultRow}><span>Total / HDL</span><span>{formatHealthValue(result.totalHdl, 2)}</span></div>
            <div className={styles.resultRow}><span>LDL / HDL</span><span>{formatHealthValue(result.ldlHdl, 2)}</span></div>
            <div className={styles.resultRow}><span>Non-HDL / HDL</span><span>{formatHealthValue(result.nonHdlHdl, 2)}</span></div>
            <div className={styles.resultRow}><span>Triglycerides / HDL</span><span>{formatHealthValue(result.triglycerideHdl, 2)}</span></div>
            <p className={styles.note} role="note">Ratios are informational and should be interpreted with a healthcare professional alongside your full results.</p>
          </div>
        )}
      </form>
    </div>
  );
};

export default CholesterolRatioCalculator;

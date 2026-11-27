import CalculatorPageHeading from "../../CalculatorPageHeading";
import { useState } from "react";
import styles from "../ScienceTools/ScienceTools.module.scss";
import { formatHealthValue } from "../HealthTools/healthUtils";

const classifyPressure = (systolic, diastolic) => {
  if (systolic >= 180 || diastolic >= 120) return "Very high range";
  if (systolic < 90 || diastolic < 60) return "Low range";
  if (systolic >= 140 || diastolic >= 90) return "High range (stage 2)";
  if (systolic >= 130 || diastolic >= 80) return "High range (stage 1)";
  if (systolic >= 120 && diastolic < 80) return "Elevated range";
  return "Typical range";
};

const BloodPressureCalculator = () => {
  const [systolic, setSystolic] = useState("");
  const [diastolic, setDiastolic] = useState("");
  const [readings, setReadings] = useState([]);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const update = (setter) => (event) => {
    setter(event.target.value);
    setResult(null);
    setError("");
  };

  const addReading = () => {
    const systolicValue = Number(systolic);
    const diastolicValue = Number(diastolic);
    if (
      systolic.trim() === "" || diastolic.trim() === "" ||
      !Number.isInteger(systolicValue) || !Number.isInteger(diastolicValue) ||
      systolicValue < 40 || systolicValue > 300 || diastolicValue < 20 || diastolicValue > 200
    ) {
      setError("Enter a valid systolic and diastolic reading before adding it.");
      return;
    }
    setReadings((current) => [...current, { systolic: systolicValue, diastolic: diastolicValue }]);
    setSystolic("");
    setDiastolic("");
    setResult(null);
    setError("");
  };

  const calculate = (event) => {
    event.preventDefault();
    let values = readings;
    if (systolic.trim() !== "" || diastolic.trim() !== "") {
      const currentSystolic = Number(systolic);
      const currentDiastolic = Number(diastolic);
      if (
        systolic.trim() === "" || diastolic.trim() === "" ||
        !Number.isInteger(currentSystolic) || !Number.isInteger(currentDiastolic) ||
        currentSystolic < 40 || currentSystolic > 300 || currentDiastolic < 20 || currentDiastolic > 200
      ) {
        setError("Complete both fields with a valid reading, or add it using the Add Reading button.");
        setResult(null);
        return;
      }
      values = [...values, { systolic: currentSystolic, diastolic: currentDiastolic }];
    }
    if (!values.length) {
      setError("Add at least one blood pressure reading.");
      setResult(null);
      return;
    }
    const averageSystolic = values.reduce((sum, item) => sum + item.systolic, 0) / values.length;
    const averageDiastolic = values.reduce((sum, item) => sum + item.diastolic, 0) / values.length;
    setError("");
    setResult({
      count: values.length,
      systolic: averageSystolic,
      diastolic: averageDiastolic,
      category: classifyPressure(averageSystolic, averageDiastolic),
      urgent: values.some((item) => item.systolic >= 180 || item.diastolic >= 120),
    });
  };

  return (
    <div className={styles.container}>
      <form className={styles.calculator} onSubmit={calculate} noValidate>
        <div className={styles.header}>
          <CalculatorPageHeading>Blood Pressure Calculator</CalculatorPageHeading>
          <p>Calculate the average of your blood pressure readings</p>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="bp-systolic">Systolic (mmHg)</label>
          <input id="bp-systolic" type="number" min="40" max="300" step="1" value={systolic} onChange={update(setSystolic)} placeholder="Systolic" />
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="bp-diastolic">Diastolic (mmHg)</label>
          <input id="bp-diastolic" type="number" min="20" max="200" step="1" value={diastolic} onChange={update(setDiastolic)} placeholder="Diastolic" />
        </div>
        <button className={styles.secondaryBtn} type="button" onClick={addReading}>Add Reading</button>
        {readings.length > 0 && <p className={styles.note}>{readings.length} reading{readings.length === 1 ? "" : "s"} added.</p>}
        {error && <p className={styles.error} role="alert">{error}</p>}
        <button className={styles.calculateBtn} type="submit">Calculate Average</button>
        {result && (
          <div className={styles.resultContainer} aria-live="polite">
            <div className={styles.resultLabel}>Average of {result.count} Reading{result.count === 1 ? "" : "s"}</div>
            <div className={styles.resultValue}>{formatHealthValue(result.systolic)} / {formatHealthValue(result.diastolic)} mmHg</div>
            <div className={styles.resultRow}><span>Screening range</span><span>{result.category}</span></div>
            <p className={styles.note} role="note">
              This result is for information only and is not a diagnosis. {result.urgent
                ? "A reading in this very high range needs prompt medical attention, especially with symptoms."
                : "Use properly taken repeated readings and discuss concerns with a healthcare professional."}
            </p>
          </div>
        )}
      </form>
    </div>
  );
};

export default BloodPressureCalculator;

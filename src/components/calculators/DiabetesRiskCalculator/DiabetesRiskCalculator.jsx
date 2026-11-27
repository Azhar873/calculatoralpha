import CalculatorPageHeading from "../../CalculatorPageHeading";
import { useState } from "react";
import styles from "../ScienceTools/ScienceTools.module.scss";
import { formatHealthValue } from "../HealthTools/healthUtils";

const ageGroups = [
  { value: "under-40", label: "Under 40", riskFactor: false },
  { value: "40-49", label: "40–49", riskFactor: false },
  { value: "50-59", label: "50–59", riskFactor: true },
  { value: "60-plus", label: "60+", riskFactor: true },
];

const DiabetesRiskCalculator = () => {
  const [glucose, setGlucose] = useState("");
  const [unit, setUnit] = useState("mg/dL");
  const [ageGroup, setAgeGroup] = useState("under-40");
  const [familyHistory, setFamilyHistory] = useState("no");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const update = (setter) => (event) => {
    setter(event.target.value);
    setResult(null);
    setError("");
  };

  const calculate = (event) => {
    event.preventDefault();
    const value = Number(glucose);
    if (glucose.trim() === "" || !Number.isFinite(value) || value <= 0) {
      setError("Enter a positive fasting glucose value.");
      setResult(null);
      return;
    }
    const mgDl = unit === "mmol/L" ? value * 18.0182 : value;
    let glucoseRange;
    if (mgDl < 100) {
      glucoseRange = "Below the usual prediabetes threshold";
    } else if (mgDl < 126) {
      glucoseRange = "Prediabetes range";
    } else {
      glucoseRange = "Diabetes range; requires clinical confirmation";
    }
    if (!Number.isFinite(mgDl)) {
      setError("The entered glucose value is outside the supported calculation range.");
      setResult(null);
      return;
    }
    const ageRisk = ageGroups.find((group) => group.value === ageGroup).riskFactor;
    const riskFactors = [ageRisk && "age 50 or older", familyHistory === "yes" && "family history"].filter(Boolean);
    setError("");
    setResult({ glucoseRange, mgDl, riskFactors });
  };

  return (
    <div className={styles.container}>
      <form className={styles.calculator} onSubmit={calculate} noValidate>
        <div className={styles.header}>
          <CalculatorPageHeading>Diabetes Risk Calculator</CalculatorPageHeading>
          <p>Review fasting glucose and selected risk factors</p>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="diabetes-glucose">Fasting Glucose Level</label>
          <div className={styles.withUnit}>
            <input id="diabetes-glucose" type="number" min="0" step="any" value={glucose} onChange={update(setGlucose)} placeholder="Enter glucose level" />
            <select value={unit} onChange={update(setUnit)} aria-label="Glucose unit"><option value="mg/dL">mg/dL</option><option value="mmol/L">mmol/L</option></select>
          </div>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="diabetes-age">Age Group</label>
          <select id="diabetes-age" value={ageGroup} onChange={update(setAgeGroup)}>
            {ageGroups.map((group) => <option key={group.value} value={group.value}>{group.label}</option>)}
          </select>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="diabetes-family">Family History of Diabetes?</label>
          <select id="diabetes-family" value={familyHistory} onChange={update(setFamilyHistory)}>
            <option value="no">No</option>
            <option value="yes">Yes</option>
          </select>
        </div>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <button className={styles.calculateBtn} type="submit">Calculate Screening</button>
        {result && (
          <div className={styles.resultContainer} aria-live="polite">
            <div className={styles.resultLabel}>Fasting Glucose Screening</div>
            <div className={styles.resultValue}>{result.glucoseRange}</div>
            <div className={styles.resultRow}><span>Glucose</span><span>{formatHealthValue(result.mgDl, 1)} mg/dL</span></div>
            <div className={styles.resultRow}><span>Selected risk factors</span><span>{result.riskFactors.length ? result.riskFactors.join(", ") : "None of these selected"}</span></div>
            <p className={styles.note} role="note">This screening estimate cannot diagnose diabetes. A healthcare professional can interpret results and arrange confirmatory testing; a single reading is not a diagnosis.</p>
          </div>
        )}
      </form>
    </div>
  );
};

export default DiabetesRiskCalculator;

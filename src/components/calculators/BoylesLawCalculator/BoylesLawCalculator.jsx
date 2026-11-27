import CalculatorPageHeading from "../../CalculatorPageHeading";
import { useState } from "react";
import styles from "../ScienceTools/ScienceTools.module.scss";
import { formatScientificNumber } from "../ScienceTools/ScienceCalculatorUtils";

const fields = [
  { key: "p1", label: "Initial Pressure (P₁)", units: [{ value: "atm", factor: 101325 }, { value: "kPa", factor: 1000 }, { value: "Pa", factor: 1 }, { value: "bar", factor: 100000 }] },
  { key: "p2", label: "Final Pressure (P₂)", units: [{ value: "atm", factor: 101325 }, { value: "kPa", factor: 1000 }, { value: "Pa", factor: 1 }, { value: "bar", factor: 100000 }] },
  { key: "v1", label: "Initial Volume (V₁)", units: [{ value: "L", factor: 0.001 }, { value: "mL", factor: 0.000001 }, { value: "m³", factor: 1 }] },
  { key: "v2", label: "Final Volume (V₂)", units: [{ value: "L", factor: 0.001 }, { value: "mL", factor: 0.000001 }, { value: "m³", factor: 1 }] },
];

const BoyleLawCalculator = () => {
  const [values, setValues] = useState({ p1: "", p2: "", v1: "", v2: "" });
  const [units, setUnits] = useState({ p1: "atm", p2: "atm", v1: "L", v2: "L" });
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
    const entered = fields.filter((field) => values[field.key].trim() !== "");
    if (entered.length !== 3) {
      setError("Enter exactly three values to calculate the fourth.");
      setResult(null);
      return;
    }
    const base = {};
    for (const field of entered) {
      const value = Number(values[field.key]);
      if (!Number.isFinite(value) || value <= 0) {
        setError("All entered pressure and volume values must be positive.");
        setResult(null);
        return;
      }
      const unit = field.units.find((option) => option.value === units[field.key]);
      base[field.key] = value * unit.factor;
    }

    const missing = fields.find((field) => values[field.key].trim() === "");
    const formulas = {
      p1: () => (base.p2 * base.v2) / base.v1,
      p2: () => (base.p1 * base.v1) / base.v2,
      v1: () => (base.p2 * base.v2) / base.p1,
      v2: () => (base.p1 * base.v1) / base.p2,
    };
    const missingBase = formulas[missing.key]();
    const missingUnit = missing.units.find((unit) => unit.value === units[missing.key]);
    const answer = missingBase / missingUnit.factor;
    if (!Number.isFinite(answer) || answer <= 0) {
      setError("The entered values are outside the supported calculation range.");
      setResult(null);
      return;
    }
    setError("");
    setResult({ label: missing.label, value: answer, unit: units[missing.key] });
  };

  return (
    <div className={styles.container}>
      <form className={styles.calculator} onSubmit={calculate} noValidate>
        <div className={styles.header}>
          <CalculatorPageHeading>Boyle&apos;s Law Calculator</CalculatorPageHeading>
          <p>Enter any three values to find the fourth using P₁V₁ = P₂V₂</p>
        </div>
        {fields.map((field) => (
          <div className={styles.inputGroup} key={field.key}>
            <label htmlFor={`boyle-${field.key}`}>{field.label}</label>
            <div className={styles.withUnit}>
              <input
                id={`boyle-${field.key}`}
                type="number"
                min="0"
                step="any"
                placeholder={`Enter ${field.label.split(" (")[0].toLowerCase()}`}
                value={values[field.key]}
                onChange={(event) => updateValue(field.key, event.target.value)}
              />
              <select value={units[field.key]} onChange={(event) => updateUnit(field.key, event.target.value)} aria-label={`${field.label} unit`}>
                {field.units.map((unit) => <option key={unit.value} value={unit.value}>{unit.value}</option>)}
              </select>
            </div>
          </div>
        ))}
        {error && <p className={styles.error} role="alert">{error}</p>}
        <button className={styles.calculateBtn} type="submit">Calculate</button>
        {result && (
          <div className={styles.resultContainer} aria-live="polite">
            <div className={styles.resultLabel}>Calculated Value</div>
            <div className={styles.resultRow}><span>{result.label}</span><span>{formatScientificNumber(result.value)} {result.unit}</span></div>
          </div>
        )}
      </form>
    </div>
  );
};

export default BoyleLawCalculator;

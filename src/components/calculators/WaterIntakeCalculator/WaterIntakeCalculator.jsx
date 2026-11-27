import CalculatorPageHeading from "../../CalculatorPageHeading";
import { useState } from "react";
import styles from "../ScienceTools/ScienceTools.module.scss";
import { formatHealthValue, toKilograms } from "../HealthTools/healthUtils";

const activityExtras = [
  { value: "low", label: "Low activity", milliliters: 0 },
  { value: "moderate", label: "Moderate activity", milliliters: 350 },
  { value: "high", label: "High activity", milliliters: 700 },
];
const climates = [
  { value: "mild", label: "Mild climate", milliliters: 0 },
  { value: "hot", label: "Hot climate", milliliters: 500 },
  { value: "very-hot", label: "Very hot climate", milliliters: 750 },
];

const WaterIntakeCalculator = () => {
  const [weight, setWeight] = useState("");
  const [weightUnit, setWeightUnit] = useState("kg");
  const [activity, setActivity] = useState("low");
  const [climate, setClimate] = useState("mild");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const update = (setter) => (event) => {
    setter(event.target.value);
    setResult(null);
    setError("");
  };

  const calculate = (event) => {
    event.preventDefault();
    const weightValue = Number(weight);
    if (weight.trim() === "" || !Number.isFinite(weightValue) || weightValue <= 0) {
      setError("Enter a positive body weight.");
      setResult(null);
      return;
    }
    const baseMilliliters = toKilograms(weightValue, weightUnit) * 35;
    const totalMilliliters =
      baseMilliliters +
      activityExtras.find((item) => item.value === activity).milliliters +
      climates.find((item) => item.value === climate).milliliters;
    if (!Number.isFinite(totalMilliliters)) {
      setError("The entered value is outside the supported calculation range.");
      setResult(null);
      return;
    }
    setError("");
    setResult({ liters: totalMilliliters / 1000, glasses: totalMilliliters / 250 });
  };

  return (
    <div className={styles.container}>
      <form className={styles.calculator} onSubmit={calculate} noValidate>
        <div className={styles.header}>
          <CalculatorPageHeading>Water Intake Calculator</CalculatorPageHeading>
          <p>Estimate a daily water intake based on weight, activity and climate</p>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="water-weight">Weight</label>
          <div className={styles.withUnit}>
            <input id="water-weight" type="number" min="0" step="any" value={weight} onChange={update(setWeight)} placeholder="Enter weight" />
            <select value={weightUnit} onChange={update(setWeightUnit)} aria-label="Weight unit"><option value="kg">kg</option><option value="lb">lb</option></select>
          </div>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="water-activity">Activity Level</label>
          <select id="water-activity" value={activity} onChange={update(setActivity)}>
            {activityExtras.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="water-climate">Climate</label>
          <select id="water-climate" value={climate} onChange={update(setClimate)}>
            {climates.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
        </div>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <button className={styles.calculateBtn} type="submit">Calculate Water Intake</button>
        {result && (
          <div className={styles.resultContainer} aria-live="polite">
            <div className={styles.resultLabel}>Estimated Daily Intake</div>
            <div className={styles.resultValue}>{formatHealthValue(result.liters, 2)} L/day</div>
            <div className={styles.resultRow}><span>Approx. 250 ml glasses</span><span>{formatHealthValue(result.glasses, 1)}</span></div>
            <p className={styles.note} role="note">This is a general estimate, not a medical prescription. Fluid needs vary, and some health conditions require individualized advice.</p>
          </div>
        )}
      </form>
    </div>
  );
};

export default WaterIntakeCalculator;

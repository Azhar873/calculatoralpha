import CalculatorPageHeading from "../../CalculatorPageHeading";
import { useState } from "react";
import styles from "../ScienceTools/ScienceTools.module.scss";
import { formatHealthValue, toKilograms } from "../HealthTools/healthUtils";

const activities = [
  { value: "walking", label: "Walking", met: 3.5 },
  { value: "running", label: "Running", met: 8.3 },
  { value: "cycling", label: "Cycling", met: 7.5 },
  { value: "swimming", label: "Swimming", met: 6 },
  { value: "strength", label: "Strength training", met: 3.5 },
  { value: "yoga", label: "Yoga", met: 2.5 },
];
const intensityFactors = [
  { value: 0.8, label: "Light" },
  { value: 1, label: "Moderate" },
  { value: 1.2, label: "Vigorous" },
];

const CaloriesBurnCalculator = () => {
  const [weight, setWeight] = useState("");
  const [weightUnit, setWeightUnit] = useState("kg");
  const [activity, setActivity] = useState("walking");
  const [duration, setDuration] = useState("30");
  const [intensity, setIntensity] = useState("1");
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
    const minutes = Number(duration);
    if (
      weight.trim() === "" || duration.trim() === "" ||
      !Number.isFinite(weightValue) || !Number.isFinite(minutes) ||
      weightValue <= 0 || minutes <= 0
    ) {
      setError("Enter a positive body weight and activity duration.");
      setResult(null);
      return;
    }
    const kg = toKilograms(weightValue, weightUnit);
    const met = activities.find((item) => item.value === activity).met;
    const calories = met * intensityFactors.find((item) => String(item.value) === intensity).value * 3.5 * kg * minutes / 200;
    if (!Number.isFinite(calories)) {
      setError("The entered values are outside the supported calculation range.");
      setResult(null);
      return;
    }
    setError("");
    setResult(calories);
  };

  return (
    <div className={styles.container}>
      <form className={styles.calculator} onSubmit={calculate} noValidate>
        <div className={styles.header}>
          <CalculatorPageHeading>Calories Burned Calculator</CalculatorPageHeading>
          <p>Estimate calories burned during an activity</p>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="burn-weight">Weight</label>
          <div className={styles.withUnit}>
            <input id="burn-weight" type="number" min="0" step="any" value={weight} onChange={update(setWeight)} placeholder="Enter weight" />
            <select value={weightUnit} onChange={update(setWeightUnit)} aria-label="Weight unit"><option value="kg">kg</option><option value="lb">lb</option></select>
          </div>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="burn-activity">Activity Type</label>
          <select id="burn-activity" value={activity} onChange={update(setActivity)}>
            {activities.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="burn-duration">Duration (minutes)</label>
          <input id="burn-duration" type="number" min="1" step="any" value={duration} onChange={update(setDuration)} />
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="burn-intensity">Intensity Level</label>
          <select id="burn-intensity" value={intensity} onChange={update(setIntensity)}>
            {intensityFactors.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
        </div>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <button className={styles.calculateBtn} type="submit">Calculate Calories</button>
        {result !== null && (
          <div className={styles.resultContainer} aria-live="polite">
            <div className={styles.resultLabel}>Estimated Energy Burned</div>
            <div className={styles.resultValue}>{formatHealthValue(result)} kcal</div>
            <p className={styles.note} role="note">This is an estimate based on average activity MET values. Actual energy use varies by person and effort.</p>
          </div>
        )}
      </form>
    </div>
  );
};

export default CaloriesBurnCalculator;

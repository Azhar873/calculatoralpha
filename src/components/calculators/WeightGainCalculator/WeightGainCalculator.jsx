import CalculatorPageHeading from "../../CalculatorPageHeading";
import { useState } from "react";
import styles from "../ScienceTools/ScienceTools.module.scss";
import { activityLevels, calculateBmr, formatHealthValue, toKilograms } from "../HealthTools/healthUtils";

const WeightGainCalculator = () => {
  const [currentWeight, setCurrentWeight] = useState("");
  const [targetWeight, setTargetWeight] = useState("");
  const [weightUnit, setWeightUnit] = useState("kg");
  const [height, setHeight] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("male");
  const [activity, setActivity] = useState("1.2");
  const [gainRate, setGainRate] = useState("0.25");
  const [gainType, setGainType] = useState("lean");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const update = (setter) => (event) => {
    setter(event.target.value);
    setResult(null);
    setError("");
  };

  const calculate = (event) => {
    event.preventDefault();
    const current = Number(currentWeight);
    const target = Number(targetWeight);
    const heightCm = Number(height);
    const ageYears = Number(age);
    const rate = Number(gainRate);
    if (
      [currentWeight, targetWeight, height, age].some((value) => value.trim() === "") ||
      ![current, target, heightCm, ageYears, rate].every(Number.isFinite) ||
      current <= 0 || target <= 0 || target <= current || heightCm <= 0 ||
      ageYears < 18 || ageYears > 100 || rate <= 0
    ) {
      setError("Enter a higher target weight, positive height and a valid adult age.");
      setResult(null);
      return;
    }
    const currentKg = toKilograms(current, weightUnit);
    const targetKg = toKilograms(target, weightUnit);
    const bmr = calculateBmr(currentKg, heightCm, ageYears, gender);
    const maintenance = bmr * Number(activity);
    const dailySurplus = (rate * 7700) / 7;
    const targetCalories = maintenance + dailySurplus;
    const weeksToGoal = (targetKg - currentKg) / rate;
    const values = [bmr, maintenance, dailySurplus, targetCalories, weeksToGoal];
    if (!values.every(Number.isFinite)) {
      setError("The entered values are outside the supported calculation range.");
      setResult(null);
      return;
    }
    setError("");
    setResult({ maintenance, targetCalories, weeklyRate: rate, weeksToGoal, gainType });
  };

  return (
    <div className={styles.container}>
      <form className={styles.calculator} onSubmit={calculate} noValidate>
        <div className={styles.header}>
          <CalculatorPageHeading>Weight Gain Calculator</CalculatorPageHeading>
          <p>Estimate daily calories and time for a gradual weight-gain goal</p>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="gain-current">Current Weight</label>
          <div className={styles.withUnit}>
            <input id="gain-current" type="number" min="0" step="any" value={currentWeight} onChange={update(setCurrentWeight)} placeholder="Enter current weight" />
            <select value={weightUnit} onChange={update(setWeightUnit)} aria-label="Current weight unit"><option value="kg">kg</option><option value="lb">lb</option></select>
          </div>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="gain-target">Target Weight</label>
          <div className={styles.withUnit}>
            <input id="gain-target" type="number" min="0" step="any" value={targetWeight} onChange={update(setTargetWeight)} placeholder="Enter target weight" />
            <select value={weightUnit} onChange={update(setWeightUnit)} aria-label="Target weight unit"><option value="kg">kg</option><option value="lb">lb</option></select>
          </div>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="gain-height">Height (cm)</label>
          <input id="gain-height" type="number" min="0" step="any" value={height} onChange={update(setHeight)} />
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="gain-age">Age</label>
          <input id="gain-age" type="number" min="18" max="100" step="1" value={age} onChange={update(setAge)} />
        </div>
        <fieldset className={styles.radioGroup}>
          <legend>Gender</legend>
          {["male", "female"].map((value) => (
            <label key={value}><input type="radio" name="gain-gender" value={value} checked={gender === value} onChange={update(setGender)} />{value === "male" ? "Male" : "Female"}</label>
          ))}
        </fieldset>
        <div className={styles.inputGroup}>
          <label htmlFor="gain-activity">Activity Level</label>
          <select id="gain-activity" value={activity} onChange={update(setActivity)}>
            {activityLevels.map((level) => <option key={level.value} value={level.value}>{level.label}</option>)}
          </select>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="gain-rate">Weight Gain Rate</label>
          <select id="gain-rate" value={gainRate} onChange={update(setGainRate)}>
            <option value="0.25">Gradual (0.25 kg/week)</option>
            <option value="0.5">Moderate (0.5 kg/week)</option>
          </select>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="gain-type">Gain Type</label>
          <select id="gain-type" value={gainType} onChange={update(setGainType)}>
            <option value="lean">Lean / muscle gain</option>
            <option value="general">General weight gain</option>
          </select>
        </div>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <button className={styles.calculateBtn} type="submit">Calculate Weight Gain Plan</button>
        {result && (
          <div className={styles.resultContainer} aria-live="polite">
            <div className={styles.resultLabel}>Estimated Plan</div>
            <div className={styles.resultRow}><span>Maintenance calories</span><span>{formatHealthValue(result.maintenance)} kcal/day</span></div>
            <div className={styles.resultRow}><span>Estimated intake</span><span>{formatHealthValue(result.targetCalories)} kcal/day</span></div>
            <div className={styles.resultRow}><span>Weekly gain rate</span><span>{formatHealthValue(result.weeklyRate, 2)} kg/week</span></div>
            <div className={styles.resultRow}><span>Estimated time to goal</span><span>{formatHealthValue(result.weeksToGoal, 1)} weeks</span></div>
            <p className={styles.note} role="note">{result.gainType === "lean" ? "A gradual surplus combined with resistance training may support lean-mass goals." : "This is a general estimate; individual energy needs vary."}</p>
          </div>
        )}
      </form>
    </div>
  );
};

export default WeightGainCalculator;

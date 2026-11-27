import CalculatorPageHeading from "../../CalculatorPageHeading";
import { useState } from "react";
import styles from "../ScienceTools/ScienceTools.module.scss";
import { activityLevels, calculateBmr, formatHealthValue, toKilograms } from "../HealthTools/healthUtils";

const WeightLossCalculator = () => {
  const [currentWeight, setCurrentWeight] = useState("");
  const [goalWeight, setGoalWeight] = useState("");
  const [weightUnit, setWeightUnit] = useState("kg");
  const [height, setHeight] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("male");
  const [activity, setActivity] = useState("1.2");
  const [timeFrame, setTimeFrame] = useState("");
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
    const goal = Number(goalWeight);
    const heightCm = Number(height);
    const ageYears = Number(age);
    const weeks = Number(timeFrame);
    if (
      [currentWeight, goalWeight, height, age, timeFrame].some((value) => value.trim() === "") ||
      ![current, goal, heightCm, ageYears, weeks].every(Number.isFinite) ||
      current <= 0 || goal <= 0 || heightCm <= 0 || ageYears < 18 || ageYears > 100 || weeks <= 0
    ) {
      setError("Enter valid adult age, positive weights and height, and a positive time frame.");
      setResult(null);
      return;
    }

    const currentKg = toKilograms(current, weightUnit);
    const goalKg = toKilograms(goal, weightUnit);
    if (goalKg >= currentKg) {
      setError("Goal weight must be lower than current weight.");
      setResult(null);
      return;
    }
    const bmr = calculateBmr(currentKg, heightCm, ageYears, gender);
    const maintenance = bmr * Number(activity);
    const weeklyLossKg = (currentKg - goalKg) / weeks;
    const dailyDeficit = (weeklyLossKg * 7700) / 7;
    const targetCalories = maintenance - dailyDeficit;
    const goalBmi = goalKg / (heightCm / 100) ** 2;
    if (![bmr, maintenance, targetCalories, goalBmi].every(Number.isFinite)) {
      setError("The entered values are outside the supported calculation range.");
      setResult(null);
      return;
    }

    setError("");
    setResult({ maintenance, targetCalories, weeklyLossKg, goalBmi });
  };

  return (
    <div className={styles.container}>
      <form className={styles.calculator} onSubmit={calculate} noValidate>
        <div className={styles.header}>
          <CalculatorPageHeading>Weight Loss Calculator</CalculatorPageHeading>
          <p>Estimate the calorie target and time needed to reach your goal</p>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="loss-current">Current Weight</label>
          <div className={styles.withUnit}>
            <input id="loss-current" type="number" min="0" step="any" value={currentWeight} onChange={update(setCurrentWeight)} placeholder="Enter current weight" />
            <select value={weightUnit} onChange={update(setWeightUnit)} aria-label="Weight unit"><option value="kg">kg</option><option value="lb">lb</option></select>
          </div>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="loss-goal">Goal Weight</label>
          <div className={styles.withUnit}>
            <input id="loss-goal" type="number" min="0" step="any" value={goalWeight} onChange={update(setGoalWeight)} placeholder="Enter goal weight" />
            <select value={weightUnit} onChange={update(setWeightUnit)} aria-label="Goal weight unit"><option value="kg">kg</option><option value="lb">lb</option></select>
          </div>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="loss-height">Height (cm)</label>
          <input id="loss-height" type="number" min="0" step="any" value={height} onChange={update(setHeight)} />
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="loss-age">Age</label>
          <input id="loss-age" type="number" min="18" max="100" step="1" value={age} onChange={update(setAge)} />
        </div>
        <fieldset className={styles.radioGroup}>
          <legend>Gender</legend>
          {["male", "female"].map((value) => (
            <label key={value}><input type="radio" name="loss-gender" value={value} checked={gender === value} onChange={update(setGender)} />{value === "male" ? "Male" : "Female"}</label>
          ))}
        </fieldset>
        <div className={styles.inputGroup}>
          <label htmlFor="loss-activity">Activity Level</label>
          <select id="loss-activity" value={activity} onChange={update(setActivity)}>
            {activityLevels.map((level) => <option key={level.value} value={level.value}>{level.label}</option>)}
          </select>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="loss-timeframe">Time Frame (weeks)</label>
          <input id="loss-timeframe" type="number" min="1" step="any" value={timeFrame} onChange={update(setTimeFrame)} />
        </div>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <button className={styles.calculateBtn} type="submit">Calculate Weight Loss Plan</button>
        {result && (
          <div className={styles.resultContainer} aria-live="polite">
            <div className={styles.resultLabel}>Estimated Plan</div>
            <div className={styles.resultRow}><span>Maintenance calories</span><span>{formatHealthValue(result.maintenance)} kcal/day</span></div>
            <div className={styles.resultRow}><span>Goal calories</span><span>{formatHealthValue(result.targetCalories)} kcal/day</span></div>
            <div className={styles.resultRow}><span>Average weekly loss</span><span>{formatHealthValue(result.weeklyLossKg, 2)} kg/week</span></div>
            <div className={styles.resultRow}><span>Goal BMI estimate</span><span>{formatHealthValue(result.goalBmi, 1)}</span></div>
            {(result.targetCalories < 1200 || result.goalBmi < 18.5) && (
              <p className={styles.note} role="note">This estimate may be too low for your needs or goal weight. Please seek guidance from a qualified health professional before changing your diet.</p>
            )}
          </div>
        )}
      </form>
    </div>
  );
};

export default WeightLossCalculator;

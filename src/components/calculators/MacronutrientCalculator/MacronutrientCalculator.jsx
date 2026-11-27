import CalculatorPageHeading from "../../CalculatorPageHeading";
import { useState } from "react";
import styles from "../ScienceTools/ScienceTools.module.scss";
import { activityLevels, calculateBmr, formatHealthValue, toKilograms } from "../HealthTools/healthUtils";

const goalAdjustments = [
  { value: "loss", label: "Weight Loss", calories: -500 },
  { value: "maintain", label: "Maintain Weight", calories: 0 },
  { value: "gain", label: "Weight Gain", calories: 300 },
];

const MacronutrientCalculator = () => {
  const [gender, setGender] = useState("male");
  const [age, setAge] = useState("");
  const [weight, setWeight] = useState("");
  const [weightUnit, setWeightUnit] = useState("kg");
  const [heightFeet, setHeightFeet] = useState("");
  const [heightInches, setHeightInches] = useState("");
  const [activity, setActivity] = useState("1.2");
  const [goal, setGoal] = useState("loss");
  const [carbs, setCarbs] = useState("40");
  const [protein, setProtein] = useState("30");
  const [fat, setFat] = useState("30");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const update = (setter) => (event) => {
    setter(event.target.value);
    setResult(null);
    setError("");
  };

  const calculate = (event) => {
    event.preventDefault();
    const ageValue = Number(age);
    const weightValue = Number(weight);
    const feet = Number(heightFeet || 0);
    const inches = Number(heightInches || 0);
    const carbPercent = Number(carbs);
    const proteinPercent = Number(protein);
    const fatPercent = Number(fat);
    if (
      [age, weight].some((value) => value.trim() === "") ||
      ![ageValue, weightValue, feet, inches, carbPercent, proteinPercent, fatPercent].every(Number.isFinite) ||
      ageValue < 18 || ageValue > 100 || weightValue <= 0 || (feet * 12 + inches) <= 0 ||
      inches < 0 || inches >= 12 || [carbPercent, proteinPercent, fatPercent].some((value) => value < 0 || value > 100) ||
      Math.abs(carbPercent + proteinPercent + fatPercent - 100) > 0.01
    ) {
      setError("Enter valid adult measurements and macro percentages that add up to 100%.");
      setResult(null);
      return;
    }
    const heightCm = (feet * 12 + inches) * 2.54;
    const kg = toKilograms(weightValue, weightUnit);
    const bmr = calculateBmr(kg, heightCm, ageValue, gender);
    const maintenance = bmr * Number(activity);
    const targetCalories = maintenance + goalAdjustments.find((item) => item.value === goal).calories;
    const caloriesForMacros = Math.max(0, targetCalories);
    const values = {
      maintenance,
      targetCalories,
      carbsGrams: caloriesForMacros * carbPercent / 100 / 4,
      proteinGrams: caloriesForMacros * proteinPercent / 100 / 4,
      fatGrams: caloriesForMacros * fatPercent / 100 / 9,
    };
    if (Object.values(values).some((value) => !Number.isFinite(value))) {
      setError("The entered values are outside the supported calculation range.");
      setResult(null);
      return;
    }
    setError("");
    setResult(values);
  };

  return (
    <div className={styles.container}>
      <form className={styles.calculator} onSubmit={calculate} noValidate>
        <div className={styles.header}>
          <CalculatorPageHeading>Macronutrient Calculator</CalculatorPageHeading>
          <p>Estimate daily calories and grams of carbs, protein and fat</p>
        </div>
        <fieldset className={styles.radioGroup}>
          <legend>Gender</legend>
          {["male", "female"].map((value) => (
            <label key={value}><input type="radio" name="macro-gender" value={value} checked={gender === value} onChange={update(setGender)} />{value === "male" ? "Male" : "Female"}</label>
          ))}
        </fieldset>
        <div className={styles.inputGroup}>
          <label htmlFor="macro-age">Age (years)</label>
          <input id="macro-age" type="number" min="18" max="100" step="1" value={age} onChange={update(setAge)} />
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="macro-weight">Weight</label>
          <div className={styles.withUnit}>
            <input id="macro-weight" type="number" min="0" step="any" value={weight} onChange={update(setWeight)} placeholder="Enter weight" />
            <select value={weightUnit} onChange={update(setWeightUnit)} aria-label="Weight unit"><option value="kg">kg</option><option value="lb">lb</option></select>
          </div>
        </div>
        <div className={styles.inputGroup}>
          <label>Height</label>
          <div className={styles.withUnit}>
            <input type="number" min="0" step="1" value={heightFeet} onChange={update(setHeightFeet)} placeholder="Feet" aria-label="Height in feet" />
            <span>ft</span>
            <input type="number" min="0" max="11" step="any" value={heightInches} onChange={update(setHeightInches)} placeholder="Inches" aria-label="Height in inches" />
            <span>in</span>
          </div>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="macro-activity">Activity Level</label>
          <select id="macro-activity" value={activity} onChange={update(setActivity)}>
            {activityLevels.map((level) => <option key={level.value} value={level.value}>{level.label}</option>)}
          </select>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="macro-goal">Goal</label>
          <select id="macro-goal" value={goal} onChange={update(setGoal)}>
            {goalAdjustments.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="macro-carbs">Carbs (%)</label>
          <input id="macro-carbs" type="number" min="0" max="100" step="any" value={carbs} onChange={update(setCarbs)} />
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="macro-protein">Protein (%)</label>
          <input id="macro-protein" type="number" min="0" max="100" step="any" value={protein} onChange={update(setProtein)} />
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="macro-fat">Fat (%)</label>
          <input id="macro-fat" type="number" min="0" max="100" step="any" value={fat} onChange={update(setFat)} />
        </div>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <button className={styles.calculateBtn} type="submit">Calculate Macros</button>
        {result && (
          <div className={styles.resultContainer} aria-live="polite">
            <div className={styles.resultLabel}>Daily Targets</div>
            <div className={styles.resultValue}>{formatHealthValue(result.targetCalories)} kcal/day</div>
            <div className={styles.resultRow}><span>Maintenance estimate</span><span>{formatHealthValue(result.maintenance)} kcal/day</span></div>
            <div className={styles.resultRow}><span>Carbohydrates</span><span>{formatHealthValue(result.carbsGrams)} g/day</span></div>
            <div className={styles.resultRow}><span>Protein</span><span>{formatHealthValue(result.proteinGrams)} g/day</span></div>
            <div className={styles.resultRow}><span>Fat</span><span>{formatHealthValue(result.fatGrams)} g/day</span></div>
            <p className={styles.note} role="note">
              Calorie and macro targets are estimates, not individualized medical or nutrition advice.
              {result.targetCalories < (gender === "male" ? 1500 : 1200) && " The calorie target is unusually low; get professional guidance before following it."}
            </p>
          </div>
        )}
      </form>
    </div>
  );
};

export default MacronutrientCalculator;

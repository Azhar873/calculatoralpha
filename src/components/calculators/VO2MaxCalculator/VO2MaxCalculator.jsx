import CalculatorPageHeading from "../../CalculatorPageHeading";
import { useState } from "react";
import styles from "../ScienceTools/ScienceTools.module.scss";
import { formatHealthValue, toKilograms } from "../HealthTools/healthUtils";

const VO2MaxCalculator = () => {
  const [gender, setGender] = useState("male");
  const [age, setAge] = useState("");
  const [weight, setWeight] = useState("");
  const [weightUnit, setWeightUnit] = useState("kg");
  const [testType, setTestType] = useState("cooper");
  const [distance, setDistance] = useState("");
  const [distanceUnit, setDistanceUnit] = useState("km");
  const [duration, setDuration] = useState("");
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
    if (
      age.trim() === "" || weight.trim() === "" ||
      !Number.isFinite(ageValue) || !Number.isFinite(weightValue) ||
      ageValue < 18 || ageValue > 100 || weightValue <= 0
    ) {
      setError("Enter a valid adult age and positive body weight.");
      setResult(null);
      return;
    }

    let vo2;
    if (testType === "cooper") {
      const distanceValue = Number(distance);
      if (distance.trim() === "" || !Number.isFinite(distanceValue) || distanceValue <= 0) {
        setError("Enter a positive distance covered in the 12-minute Cooper test.");
        setResult(null);
        return;
      }
      const meters = distanceUnit === "mi" ? distanceValue * 1609.344 : distanceValue * 1000;
      vo2 = (meters - 504.9) / 44.73;
    } else {
      const minutes = Number(duration);
      if (duration.trim() === "" || !Number.isFinite(minutes) || minutes <= 0) {
        setError("Enter a positive time for the 1.5-mile run test.");
        setResult(null);
        return;
      }
      vo2 = 3.5 + 483 / minutes;
    }

    if (!Number.isFinite(vo2) || vo2 <= 0 || vo2 > 100) {
      setError("The test result is outside the supported range; check the distance or time.");
      setResult(null);
      return;
    }
    const kg = toKilograms(weightValue, weightUnit);
    setError("");
    setResult({
      vo2,
      absoluteUptake: vo2 * kg / 1000,
      age: ageValue,
      gender,
      weightKg: kg,
    });
  };

  return (
    <div className={styles.container}>
      <form className={styles.calculator} onSubmit={calculate} noValidate>
        <div className={styles.header}>
          <CalculatorPageHeading>VO₂ Max Calculator</CalculatorPageHeading>
          <p>Estimate aerobic capacity from a Cooper or 1.5-mile run test</p>
        </div>
        <fieldset className={styles.radioGroup}>
          <legend>Gender</legend>
          {["male", "female"].map((value) => (
            <label key={value}><input type="radio" name="vo2-gender" value={value} checked={gender === value} onChange={update(setGender)} />{value === "male" ? "Male" : "Female"}</label>
          ))}
        </fieldset>
        <div className={styles.inputGroup}>
          <label htmlFor="vo2-age">Age (years)</label>
          <input id="vo2-age" type="number" min="18" max="100" step="1" value={age} onChange={update(setAge)} />
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="vo2-weight">Weight</label>
          <div className={styles.withUnit}>
            <input id="vo2-weight" type="number" min="0" step="any" value={weight} onChange={update(setWeight)} />
            <select value={weightUnit} onChange={update(setWeightUnit)} aria-label="Weight unit"><option value="kg">kg</option><option value="lb">lb</option></select>
          </div>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="vo2-test">Test Type</label>
          <select id="vo2-test" value={testType} onChange={update(setTestType)}>
            <option value="cooper">Cooper Test (12-minute run)</option>
            <option value="1.5-mile">1.5-mile run</option>
          </select>
        </div>
        {testType === "cooper" ? (
          <div className={styles.inputGroup}>
            <label htmlFor="vo2-distance">Distance Covered</label>
            <div className={styles.withUnit}>
              <input id="vo2-distance" type="number" min="0" step="any" value={distance} onChange={update(setDistance)} />
              <select value={distanceUnit} onChange={update(setDistanceUnit)} aria-label="Distance unit"><option value="km">km</option><option value="mi">mi</option></select>
            </div>
          </div>
        ) : (
          <div className={styles.inputGroup}>
            <label htmlFor="vo2-duration">1.5-mile Run Time (minutes)</label>
            <input id="vo2-duration" type="number" min="0" step="any" value={duration} onChange={update(setDuration)} />
          </div>
        )}
        {error && <p className={styles.error} role="alert">{error}</p>}
        <button className={styles.calculateBtn} type="submit">Calculate VO₂ Max</button>
        {result && (
          <div className={styles.resultContainer} aria-live="polite">
            <div className={styles.resultLabel}>Estimated VO₂ Max</div>
            <div className={styles.resultValue}>{formatHealthValue(result.vo2, 1)} ml/kg/min</div>
            <div className={styles.resultRow}><span>Absolute oxygen uptake</span><span>{formatHealthValue(result.absoluteUptake, 2)} L/min</span></div>
            <div className={styles.resultRow}><span>Profile</span><span>{result.age} years, {result.gender}, {formatHealthValue(result.weightKg, 1)} kg</span></div>
            <p className={styles.note} role="note">This is a field-test estimate, not a clinical measurement. Stop testing if you feel unwell and seek professional advice before strenuous exercise if needed.</p>
          </div>
        )}
      </form>
    </div>
  );
};

export default VO2MaxCalculator;

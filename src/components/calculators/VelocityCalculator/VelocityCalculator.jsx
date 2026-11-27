import CalculatorPageHeading from "../../CalculatorPageHeading";
import { useState } from "react";
import styles from "../ScienceTools/ScienceTools.module.scss";
import { formatScientificNumber } from "../ScienceTools/ScienceCalculatorUtils";

const distanceUnits = [
  { value: "m", label: "Meters", meters: 1 },
  { value: "km", label: "Kilometers", meters: 1000 },
  { value: "cm", label: "Centimeters", meters: 0.01 },
  { value: "mi", label: "Miles", meters: 1609.344 },
  { value: "ft", label: "Feet", meters: 0.3048 },
];
const timeUnits = [
  { value: "s", label: "Seconds", seconds: 1 },
  { value: "min", label: "Minutes", seconds: 60 },
  { value: "h", label: "Hours", seconds: 3600 },
];
const velocityUnits = [
  { value: "m/s", label: "Meters/second", metersPerSecond: 1 },
  { value: "km/h", label: "Kilometers/hour", metersPerSecond: 1 / 3.6 },
  { value: "mi/h", label: "Miles/hour", metersPerSecond: 0.44704 },
  { value: "ft/s", label: "Feet/second", metersPerSecond: 0.3048 },
];

const VelocityCalculator = () => {
  const [distance, setDistance] = useState("");
  const [distanceUnit, setDistanceUnit] = useState("m");
  const [time, setTime] = useState("");
  const [timeUnit, setTimeUnit] = useState("s");
  const [velocityUnit, setVelocityUnit] = useState("m/s");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const update = (setter) => (event) => {
    setter(event.target.value);
    setResult(null);
    setError("");
  };

  const calculate = (event) => {
    event.preventDefault();
    const d = Number(distance);
    const t = Number(time);
    if (distance.trim() === "" || time.trim() === "" || !Number.isFinite(d) || !Number.isFinite(t) || d < 0 || t <= 0) {
      setError("Enter a non-negative distance and a positive time.");
      setResult(null);
      return;
    }
    const metersPerSecond =
      (d * distanceUnits.find((unit) => unit.value === distanceUnit).meters) /
      (t * timeUnits.find((unit) => unit.value === timeUnit).seconds);
    const outputFactor = velocityUnits.find((unit) => unit.value === velocityUnit).metersPerSecond;
    const velocity = metersPerSecond / outputFactor;
    if (!Number.isFinite(velocity)) {
      setError("The entered values are too large to calculate.");
      setResult(null);
      return;
    }
    setError("");
    setResult(velocity);
  };

  return (
    <div className={styles.container}>
      <form className={styles.calculator} onSubmit={calculate} noValidate>
        <div className={styles.header}>
          <CalculatorPageHeading>Velocity Calculator</CalculatorPageHeading>
          <p>Calculate average velocity from distance and time</p>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="velocity-distance">Distance</label>
          <div className={styles.withUnit}>
            <input id="velocity-distance" type="number" min="0" step="any" placeholder="Enter distance" value={distance} onChange={update(setDistance)} />
            <select value={distanceUnit} onChange={update(setDistanceUnit)} aria-label="Distance unit">
              {distanceUnits.map((unit) => <option key={unit.value} value={unit.value}>{unit.label}</option>)}
            </select>
          </div>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="velocity-time">Time</label>
          <div className={styles.withUnit}>
            <input id="velocity-time" type="number" min="0" step="any" placeholder="Enter time" value={time} onChange={update(setTime)} />
            <select value={timeUnit} onChange={update(setTimeUnit)} aria-label="Time unit">
              {timeUnits.map((unit) => <option key={unit.value} value={unit.value}>{unit.label}</option>)}
            </select>
          </div>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="velocity-unit">Desired Velocity Unit</label>
          <select id="velocity-unit" value={velocityUnit} onChange={update(setVelocityUnit)}>
            {velocityUnits.map((unit) => <option key={unit.value} value={unit.value}>{unit.label}</option>)}
          </select>
        </div>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <button className={styles.calculateBtn} type="submit">Calculate Velocity</button>
        {result !== null && (
          <div className={styles.resultContainer} aria-live="polite">
            <div className={styles.resultLabel}>Velocity</div>
            <div className={styles.resultValue}>{formatScientificNumber(result)} {velocityUnit}</div>
          </div>
        )}
      </form>
    </div>
  );
};

export default VelocityCalculator;

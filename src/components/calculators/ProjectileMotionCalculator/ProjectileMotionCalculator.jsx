import CalculatorPageHeading from "../../CalculatorPageHeading";
import { useState } from "react";
import styles from "../ScienceTools/ScienceTools.module.scss";
import { formatScientificNumber } from "../ScienceTools/ScienceCalculatorUtils";

const speedUnits = [
  { value: "m/s", label: "m/s", factor: 1 },
  { value: "km/h", label: "km/h", factor: 1 / 3.6 },
  { value: "ft/s", label: "ft/s", factor: 0.3048 },
];
const heightUnits = [
  { value: "m", label: "meters", factor: 1 },
  { value: "ft", label: "feet", factor: 0.3048 },
];

const ProjectileMotionCalculator = () => {
  const [speed, setSpeed] = useState("");
  const [speedUnit, setSpeedUnit] = useState("m/s");
  const [angle, setAngle] = useState("");
  const [height, setHeight] = useState("0");
  const [heightUnit, setHeightUnit] = useState("m");
  const [gravity, setGravity] = useState("9.81");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const update = (setter) => (event) => {
    setter(event.target.value);
    setResult(null);
    setError("");
  };

  const calculate = (event) => {
    event.preventDefault();
    const speedValue = Number(speed);
    const angleValue = Number(angle);
    const heightValue = Number(height);
    const gravityValue = Number(gravity);
    if (
      [speed, angle, height, gravity].some((value) => value.trim() === "") ||
      ![speedValue, angleValue, heightValue, gravityValue].every(Number.isFinite) ||
      speedValue < 0 || angleValue < 0 || angleValue > 90 || heightValue < 0 || gravityValue <= 0
    ) {
      setError("Enter a valid speed, an angle from 0° to 90°, non-negative height and positive gravity.");
      setResult(null);
      return;
    }
    const speedMs = speedValue * speedUnits.find((unit) => unit.value === speedUnit).factor;
    const heightM = heightValue * heightUnits.find((unit) => unit.value === heightUnit).factor;
    const radians = (angleValue * Math.PI) / 180;
    const horizontalSpeed = speedMs * Math.cos(radians);
    const verticalSpeed = speedMs * Math.sin(radians);
    const flightTime = (verticalSpeed + Math.sqrt(verticalSpeed ** 2 + 2 * gravityValue * heightM)) / gravityValue;
    const range = horizontalSpeed * flightTime;
    const maximumHeight = heightM + verticalSpeed ** 2 / (2 * gravityValue);
    const impactVerticalSpeed = verticalSpeed - gravityValue * flightTime;
    const impactSpeed = Math.hypot(horizontalSpeed, impactVerticalSpeed);
    const values = [flightTime, range, maximumHeight, impactSpeed];
    if (!values.every(Number.isFinite)) {
      setError("The entered values are too large to calculate.");
      setResult(null);
      return;
    }
    setError("");
    setResult({ flightTime, range, maximumHeight, impactSpeed });
  };

  return (
    <div className={styles.container}>
      <form className={styles.calculator} onSubmit={calculate} noValidate>
        <div className={styles.header}>
          <CalculatorPageHeading>Projectile Motion Calculator</CalculatorPageHeading>
          <p>Find the flight time, range and maximum height of a projectile</p>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="projectile-speed">Initial Velocity</label>
          <div className={styles.withUnit}>
            <input id="projectile-speed" type="number" min="0" step="any" placeholder="Enter initial velocity" value={speed} onChange={update(setSpeed)} />
            <select value={speedUnit} onChange={update(setSpeedUnit)} aria-label="Velocity unit">
              {speedUnits.map((unit) => <option key={unit.value} value={unit.value}>{unit.label}</option>)}
            </select>
          </div>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="projectile-angle">Launch Angle (degrees)</label>
          <input id="projectile-angle" type="number" min="0" max="90" step="any" placeholder="Enter angle" value={angle} onChange={update(setAngle)} />
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="projectile-height">Initial Height</label>
          <div className={styles.withUnit}>
            <input id="projectile-height" type="number" min="0" step="any" value={height} onChange={update(setHeight)} />
            <select value={heightUnit} onChange={update(setHeightUnit)} aria-label="Height unit">
              {heightUnits.map((unit) => <option key={unit.value} value={unit.value}>{unit.label}</option>)}
            </select>
          </div>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="projectile-gravity">Gravity (m/s²)</label>
          <input id="projectile-gravity" type="number" min="0" step="any" value={gravity} onChange={update(setGravity)} />
        </div>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <button className={styles.calculateBtn} type="submit">Calculate</button>
        {result && (
          <div className={styles.resultContainer} aria-live="polite">
            <div className={styles.resultLabel}>Projectile Results</div>
            <div className={styles.resultRow}><span>Time of Flight</span><span>{formatScientificNumber(result.flightTime)} s</span></div>
            <div className={styles.resultRow}><span>Horizontal Range</span><span>{formatScientificNumber(result.range)} m</span></div>
            <div className={styles.resultRow}><span>Maximum Height</span><span>{formatScientificNumber(result.maximumHeight)} m</span></div>
            <div className={styles.resultRow}><span>Impact Speed</span><span>{formatScientificNumber(result.impactSpeed)} m/s</span></div>
          </div>
        )}
      </form>
    </div>
  );
};

export default ProjectileMotionCalculator;

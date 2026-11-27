import CalculatorPageHeading from "../../CalculatorPageHeading";
import { useState } from "react";
import styles from "../ScienceTools/ScienceTools.module.scss";
import { formatScientificNumber } from "../ScienceTools/ScienceCalculatorUtils";

const GRAVITATIONAL_CONSTANT = 6.6743e-11;

const OrbitalSpeedCalculator = () => {
  const [mass, setMass] = useState("");
  const [altitude, setAltitude] = useState("");
  const [radius, setRadius] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const update = (setter) => (event) => {
    setter(event.target.value);
    setResult(null);
    setError("");
  };

  const calculate = (event) => {
    event.preventDefault();
    const massValue = Number(mass);
    const altitudeValue = Number(altitude);
    const radiusValue = Number(radius);
    if (
      [mass, altitude, radius].some((value) => value.trim() === "") ||
      ![massValue, altitudeValue, radiusValue].every(Number.isFinite) ||
      massValue <= 0 || altitudeValue < 0 || radiusValue <= 0
    ) {
      setError("Enter a positive central-body mass and radius, and a non-negative altitude.");
      setResult(null);
      return;
    }
    const orbitalRadius = (radiusValue + altitudeValue) * 1000;
    const speed = Math.sqrt((GRAVITATIONAL_CONSTANT * massValue) / orbitalRadius);
    if (!Number.isFinite(speed)) {
      setError("The entered values are too large to calculate.");
      setResult(null);
      return;
    }
    setError("");
    setResult({ metersPerSecond: speed, kilometersPerSecond: speed / 1000, orbitalRadius: orbitalRadius / 1000 });
  };

  return (
    <div className={styles.container}>
      <form className={styles.calculator} onSubmit={calculate} noValidate>
        <div className={styles.header}>
          <CalculatorPageHeading>Orbital Speed Calculator</CalculatorPageHeading>
          <p>Calculate circular orbital speed above a central body</p>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="orbital-mass">Mass of Central Body</label>
          <div className={styles.withUnit}>
            <input id="orbital-mass" type="number" min="0" step="any" placeholder="e.g., 5.972e24" value={mass} onChange={update(setMass)} />
            <span>kg</span>
          </div>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="orbital-altitude">Altitude</label>
          <div className={styles.withUnit}>
            <input id="orbital-altitude" type="number" min="0" step="any" placeholder="Enter altitude above surface" value={altitude} onChange={update(setAltitude)} />
            <span>km</span>
          </div>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="orbital-radius">Radius of Central Body</label>
          <div className={styles.withUnit}>
            <input id="orbital-radius" type="number" min="0" step="any" placeholder="e.g., 6371" value={radius} onChange={update(setRadius)} />
            <span>km</span>
          </div>
        </div>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <button className={styles.calculateBtn} type="submit">Calculate</button>
        {result && (
          <div className={styles.resultContainer} aria-live="polite">
            <div className={styles.resultLabel}>Orbital Speed</div>
            <div className={styles.resultValue}>{formatScientificNumber(result.metersPerSecond)} m/s</div>
            <div className={styles.resultRow}><span>Orbital Speed</span><span>{formatScientificNumber(result.kilometersPerSecond)} km/s</span></div>
            <div className={styles.resultRow}><span>Orbital Radius</span><span>{formatScientificNumber(result.orbitalRadius)} km</span></div>
          </div>
        )}
      </form>
    </div>
  );
};

export default OrbitalSpeedCalculator;

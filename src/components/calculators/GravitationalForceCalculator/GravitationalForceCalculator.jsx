import CalculatorPageHeading from "../../CalculatorPageHeading";
import { useState } from "react";
import styles from "../ScienceTools/ScienceTools.module.scss";
import { formatScientificNumber } from "../ScienceTools/ScienceCalculatorUtils";

const GRAVITATIONAL_CONSTANT = 6.6743e-11;
const massUnits = [
  { value: "kg", label: "kg", factor: 1 },
  { value: "g", label: "g", factor: 1e-3 },
  { value: "mg", label: "mg", factor: 1e-6 },
];
const distanceUnits = [
  { value: "m", label: "m", factor: 1 },
  { value: "km", label: "km", factor: 1000 },
  { value: "cm", label: "cm", factor: 0.01 },
];

const GravitationalForceCalculator = () => {
  const [mass1, setMass1] = useState("");
  const [unit1, setUnit1] = useState("kg");
  const [mass2, setMass2] = useState("");
  const [unit2, setUnit2] = useState("kg");
  const [distance, setDistance] = useState("");
  const [distanceUnit, setDistanceUnit] = useState("m");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const update = (setter) => (event) => {
    setter(event.target.value);
    setResult(null);
    setError("");
  };

  const calculate = (event) => {
    event.preventDefault();
    const firstMass = Number(mass1);
    const secondMass = Number(mass2);
    const separation = Number(distance);
    if (
      [mass1, mass2, distance].some((value) => value.trim() === "") ||
      ![firstMass, secondMass, separation].every(Number.isFinite) ||
      firstMass <= 0 || secondMass <= 0 || separation <= 0
    ) {
      setError("Enter positive masses and a positive distance.");
      setResult(null);
      return;
    }
    const m1 = firstMass * massUnits.find((unit) => unit.value === unit1).factor;
    const m2 = secondMass * massUnits.find((unit) => unit.value === unit2).factor;
    const meters = separation * distanceUnits.find((unit) => unit.value === distanceUnit).factor;
    const force = (GRAVITATIONAL_CONSTANT * m1 * m2) / meters ** 2;
    if (!Number.isFinite(force)) {
      setError("The entered values are too large to calculate.");
      setResult(null);
      return;
    }
    setError("");
    setResult(force);
  };

  return (
    <div className={styles.container}>
      <form className={styles.calculator} onSubmit={calculate} noValidate>
        <div className={styles.header}>
          <CalculatorPageHeading>Gravitational Force Calculator</CalculatorPageHeading>
          <p>Calculate the force between two objects using Newton&apos;s law of gravitation</p>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="gravity-mass1">Mass of First Object</label>
          <div className={styles.withUnit}>
            <input id="gravity-mass1" type="number" min="0" step="any" placeholder="Enter mass" value={mass1} onChange={update(setMass1)} />
            <select value={unit1} onChange={update(setUnit1)} aria-label="First mass unit">{massUnits.map((unit) => <option key={unit.value} value={unit.value}>{unit.label}</option>)}</select>
          </div>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="gravity-mass2">Mass of Second Object</label>
          <div className={styles.withUnit}>
            <input id="gravity-mass2" type="number" min="0" step="any" placeholder="Enter mass" value={mass2} onChange={update(setMass2)} />
            <select value={unit2} onChange={update(setUnit2)} aria-label="Second mass unit">{massUnits.map((unit) => <option key={unit.value} value={unit.value}>{unit.label}</option>)}</select>
          </div>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="gravity-distance">Distance Between Objects</label>
          <div className={styles.withUnit}>
            <input id="gravity-distance" type="number" min="0" step="any" placeholder="Enter distance" value={distance} onChange={update(setDistance)} />
            <select value={distanceUnit} onChange={update(setDistanceUnit)} aria-label="Distance unit">{distanceUnits.map((unit) => <option key={unit.value} value={unit.value}>{unit.label}</option>)}</select>
          </div>
        </div>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <button className={styles.calculateBtn} type="submit">Calculate</button>
        {result !== null && (
          <div className={styles.resultContainer} aria-live="polite">
            <div className={styles.resultLabel}>Gravitational Force</div>
            <div className={styles.resultValue}>{formatScientificNumber(result)} N</div>
          </div>
        )}
      </form>
    </div>
  );
};

export default GravitationalForceCalculator;

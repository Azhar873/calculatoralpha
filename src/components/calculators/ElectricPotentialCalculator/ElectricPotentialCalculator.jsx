import CalculatorPageHeading from "../../CalculatorPageHeading";
import { useState } from "react";
import styles from "../ScienceTools/ScienceTools.module.scss";

const chargeUnits = [
  { value: "c", label: "Coulomb (C)", factor: 1 },
  { value: "mc", label: "Millicoulomb (mC)", factor: 1e-3 },
  { value: "uc", label: "Microcoulomb (µC)", factor: 1e-6 },
  { value: "nc", label: "Nanocoulomb (nC)", factor: 1e-9 },
];

const distanceUnits = [
  { value: "m", label: "Meter (m)", factor: 1 },
  { value: "cm", label: "Centimeter (cm)", factor: 1e-2 },
  { value: "mm", label: "Millimeter (mm)", factor: 1e-3 },
  { value: "in", label: "Inch (in)", factor: 0.0254 },
  { value: "ft", label: "Foot (ft)", factor: 0.3048 },
];

const COULOMB_CONSTANT = 8.9875517923e9;

const formatValue = (value) => {
  if (value !== 0 && (Math.abs(value) >= 1e9 || Math.abs(value) < 1e-6)) {
    const [mantissa, exponent] = value.toExponential(3).split("e");
    return `${Number(mantissa)} × 10^${Number(exponent)}`;
  }
  return new Intl.NumberFormat(undefined, { maximumSignificantDigits: 8 }).format(value);
};

const ElectricPotentialCalculator = () => {
  const [charge, setCharge] = useState("4e-7");
  const [chargeUnit, setChargeUnit] = useState("c");
  const [distance, setDistance] = useState("10");
  const [distanceUnit, setDistanceUnit] = useState("in");
  const [relativePermittivity, setRelativePermittivity] = useState("2");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const updateInput = (setter) => (event) => {
    setter(event.target.value);
    setResult(null);
    setError("");
  };

  const calculatePotential = (event) => {
    event.preventDefault();
    const chargeValue = Number(charge);
    const distanceValue = Number(distance);
    const permittivityValue = Number(relativePermittivity);
    const chargeFactor = chargeUnits.find((unit) => unit.value === chargeUnit)?.factor;
    const distanceFactor = distanceUnits.find((unit) => unit.value === distanceUnit)?.factor;

    if (
      [charge, distance, relativePermittivity].some((value) => value.trim() === "") ||
      ![chargeValue, distanceValue, permittivityValue].every(Number.isFinite) ||
      distanceValue <= 0 ||
      permittivityValue <= 0
    ) {
      setError("Enter a valid charge and positive distance and relative permittivity.");
      setResult(null);
      return;
    }

    const voltage =
      (COULOMB_CONSTANT * chargeValue * chargeFactor) /
      (permittivityValue * distanceValue * distanceFactor);
    if (!Number.isFinite(voltage)) {
      setError("The entered values are too large to calculate.");
      setResult(null);
      return;
    }

    setError("");
    setResult(voltage);
  };

  return (
    <div className={styles.container}>
      <form className={styles.calculator} onSubmit={calculatePotential} noValidate>
        <div className={styles.header}>
          <CalculatorPageHeading>Electric Potential Calculator</CalculatorPageHeading>
          <p>Calculate potential from a point charge using V = kq/(εᵣr)</p>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="potential-charge">Charge (q)</label>
          <div className={styles.withUnit}>
            <input id="potential-charge" type="number" step="any" value={charge} onChange={updateInput(setCharge)} />
            <select value={chargeUnit} onChange={updateInput(setChargeUnit)} aria-label="Charge unit">
              {chargeUnits.map((unit) => <option key={unit.value} value={unit.value}>{unit.label}</option>)}
            </select>
          </div>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="potential-distance">Distance (r)</label>
          <div className={styles.withUnit}>
            <input id="potential-distance" type="number" min="0" step="any" value={distance} onChange={updateInput(setDistance)} />
            <select value={distanceUnit} onChange={updateInput(setDistanceUnit)} aria-label="Distance unit">
              {distanceUnits.map((unit) => <option key={unit.value} value={unit.value}>{unit.label}</option>)}
            </select>
          </div>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="potential-permittivity">Relative Permittivity (εᵣ)</label>
          <input id="potential-permittivity" type="number" min="0" step="any" value={relativePermittivity} onChange={updateInput(setRelativePermittivity)} />
        </div>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <button className={styles.calculateBtn} type="submit">Calculate</button>
        {result !== null && (
          <div className={styles.resultContainer} aria-live="polite">
            <div className={styles.resultLabel}>Electric Potential</div>
            <div className={styles.resultValue}>{formatValue(result)} V</div>
          </div>
        )}
      </form>
    </div>
  );
};

export default ElectricPotentialCalculator;

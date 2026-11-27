import CalculatorPageHeading from "../../CalculatorPageHeading";
import { useState } from "react";
import styles from "../ScienceTools/ScienceTools.module.scss";

const chargeUnits = [
  { value: "c", label: "Coulomb (C)", factor: 1 },
  { value: "mc", label: "Millicoulomb (mC)", factor: 1e-3 },
  { value: "uc", label: "Microcoulomb (µC)", factor: 1e-6 },
  { value: "nc", label: "Nanocoulomb (nC)", factor: 1e-9 },
];

const formatValue = (value) => {
  if (value !== 0 && (Math.abs(value) >= 1e9 || Math.abs(value) < 1e-6)) {
    const [mantissa, exponent] = value.toExponential(3).split("e");
    return `${Number(mantissa)} × 10^${Number(exponent)}`;
  }
  return new Intl.NumberFormat(undefined, { maximumSignificantDigits: 8 }).format(value);
};

const ElectricFluxCalculator = () => {
  const [field, setField] = useState("10");
  const [angle, setAngle] = useState("5");
  const [area, setArea] = useState("15");
  const [charge, setCharge] = useState("4.36");
  const [chargeUnit, setChargeUnit] = useState("nc");
  const [epsilon0, setEpsilon0] = useState("8.854e-12");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const updateInput = (setter) => (event) => {
    setter(event.target.value);
    setResult(null);
    setError("");
  };

  const calculateFlux = (event) => {
    event.preventDefault();
    const values = [field, angle, area, charge, epsilon0].map(Number);
    const [fieldValue, angleValue, areaValue, chargeValue, permittivity] = values;
    const chargeFactor = chargeUnits.find((unit) => unit.value === chargeUnit)?.factor;

    if (
      [field, angle, area, charge, epsilon0].some((value) => value.trim() === "") ||
      values.some((value) => !Number.isFinite(value)) ||
      fieldValue < 0 ||
      areaValue <= 0 ||
      permittivity <= 0
    ) {
      setError("Enter valid values. Area and permittivity must be positive.");
      setResult(null);
      return;
    }

    const electricFieldFlux = fieldValue * areaValue * Math.cos((angleValue * Math.PI) / 180);
    const gaussLawFlux = (chargeValue * chargeFactor) / permittivity;
    if (![electricFieldFlux, gaussLawFlux].every(Number.isFinite)) {
      setError("The entered values are too large to calculate.");
      setResult(null);
      return;
    }

    setError("");
    setResult({ electricFieldFlux, gaussLawFlux });
  };

  return (
    <div className={styles.container}>
      <form className={styles.calculator} onSubmit={calculateFlux} noValidate>
        <div className={styles.header}>
          <CalculatorPageHeading>Electric Flux Calculator</CalculatorPageHeading>
          <p>Calculate electric flux using the field or Gauss's law</p>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="flux-field">Electric Field Strength (|E|) (V/m)</label>
          <input id="flux-field" type="number" min="0" step="any" value={field} onChange={updateInput(setField)} />
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="flux-angle">Vector Angle (θ) (degrees)</label>
          <input id="flux-angle" type="number" step="any" value={angle} onChange={updateInput(setAngle)} />
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="flux-area">Surface Area (|A|) (m²)</label>
          <input id="flux-area" type="number" min="0" step="any" value={area} onChange={updateInput(setArea)} />
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="flux-charge">Charge (Q)</label>
          <div className={styles.withUnit}>
            <input id="flux-charge" type="number" step="any" value={charge} onChange={updateInput(setCharge)} />
            <select value={chargeUnit} onChange={updateInput(setChargeUnit)} aria-label="Charge unit">
              {chargeUnits.map((unit) => <option key={unit.value} value={unit.value}>{unit.label}</option>)}
            </select>
          </div>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="flux-epsilon">Vacuum Permittivity (ε₀) (C²/N·m²)</label>
          <input id="flux-epsilon" type="number" min="0" step="any" value={epsilon0} onChange={updateInput(setEpsilon0)} />
        </div>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <button className={styles.calculateBtn} type="submit">Calculate</button>
        {result && (
          <div className={styles.resultContainer} aria-live="polite">
            <div className={styles.resultLabel}>Electric Flux (E·A cos θ)</div>
            <div className={styles.resultValue}>{formatValue(result.electricFieldFlux)} N·m²/C</div>
            <div className={styles.resultRow}><span>Flux from Gauss's Law (Q/ε₀)</span><span>{formatValue(result.gaussLawFlux)} N·m²/C</span></div>
          </div>
        )}
      </form>
    </div>
  );
};

export default ElectricFluxCalculator;

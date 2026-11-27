import CalculatorPageHeading from "../../CalculatorPageHeading";
import { useState } from "react";
import styles from "./CapacitanceCalculator.module.scss";

const areaUnits = [
  { value: "m2", label: "m²", factor: 1 },
  { value: "cm2", label: "cm²", factor: 1e-4 },
  { value: "mm2", label: "mm²", factor: 1e-6 },
];

const distanceUnits = [
  { value: "m", label: "m", factor: 1 },
  { value: "cm", label: "cm", factor: 1e-2 },
  { value: "mm", label: "mm", factor: 1e-3 },
  { value: "um", label: "µm", factor: 1e-6 },
];

const formatValue = (value) => {
  if (value !== 0 && (Math.abs(value) >= 1e9 || Math.abs(value) < 1e-6)) {
    const [mantissa, exponent] = value.toExponential(3).split("e");
    return `${Number(mantissa)} × 10^${Number(exponent)}`;
  }

  return new Intl.NumberFormat(undefined, {
    maximumSignificantDigits: 8,
  }).format(value);
};

const CapacitanceCalculator = () => {
  const [area, setArea] = useState("15");
  const [areaUnit, setAreaUnit] = useState("mm2");
  const [permittivity, setPermittivity] = useState("0.000000000008854");
  const [separation, setSeparation] = useState("30");
  const [distanceUnit, setDistanceUnit] = useState("mm");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const updateInput = (setter) => (event) => {
    setter(event.target.value);
    setResult(null);
    setError("");
  };

  const calculateCapacitance = (event) => {
    event.preventDefault();

    const areaValue = Number(area);
    const permittivityValue = Number(permittivity);
    const separationValue = Number(separation);
    const areaFactor = areaUnits.find((unit) => unit.value === areaUnit)?.factor;
    const distanceFactor = distanceUnits.find(
      (unit) => unit.value === distanceUnit,
    )?.factor;

    if (
      area.trim() === "" ||
      permittivity.trim() === "" ||
      separation.trim() === "" ||
      !Number.isFinite(areaValue) ||
      !Number.isFinite(permittivityValue) ||
      !Number.isFinite(separationValue) ||
      areaValue <= 0 ||
      permittivityValue <= 0 ||
      separationValue <= 0
    ) {
      setError("Enter positive values for area, permittivity, and separation distance.");
      setResult(null);
      return;
    }

    const capacitance =
      (permittivityValue * areaValue * areaFactor) /
      (separationValue * distanceFactor);

    if (!Number.isFinite(capacitance) || capacitance <= 0) {
      setError("The entered values are too large or small to calculate.");
      setResult(null);
      return;
    }

    setError("");
    setResult(capacitance);
  };

  return (
    <div className={styles.capacitanceCalculatorContainer}>
      <form
        className={styles.capacitanceCalculator}
        onSubmit={calculateCapacitance}
        noValidate
      >
        <div className={styles.header}>
          <CalculatorPageHeading>Capacitance Calculator</CalculatorPageHeading>
          <p>Calculate capacitance using C = εA / s</p>
        </div>

        <div className={styles.inputGroup}>
          <label htmlFor="capacitance-area">Area (A)</label>
          <div className={styles.valueWithUnit}>
            <input
              id="capacitance-area"
              type="number"
              min="0"
              step="any"
              inputMode="decimal"
              value={area}
              onChange={updateInput(setArea)}
            />
            <select
              value={areaUnit}
              onChange={updateInput(setAreaUnit)}
              aria-label="Area unit"
            >
              {areaUnits.map((unit) => (
                <option key={unit.value} value={unit.value}>{unit.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div className={styles.inputGroup}>
          <label htmlFor="capacitance-permittivity">Permittivity (ε)</label>
          <div className={styles.valueWithUnit}>
            <input
              id="capacitance-permittivity"
              type="number"
              min="0"
              step="any"
              inputMode="decimal"
              value={permittivity}
              onChange={updateInput(setPermittivity)}
            />
            <span aria-hidden="true">F/m</span>
          </div>
        </div>

        <div className={styles.inputGroup}>
          <label htmlFor="capacitance-separation">Separation Distance (s)</label>
          <div className={styles.valueWithUnit}>
            <input
              id="capacitance-separation"
              type="number"
              min="0"
              step="any"
              inputMode="decimal"
              value={separation}
              onChange={updateInput(setSeparation)}
            />
            <select
              value={distanceUnit}
              onChange={updateInput(setDistanceUnit)}
              aria-label="Separation distance unit"
            >
              {distanceUnits.map((unit) => (
                <option key={unit.value} value={unit.value}>{unit.label}</option>
              ))}
            </select>
          </div>
        </div>

        {error && <p className={styles.error} role="alert">{error}</p>}

        <button className={styles.calculateBtn} type="submit">
          Calculate
        </button>

        {result !== null && (
          <div className={styles.resultContainer} aria-live="polite">
            <div className={styles.resultLabel}>Capacitance</div>
            <div className={styles.resultValue}>{formatValue(result)} F</div>
            <div className={styles.resultRowSecondary}>
              <span>Capacitance in picofarads:</span>
              <span>{formatValue(result * 1e12)} pF</span>
            </div>
          </div>
        )}
      </form>
    </div>
  );
};

export default CapacitanceCalculator;

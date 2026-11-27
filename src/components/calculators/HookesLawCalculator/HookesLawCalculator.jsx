import CalculatorPageHeading from "../../CalculatorPageHeading";
import { useState } from "react";
import styles from "../ScienceTools/ScienceTools.module.scss";
import { formatScientificNumber } from "../ScienceTools/ScienceCalculatorUtils";

const springUnits = [
  { value: "N/m", label: "N/m", factor: 1 },
  { value: "kN/m", label: "kN/m", factor: 1000 },
  { value: "N/cm", label: "N/cm", factor: 100 },
];
const displacementUnits = [
  { value: "m", label: "m", factor: 1 },
  { value: "cm", label: "cm", factor: 0.01 },
  { value: "mm", label: "mm", factor: 0.001 },
  { value: "in", label: "in", factor: 0.0254 },
];

const HookesLawCalculator = () => {
  const [springConstant, setSpringConstant] = useState("");
  const [springUnit, setSpringUnit] = useState("N/m");
  const [displacement, setDisplacement] = useState("");
  const [displacementUnit, setDisplacementUnit] = useState("m");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const update = (setter) => (event) => {
    setter(event.target.value);
    setResult(null);
    setError("");
  };

  const calculate = (event) => {
    event.preventDefault();
    const kValue = Number(springConstant);
    const xValue = Number(displacement);
    if (
      springConstant.trim() === "" || displacement.trim() === "" ||
      !Number.isFinite(kValue) || !Number.isFinite(xValue) || kValue <= 0
    ) {
      setError("Enter a positive spring constant and a valid displacement.");
      setResult(null);
      return;
    }
    const k = kValue * springUnits.find((unit) => unit.value === springUnit).factor;
    const x = xValue * displacementUnits.find((unit) => unit.value === displacementUnit).factor;
    const restoringForce = -k * x;
    const energy = 0.5 * k * x ** 2;
    if (![restoringForce, energy].every(Number.isFinite)) {
      setError("The entered values are too large to calculate.");
      setResult(null);
      return;
    }
    setError("");
    setResult({ restoringForce, magnitude: Math.abs(restoringForce), energy });
  };

  return (
    <div className={styles.container}>
      <form className={styles.calculator} onSubmit={calculate} noValidate>
        <div className={styles.header}>
          <CalculatorPageHeading>Hooke&apos;s Law Calculator</CalculatorPageHeading>
          <p>Calculate a spring&apos;s restoring force and stored potential energy</p>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="hooke-k">Spring Constant (k)</label>
          <div className={styles.withUnit}>
            <input id="hooke-k" type="number" min="0" step="any" placeholder="Enter spring constant" value={springConstant} onChange={update(setSpringConstant)} />
            <select value={springUnit} onChange={update(setSpringUnit)} aria-label="Spring constant unit">{springUnits.map((unit) => <option key={unit.value} value={unit.value}>{unit.label}</option>)}</select>
          </div>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="hooke-x">Displacement (x)</label>
          <div className={styles.withUnit}>
            <input id="hooke-x" type="number" step="any" placeholder="Enter displacement" value={displacement} onChange={update(setDisplacement)} />
            <select value={displacementUnit} onChange={update(setDisplacementUnit)} aria-label="Displacement unit">{displacementUnits.map((unit) => <option key={unit.value} value={unit.value}>{unit.label}</option>)}</select>
          </div>
        </div>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <button className={styles.calculateBtn} type="submit">Calculate</button>
        {result && (
          <div className={styles.resultContainer} aria-live="polite">
            <div className={styles.resultLabel}>Spring Results</div>
            <div className={styles.resultRow}><span>Restoring Force (−kx)</span><span>{formatScientificNumber(result.restoringForce)} N</span></div>
            <div className={styles.resultRow}><span>Force Magnitude</span><span>{formatScientificNumber(result.magnitude)} N</span></div>
            <div className={styles.resultRow}><span>Potential Energy</span><span>{formatScientificNumber(result.energy)} J</span></div>
          </div>
        )}
      </form>
    </div>
  );
};

export default HookesLawCalculator;

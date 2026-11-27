import CalculatorPageHeading from "../../CalculatorPageHeading";
import { useState } from "react";
import styles from "../ScienceTools/ScienceTools.module.scss";

const angleUnits = [
  { value: "degrees", label: "Degree", toRadians: Math.PI / 180 },
  { value: "radians", label: "Radian", toRadians: 1 },
];

const formatAngle = (value) =>
  new Intl.NumberFormat(undefined, { maximumFractionDigits: 8 }).format(value);

const AngleOfDeviationCalculator = () => {
  const [incidence, setIncidence] = useState("8");
  const [incidenceUnit, setIncidenceUnit] = useState("degrees");
  const [emergence, setEmergence] = useState("5");
  const [emergenceUnit, setEmergenceUnit] = useState("degrees");
  const [prismAngle, setPrismAngle] = useState("25");
  const [prismUnit, setPrismUnit] = useState("degrees");
  const [resultUnit, setResultUnit] = useState("degrees");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const updateInput = (setter) => (event) => {
    setter(event.target.value);
    setResult(null);
    setError("");
  };

  const calculateDeviation = (event) => {
    event.preventDefault();
    const values = [incidence, emergence, prismAngle].map(Number);
    if (
      [incidence, emergence, prismAngle].some((value) => value.trim() === "") ||
      values.some((value) => !Number.isFinite(value))
    ) {
      setError("Enter valid values for all three angles.");
      setResult(null);
      return;
    }

    const incidenceRadians = values[0] * angleUnits.find((unit) => unit.value === incidenceUnit).toRadians;
    const emergenceRadians = values[1] * angleUnits.find((unit) => unit.value === emergenceUnit).toRadians;
    const prismRadians = values[2] * angleUnits.find((unit) => unit.value === prismUnit).toRadians;
    const deviationRadians = incidenceRadians + emergenceRadians - prismRadians;
    const deviation = resultUnit === "degrees" ? deviationRadians * (180 / Math.PI) : deviationRadians;

    setError("");
    setResult(deviation);
  };

  const angleField = (id, label, value, setValue, unit, setUnit) => (
    <div className={styles.inputGroup}>
      <label htmlFor={id}>{label}</label>
      <div className={styles.withUnit}>
        <input id={id} type="number" step="any" value={value} onChange={updateInput(setValue)} />
        <select value={unit} onChange={updateInput(setUnit)} aria-label={`${label} unit`}>
          {angleUnits.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      </div>
    </div>
  );

  return (
    <div className={styles.container}>
      <form className={styles.calculator} onSubmit={calculateDeviation} noValidate>
        <div className={styles.header}>
          <CalculatorPageHeading>Angle of Deviation Calculator</CalculatorPageHeading>
          <p>Calculate prism deviation using δ = i + e − A</p>
        </div>
        {angleField("deviation-incidence", "Angle of Incidence (i)", incidence, setIncidence, incidenceUnit, setIncidenceUnit)}
        {angleField("deviation-emergence", "Angle of Emergence (e)", emergence, setEmergence, emergenceUnit, setEmergenceUnit)}
        {angleField("deviation-prism", "Angle of Prism (A)", prismAngle, setPrismAngle, prismUnit, setPrismUnit)}
        <div className={styles.inputGroup}>
          <label htmlFor="deviation-result-unit">Angle of Deviation Unit</label>
          <select id="deviation-result-unit" value={resultUnit} onChange={updateInput(setResultUnit)}>
            {angleUnits.map((unit) => <option key={unit.value} value={unit.value}>{unit.label}</option>)}
          </select>
        </div>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <button className={styles.calculateBtn} type="submit">Calculate</button>
        {result !== null && (
          <div className={styles.resultContainer} aria-live="polite">
            <div className={styles.resultLabel}>Angle of Deviation</div>
            <div className={styles.resultValue}>{formatAngle(result)} {resultUnit === "degrees" ? "°" : "rad"}</div>
          </div>
        )}
      </form>
    </div>
  );
};

export default AngleOfDeviationCalculator;

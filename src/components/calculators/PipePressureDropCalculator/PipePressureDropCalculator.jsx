import { useState } from "react";
import CalculatorPageHeading from "../../CalculatorPageHeading";
import styles from "./PipePressureDropCalculator.module.scss";

const initialValues = { diameter: "100", length: "100", flow: "10", friction: "0.02", density: "1000" };
const format = (value) => Number(value).toLocaleString(undefined, { maximumFractionDigits: 3 });

const PipePressureDropCalculator = () => {
  const [values, setValues] = useState(initialValues);
  const [results, setResults] = useState(null);
  const [error, setError] = useState("");

  const handleChange = ({ target }) => {
    setValues((current) => ({ ...current, [target.name]: target.value }));
    setResults(null);
    setError("");
  };

  const calculate = (event) => {
    event.preventDefault();
    const diameter = Number(values.diameter) / 1000;
    const length = Number(values.length);
    const flow = Number(values.flow) / 1000;
    const friction = Number(values.friction);
    const density = Number(values.density);
    if (![diameter, length, flow, friction, density].every(Number.isFinite)
      || diameter <= 0 || length <= 0 || flow <= 0 || friction <= 0 || friction > 1 || density <= 0) {
      setError("Enter positive dimensions, flow, density, and a Darcy friction factor greater than 0 and no more than 1.");
      setResults(null);
      return;
    }

    const velocity = flow / (Math.PI * diameter ** 2 / 4);
    const pressurePa = friction * (length / diameter) * (density * velocity ** 2 / 2);
    const headLoss = pressurePa / (density * 9.80665);
    setResults([
      { label: "Pressure drop", value: `${format(pressurePa / 1000)} kPa` },
      { label: "Pressure drop", value: `${format(pressurePa / 100000)} bar` },
      { label: "Pressure drop", value: `${format(pressurePa / 6894.757)} psi` },
      { label: "Head loss", value: `${format(headLoss)} m` },
      { label: "Average velocity", value: `${format(velocity)} m/s` },
    ]);
  };

  const reset = () => {
    setValues(initialValues);
    setResults(null);
    setError("");
  };

  return (
    <section className={styles.container}>
      <header className={styles.header}>
        <CalculatorPageHeading>Pipe Pressure Drop Calculator</CalculatorPageHeading>
        <p>Estimate straight-pipe friction loss using the Darcy–Weisbach equation.</p>
      </header>
      <form onSubmit={calculate} noValidate>
        <div className={styles.fields}>
          <div className={styles.inputGroup}><label htmlFor="pressure-drop-diameter">Internal diameter (mm)</label><input id="pressure-drop-diameter" name="diameter" type="number" min="0" step="any" value={values.diameter} onChange={handleChange} /></div>
          <div className={styles.inputGroup}><label htmlFor="pressure-drop-length">Pipe length (m)</label><input id="pressure-drop-length" name="length" type="number" min="0" step="any" value={values.length} onChange={handleChange} /></div>
          <div className={styles.inputGroup}><label htmlFor="pressure-drop-flow">Flow rate (L/s)</label><input id="pressure-drop-flow" name="flow" type="number" min="0" step="any" value={values.flow} onChange={handleChange} /></div>
          <div className={styles.inputGroup}><label htmlFor="pressure-drop-friction">Darcy friction factor</label><input id="pressure-drop-friction" name="friction" type="number" min="0" max="1" step="any" value={values.friction} onChange={handleChange} /></div>
          <div className={styles.inputGroup}><label htmlFor="pressure-drop-density">Fluid density (kg/m³)</label><input id="pressure-drop-density" name="density" type="number" min="0" step="any" value={values.density} onChange={handleChange} /></div>
        </div>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <div className={styles.actions}><button className={styles.calculateBtn} type="submit">Calculate pressure drop</button><button className={styles.resetBtn} type="button" onClick={reset}>Reset</button></div>
      </form>
      {results && <div className={styles.resultContainer} aria-live="polite"><h2>Results</h2><div className={styles.resultGrid}>{results.map((item) => <div className={styles.resultItem} key={`${item.label}-${item.value}`}><p>{item.label}</p><strong>{item.value}</strong></div>)}</div></div>}
      <p className={styles.note}>Straight-pipe Darcy–Weisbach estimate only; fittings, valves, elevation, and changing fluid properties are excluded. The friction factor must be selected for the actual pipe and flow regime.</p>
    </section>
  );
};

export default PipePressureDropCalculator;

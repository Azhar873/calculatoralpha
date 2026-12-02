import { useState } from "react";
import CalculatorPageHeading from "../../CalculatorPageHeading";
import styles from "./PipeSupportSpacingCalculator.module.scss";

const initialValues = { diameter: "100", thickness: "5", load: "50", modulus: "200", deflection: "5" };
const format = (value) => Number(value).toLocaleString(undefined, { maximumFractionDigits: 3 });

const PipeSupportSpacingCalculator = () => {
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
    const thickness = Number(values.thickness) / 1000;
    const load = Number(values.load);
    const modulus = Number(values.modulus) * 1e9;
    const maxDeflection = Number(values.deflection) / 1000;
    const innerDiameter = diameter - 2 * thickness;
    if (![diameter, thickness, load, modulus, maxDeflection].every(Number.isFinite)
      || diameter <= 0 || thickness <= 0 || innerDiameter <= 0 || load <= 0 || modulus <= 0 || maxDeflection <= 0) {
      setError("Enter positive dimensions, load, elastic modulus, and allowable deflection. Wall thickness must be less than half the outside diameter.");
      setResults(null);
      return;
    }

    const secondMoment = Math.PI * (diameter ** 4 - innerDiameter ** 4) / 64;
    const loadNPerMeter = load * 9.80665;
    const span = (384 * modulus * secondMoment * maxDeflection / (5 * loadNPerMeter)) ** 0.25;
    const maxMoment = loadNPerMeter * span ** 2 / 8;
    const bendingStressMpa = (maxMoment * (diameter / 2) / secondMoment) / 1e6;
    setResults([
      { label: "Deflection-limited span", value: `${format(span)} m` },
      { label: "Deflection-limited span", value: `${format(span * 3.28084)} ft` },
      { label: "Estimated bending stress", value: `${format(bendingStressMpa)} MPa` },
      { label: "Second moment of area", value: `${format(secondMoment * 1e12)} mm⁴` },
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
        <CalculatorPageHeading>Pipe Support Spacing Calculator</CalculatorPageHeading>
        <p>Estimate the deflection-limited support span for a simply supported pipe under uniform load.</p>
      </header>
      <form onSubmit={calculate} noValidate>
        <div className={styles.fields}>
          <div className={styles.inputGroup}><label htmlFor="support-diameter">Pipe outside diameter (mm)</label><input id="support-diameter" name="diameter" type="number" min="0" step="any" value={values.diameter} onChange={handleChange} /></div>
          <div className={styles.inputGroup}><label htmlFor="support-thickness">Wall thickness (mm)</label><input id="support-thickness" name="thickness" type="number" min="0" step="any" value={values.thickness} onChange={handleChange} /></div>
          <div className={styles.inputGroup}><label htmlFor="support-load">Total uniformly distributed load (kg/m)</label><input id="support-load" name="load" type="number" min="0" step="any" value={values.load} onChange={handleChange} /></div>
          <div className={styles.inputGroup}><label htmlFor="support-modulus">Elastic modulus (GPa)</label><input id="support-modulus" name="modulus" type="number" min="0" step="any" value={values.modulus} onChange={handleChange} /></div>
          <div className={styles.inputGroup}><label htmlFor="support-deflection">Allowable midspan deflection (mm)</label><input id="support-deflection" name="deflection" type="number" min="0" step="any" value={values.deflection} onChange={handleChange} /></div>
        </div>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <div className={styles.actions}><button className={styles.calculateBtn} type="submit">Estimate support spacing</button><button className={styles.resetBtn} type="button" onClick={reset}>Reset</button></div>
      </form>
      {results && <div className={styles.resultContainer} aria-live="polite"><h2>Results</h2><div className={styles.resultGrid}>{results.map((item) => <div className={styles.resultItem} key={item.label}><p>{item.label}</p><strong>{item.value}</strong></div>)}</div></div>}
      <p className={styles.note}>Beam estimate assumes a simply supported, unrestrained pipe and uniform load; it does not check allowable stress, vibration, thermal movement, support loads, or code requirements. Use engineering review before selecting real support spacing.</p>
    </section>
  );
};

export default PipeSupportSpacingCalculator;

import { useState } from "react";
import CalculatorPageHeading from "../../CalculatorPageHeading";
import styles from "./ValveCvCalculator.module.scss";

const initialValues = { flow: "100", pressureDrop: "10", specificGravity: "1" };
const format = (value) => Number(value).toLocaleString(undefined, { maximumFractionDigits: 3 });

const ValveCvCalculator = () => {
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
    const flow = Number(values.flow);
    const pressureDrop = Number(values.pressureDrop);
    const specificGravity = Number(values.specificGravity);
    if (![flow, pressureDrop, specificGravity].every(Number.isFinite)
      || flow <= 0 || pressureDrop <= 0 || specificGravity <= 0) {
      setError("Enter positive flow, pressure-drop, and specific-gravity values.");
      setResults(null);
      return;
    }

    const cv = flow * Math.sqrt(specificGravity / pressureDrop);
    setResults([
      { label: "Required valve Cv", value: format(cv) },
      { label: "Equivalent valve Kv", value: format(cv * 0.8649) },
      { label: "Flow used", value: `${format(flow)} US gpm` },
      { label: "Pressure drop used", value: `${format(pressureDrop)} psi` },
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
        <CalculatorPageHeading>Valve Cv Calculator</CalculatorPageHeading>
        <p>Determine the approximate valve flow coefficient required for a liquid flow and pressure drop.</p>
      </header>
      <form onSubmit={calculate} noValidate>
        <div className={styles.fields}>
          <div className={styles.inputGroup}><label htmlFor="valve-flow">Liquid flow rate (US gpm)</label><input id="valve-flow" name="flow" type="number" min="0" step="any" value={values.flow} onChange={handleChange} /></div>
          <div className={styles.inputGroup}><label htmlFor="valve-drop">Pressure drop across valve (psi)</label><input id="valve-drop" name="pressureDrop" type="number" min="0" step="any" value={values.pressureDrop} onChange={handleChange} /></div>
          <div className={styles.inputGroup}><label htmlFor="valve-sg">Liquid specific gravity</label><input id="valve-sg" name="specificGravity" type="number" min="0" step="any" value={values.specificGravity} onChange={handleChange} /></div>
        </div>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <div className={styles.actions}><button className={styles.calculateBtn} type="submit">Calculate Cv</button><button className={styles.resetBtn} type="button" onClick={reset}>Reset</button></div>
      </form>
      {results && <div className={styles.resultContainer} aria-live="polite"><h2>Results</h2><div className={styles.resultGrid}>{results.map((item) => <div className={styles.resultItem} key={item.label}><p>{item.label}</p><strong>{item.value}</strong></div>)}</div></div>}
      <p className={styles.note}>Uses the liquid sizing relation Cv = Q × √(SG / ΔP), with Q in US gpm and ΔP in psi. This is a preliminary sizing estimate; verify against the valve manufacturer and applicable sizing standard.</p>
    </section>
  );
};

export default ValveCvCalculator;

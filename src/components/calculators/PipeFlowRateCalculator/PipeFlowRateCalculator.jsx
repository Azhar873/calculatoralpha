import { useState } from "react";
import CalculatorPageHeading from "../../CalculatorPageHeading";
import styles from "./PipeFlowRateCalculator.module.scss";

const initialValues = { diameter: "100", velocity: "1.5" };
const format = (value) => Number(value).toLocaleString(undefined, { maximumFractionDigits: 3 });

const PipeFlowRateCalculator = () => {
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
    const diameter = Number(values.diameter);
    const velocity = Number(values.velocity);
    if (![diameter, velocity].every(Number.isFinite) || diameter <= 0 || velocity <= 0) {
      setError("Enter a positive internal diameter and flow velocity.");
      setResults(null);
      return;
    }

    const area = Math.PI * (diameter / 1000) ** 2 / 4;
    const flowM3PerSecond = area * velocity;
    setResults([
      { label: "Flow rate", value: `${format(flowM3PerSecond * 3600)} m³/h` },
      { label: "Flow rate", value: `${format(flowM3PerSecond * 60000)} L/min` },
      { label: "Flow rate", value: `${format(flowM3PerSecond * 15850.323)} US gpm` },
      { label: "Internal pipe area", value: `${format(area * 1e6)} mm²` },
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
        <CalculatorPageHeading>Pipe Flow Rate Calculator</CalculatorPageHeading>
        <p>Calculate volumetric flow from pipe internal diameter and average fluid velocity.</p>
      </header>
      <form onSubmit={calculate} noValidate>
        <div className={styles.fields}>
          <div className={styles.inputGroup}><label htmlFor="pipe-flow-diameter">Internal diameter (mm)</label><input id="pipe-flow-diameter" name="diameter" type="number" min="0" step="any" value={values.diameter} onChange={handleChange} /></div>
          <div className={styles.inputGroup}><label htmlFor="pipe-flow-velocity">Average velocity (m/s)</label><input id="pipe-flow-velocity" name="velocity" type="number" min="0" step="any" value={values.velocity} onChange={handleChange} /></div>
        </div>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <div className={styles.actions}><button className={styles.calculateBtn} type="submit">Calculate flow</button><button className={styles.resetBtn} type="button" onClick={reset}>Reset</button></div>
      </form>
      {results && <div className={styles.resultContainer} aria-live="polite"><h2>Results</h2><div className={styles.resultGrid}>{results.map((item) => <div className={styles.resultItem} key={`${item.label}-${item.value}`}><p>{item.label}</p><strong>{item.value}</strong></div>)}</div></div>}
      <p className={styles.note}>Uses Q = pipe cross-sectional area × average fluid velocity. Results assume a full pipe and steady flow.</p>
    </section>
  );
};

export default PipeFlowRateCalculator;

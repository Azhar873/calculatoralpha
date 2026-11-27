import CalculatorPageHeading from "../../CalculatorPageHeading";
import { useState } from "react";
import styles from "../ScienceTools/ScienceTools.module.scss";
import { formatScientificNumber } from "../ScienceTools/ScienceCalculatorUtils";

const parseValues = (value) => {
  const entries = value.trim().split(/[\s,]+/).filter(Boolean);
  if (!entries.length) return null;
  const numbers = entries.map(Number);
  return numbers.every(Number.isFinite) ? numbers : null;
};

const SSECalculator = () => {
  const [independentValues, setIndependentValues] = useState("16, 17, 18, 12, 4, 5, 16, 6, 19");
  const [dependentValues, setDependentValues] = useState("14, 5, 15, 17, 8, 18, 6, 14, 11");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const update = (setter) => (event) => {
    setter(event.target.value);
    setResult(null);
    setError("");
  };

  const calculate = (event) => {
    event.preventDefault();
    const x = parseValues(independentValues);
    const y = parseValues(dependentValues);
    if (!x || !y || x.length !== y.length || x.length < 2) {
      setError("Enter valid paired lists with the same number of values (at least two).");
      setResult(null);
      return;
    }

    const meanX = x.reduce((sum, value) => sum + value, 0) / x.length;
    const meanY = y.reduce((sum, value) => sum + value, 0) / y.length;
    const sxx = x.reduce((sum, value) => sum + (value - meanX) ** 2, 0);
    if (![meanX, meanY, sxx].every(Number.isFinite)) {
      setError("The entered values are too large to calculate.");
      setResult(null);
      return;
    }
    if (sxx === 0) {
      setError("Independent values must contain at least two distinct numbers.");
      setResult(null);
      return;
    }

    const sxy = x.reduce((sum, value, index) => sum + (value - meanX) * (y[index] - meanY), 0);
    const slope = sxy / sxx;
    const intercept = meanY - slope * meanX;
    const sse = x.reduce((sum, value, index) => sum + (y[index] - (intercept + slope * value)) ** 2, 0);
    const sst = y.reduce((sum, value) => sum + (value - meanY) ** 2, 0);
    const rSquared = sst === 0 ? null : 1 - sse / sst;
    if (![slope, intercept, sse, sst].every(Number.isFinite) || (rSquared !== null && !Number.isFinite(rSquared))) {
      setError("The entered values are too large to calculate.");
      setResult(null);
      return;
    }

    setError("");
    setResult({ count: x.length, slope, intercept, sse, rSquared });
  };

  return (
    <div className={styles.container}>
      <form className={styles.calculator} onSubmit={calculate} noValidate>
        <div className={styles.header}>
          <CalculatorPageHeading>SSE Calculator</CalculatorPageHeading>
          <p>Enter paired independent and dependent values to calculate regression error</p>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="sse-independent">Independent Values</label>
          <textarea id="sse-independent" rows="3" value={independentValues} onChange={update(setIndependentValues)} placeholder="Enter values separated by commas" />
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="sse-dependent">Dependent Values</label>
          <textarea id="sse-dependent" rows="3" value={dependentValues} onChange={update(setDependentValues)} placeholder="Enter matching values separated by commas" />
        </div>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <button className={styles.calculateBtn} type="submit">Calculate</button>
        {result && (
          <div className={styles.resultContainer} aria-live="polite">
            <div className={styles.resultLabel}>Regression Summary ({result.count} pairs)</div>
            <div className={styles.resultValue}>SSE: {formatScientificNumber(result.sse)}</div>
            <div className={styles.resultRow}><span>Best-fit line</span><span>y = {formatScientificNumber(result.slope)}x {result.intercept < 0 ? "−" : "+"} {formatScientificNumber(Math.abs(result.intercept))}</span></div>
            {result.rSquared !== null && <div className={styles.resultRow}><span>R²</span><span>{formatScientificNumber(result.rSquared)}</span></div>}
          </div>
        )}
      </form>
    </div>
  );
};

export default SSECalculator;

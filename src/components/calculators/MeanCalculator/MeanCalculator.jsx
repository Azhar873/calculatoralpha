import CalculatorPageHeading from "../../CalculatorPageHeading";
import { useState } from "react";
import styles from "../ScienceTools/ScienceTools.module.scss";
import { formatScientificNumber } from "../ScienceTools/ScienceCalculatorUtils";

const MeanCalculator = () => {
  const [inputValues, setInputValues] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const update = (event) => {
    setInputValues(event.target.value);
    setResult(null);
    setError("");
  };

  const calculate = (event) => {
    event.preventDefault();
    const entries = inputValues.trim().split(/[\s,]+/).filter(Boolean);
    const values = entries.map(Number);
    if (!entries.length || values.some((value) => !Number.isFinite(value))) {
      setError("Enter valid numbers separated by commas, spaces or new lines.");
      setResult(null);
      return;
    }

    const sorted = [...values].sort((a, b) => a - b);
    const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
    if (!Number.isFinite(mean)) {
      setError("The entered values are too large to calculate.");
      setResult(null);
      return;
    }
    const middle = Math.floor(sorted.length / 2);
    const median = sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
    const frequencies = new Map();
    values.forEach((value) => frequencies.set(value, (frequencies.get(value) || 0) + 1));
    const highestFrequency = [...frequencies.values()].reduce((highest, count) => Math.max(highest, count), 0);
    const modes = highestFrequency === 1
      ? []
      : [...frequencies.entries()].filter(([, count]) => count === highestFrequency).map(([value]) => value);
    const range = sorted[sorted.length - 1] - sorted[0];
    const populationVariance = values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / values.length;
    if (![median, range, populationVariance].every(Number.isFinite)) {
      setError("The entered values are too large to calculate.");
      setResult(null);
      return;
    }
    setError("");
    setResult({ count: values.length, mean, median, modes, range, populationVariance });
  };

  return (
    <div className={styles.container}>
      <form className={styles.calculator} onSubmit={calculate} noValidate>
        <div className={styles.header}>
          <CalculatorPageHeading>Mean Calculator</CalculatorPageHeading>
          <p>Enter numbers to calculate mean, median, mode and range</p>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="mean-values">Enter Numbers (separated by commas)</label>
          <input id="mean-values" type="text" value={inputValues} onChange={update} placeholder="e.g., 21, 23, 25, 27" />
        </div>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <button className={styles.calculateBtn} type="submit">Calculate</button>
        {result && (
          <div className={styles.resultContainer} aria-live="polite">
            <div className={styles.resultLabel}>Statistical Summary ({result.count} values)</div>
            <div className={styles.resultRow}><span>Mean</span><span>{formatScientificNumber(result.mean)}</span></div>
            <div className={styles.resultRow}><span>Median</span><span>{formatScientificNumber(result.median)}</span></div>
            <div className={styles.resultRow}><span>Mode</span><span>{result.modes.length ? result.modes.map(formatScientificNumber).join(", ") : "No mode"}</span></div>
            <div className={styles.resultRow}><span>Range</span><span>{formatScientificNumber(result.range)}</span></div>
            <div className={styles.resultRow}><span>Population Standard Deviation</span><span>{formatScientificNumber(Math.sqrt(result.populationVariance))}</span></div>
          </div>
        )}
      </form>
    </div>
  );
};

export default MeanCalculator;

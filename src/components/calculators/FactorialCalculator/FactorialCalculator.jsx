import CalculatorPageHeading from "../../CalculatorPageHeading";
import { useState } from "react";
import styles from "../ScienceTools/ScienceTools.module.scss";

const scientificFromInteger = (value) => {
  const digits = value.toString();
  if (digits.length <= 12) return null;
  const mantissa = `${digits[0]}.${digits.slice(1, 9)}`;
  return `${mantissa} × 10^${digits.length - 1}`;
};

const FactorialCalculator = () => {
  const [inputValue, setInputValue] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const update = (event) => {
    setInputValue(event.target.value);
    setResult(null);
    setError("");
  };

  const calculate = (event) => {
    event.preventDefault();
    const number = Number(inputValue);
    if (inputValue.trim() === "" || !Number.isInteger(number) || number < 0 || number > 100) {
      setError("Enter a whole number from 0 to 100.");
      setResult(null);
      return;
    }
    let factorial = 1n;
    for (let factor = 2n; factor <= BigInt(number); factor += 1n) {
      factorial *= factor;
    }
    const exact = factorial.toString();
    setError("");
    setResult({ exact, scientific: scientificFromInteger(factorial) });
  };

  return (
    <div className={styles.container}>
      <form className={styles.calculator} onSubmit={calculate} noValidate>
        <div className={styles.header}>
          <CalculatorPageHeading>Factorial Calculator</CalculatorPageHeading>
          <p>Calculate n! for any whole number from 0 to 100</p>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="factorial-input">Enter a number (0–100)</label>
          <input id="factorial-input" type="number" min="0" max="100" step="1" value={inputValue} onChange={update} placeholder="Enter a non-negative integer" />
        </div>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <button className={styles.calculateBtn} type="submit">Calculate</button>
        {result && (
          <div className={styles.resultContainer} aria-live="polite">
            <div className={styles.resultLabel}>{inputValue}! =</div>
            {result.scientific && <div className={styles.resultValue}>{result.scientific}</div>}
            <div className={styles.resultRow}><span>Exact value</span><span>{result.exact}</span></div>
          </div>
        )}
      </form>
    </div>
  );
};

export default FactorialCalculator;

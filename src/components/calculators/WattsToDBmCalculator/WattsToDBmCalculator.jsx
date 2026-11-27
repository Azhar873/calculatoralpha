import CalculatorPageHeading from "../../CalculatorPageHeading";
import { useState } from "react";
import styles from "./WattsToDBmCalculator.module.scss";

const WattsToDBmCalculator = () => {
  const [watts, setWatts] = useState("10");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const calculateDBm = (event) => {
    event.preventDefault();

    const power = Number(watts);
    if (watts.trim() === "" || !Number.isFinite(power) || power <= 0) {
      setError("Enter a valid power in watts greater than zero.");
      setResult(null);
      return;
    }

    setError("");
    setResult(10 * (Math.log10(power) + 3));
  };

  const formatDBm = (value) =>
    new Intl.NumberFormat(undefined, {
      maximumFractionDigits: 8,
    }).format(value);

  return (
    <div className={styles.wattsToDBmCalculatorContainer}>
      <form
        className={styles.wattsToDBmCalculator}
        onSubmit={calculateDBm}
        noValidate
      >
        <div className={styles.header}>
          <CalculatorPageHeading>Watts to dBm Calculator</CalculatorPageHeading>
          <p>Convert power from watts to dBm</p>
        </div>

        <div className={styles.inputGroup}>
          <label htmlFor="power-watts-dbm">Power in Watts</label>
          <div className={styles.powerInput}>
            <input
              id="power-watts-dbm"
              type="number"
              min="0"
              step="any"
              inputMode="decimal"
              value={watts}
              onChange={(event) => {
                setWatts(event.target.value);
                setResult(null);
                setError("");
              }}
              placeholder="Enter power in watts"
            />
            <span aria-hidden="true">W</span>
          </div>
        </div>

        {error && <p className={styles.error} role="alert">{error}</p>}

        <button className={styles.calculateBtn} type="submit">
          Calculate
        </button>

        {result !== null && (
          <div className={styles.resultContainer} aria-live="polite">
            <div className={styles.resultLabel}>Power in dBm</div>
            <div className={styles.resultValue}>{formatDBm(result)} dBm</div>
          </div>
        )}
      </form>
    </div>
  );
};

export default WattsToDBmCalculator;

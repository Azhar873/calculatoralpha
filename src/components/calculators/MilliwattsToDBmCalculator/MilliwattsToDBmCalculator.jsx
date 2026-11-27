import CalculatorPageHeading from "../../CalculatorPageHeading";
import { useState } from "react";
import styles from "./MilliwattsToDBmCalculator.module.scss";

const MilliwattsToDBmCalculator = () => {
  const [milliwatts, setMilliwatts] = useState("10");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const calculateDBm = (event) => {
    event.preventDefault();

    const power = Number(milliwatts);
    if (
      milliwatts.trim() === "" ||
      !Number.isFinite(power) ||
      power <= 0
    ) {
      setError("Enter a valid milliwatt value greater than zero.");
      setResult(null);
      return;
    }

    setError("");
    setResult(10 * Math.log10(power));
  };

  const formatDBm = (value) =>
    new Intl.NumberFormat(undefined, {
      maximumFractionDigits: 8,
    }).format(value);

  return (
    <div className={styles.milliwattsToDBmCalculatorContainer}>
      <form
        className={styles.milliwattsToDBmCalculator}
        onSubmit={calculateDBm}
        noValidate
      >
        <div className={styles.header}>
          <CalculatorPageHeading>Milliwatts to dBm Calculator</CalculatorPageHeading>
          <p>Convert power from milliwatts to dBm</p>
        </div>

        <div className={styles.inputGroup}>
          <label htmlFor="power-milliwatts">Power in Milliwatts</label>
          <div className={styles.powerInput}>
            <input
              id="power-milliwatts"
              type="number"
              min="0"
              step="any"
              inputMode="decimal"
              value={milliwatts}
              onChange={(event) => {
                setMilliwatts(event.target.value);
                setResult(null);
                setError("");
              }}
              placeholder="Enter power in milliwatts"
            />
            <span aria-hidden="true">mW</span>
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

export default MilliwattsToDBmCalculator;

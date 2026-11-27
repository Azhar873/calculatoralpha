import CalculatorPageHeading from "../../CalculatorPageHeading";
import { useState } from "react";
import styles from "./DBmToMilliwattsCalculator.module.scss";

const formatPower = (log10Value) => {
  if (log10Value >= -6 && log10Value < 9) {
    return new Intl.NumberFormat(undefined, {
      maximumSignificantDigits: 8,
    }).format(10 ** log10Value);
  }

  const exponent = Math.floor(log10Value);
  const mantissa = 10 ** (log10Value - exponent);
  return `${Number(mantissa.toPrecision(4))} × 10^${exponent}`;
};

const DBmToMilliwattsCalculator = () => {
  const [powerDbm, setPowerDbm] = useState("10");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const calculateMilliwatts = (event) => {
    event.preventDefault();

    const dbm = Number(powerDbm);
    if (powerDbm.trim() === "" || !Number.isFinite(dbm)) {
      setError("Enter a valid power level in dBm.");
      setResult(null);
      return;
    }

    setError("");
    setResult(dbm / 10);
  };

  return (
    <div className={styles.dbmToMilliwattsCalculatorContainer}>
      <form
        className={styles.dbmToMilliwattsCalculator}
        onSubmit={calculateMilliwatts}
        noValidate
      >
        <div className={styles.header}>
          <CalculatorPageHeading>dBm to Milliwatts Calculator</CalculatorPageHeading>
          <p>Convert power from dBm to milliwatts</p>
        </div>

        <div className={styles.inputGroup}>
          <label htmlFor="power-dbm-milliwatts">Power in dBm</label>
          <div className={styles.powerInput}>
            <input
              id="power-dbm-milliwatts"
              type="number"
              step="any"
              inputMode="decimal"
              value={powerDbm}
              onChange={(event) => {
                setPowerDbm(event.target.value);
                setResult(null);
                setError("");
              }}
              placeholder="Enter power in dBm"
            />
            <span aria-hidden="true">dBm</span>
          </div>
        </div>

        {error && <p className={styles.error} role="alert">{error}</p>}

        <button className={styles.calculateBtn} type="submit">
          Calculate
        </button>

        {result !== null && (
          <div className={styles.resultContainer} aria-live="polite">
            <div className={styles.resultLabel}>Power in Milliwatts</div>
            <div className={styles.resultValue}>
              {formatPower(result)} mW
            </div>
          </div>
        )}
      </form>
    </div>
  );
};

export default DBmToMilliwattsCalculator;

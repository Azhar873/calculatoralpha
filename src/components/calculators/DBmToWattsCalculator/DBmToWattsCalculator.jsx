import CalculatorPageHeading from "../../CalculatorPageHeading";
import { useState } from "react";
import styles from "./DBmToWattsCalculator.module.scss";

const DBmToWattsCalculator = () => {
  const [powerDbm, setPowerDbm] = useState("10");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const calculateWatts = (event) => {
    event.preventDefault();

    const dbm = Number(powerDbm);
    if (powerDbm.trim() === "" || !Number.isFinite(dbm)) {
      setError("Enter a valid power level in dBm.");
      setResult(null);
      return;
    }

    setError("");
    setResult({
      wattsLog10: (dbm - 30) / 10,
      milliwattsLog10: dbm / 10,
    });
  };

  const formatPower = (log10Value) => {
    if (log10Value >= -6 && log10Value < 9) {
      return new Intl.NumberFormat(undefined, {
        maximumSignificantDigits: 8,
      }).format(10 ** log10Value);
    }

    const exponent = Math.floor(log10Value);
    const mantissa = 10 ** (log10Value - exponent);
    const formattedMantissa = Number(mantissa.toPrecision(4));

    return `${formattedMantissa} × 10^${exponent}`;
  };

  return (
    <div className={styles.dbmToWattsCalculatorContainer}>
      <form
        className={styles.dbmToWattsCalculator}
        onSubmit={calculateWatts}
        noValidate
      >
        <div className={styles.header}>
          <CalculatorPageHeading>dBm to Watts Calculator</CalculatorPageHeading>
          <p>Convert power from dBm to watts</p>
        </div>

        <div className={styles.inputGroup}>
          <label htmlFor="power-dbm">Power in dBm</label>
          <div className={styles.powerInput}>
            <input
              id="power-dbm"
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

        {result && (
          <div className={styles.resultContainer} aria-live="polite">
            <div className={styles.resultLabel}>Power in Watts</div>
            <div className={styles.resultValue}>
              {formatPower(result.wattsLog10)} W
            </div>
            <div className={styles.resultRowSecondary}>
              <span>Power in Milliwatts:</span>
              <span>{formatPower(result.milliwattsLog10)} mW</span>
            </div>
          </div>
        )}
      </form>
    </div>
  );
};

export default DBmToWattsCalculator;

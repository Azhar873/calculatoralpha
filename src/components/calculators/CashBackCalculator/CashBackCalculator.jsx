import CalculatorPageHeading from "../../CalculatorPageHeading";
import { useState } from "react";
import styles from "./CashBackCalculator.module.scss";

const currencyFormatter = new Intl.NumberFormat(undefined, {
  style: "currency",
  currency: "USD",
});

const CashBackCalculator = () => {
  const [purchaseAmount, setPurchaseAmount] = useState("");
  const [cashBackRate, setCashBackRate] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const handleInputChange = (setter) => (event) => {
    setter(event.target.value);
    setResult(null);
    setError("");
  };

  const calculateCashBack = (event) => {
    event.preventDefault();

    const amount = Number(purchaseAmount);
    const rate = Number(cashBackRate);

    if (
      purchaseAmount.trim() === "" ||
      cashBackRate.trim() === "" ||
      !Number.isFinite(amount) ||
      !Number.isFinite(rate) ||
      amount < 0 ||
      rate < 0 ||
      rate > 100
    ) {
      setError("Enter a purchase amount and a cash back rate from 0% to 100%.");
      setResult(null);
      return;
    }

    const cashBackAmount = (amount * rate) / 100;
    const totalAfterCashBack = amount - cashBackAmount;

    if (!Number.isFinite(cashBackAmount)) {
      setError("The amount is too large to calculate.");
      setResult(null);
      return;
    }

    setError("");
    setResult({ cashBackAmount, totalAfterCashBack });
  };

  return (
    <div className={styles.cashBackCalculatorContainer}>
      <div className={styles.cashBackCalculator}>
        <div className={styles.header}>
          <CalculatorPageHeading>Cash Back Calculator</CalculatorPageHeading>
          <p>Calculate the cash back earned on your purchase</p>
        </div>

        <form onSubmit={calculateCashBack} noValidate>
          <div className={styles.inputGroup}>
            <label htmlFor="cash-back-purchase-amount">Purchase Amount ($)</label>
            <input
              id="cash-back-purchase-amount"
              type="number"
              min="0"
              step="any"
              inputMode="decimal"
              value={purchaseAmount}
              onChange={handleInputChange(setPurchaseAmount)}
            />
          </div>

          <div className={styles.inputGroup}>
            <label htmlFor="cash-back-rate">Cash Back Rate (%)</label>
            <input
              id="cash-back-rate"
              type="number"
              min="0"
              max="100"
              step="any"
              inputMode="decimal"
              value={cashBackRate}
              onChange={handleInputChange(setCashBackRate)}
            />
          </div>

          {error && <p className={styles.error} role="alert">{error}</p>}

          <button className={styles.calculateBtn} type="submit">
            Calculate
          </button>
        </form>

        {result && (
          <div className={styles.resultContainer} aria-live="polite">
            <div className={styles.resultLabel}>Cash Back Amount</div>
            <div className={styles.resultValue}>
              {currencyFormatter.format(result.cashBackAmount)}
            </div>
            <div className={styles.resultRow}>
              <span>Total After Cash Back</span>
              <strong>{currencyFormatter.format(result.totalAfterCashBack)}</strong>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CashBackCalculator;

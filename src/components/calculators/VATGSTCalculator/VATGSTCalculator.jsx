import CalculatorPageHeading from "../../CalculatorPageHeading";
import { useState } from "react";
import styles from "./VATGSTCalculator.module.scss";

const currencies = ["USD", "PKR", "INR", "GBP", "EUR", "CAD", "AUD"];

const VATGSTCalculator = () => {
  const [amount, setAmount] = useState("");
  const [taxRate, setTaxRate] = useState("20");
  const [currency, setCurrency] = useState("USD");
  const [calculationType, setCalculationType] = useState("add");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const updateInput = (setter) => (event) => {
    setter(event.target.value);
    setResult(null);
    setError("");
  };

  const calculateVATGST = (event) => {
    event.preventDefault();

    const enteredAmount = Number(amount);
    const rate = Number(taxRate);

    if (
      amount.trim() === "" ||
      taxRate.trim() === "" ||
      !Number.isFinite(enteredAmount) ||
      !Number.isFinite(rate) ||
      enteredAmount < 0 ||
      rate < 0
    ) {
      setError("Enter a valid amount and a non-negative VAT/GST rate.");
      setResult(null);
      return;
    }

    const rateMultiplier = rate / 100;
    const netAmount =
      calculationType === "add"
        ? enteredAmount
        : enteredAmount / (1 + rateMultiplier);
    const taxAmount =
      calculationType === "add"
        ? enteredAmount * rateMultiplier
        : enteredAmount - netAmount;
    const totalAmount =
      calculationType === "add" ? enteredAmount + taxAmount : enteredAmount;

    if (![netAmount, taxAmount, totalAmount].every(Number.isFinite)) {
      setError("The entered values are too large to calculate.");
      setResult(null);
      return;
    }

    setError("");
    setResult({ netAmount, taxAmount, totalAmount });
  };

  const formatCurrency = (value) =>
    new Intl.NumberFormat(undefined, {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(value);

  return (
    <div className={styles.vatGSTCalculatorContainer}>
      <form className={styles.vatGSTCalculator} onSubmit={calculateVATGST} noValidate>
        <div className={styles.header}>
          <CalculatorPageHeading>VAT/GST Calculator</CalculatorPageHeading>
          <p>Calculate VAT/GST added to or included in a price</p>
        </div>

        <div className={styles.inputGroup}>
          <label htmlFor="vat-gst-amount">Amount</label>
          <div className={styles.amountInput}>
            <input
              id="vat-gst-amount"
              type="number"
              min="0"
              step="any"
              inputMode="decimal"
              value={amount}
              onChange={updateInput(setAmount)}
              placeholder="Enter amount"
            />
            <select
              value={currency}
              onChange={updateInput(setCurrency)}
              aria-label="Currency"
            >
              {currencies.map((code) => (
                <option key={code} value={code}>{code}</option>
              ))}
            </select>
          </div>
        </div>

        <div className={styles.inputGroup}>
          <label htmlFor="vat-gst-rate">VAT/GST Rate (%)</label>
          <input
            id="vat-gst-rate"
            type="number"
            min="0"
            step="any"
            inputMode="decimal"
            value={taxRate}
            onChange={updateInput(setTaxRate)}
          />
        </div>

        <fieldset className={styles.calculationType}>
          <legend>Calculation Type</legend>
          <label>
            <input
              type="radio"
              name="vat-gst-calculation-type"
              value="add"
              checked={calculationType === "add"}
              onChange={updateInput(setCalculationType)}
            />
            <span>Add VAT/GST (Price excluding tax)</span>
          </label>
          <label>
            <input
              type="radio"
              name="vat-gst-calculation-type"
              value="remove"
              checked={calculationType === "remove"}
              onChange={updateInput(setCalculationType)}
            />
            <span>Remove VAT/GST (Price including tax)</span>
          </label>
        </fieldset>

        {error && <p className={styles.error} role="alert">{error}</p>}

        <button className={styles.calculateButton} type="submit">
          Calculate VAT/GST
        </button>

        {result && (
          <div className={styles.resultContainer} aria-live="polite">
            <div className={styles.resultRow}>
              <div className={styles.resultLabel}>
                {calculationType === "add"
                  ? "Total Amount (Including VAT/GST)"
                  : "Amount Before VAT/GST"}
              </div>
              <div className={styles.resultValue}>
                {formatCurrency(
                  calculationType === "add"
                    ? result.totalAmount
                    : result.netAmount,
                )}
              </div>
            </div>
            <div className={styles.resultRowSecondary}>
              <span>
                {calculationType === "add"
                  ? "Original Amount:"
                  : "Total Including VAT/GST:"}
              </span>
              <span>
                {formatCurrency(
                  calculationType === "add"
                    ? result.netAmount
                    : result.totalAmount,
                )}
              </span>
            </div>
            <div className={styles.resultRowSecondary}>
              <span>VAT/GST Amount:</span>
              <span>{formatCurrency(result.taxAmount)}</span>
            </div>
          </div>
        )}
      </form>
    </div>
  );
};

export default VATGSTCalculator;

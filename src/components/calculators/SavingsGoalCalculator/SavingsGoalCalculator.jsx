import CalculatorPageHeading from "../../CalculatorPageHeading";
import { useState } from "react";
import styles from "./SavingsGoalCalculator.module.scss";

const currencies = ["USD", "PKR", "INR", "GBP", "EUR", "CAD", "AUD"];

const SavingsGoalCalculator = () => {
  const [targetAmount, setTargetAmount] = useState("");
  const [currentSavings, setCurrentSavings] = useState("");
  const [timeFrame, setTimeFrame] = useState("");
  const [timeUnit, setTimeUnit] = useState("months");
  const [annualRate, setAnnualRate] = useState("0");
  const [currency, setCurrency] = useState("USD");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const updateInput = (setter) => (event) => {
    setter(event.target.value);
    setResult(null);
    setError("");
  };

  const calculateSavingsPlan = (event) => {
    event.preventDefault();

    const goal = Number(targetAmount);
    const current = Number(currentSavings || 0);
    const rate = Number(annualRate || 0);
    const duration = Number(timeFrame);
    const months = timeUnit === "years" ? duration * 12 : duration;

    if (
      targetAmount.trim() === "" ||
      timeFrame.trim() === "" ||
      !Number.isFinite(goal) ||
      !Number.isFinite(current) ||
      !Number.isFinite(rate) ||
      !Number.isFinite(months) ||
      goal <= 0 ||
      current < 0 ||
      rate < 0 ||
      months <= 0 ||
      !Number.isInteger(months)
    ) {
      setError(
        "Enter a target amount, valid savings, a non-negative interest rate, and a time frame in whole months.",
      );
      setResult(null);
      return;
    }

    const monthlyRate = rate / 100 / 12;
    const growthFactor = Math.exp(months * Math.log1p(monthlyRate));
    const currentFutureValue = current * growthFactor;
    const contributionFactor =
      monthlyRate === 0
        ? months
        : Math.expm1(months * Math.log1p(monthlyRate)) / monthlyRate;

    if (
      !Number.isFinite(currentFutureValue) ||
      !Number.isFinite(contributionFactor) ||
      contributionFactor <= 0
    ) {
      setError("The entered values are too large to calculate.");
      setResult(null);
      return;
    }

    const monthlySavings =
      currentFutureValue >= goal
        ? 0
        : (goal - currentFutureValue) / contributionFactor;
    const projectedSavings =
      currentFutureValue + monthlySavings * contributionFactor;
    const totalContributions = current + monthlySavings * months;
    const totalInterest = Math.max(0, projectedSavings - totalContributions);

    if (
      !Number.isFinite(monthlySavings) ||
      !Number.isFinite(projectedSavings) ||
      !Number.isFinite(totalInterest)
    ) {
      setError("The entered values are too large to calculate.");
      setResult(null);
      return;
    }

    setError("");
    setResult({ monthlySavings, projectedSavings, totalInterest });
  };

  const formatCurrency = (amount) =>
    new Intl.NumberFormat(undefined, {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(amount);

  return (
    <div className={styles.savingsGoalCalculatorContainer}>
      <form
        className={styles.savingsGoalCalculator}
        onSubmit={calculateSavingsPlan}
        noValidate
      >
        <div className={styles.header}>
          <CalculatorPageHeading>Savings Goal Calculator</CalculatorPageHeading>
          <p>Calculate the monthly savings needed to reach your goal</p>
        </div>

        <div className={styles.formGrid}>
          <div className={styles.inputGroup}>
            <label htmlFor="savings-target-amount">Target Amount</label>
            <div className={styles.currencyInput}>
              <input
                id="savings-target-amount"
                type="number"
                min="0"
                step="any"
                inputMode="decimal"
                value={targetAmount}
                onChange={updateInput(setTargetAmount)}
                placeholder="Enter target amount"
              />
              <select
                value={currency}
                onChange={updateInput(setCurrency)}
                aria-label="Currency for target amount"
              >
                {currencies.map((code) => (
                  <option key={code} value={code}>{code}</option>
                ))}
              </select>
            </div>
          </div>

          <div className={styles.inputGroup}>
            <label htmlFor="savings-current-amount">Current Savings</label>
            <div className={styles.currencyInput}>
              <input
                id="savings-current-amount"
                type="number"
                min="0"
                step="any"
                inputMode="decimal"
                value={currentSavings}
                onChange={updateInput(setCurrentSavings)}
                placeholder="Enter current savings"
              />
              <select
                value={currency}
                onChange={updateInput(setCurrency)}
                aria-label="Currency for current savings"
              >
                {currencies.map((code) => (
                  <option key={code} value={code}>{code}</option>
                ))}
              </select>
            </div>
          </div>

          <div className={styles.inputGroup}>
            <label htmlFor="savings-time-frame">Time Frame</label>
            <div className={styles.timeFrameInput}>
              <input
                id="savings-time-frame"
                type="number"
                min="1"
                step="any"
                inputMode="decimal"
                value={timeFrame}
                onChange={updateInput(setTimeFrame)}
                placeholder="Enter time frame"
              />
              <select
                value={timeUnit}
                onChange={updateInput(setTimeUnit)}
                aria-label="Time frame unit"
              >
                <option value="months">Months</option>
                <option value="years">Years</option>
              </select>
            </div>
          </div>

          <div className={styles.inputGroup}>
            <label htmlFor="savings-interest-rate">
              Annual Interest Rate (%) <span>(Optional)</span>
            </label>
            <input
              id="savings-interest-rate"
              type="number"
              min="0"
              step="any"
              inputMode="decimal"
              value={annualRate}
              onChange={updateInput(setAnnualRate)}
              placeholder="0"
            />
          </div>
        </div>

        {error && <p className={styles.error} role="alert">{error}</p>}

        <button className={styles.calculateButton} type="submit">
          Calculate Savings Plan
        </button>

        {result && (
          <section className={styles.result} aria-live="polite">
            <div className={styles.monthlyResult}>
              <span>Required Monthly Savings</span>
              <strong>{formatCurrency(result.monthlySavings)}</strong>
            </div>
            <div className={styles.resultRow}>
              <span>Projected Savings</span>
              <strong>{formatCurrency(result.projectedSavings)}</strong>
            </div>
            <div className={styles.resultRow}>
              <span>Total Interest Earned</span>
              <strong>{formatCurrency(result.totalInterest)}</strong>
            </div>
          </section>
        )}
      </form>
    </div>
  );
};

export default SavingsGoalCalculator;

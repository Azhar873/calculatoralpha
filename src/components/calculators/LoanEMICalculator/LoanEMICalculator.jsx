import CalculatorPageHeading from "../../CalculatorPageHeading";
import { useState } from "react";
import styles from "./LoanEMICalculator.module.scss";

const currencies = ["USD", "PKR", "INR", "GBP", "EUR", "CAD", "AUD"];

const LoanEMICalculator = () => {
  const [loanAmount, setLoanAmount] = useState("");
  const [interestRate, setInterestRate] = useState("");
  const [loanTenure, setLoanTenure] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [tenureUnit, setTenureUnit] = useState("months");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const updateInput = (setter) => (event) => {
    setter(event.target.value);
    setResult(null);
    setError("");
  };

  const calculateEMI = (event) => {
    event.preventDefault();

    const principal = Number(loanAmount);
    const annualRate = Number(interestRate);
    const tenure = Number(loanTenure);
    const months = tenureUnit === "years" ? tenure * 12 : tenure;

    if (
      loanAmount.trim() === "" ||
      interestRate.trim() === "" ||
      loanTenure.trim() === "" ||
      !Number.isFinite(principal) ||
      !Number.isFinite(annualRate) ||
      !Number.isFinite(months) ||
      principal <= 0 ||
      annualRate < 0 ||
      months <= 0 ||
      !Number.isInteger(months)
    ) {
      setError(
        "Enter a loan amount, a non-negative interest rate, and a valid tenure in whole months.",
      );
      setResult(null);
      return;
    }

    const monthlyRate = annualRate / 100 / 12;
    const monthlyEMI =
      monthlyRate === 0
        ? principal / months
        : (principal * monthlyRate) /
          -Math.expm1(-months * Math.log1p(monthlyRate));
    const totalPayment = monthlyEMI * months;

    if (!Number.isFinite(monthlyEMI) || !Number.isFinite(totalPayment)) {
      setError("The entered values are too large to calculate.");
      setResult(null);
      return;
    }

    setError("");
    setResult({
      monthlyEMI,
      totalPayment,
      totalInterest: Math.max(0, totalPayment - principal),
    });
  };

  const formatCurrency = (amount) =>
    new Intl.NumberFormat(undefined, {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(amount);

  return (
    <div className={styles.loanEMICalculatorContainer}>
      <form className={styles.loanEMICalculator} onSubmit={calculateEMI} noValidate>
        <div className={styles.header}>
          <CalculatorPageHeading>Loan EMI Calculator</CalculatorPageHeading>
          <p>Calculate your monthly loan payments</p>
        </div>

        <div className={styles.formGrid}>
          <div className={styles.inputGroup}>
            <label htmlFor="loan-emi-amount">Loan Amount</label>
            <div className={styles.amountInput}>
              <input
                id="loan-emi-amount"
                type="number"
                min="0"
                step="any"
                inputMode="decimal"
                value={loanAmount}
                onChange={updateInput(setLoanAmount)}
                placeholder="Enter loan amount"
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
            <label htmlFor="loan-emi-interest-rate">Annual Interest Rate (%)</label>
            <input
              id="loan-emi-interest-rate"
              type="number"
              min="0"
              step="any"
              inputMode="decimal"
              value={interestRate}
              onChange={updateInput(setInterestRate)}
              placeholder="Enter interest rate"
            />
          </div>

          <div className={styles.inputGroup}>
            <label htmlFor="loan-emi-tenure">Loan Tenure</label>
            <div className={styles.tenureInput}>
              <input
                id="loan-emi-tenure"
                type="number"
                min="1"
                step="any"
                inputMode="decimal"
                value={loanTenure}
                onChange={updateInput(setLoanTenure)}
                placeholder="Enter loan tenure"
              />
              <select
                value={tenureUnit}
                onChange={updateInput(setTenureUnit)}
                aria-label="Loan tenure unit"
              >
                <option value="months">Months</option>
                <option value="years">Years</option>
              </select>
            </div>
          </div>
        </div>

        {error && <p className={styles.error} role="alert">{error}</p>}

        <button className={styles.calculateButton} type="submit">
          Calculate EMI
        </button>

        {result && (
          <div className={styles.resultContainer} aria-live="polite">
            <div className={styles.resultRow}>
              <div className={styles.resultLabel}>Monthly EMI</div>
              <div className={styles.resultValue}>
                {formatCurrency(result.monthlyEMI)}
              </div>
            </div>
            <div className={styles.resultRowSecondary}>
              <span>Total Payment:</span>
              <span>{formatCurrency(result.totalPayment)}</span>
            </div>
            <div className={styles.resultRowSecondary}>
              <span>Total Interest:</span>
              <span>{formatCurrency(result.totalInterest)}</span>
            </div>
          </div>
        )}
      </form>
    </div>
  );
};

export default LoanEMICalculator;

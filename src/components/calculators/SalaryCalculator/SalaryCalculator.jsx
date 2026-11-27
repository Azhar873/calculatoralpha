import CalculatorPageHeading from "../../CalculatorPageHeading";
import { useState } from "react";
import styles from "./SalaryCalculator.module.scss";

const periodsPerYear = {
  hourly: 2080,
  daily: 260,
  weekly: 52,
  biweekly: 26,
  monthly: 12,
  annual: 1,
};

const periodLabels = {
  hourly: "hour",
  daily: "day",
  weekly: "week",
  biweekly: "two weeks",
  monthly: "month",
  annual: "year",
};

const currencyOptions = [
  { code: "USD", name: "US Dollar" },
  { code: "PKR", name: "Pakistani Rupee" },
  { code: "INR", name: "Indian Rupee" },
  { code: "GBP", name: "British Pound" },
  { code: "EUR", name: "Euro" },
  { code: "CAD", name: "Canadian Dollar" },
  { code: "AUD", name: "Australian Dollar" },
];

const SalaryCalculator = () => {
  const [grossSalary, setGrossSalary] = useState("");
  const [frequency, setFrequency] = useState("monthly");
  const [currency, setCurrency] = useState("USD");
  const [incomeTaxRate, setIncomeTaxRate] = useState("");
  const [socialSecurityRate, setSocialSecurityRate] = useState("");
  const [healthInsurance, setHealthInsurance] = useState("");
  const [pensionContribution, setPensionContribution] = useState("");
  const [bonuses, setBonuses] = useState("");
  const [overtimePay, setOvertimePay] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const updateInput = (setter) => (event) => {
    setter(event.target.value);
    setResult(null);
    setError("");
  };

  const calculateSalary = (event) => {
    event.preventDefault();

    const gross = Number(grossSalary);
    const taxRate = Number(incomeTaxRate || 0);
    const socialRate = Number(socialSecurityRate || 0);
    const health = Number(healthInsurance || 0);
    const pension = Number(pensionContribution || 0);
    const bonus = Number(bonuses || 0);
    const overtime = Number(overtimePay || 0);
    const numericValues = [gross, taxRate, socialRate, health, pension, bonus, overtime];

    if (
      grossSalary.trim() === "" ||
      numericValues.some((value) => !Number.isFinite(value) || value < 0) ||
      taxRate > 100 ||
      socialRate > 100
    ) {
      setError(
        "Enter a gross salary and valid non-negative amounts. Deduction rates must be between 0% and 100%.",
      );
      setResult(null);
      return;
    }

    const totalEarnings = gross + bonus + overtime;
    const incomeTax = totalEarnings * (taxRate / 100);
    const socialSecurity = totalEarnings * (socialRate / 100);
    const totalDeductions = incomeTax + socialSecurity + health + pension;
    const netSalary = totalEarnings - totalDeductions;
    const annualNetSalary = netSalary * periodsPerYear[frequency];

    if (
      !Number.isFinite(totalEarnings) ||
      !Number.isFinite(totalDeductions) ||
      !Number.isFinite(annualNetSalary)
    ) {
      setError("The entered amounts are too large to calculate.");
      setResult(null);
      return;
    }

    if (totalDeductions > totalEarnings) {
      setError("Total deductions cannot exceed total earnings.");
      setResult(null);
      return;
    }

    setError("");
    setResult({
      grossSalary: gross,
      totalEarnings,
      bonuses: bonus,
      overtimePay: overtime,
      incomeTax,
      socialSecurity,
      healthInsurance: health,
      pensionContribution: pension,
      totalDeductions,
      netSalary,
      annualNetSalary,
    });
  };

  const formatCurrency = (amount) =>
    new Intl.NumberFormat(undefined, {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(amount);

  return (
    <div className={styles.salaryCalculatorContainer}>
      <form className={styles.salaryCalculator} onSubmit={calculateSalary} noValidate>
        <div className={styles.header}>
          <CalculatorPageHeading>Salary Calculator</CalculatorPageHeading>
          <p>Estimate your take-home pay after deductions</p>
        </div>

        <section className={styles.formSection} aria-labelledby="salary-details-title">
          <h2 id="salary-details-title">Salary Details</h2>
          <div className={styles.formGrid}>
            <div className={styles.inputGroup}>
              <label htmlFor="gross-salary">Gross Salary</label>
              <div className={styles.salaryInput}>
                <input
                  id="gross-salary"
                  type="number"
                  min="0"
                  step="any"
                  inputMode="decimal"
                  value={grossSalary}
                  onChange={updateInput(setGrossSalary)}
                  placeholder="Enter gross salary"
                />
                <select
                  value={currency}
                  onChange={updateInput(setCurrency)}
                  aria-label="Currency"
                >
                  {currencyOptions.map((option) => (
                    <option key={option.code} value={option.code}>
                      {option.code}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className={styles.inputGroup}>
              <label htmlFor="payment-frequency">Payment Frequency</label>
              <select
                id="payment-frequency"
                value={frequency}
                onChange={updateInput(setFrequency)}
              >
                <option value="hourly">Hourly</option>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="biweekly">Bi-weekly</option>
                <option value="monthly">Monthly</option>
                <option value="annual">Annually</option>
              </select>
            </div>
          </div>
        </section>

        <section className={styles.formSection} aria-labelledby="deductions-title">
          <h2 id="deductions-title">Deductions</h2>
          <div className={styles.formGrid}>
            <div className={styles.inputGroup}>
              <label htmlFor="income-tax">Income Tax (%)</label>
              <input
                id="income-tax"
                type="number"
                min="0"
                max="100"
                step="any"
                inputMode="decimal"
                value={incomeTaxRate}
                onChange={updateInput(setIncomeTaxRate)}
                placeholder="Enter tax percentage"
              />
            </div>

            <div className={styles.inputGroup}>
              <label htmlFor="social-security">Social Security (%)</label>
              <input
                id="social-security"
                type="number"
                min="0"
                max="100"
                step="any"
                inputMode="decimal"
                value={socialSecurityRate}
                onChange={updateInput(setSocialSecurityRate)}
                placeholder="Enter social security percentage"
              />
            </div>

            <div className={styles.inputGroup}>
              <label htmlFor="health-insurance">Health Insurance</label>
              <input
                id="health-insurance"
                type="number"
                min="0"
                step="any"
                inputMode="decimal"
                value={healthInsurance}
                onChange={updateInput(setHealthInsurance)}
                placeholder="Enter amount"
              />
            </div>

            <div className={styles.inputGroup}>
              <label htmlFor="pension-contribution">Pension Contribution</label>
              <input
                id="pension-contribution"
                type="number"
                min="0"
                step="any"
                inputMode="decimal"
                value={pensionContribution}
                onChange={updateInput(setPensionContribution)}
                placeholder="Enter amount"
              />
            </div>
          </div>
        </section>

        <section className={styles.formSection} aria-labelledby="earnings-title">
          <h2 id="earnings-title">Additional Earnings</h2>
          <div className={styles.formGrid}>
            <div className={styles.inputGroup}>
              <label htmlFor="bonuses">Bonuses</label>
              <input
                id="bonuses"
                type="number"
                min="0"
                step="any"
                inputMode="decimal"
                value={bonuses}
                onChange={updateInput(setBonuses)}
                placeholder="Enter bonuses"
              />
            </div>

            <div className={styles.inputGroup}>
              <label htmlFor="overtime-pay">Overtime Pay</label>
              <input
                id="overtime-pay"
                type="number"
                min="0"
                step="any"
                inputMode="decimal"
                value={overtimePay}
                onChange={updateInput(setOvertimePay)}
                placeholder="Enter overtime pay"
              />
            </div>
          </div>
        </section>

        {error && <p className={styles.error} role="alert">{error}</p>}

        <button className={styles.calculateBtn} type="submit">
          Calculate Salary
        </button>

        {result && (
          <section className={styles.results} aria-live="polite">
            <div className={styles.netSalary}>
              <span>Net Salary per {periodLabels[frequency]}</span>
              <strong>{formatCurrency(result.netSalary)}</strong>
            </div>
            <div className={styles.resultRow}>
              <span>Gross Salary</span>
              <strong>{formatCurrency(result.grossSalary)}</strong>
            </div>
            <div className={styles.resultRow}>
              <span>Total Earnings</span>
              <strong>{formatCurrency(result.totalEarnings)}</strong>
            </div>
            <div className={styles.resultRow}>
              <span>Bonuses</span>
              <strong>{formatCurrency(result.bonuses)}</strong>
            </div>
            <div className={styles.resultRow}>
              <span>Overtime Pay</span>
              <strong>{formatCurrency(result.overtimePay)}</strong>
            </div>
            <div className={styles.resultRow}>
              <span>Income Tax</span>
              <strong>{formatCurrency(result.incomeTax)}</strong>
            </div>
            <div className={styles.resultRow}>
              <span>Social Security</span>
              <strong>{formatCurrency(result.socialSecurity)}</strong>
            </div>
            <div className={styles.resultRow}>
              <span>Health Insurance</span>
              <strong>{formatCurrency(result.healthInsurance)}</strong>
            </div>
            <div className={styles.resultRow}>
              <span>Pension Contribution</span>
              <strong>{formatCurrency(result.pensionContribution)}</strong>
            </div>
            <div className={styles.resultRow}>
              <span>Total Deductions</span>
              <strong>{formatCurrency(result.totalDeductions)}</strong>
            </div>
            <div className={styles.annualResult}>
              <span>Estimated Annual Net Salary</span>
              <strong>{formatCurrency(result.annualNetSalary)}</strong>
            </div>
          </section>
        )}
      </form>
    </div>
  );
};

export default SalaryCalculator;

import CalculatorPageHeading from "../../CalculatorPageHeading";
import { useState } from "react";
import styles from "../ScienceTools/ScienceTools.module.scss";
import { formatScientificNumber } from "../ScienceTools/ScienceCalculatorUtils";

const parseValues = (value) => {
  const entries = value.trim().split(/[\s,]+/).filter(Boolean);
  if (!entries.length) return null;
  const numbers = entries.map(Number);
  return numbers.every(Number.isFinite) ? numbers : null;
};

const BetaCalculator = () => {
  const [companyReturns, setCompanyReturns] = useState("16, 17, 18, 12, 4, 5, 16, 6, 19");
  const [marketReturns, setMarketReturns] = useState("14, 5, 15, 17, 8, 18, 6, 14, 11");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const update = (setter) => (event) => {
    setter(event.target.value);
    setResult(null);
    setError("");
  };

  const calculate = (event) => {
    event.preventDefault();
    const company = parseValues(companyReturns);
    const market = parseValues(marketReturns);
    if (!company || !market || company.length !== market.length || company.length < 2) {
      setError("Enter valid paired return lists with the same number of values (at least two).");
      setResult(null);
      return;
    }

    const meanCompany = company.reduce((sum, value) => sum + value, 0) / company.length;
    const meanMarket = market.reduce((sum, value) => sum + value, 0) / market.length;
    const marketVarianceSum = market.reduce((sum, value) => sum + (value - meanMarket) ** 2, 0);
    const companyVarianceSum = company.reduce((sum, value) => sum + (value - meanCompany) ** 2, 0);
    if (![meanCompany, meanMarket, marketVarianceSum, companyVarianceSum].every(Number.isFinite)) {
      setError("The entered values are too large to calculate.");
      setResult(null);
      return;
    }
    if (marketVarianceSum === 0) {
      setError("Market returns must include at least two different values.");
      setResult(null);
      return;
    }

    const covarianceSum = company.reduce(
      (sum, value, index) => sum + (value - meanCompany) * (market[index] - meanMarket),
      0,
    );
    const beta = covarianceSum / marketVarianceSum;
    const correlation =
      companyVarianceSum === 0 ? null : covarianceSum / Math.sqrt(companyVarianceSum * marketVarianceSum);
    if (!Number.isFinite(beta) || (correlation !== null && !Number.isFinite(correlation))) {
      setError("The entered values are too large to calculate.");
      setResult(null);
      return;
    }

    setError("");
    setResult({ beta, correlation, count: company.length });
  };

  return (
    <div className={styles.container}>
      <form className={styles.calculator} onSubmit={calculate} noValidate>
        <div className={styles.header}>
          <CalculatorPageHeading>Beta Calculator</CalculatorPageHeading>
          <p>Estimate investment beta from paired company and market returns</p>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="beta-company">Company Returns</label>
          <textarea id="beta-company" rows="3" value={companyReturns} onChange={update(setCompanyReturns)} placeholder="Enter returns separated by commas" />
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="beta-market">Market Returns</label>
          <textarea id="beta-market" rows="3" value={marketReturns} onChange={update(setMarketReturns)} placeholder="Enter matching market returns" />
        </div>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <button className={styles.calculateBtn} type="submit">Calculate</button>
        {result && (
          <div className={styles.resultContainer} aria-live="polite">
            <div className={styles.resultLabel}>Beta Result ({result.count} paired observations)</div>
            <div className={styles.resultValue}>{formatScientificNumber(result.beta)}</div>
            {result.correlation !== null && <div className={styles.resultRow}><span>Correlation</span><span>{formatScientificNumber(result.correlation)}</span></div>}
            <div className={styles.resultRow}><span>Interpretation</span><span>{result.beta > 1 ? "More volatile than the market" : result.beta < 1 ? "Less volatile than the market" : "Moves in line with the market"}</span></div>
          </div>
        )}
      </form>
    </div>
  );
};

export default BetaCalculator;

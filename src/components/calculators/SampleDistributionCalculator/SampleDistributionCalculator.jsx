import CalculatorPageHeading from "../../CalculatorPageHeading";
import { useState } from "react";
import styles from "../ScienceTools/ScienceTools.module.scss";
import { formatScientificNumber } from "../ScienceTools/ScienceCalculatorUtils";

const probabilityOptions = [
  { value: "below", label: "X̄ ≤ X₁" },
  { value: "between", label: "X₁ ≤ X̄ ≤ X₂" },
  { value: "above", label: "X̄ ≥ X₂" },
];

const errorFunction = (value) => {
  const sign = value < 0 ? -1 : 1;
  const x = Math.abs(value);
  const t = 1 / (1 + 0.3275911 * x);
  const polynomial =
    (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t);
  return sign * (1 - polynomial * Math.exp(-x * x));
};

const normalCdf = (z) => {
  if (z > 8) return 1;
  if (z < -8) return 0;
  return 0.5 * (1 + errorFunction(z / Math.sqrt(2)));
};

const SampleDistributionCalculator = () => {
  const [mean, setMean] = useState("10");
  const [standardDeviation, setStandardDeviation] = useState("20");
  const [sampleSize, setSampleSize] = useState("40");
  const [probabilityType, setProbabilityType] = useState("between");
  const [x1, setX1] = useState("60");
  const [x2, setX2] = useState("70");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const update = (setter) => (event) => {
    setter(event.target.value);
    setResult(null);
    setError("");
  };

  const calculate = (event) => {
    event.preventDefault();
    const values = [mean, standardDeviation, sampleSize, x1, x2].map(Number);
    const [meanValue, deviationValue, sizeValue, lowerValue, upperValue] = values;
    if (
      [mean, standardDeviation, sampleSize, x1, x2].some((value) => value.trim() === "") ||
      !values.every(Number.isFinite) || deviationValue <= 0 ||
      !Number.isInteger(sizeValue) || sizeValue <= 0 ||
      (probabilityType === "between" && lowerValue > upperValue)
    ) {
      setError("Enter a valid mean, positive standard deviation and sample size; ensure X₁ ≤ X₂ for an interval.");
      setResult(null);
      return;
    }

    const standardError = deviationValue / Math.sqrt(sizeValue);
    if (!Number.isFinite(standardError) || standardError <= 0) {
      setError("The entered values are outside the supported calculation range.");
      setResult(null);
      return;
    }
    const z1 = (lowerValue - meanValue) / standardError;
    const z2 = (upperValue - meanValue) / standardError;
    let probability;
    if (probabilityType === "below") probability = normalCdf(z1);
    else if (probabilityType === "above") probability = 1 - normalCdf(z2);
    else probability = normalCdf(z2) - normalCdf(z1);
    if (!Number.isFinite(probability)) {
      setError("The entered values are outside the supported calculation range.");
      setResult(null);
      return;
    }
    probability = Math.max(0, Math.min(1, probability));
    setError("");
    setResult({ probability, standardError, z1, z2 });
  };

  return (
    <div className={styles.container}>
      <form className={styles.calculator} onSubmit={calculate} noValidate>
        <div className={styles.header}>
          <CalculatorPageHeading>Sample Distribution Calculator</CalculatorPageHeading>
          <p>Find probabilities for a sample mean using the normal distribution</p>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="sample-mean">Population Mean (μ)</label>
          <input id="sample-mean" type="number" step="any" value={mean} onChange={update(setMean)} />
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="sample-standard-deviation">Population Standard Deviation (σ)</label>
          <input id="sample-standard-deviation" type="number" min="0" step="any" value={standardDeviation} onChange={update(setStandardDeviation)} />
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="sample-size">Sample Size (n)</label>
          <input id="sample-size" type="number" min="1" step="1" value={sampleSize} onChange={update(setSampleSize)} />
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="sample-probability">Select Probability</label>
          <select id="sample-probability" value={probabilityType} onChange={update(setProbabilityType)}>
            {probabilityOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="sample-x1">X₁</label>
          <input id="sample-x1" type="number" step="any" value={x1} onChange={update(setX1)} />
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="sample-x2">X₂</label>
          <input id="sample-x2" type="number" step="any" value={x2} onChange={update(setX2)} />
        </div>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <button className={styles.calculateBtn} type="submit">Calculate</button>
        {result && (
          <div className={styles.resultContainer} aria-live="polite">
            <div className={styles.resultLabel}>Probability</div>
            <div className={styles.resultValue}>{formatScientificNumber(result.probability * 100)}%</div>
            <div className={styles.resultRow}><span>As decimal</span><span>{formatScientificNumber(result.probability)}</span></div>
            <div className={styles.resultRow}><span>Standard Error</span><span>{formatScientificNumber(result.standardError)}</span></div>
          </div>
        )}
      </form>
    </div>
  );
};

export default SampleDistributionCalculator;

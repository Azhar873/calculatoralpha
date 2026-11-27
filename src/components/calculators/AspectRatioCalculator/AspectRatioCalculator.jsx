import CalculatorPageHeading from "../../CalculatorPageHeading";
import { useState } from "react";
import styles from "../ScienceTools/ScienceTools.module.scss";
import { formatHealthValue } from "../HealthTools/healthUtils";

const ratioPresets = [
  { value: "custom", label: "Custom", width: "", height: "" },
  { value: "4:3", label: "4:3", width: "800", height: "600" },
  { value: "16:9", label: "16:9", width: "1600", height: "900" },
  { value: "1:1", label: "1:1", width: "800", height: "800" },
  { value: "21:9", label: "21:9", width: "2100", height: "900" },
];

const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
const simplifyRatio = (width, height) => {
  if (Number.isInteger(width) && Number.isInteger(height)) {
    const divisor = gcd(Math.abs(width), Math.abs(height));
    return `${width / divisor}:${height / divisor}`;
  }
  return `${formatHealthValue(width / height, 3)}:1`;
};

const AspectRatioCalculator = () => {
  const [preset, setPreset] = useState("4:3");
  const [width1, setWidth1] = useState("800");
  const [height1, setHeight1] = useState("600");
  const [width2, setWidth2] = useState("");
  const [height2, setHeight2] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const update = (setter) => (event) => {
    setter(event.target.value);
    setResult(null);
    setError("");
  };

  const updatePreset = (event) => {
    const selected = ratioPresets.find((item) => item.value === event.target.value);
    setPreset(selected.value);
    if (selected.width) {
      setWidth1(selected.width);
      setHeight1(selected.height);
    }
    setResult(null);
    setError("");
  };

  const calculate = (event) => {
    event.preventDefault();
    const w1 = Number(width1);
    const h1 = Number(height1);
    const optionalWidth = width2.trim() === "" ? null : Number(width2);
    const optionalHeight = height2.trim() === "" ? null : Number(height2);
    if (
      width1.trim() === "" || height1.trim() === "" ||
      !Number.isFinite(w1) || !Number.isFinite(h1) || w1 <= 0 || h1 <= 0 ||
      (optionalWidth !== null && (!Number.isFinite(optionalWidth) || optionalWidth <= 0)) ||
      (optionalHeight !== null && (!Number.isFinite(optionalHeight) || optionalHeight <= 0))
    ) {
      setError("Enter positive, valid dimensions.");
      setResult(null);
      return;
    }

    const ratio = w1 / h1;
    let targetWidth = optionalWidth;
    let targetHeight = optionalHeight;
    if (targetWidth !== null && targetHeight === null) targetHeight = targetWidth / ratio;
    if (targetHeight !== null && targetWidth === null) targetWidth = targetHeight * ratio;
    if (![ratio, targetWidth, targetHeight].every((value) => value === null || Number.isFinite(value))) {
      setError("The entered dimensions are outside the supported calculation range.");
      setResult(null);
      return;
    }
    setError("");
    setResult({
      ratio: simplifyRatio(w1, h1),
      decimal: ratio,
      targetWidth,
      targetHeight,
      targetRatio: targetWidth !== null && optionalWidth !== null && optionalHeight !== null
        ? simplifyRatio(targetWidth, targetHeight)
        : null,
    });
  };

  return (
    <div className={styles.container}>
      <form className={styles.calculator} onSubmit={calculate} noValidate>
        <div className={styles.header}>
          <CalculatorPageHeading>Aspect Ratio Calculator</CalculatorPageHeading>
          <p>Find an image ratio or resize dimensions without changing its proportions</p>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="aspect-preset">Ratios</label>
          <select id="aspect-preset" value={preset} onChange={updatePreset}>
            {ratioPresets.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="aspect-width1">W₁ (width)</label>
          <input id="aspect-width1" type="number" min="0" step="any" value={width1} onChange={update(setWidth1)} />
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="aspect-height1">H₁ (height)</label>
          <input id="aspect-height1" type="number" min="0" step="any" value={height1} onChange={update(setHeight1)} />
        </div>
        <p className={styles.note}>Optional: enter W₂ or H₂ to calculate the matching dimension, or enter both to compare ratios.</p>
        <div className={styles.inputGroup}>
          <label htmlFor="aspect-width2">W₂ (optional)</label>
          <input id="aspect-width2" type="number" min="0" step="any" value={width2} onChange={update(setWidth2)} />
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="aspect-height2">H₂ (optional)</label>
          <input id="aspect-height2" type="number" min="0" step="any" value={height2} onChange={update(setHeight2)} />
        </div>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <button className={styles.calculateBtn} type="submit">Calculate</button>
        {result && (
          <div className={styles.resultContainer} aria-live="polite">
            <div className={styles.resultLabel}>Aspect Ratio</div>
            <div className={styles.resultValue}>{result.ratio}</div>
            <div className={styles.resultRow}><span>Decimal ratio (W ÷ H)</span><span>{formatHealthValue(result.decimal, 4)}</span></div>
            {result.targetWidth !== null && <div className={styles.resultRow}><span>{result.targetRatio ? "W₂ × H₂ dimensions" : "Matching W₂ × H₂"}</span><span>{formatHealthValue(result.targetWidth, 2)} × {formatHealthValue(result.targetHeight, 2)}</span></div>}
            {result.targetRatio && <div className={styles.resultRow}><span>Target ratio</span><span>{result.targetRatio}</span></div>}
          </div>
        )}
      </form>
    </div>
  );
};

export default AspectRatioCalculator;

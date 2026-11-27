import CalculatorPageHeading from "../../CalculatorPageHeading";
import { useState } from "react";
import styles from "../ScienceTools/ScienceTools.module.scss";
import { formatHealthValue } from "../HealthTools/healthUtils";

const getFanRecommendation = (area) => {
  if (area <= 75) return "29–36 inches";
  if (area <= 144) return "36–42 inches";
  if (area <= 225) return "44–50 inches";
  if (area <= 400) return "50–54 inches";
  return "56 inches or multiple fans (typically 50–54 inches each)";
};

const getMountRecommendation = (height) => {
  if (height < 8) return "Choose a low-profile fan and verify required blade clearance.";
  if (height <= 10) return "A standard ceiling mount is usually suitable.";
  return "A downrod may be needed to place the fan at an appropriate height.";
};

const CeilingFanSizeCalculator = () => {
  const [width, setWidth] = useState("");
  const [length, setLength] = useState("");
  const [height, setHeight] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const update = (setter) => (event) => {
    setter(event.target.value);
    setResult(null);
    setError("");
  };

  const calculate = (event) => {
    event.preventDefault();
    const roomWidth = Number(width);
    const roomLength = Number(length);
    const ceilingHeight = Number(height);
    if (
      [width, length, height].some((value) => value.trim() === "") ||
      ![roomWidth, roomLength, ceilingHeight].every(Number.isFinite) ||
      roomWidth <= 0 || roomLength <= 0 || ceilingHeight <= 0
    ) {
      setError("Enter positive, valid room width, length, and ceiling height.");
      setResult(null);
      return;
    }

    const area = roomWidth * roomLength;
    setError("");
    setResult({
      area,
      fanSize: getFanRecommendation(area),
      mounting: getMountRecommendation(ceilingHeight),
    });
  };

  return (
    <div className={styles.container}>
      <form className={styles.calculator} onSubmit={calculate} noValidate>
        <div className={styles.header}>
          <CalculatorPageHeading>Ceiling Fan Size Calculator</CalculatorPageHeading>
          <p>Estimate a suitable fan diameter based on room dimensions</p>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="fan-width">Room Width (ft)</label>
          <input id="fan-width" type="number" min="0" step="any" value={width} onChange={update(setWidth)} />
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="fan-length">Room Length (ft)</label>
          <input id="fan-length" type="number" min="0" step="any" value={length} onChange={update(setLength)} />
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="fan-height">Ceiling Height (ft)</label>
          <input id="fan-height" type="number" min="0" step="any" value={height} onChange={update(setHeight)} />
        </div>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <button className={styles.calculateBtn} type="submit">Calculate</button>
        {result && (
          <div className={styles.resultContainer} aria-live="polite">
            <div className={styles.resultLabel}>Recommended Fan Size</div>
            <div className={styles.resultValue}>{result.fanSize}</div>
            <div className={styles.resultRow}><span>Room area</span><span>{formatHealthValue(result.area, 1)} sq ft</span></div>
            <div className={styles.resultRow}><span>Mounting guidance</span><span>{result.mounting}</span></div>
            <p className={styles.note} role="note">Room-area ranges are general guidance. Follow the fan manufacturer’s clearance and installation requirements.</p>
          </div>
        )}
      </form>
    </div>
  );
};

export default CeilingFanSizeCalculator;

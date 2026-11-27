import CalculatorPageHeading from "../../CalculatorPageHeading";
import { useState } from "react";
import styles from "../ScienceTools/ScienceTools.module.scss";
import { formatHealthValue } from "../HealthTools/healthUtils";

const volumeFactorsToMl = { ml: 1, l: 1000, gal: 3785.411784 };

const DilutionRatioCalculator = () => {
  const [concentrate, setConcentrate] = useState("100");
  const [concentrateUnit, setConcentrateUnit] = useState("l");
  const [water, setWater] = useState("200");
  const [waterUnit, setWaterUnit] = useState("l");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const update = (setter) => (event) => {
    setter(event.target.value);
    setResult(null);
    setError("");
  };

  const calculate = (event) => {
    event.preventDefault();
    const concentrateValue = Number(concentrate);
    const waterValue = Number(water);
    if (
      concentrate.trim() === "" || water.trim() === "" ||
      !Number.isFinite(concentrateValue) || !Number.isFinite(waterValue) ||
      concentrateValue <= 0 || waterValue < 0
    ) {
      setError("Enter a positive concentrate volume and a valid non-negative water volume.");
      setResult(null);
      return;
    }

    const concentrateMl = concentrateValue * volumeFactorsToMl[concentrateUnit];
    const waterMl = waterValue * volumeFactorsToMl[waterUnit];
    const totalMl = concentrateMl + waterMl;
    setError("");
    setResult({
      dilutionFactor: totalMl / concentrateMl,
      waterRatio: waterMl / concentrateMl,
      concentrationPercent: (concentrateMl / totalMl) * 100,
      totalLiters: totalMl / 1000,
    });
  };

  return (
    <div className={styles.container}>
      <form className={styles.calculator} onSubmit={calculate} noValidate>
        <div className={styles.header}>
          <CalculatorPageHeading>Dilution Ratio Calculator</CalculatorPageHeading>
          <p>Calculate concentrate-to-water ratio and final solution strength</p>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="dilution-concentrate">Concentrate Volume</label>
          <div className={styles.withUnit}>
            <input id="dilution-concentrate" type="number" min="0" step="any" value={concentrate} onChange={update(setConcentrate)} />
            <select value={concentrateUnit} onChange={update(setConcentrateUnit)} aria-label="Concentrate volume unit">
              <option value="ml">mL</option><option value="l">L</option><option value="gal">US gal</option>
            </select>
          </div>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="dilution-water">Water Volume</label>
          <div className={styles.withUnit}>
            <input id="dilution-water" type="number" min="0" step="any" value={water} onChange={update(setWater)} />
            <select value={waterUnit} onChange={update(setWaterUnit)} aria-label="Water volume unit">
              <option value="ml">mL</option><option value="l">L</option><option value="gal">US gal</option>
            </select>
          </div>
        </div>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <button className={styles.calculateBtn} type="submit">Calculate</button>
        {result && (
          <div className={styles.resultContainer} aria-live="polite">
            <div className={styles.resultLabel}>Dilution Results</div>
            <div className={styles.resultValue}>1 : {formatHealthValue(result.waterRatio, 3)}</div>
            <div className={styles.resultRow}><span>Concentrate : water</span><span>1 : {formatHealthValue(result.waterRatio, 3)}</span></div>
            <div className={styles.resultRow}><span>Dilution factor (final : concentrate)</span><span>{formatHealthValue(result.dilutionFactor, 3)}×</span></div>
            <div className={styles.resultRow}><span>Concentrate in final solution</span><span>{formatHealthValue(result.concentrationPercent, 2)}%</span></div>
            <div className={styles.resultRow}><span>Total solution volume</span><span>{formatHealthValue(result.totalLiters, 3)} L</span></div>
          </div>
        )}
      </form>
    </div>
  );
};

export default DilutionRatioCalculator;

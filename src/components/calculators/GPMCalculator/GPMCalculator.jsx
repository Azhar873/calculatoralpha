import CalculatorPageHeading from "../../CalculatorPageHeading";
import { useState } from "react";
import styles from "../ScienceTools/ScienceTools.module.scss";
import { formatHealthValue } from "../HealthTools/healthUtils";

const volumeFactorsToLiters = { gal: 3.785411784, l: 1, m3: 1000 };
const timeFactorsToMinutes = { sec: 1 / 60, min: 1, hr: 60 };

const GPMCalculator = () => {
  const [volume, setVolume] = useState("");
  const [volumeUnit, setVolumeUnit] = useState("gal");
  const [time, setTime] = useState("");
  const [timeUnit, setTimeUnit] = useState("min");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const update = (setter) => (event) => {
    setter(event.target.value);
    setResult(null);
    setError("");
  };

  const calculate = (event) => {
    event.preventDefault();
    const volumeValue = Number(volume);
    const timeValue = Number(time);
    if (
      volume.trim() === "" || time.trim() === "" ||
      !Number.isFinite(volumeValue) || !Number.isFinite(timeValue) ||
      volumeValue <= 0 || timeValue <= 0
    ) {
      setError("Enter positive, valid volume and time values.");
      setResult(null);
      return;
    }
    const litersPerMinute = (volumeValue * volumeFactorsToLiters[volumeUnit]) /
      (timeValue * timeFactorsToMinutes[timeUnit]);
    setError("");
    setResult({
      gpm: litersPerMinute / volumeFactorsToLiters.gal,
      litersPerMinute,
      cubicMetersPerHour: litersPerMinute * 0.06,
    });
  };

  return (
    <div className={styles.container}>
      <form className={styles.calculator} onSubmit={calculate} noValidate>
        <div className={styles.header}>
          <CalculatorPageHeading>GPM Calculator</CalculatorPageHeading>
          <p>Calculate flow rate in US gallons per minute from volume and elapsed time</p>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="gpm-volume">Volume</label>
          <div className={styles.withUnit}>
            <input id="gpm-volume" type="number" min="0" step="any" value={volume} onChange={update(setVolume)} />
            <select value={volumeUnit} onChange={update(setVolumeUnit)} aria-label="Volume unit">
              <option value="gal">US gal</option><option value="l">L</option><option value="m3">m³</option>
            </select>
          </div>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="gpm-time">Time</label>
          <div className={styles.withUnit}>
            <input id="gpm-time" type="number" min="0" step="any" value={time} onChange={update(setTime)} />
            <select value={timeUnit} onChange={update(setTimeUnit)} aria-label="Time unit">
              <option value="sec">seconds</option><option value="min">minutes</option><option value="hr">hours</option>
            </select>
          </div>
        </div>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <button className={styles.calculateBtn} type="submit">Calculate</button>
        {result && (
          <div className={styles.resultContainer} aria-live="polite">
            <div className={styles.resultLabel}>Flow Rate</div>
            <div className={styles.resultValue}>{formatHealthValue(result.gpm, 3)} US gal/min</div>
            <div className={styles.resultRow}><span>Liters per minute</span><span>{formatHealthValue(result.litersPerMinute, 3)} L/min</span></div>
            <div className={styles.resultRow}><span>Cubic meters per hour</span><span>{formatHealthValue(result.cubicMetersPerHour, 4)} m³/h</span></div>
          </div>
        )}
      </form>
    </div>
  );
};

export default GPMCalculator;

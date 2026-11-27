import CalculatorPageHeading from "../../CalculatorPageHeading";
import { useState } from "react";
import styles from "../ScienceTools/ScienceTools.module.scss";
import { formatHealthValue } from "../HealthTools/healthUtils";

const paceRates = { slow: 0.25, average: 0.5, fast: 0.75 };
const intervalFactors = { minutes: 1, hours: 60 };

const ReadingTimeCalculator = () => {
  const [pace, setPace] = useState("average");
  const [pagesPerInterval, setPagesPerInterval] = useState("0.5");
  const [intervalUnit, setIntervalUnit] = useState("minutes");
  const [totalTimeUnit, setTotalTimeUnit] = useState("minutes");
  const [bookLength, setBookLength] = useState("5");
  const [dailyDuration, setDailyDuration] = useState("5");
  const [dailyUnit, setDailyUnit] = useState("minutes");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const update = (setter) => (event) => {
    setter(event.target.value);
    setResult(null);
    setError("");
  };

  const changePace = (event) => {
    const nextPace = event.target.value;
    setPace(nextPace);
    setPagesPerInterval(String(paceRates[nextPace] * intervalFactors[intervalUnit]));
    setResult(null);
    setError("");
  };

  const changeIntervalUnit = (event) => {
    const nextUnit = event.target.value;
    const pagesPerMinute = Number(pagesPerInterval) / intervalFactors[intervalUnit];
    setIntervalUnit(nextUnit);
    if (Number.isFinite(pagesPerMinute)) {
      setPagesPerInterval(String(pagesPerMinute * intervalFactors[nextUnit]));
    }
    setResult(null);
    setError("");
  };

  const calculate = (event) => {
    event.preventDefault();
    const pagesPerUnit = Number(pagesPerInterval);
    const pageCount = Number(bookLength);
    const dailyTime = Number(dailyDuration);
    if (
      [pagesPerInterval, bookLength, dailyDuration].some((value) => value.trim() === "") ||
      ![pagesPerUnit, pageCount, dailyTime].every(Number.isFinite) ||
      pagesPerUnit <= 0 || pageCount <= 0 || dailyTime <= 0
    ) {
      setError("Enter positive, valid reading pace, book length, and daily reading time.");
      setResult(null);
      return;
    }

    const pagesPerMinute = pagesPerUnit / intervalFactors[intervalUnit];
    const totalMinutes = pageCount / pagesPerMinute;
    const dailyMinutes = dailyTime * intervalFactors[dailyUnit];
    setError("");
    setResult({
      totalMinutes,
      totalInSelectedUnit: totalMinutes / intervalFactors[totalTimeUnit],
      days: totalMinutes / dailyMinutes,
      fullDays: Math.ceil(totalMinutes / dailyMinutes),
    });
  };

  return (
    <div className={styles.container}>
      <form className={styles.calculator} onSubmit={calculate} noValidate>
        <div className={styles.header}>
          <CalculatorPageHeading>Reading Time Calculator</CalculatorPageHeading>
          <p>Estimate the time needed to finish a book at your reading pace</p>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="reading-pace">Estimated Reading Time</label>
          <select id="reading-pace" value={pace} onChange={changePace}>
            <option value="slow">Slow</option><option value="average">Average</option><option value="fast">Fast</option>
          </select>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="reading-total-unit">Estimated Total Reading Time Unit</label>
          <select id="reading-total-unit" value={totalTimeUnit} onChange={update(setTotalTimeUnit)}>
            <option value="minutes">Minutes</option><option value="hours">Hours</option>
          </select>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="reading-rate">Pages You Can Read</label>
          <div className={styles.withUnit}>
            <input id="reading-rate" type="number" min="0" step="any" value={pagesPerInterval} onChange={update(setPagesPerInterval)} />
            <select value={intervalUnit} onChange={changeIntervalUnit} aria-label="Reading pace time unit">
              <option value="minutes">pages/min</option><option value="hours">pages/hour</option>
            </select>
          </div>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="reading-book-length">Book's Length (pages)</label>
          <input id="reading-book-length" type="number" min="0" step="any" value={bookLength} onChange={update(setBookLength)} />
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="reading-daily-duration">Daily Reading Duration</label>
          <div className={styles.withUnit}>
            <input id="reading-daily-duration" type="number" min="0" step="any" value={dailyDuration} onChange={update(setDailyDuration)} />
            <select value={dailyUnit} onChange={update(setDailyUnit)} aria-label="Daily reading time unit">
              <option value="minutes">minutes</option><option value="hours">hours</option>
            </select>
          </div>
        </div>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <button className={styles.calculateBtn} type="submit">Calculate</button>
        {result && (
          <div className={styles.resultContainer} aria-live="polite">
            <div className={styles.resultLabel}>Estimated Total Reading Time</div>
            <div className={styles.resultValue}>{formatHealthValue(result.totalInSelectedUnit, 2)} {totalTimeUnit}</div>
            <div className={styles.resultRow}><span>At your daily schedule</span><span>{formatHealthValue(result.days, 2)} days (about {result.fullDays} full days)</span></div>
          </div>
        )}
      </form>
    </div>
  );
};

export default ReadingTimeCalculator;

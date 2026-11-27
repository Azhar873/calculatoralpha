import CalculatorPageHeading from "../../CalculatorPageHeading";
import { useState } from "react";
import styles from "../ScienceTools/ScienceTools.module.scss";
import { formatHealthValue } from "../HealthTools/healthUtils";

const WordsPerMinuteCalculator = () => {
  const [words, setWords] = useState("");
  const [mistakes, setMistakes] = useState("");
  const [minutes, setMinutes] = useState("");
  const [seconds, setSeconds] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const update = (setter) => (event) => {
    setter(event.target.value);
    setResult(null);
    setError("");
  };

  const calculate = (event) => {
    event.preventDefault();
    const wordCount = Number(words);
    const mistakeCount = Number(mistakes || 0);
    const minuteCount = Number(minutes || 0);
    const secondCount = Number(seconds || 0);
    if (
      words.trim() === "" || minutes.trim() === "" && seconds.trim() === "" ||
      ![wordCount, mistakeCount, minuteCount, secondCount].every(Number.isFinite) ||
      !Number.isInteger(wordCount) || !Number.isInteger(mistakeCount) ||
      wordCount <= 0 || mistakeCount < 0 || mistakeCount > wordCount ||
      minuteCount < 0 || secondCount < 0 || secondCount >= 60 ||
      minuteCount * 60 + secondCount <= 0
    ) {
      setError("Enter a positive word count, valid time, and mistakes no greater than the word count.");
      setResult(null);
      return;
    }
    const totalMinutes = (minuteCount * 60 + secondCount) / 60;
    setError("");
    setResult({
      grossWpm: wordCount / totalMinutes,
      netWpm: (wordCount - mistakeCount) / totalMinutes,
      accuracy: ((wordCount - mistakeCount) / wordCount) * 100,
    });
  };

  return (
    <div className={styles.container}>
      <form className={styles.calculator} onSubmit={calculate} noValidate>
        <div className={styles.header}>
          <CalculatorPageHeading>Words Per Minute Calculator</CalculatorPageHeading>
          <p>Calculate typing speed and accuracy from a timed test</p>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="wpm-words">Total Number of Words</label>
          <input id="wpm-words" type="number" min="1" step="1" value={words} onChange={update(setWords)} />
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="wpm-mistakes">Total Number of Mistakes</label>
          <input id="wpm-mistakes" type="number" min="0" step="1" value={mistakes} onChange={update(setMistakes)} />
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="wpm-minutes">Time (minutes)</label>
          <input id="wpm-minutes" type="number" min="0" step="1" value={minutes} onChange={update(setMinutes)} />
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="wpm-seconds">Time (seconds)</label>
          <input id="wpm-seconds" type="number" min="0" max="59" step="1" value={seconds} onChange={update(setSeconds)} />
        </div>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <button className={styles.calculateBtn} type="submit">Calculate</button>
        {result && (
          <div className={styles.resultContainer} aria-live="polite">
            <div className={styles.resultLabel}>Typing Test Results</div>
            <div className={styles.resultValue}>{formatHealthValue(result.netWpm, 1)} net WPM</div>
            <div className={styles.resultRow}><span>Gross speed</span><span>{formatHealthValue(result.grossWpm, 1)} WPM</span></div>
            <div className={styles.resultRow}><span>Accuracy</span><span>{formatHealthValue(result.accuracy, 1)}%</span></div>
          </div>
        )}
      </form>
    </div>
  );
};

export default WordsPerMinuteCalculator;

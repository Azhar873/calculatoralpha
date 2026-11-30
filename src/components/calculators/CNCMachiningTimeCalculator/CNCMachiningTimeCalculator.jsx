import { useState } from 'react';
import CalculatorPageHeading from '../../CalculatorPageHeading';
import styles from './CNCMachiningTimeCalculator.module.scss';

const initialValues = { cutLength: '100', feedPerTooth: '0.1', fluteCount: '4', spindleRpm: '3000', passes: '1' };
const format = (value) => Number(value).toLocaleString(undefined, { maximumFractionDigits: 2 });

const CNCMachiningTimeCalculator = () => {
  const [values, setValues] = useState(initialValues);
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');

  const handleChange = ({ target }) => {
    setValues((current) => ({ ...current, [target.name]: target.value }));
    setResults(null);
    setError('');
  };

  const handleCalculate = (event) => {
    event.preventDefault();
    const cutLength = Number(values.cutLength);
    const feedPerTooth = Number(values.feedPerTooth);
    const fluteCount = Number(values.fluteCount);
    const spindleRpm = Number(values.spindleRpm);
    const passes = Number(values.passes);
    if (![cutLength, feedPerTooth, fluteCount, spindleRpm, passes].every(Number.isFinite)
      || cutLength <= 0 || feedPerTooth <= 0 || spindleRpm <= 0
      || !Number.isInteger(fluteCount) || fluteCount <= 0 || !Number.isInteger(passes) || passes <= 0) {
      setResults(null);
      setError('Enter positive dimensions and speed, plus whole-number flute and pass counts.');
      return;
    }
    const feedRate = feedPerTooth * fluteCount * spindleRpm;
    const totalLength = cutLength * passes;
    const timeMinutes = totalLength / feedRate;
    setResults([
      { label: 'Estimated cutting time', value: `${format(timeMinutes)} minutes` },
      { label: 'Estimated cutting time', value: `${format(timeMinutes * 60)} seconds` },
      { label: 'Feed rate', value: `${format(feedRate)} mm/min` },
      { label: 'Total toolpath distance', value: `${format(totalLength)} mm` },
    ]);
    setError('');
  };

  const reset = () => {
    setValues(initialValues);
    setResults(null);
    setError('');
  };

  return (
    <section className={styles.container}>
      <header className={styles.header}>
        <CalculatorPageHeading>CNC Machining Time Calculator</CalculatorPageHeading>
        <p>Estimate straight-line cutting time from toolpath length and feed parameters.</p>
      </header>
      <form onSubmit={handleCalculate}>
        <div className={styles.fields}>
          <div className={styles.inputGroup}><label htmlFor="cutLength">Total toolpath length (mm)</label><input id="cutLength" name="cutLength" type="number" min="0" step="any" value={values.cutLength} onChange={handleChange} /></div>
          <div className={styles.inputGroup}><label htmlFor="feedPerTooth">Feed per tooth (mm/tooth)</label><input id="feedPerTooth" name="feedPerTooth" type="number" min="0" step="any" value={values.feedPerTooth} onChange={handleChange} /></div>
          <div className={styles.inputGroup}><label htmlFor="fluteCount">Number of flutes</label><input id="fluteCount" name="fluteCount" type="number" min="1" step="1" value={values.fluteCount} onChange={handleChange} /></div>
          <div className={styles.inputGroup}><label htmlFor="spindleRpm">Spindle speed (rpm)</label><input id="spindleRpm" name="spindleRpm" type="number" min="0" step="any" value={values.spindleRpm} onChange={handleChange} /></div>
          <div className={styles.inputGroup}><label htmlFor="passes">Number of passes</label><input id="passes" name="passes" type="number" min="1" step="1" value={values.passes} onChange={handleChange} /></div>
        </div>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <div className={styles.actions}><button className={styles.calculateBtn} type="submit">Calculate</button><button className={styles.resetBtn} type="button" onClick={reset}>Reset</button></div>
      </form>
      {results && <div className={styles.resultContainer} aria-live="polite"><h2>Results</h2><div className={styles.resultGrid}>{results.map((item, index) => <div className={styles.resultItem} key={`${item.label}-${index}`}><p>{item.label}</p><strong>{item.value}</strong></div>)}</div></div>}
      <p className={styles.note}>Toolpath length should include approach and overtravel. Estimate excludes tool changes, rapid moves, acceleration, and setup time.</p>
    </section>
  );
};

export default CNCMachiningTimeCalculator;

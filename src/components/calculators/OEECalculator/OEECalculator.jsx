import { useState } from 'react';
import CalculatorPageHeading from '../../CalculatorPageHeading';
import styles from './OEECalculator.module.scss';

const initialValues = { plannedTime: '480', downtime: '30', cycleTime: '30', totalCount: '800', goodCount: '780' };
const format = (value) => Number(value).toLocaleString(undefined, { maximumFractionDigits: 2 });

const OEECalculator = () => {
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
    const planned = Number(values.plannedTime);
    const downtime = Number(values.downtime);
    const cycleTime = Number(values.cycleTime);
    const total = Number(values.totalCount);
    const good = Number(values.goodCount);
    if (![planned, downtime, cycleTime, total, good].every(Number.isFinite)
      || planned <= 0 || downtime < 0 || downtime >= planned || cycleTime <= 0
      || !Number.isInteger(total) || total <= 0 || !Number.isInteger(good) || good < 0 || good > total) {
      setResults(null);
      setError('Enter valid production times and cycle time. Good parts must be a whole number no greater than total parts.');
      return;
    }
    const operatingSeconds = (planned - downtime) * 60;
    const availability = (planned - downtime) / planned;
    const performance = cycleTime * total / operatingSeconds;
    const quality = good / total;
    setResults([
      { label: 'Overall equipment effectiveness', value: `${format(availability * performance * quality * 100)}%` },
      { label: 'Availability', value: `${format(availability * 100)}%` },
      { label: 'Performance', value: `${format(performance * 100)}%` },
      { label: 'Quality', value: `${format(quality * 100)}%` },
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
        <CalculatorPageHeading>OEE Calculator</CalculatorPageHeading>
        <p>Calculate availability, performance, quality, and overall equipment effectiveness.</p>
      </header>
      <form onSubmit={handleCalculate}>
        <div className={styles.fields}>
          <div className={styles.inputGroup}><label htmlFor="plannedTime">Planned production time (minutes)</label><input id="plannedTime" name="plannedTime" type="number" min="0" step="any" value={values.plannedTime} onChange={handleChange} /></div>
          <div className={styles.inputGroup}><label htmlFor="downtime">Unplanned downtime (minutes)</label><input id="downtime" name="downtime" type="number" min="0" step="any" value={values.downtime} onChange={handleChange} /></div>
          <div className={styles.inputGroup}><label htmlFor="cycleTime">Ideal cycle time (seconds/part)</label><input id="cycleTime" name="cycleTime" type="number" min="0" step="any" value={values.cycleTime} onChange={handleChange} /></div>
          <div className={styles.inputGroup}><label htmlFor="totalCount">Total parts produced</label><input id="totalCount" name="totalCount" type="number" min="1" step="1" value={values.totalCount} onChange={handleChange} /></div>
          <div className={styles.inputGroup}><label htmlFor="goodCount">Good parts produced</label><input id="goodCount" name="goodCount" type="number" min="0" step="1" value={values.goodCount} onChange={handleChange} /></div>
        </div>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <div className={styles.actions}><button className={styles.calculateBtn} type="submit">Calculate</button><button className={styles.resetBtn} type="button" onClick={reset}>Reset</button></div>
      </form>
      {results && <div className={styles.resultContainer} aria-live="polite"><h2>Results</h2><div className={styles.resultGrid}>{results.map((item) => <div className={styles.resultItem} key={item.label}><p>{item.label}</p><strong>{item.value}</strong></div>)}</div></div>}
      <p className={styles.note}>OEE = availability x performance x quality. Performance may exceed 100% when the entered ideal cycle time or production counts are inconsistent.</p>
    </section>
  );
};

export default OEECalculator;

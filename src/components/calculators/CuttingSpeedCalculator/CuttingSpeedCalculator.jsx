import { useState } from 'react';
import CalculatorPageHeading from '../../CalculatorPageHeading';
import styles from './CuttingSpeedCalculator.module.scss';

const initialValues = { diameter: '50', spindleRpm: '1200' };
const format = (value) => Number(value).toLocaleString(undefined, { maximumFractionDigits: 2 });

const CuttingSpeedCalculator = () => {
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
    const diameter = Number(values.diameter);
    const spindleRpm = Number(values.spindleRpm);
    if (!Number.isFinite(diameter) || !Number.isFinite(spindleRpm) || diameter <= 0 || spindleRpm <= 0) {
      setResults(null);
      setError('Enter a cutting diameter and spindle speed greater than zero.');
      return;
    }
    const metresPerMinute = Math.PI * diameter * spindleRpm / 1000;
    setResults([
      { label: 'Cutting speed', value: `${format(metresPerMinute)} m/min` },
      { label: 'Surface speed', value: `${format(metresPerMinute * 3.28084)} ft/min (SFM)` },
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
        <CalculatorPageHeading>Cutting Speed Calculator</CalculatorPageHeading>
        <p>Find cutting speed from the workpiece diameter and spindle speed.</p>
      </header>
      <form onSubmit={handleCalculate}>
        <div className={styles.fields}>
          <div className={styles.inputGroup}><label htmlFor="diameter">Cutting diameter (mm)</label><input id="diameter" name="diameter" type="number" min="0" step="any" value={values.diameter} onChange={handleChange} /></div>
          <div className={styles.inputGroup}><label htmlFor="spindleRpm">Spindle speed (rpm)</label><input id="spindleRpm" name="spindleRpm" type="number" min="0" step="any" value={values.spindleRpm} onChange={handleChange} /></div>
        </div>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <div className={styles.actions}><button className={styles.calculateBtn} type="submit">Calculate</button><button className={styles.resetBtn} type="button" onClick={reset}>Reset</button></div>
      </form>
      {results && <div className={styles.resultContainer} aria-live="polite"><h2>Results</h2><div className={styles.resultGrid}>{results.map((item) => <div className={styles.resultItem} key={item.label}><p>{item.label}</p><strong>{item.value}</strong></div>)}</div></div>}
      <p className={styles.note}>Uses the diameter at the cutting point. The input diameter is in millimetres.</p>
    </section>
  );
};

export default CuttingSpeedCalculator;

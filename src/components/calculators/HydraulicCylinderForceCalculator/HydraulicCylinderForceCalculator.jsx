import { useState } from 'react';
import CalculatorPageHeading from '../../CalculatorPageHeading';
import styles from './HydraulicCylinderForceCalculator.module.scss';

const initialValues = { pressure: '10', bore: '80', rod: '30' };
const format = (value) => Number(value).toLocaleString(undefined, { maximumFractionDigits: 2 });

const HydraulicCylinderForceCalculator = () => {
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
    const pressure = Number(values.pressure);
    const bore = Number(values.bore);
    const rod = Number(values.rod);
    if (![pressure, bore, rod].every(Number.isFinite) || pressure <= 0 || bore <= 0 || rod < 0 || rod >= bore) {
      setResults(null);
      setError('Enter positive pressure and bore values. Rod diameter must be zero or smaller than the bore.');
      return;
    }
    const pressurePa = pressure * 1000000;
    const boreArea = Math.PI * (bore / 1000) ** 2 / 4;
    const rodArea = Math.PI * (rod / 1000) ** 2 / 4;
    const extensionForce = pressurePa * boreArea;
    const retractionForce = pressurePa * (boreArea - rodArea);
    setResults([
      { label: 'Extension force', value: `${format(extensionForce / 1000)} kN` },
      { label: 'Retraction force', value: `${format(retractionForce / 1000)} kN` },
      { label: 'Extension force', value: `${format(extensionForce / 9806.65)} tonne-force` },
      { label: 'Retraction force', value: `${format(retractionForce / 9806.65)} tonne-force` },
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
        <CalculatorPageHeading>Hydraulic Cylinder Force Calculator</CalculatorPageHeading>
        <p>Calculate extension and retraction force from pressure and cylinder dimensions.</p>
      </header>
      <form onSubmit={handleCalculate}>
        <div className={styles.fields}>
          <div className={styles.inputGroup}><label htmlFor="pressure">Hydraulic pressure (MPa)</label><input id="pressure" name="pressure" type="number" min="0" step="any" value={values.pressure} onChange={handleChange} /></div>
          <div className={styles.inputGroup}><label htmlFor="bore">Cylinder bore diameter (mm)</label><input id="bore" name="bore" type="number" min="0" step="any" value={values.bore} onChange={handleChange} /></div>
          <div className={styles.inputGroup}><label htmlFor="rod">Rod diameter (mm)</label><input id="rod" name="rod" type="number" min="0" step="any" value={values.rod} onChange={handleChange} /></div>
        </div>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <div className={styles.actions}><button className={styles.calculateBtn} type="submit">Calculate</button><button className={styles.resetBtn} type="button" onClick={reset}>Reset</button></div>
      </form>
      {results && <div className={styles.resultContainer} aria-live="polite"><h2>Results</h2><div className={styles.resultGrid}>{results.map((item, index) => <div className={styles.resultItem} key={`${item.label}-${index}`}><p>{item.label}</p><strong>{item.value}</strong></div>)}</div></div>}
      <p className={styles.note}>Assumes uniform pressure across the piston area. Actual force is reduced by friction and pressure losses.</p>
    </section>
  );
};

export default HydraulicCylinderForceCalculator;

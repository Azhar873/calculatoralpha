import { useState } from 'react';
import CalculatorPageHeading from '../../CalculatorPageHeading';
import styles from './PlateWeightCalculator.module.scss';

const initialValues = { length: '1000', width: '500', thickness: '10', density: '7850' };
const materials = [
  { value: '7850', label: 'Carbon steel' },
  { value: '8000', label: 'Stainless steel' },
  { value: '2700', label: 'Aluminum' },
  { value: '8960', label: 'Copper' },
];
const format = (value) => Number(value).toLocaleString(undefined, { maximumFractionDigits: 2 });

const PlateWeightCalculator = () => {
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
    const length = Number(values.length);
    const width = Number(values.width);
    const thickness = Number(values.thickness);
    const density = Number(values.density);
    if (![length, width, thickness, density].every(Number.isFinite)
      || length <= 0 || width <= 0 || thickness <= 0 || density <= 0) {
      setResults(null);
      setError('Enter positive plate dimensions and select a valid material.');
      return;
    }
    const volume = length * width * thickness / 1000000000;
    const weight = volume * density;
    setResults([
      { label: 'Estimated plate weight', value: `${format(weight)} kg` },
      { label: 'Estimated plate weight', value: `${format(weight / 1000)} metric tonnes` },
      { label: 'Plate volume', value: `${format(volume)} m3` },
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
        <CalculatorPageHeading>Plate Weight Calculator</CalculatorPageHeading>
        <p>Estimate a rectangular plate's weight from its dimensions and material.</p>
      </header>
      <form onSubmit={handleCalculate}>
        <div className={styles.fields}>
          <div className={styles.inputGroup}><label htmlFor="length">Length (mm)</label><input id="length" name="length" type="number" min="0" step="any" value={values.length} onChange={handleChange} /></div>
          <div className={styles.inputGroup}><label htmlFor="width">Width (mm)</label><input id="width" name="width" type="number" min="0" step="any" value={values.width} onChange={handleChange} /></div>
          <div className={styles.inputGroup}><label htmlFor="thickness">Thickness (mm)</label><input id="thickness" name="thickness" type="number" min="0" step="any" value={values.thickness} onChange={handleChange} /></div>
          <div className={styles.inputGroup}><label htmlFor="density">Material density</label><select id="density" name="density" value={values.density} onChange={handleChange}>{materials.map((material) => <option key={material.value} value={material.value}>{material.label} ({material.value} kg/m3)</option>)}</select></div>
        </div>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <div className={styles.actions}><button className={styles.calculateBtn} type="submit">Calculate</button><button className={styles.resetBtn} type="button" onClick={reset}>Reset</button></div>
      </form>
      {results && <div className={styles.resultContainer} aria-live="polite"><h2>Results</h2><div className={styles.resultGrid}>{results.map((item, index) => <div className={styles.resultItem} key={`${item.label}-${index}`}><p>{item.label}</p><strong>{item.value}</strong></div>)}</div></div>}
      <p className={styles.note}>Assumes a solid, uniform rectangular plate. Cutouts, coatings, and manufacturing tolerances are not included.</p>
    </section>
  );
};

export default PlateWeightCalculator;

import { useState } from 'react';
import CalculatorPageHeading from '../../CalculatorPageHeading';
import styles from './SteelWeightCalculator.module.scss';

const initialValues = { shape: 'flat-bar', length: '1', diameter: '25', side: '25', width: '50', thickness: '6', outerDiameter: '50', wallThickness: '3', acrossFlats: '25' };
const format = (value) => Number(value).toLocaleString(undefined, { maximumFractionDigits: 2 });

const SteelWeightCalculator = () => {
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
    let area = 0;
    let dimensions = [];
    if (values.shape === 'round-bar') {
      const diameter = Number(values.diameter);
      dimensions = [diameter];
      area = Math.PI * diameter ** 2 / 4;
    } else if (values.shape === 'square-bar') {
      const side = Number(values.side);
      dimensions = [side];
      area = side ** 2;
    } else if (values.shape === 'hex-bar') {
      const acrossFlats = Number(values.acrossFlats);
      dimensions = [acrossFlats];
      area = Math.sqrt(3) / 2 * acrossFlats ** 2;
    } else if (values.shape === 'round-tube') {
      const outerDiameter = Number(values.outerDiameter);
      const wallThickness = Number(values.wallThickness);
      dimensions = [outerDiameter, wallThickness];
      if (wallThickness * 2 >= outerDiameter) {
        setResults(null);
        setError('Wall thickness must be less than half the outside diameter.');
        return;
      }
      area = Math.PI / 4 * (outerDiameter ** 2 - (outerDiameter - 2 * wallThickness) ** 2);
    } else {
      const width = Number(values.width);
      const thickness = Number(values.thickness);
      dimensions = [width, thickness];
      area = width * thickness;
    }

    if (![length, area, ...dimensions].every(Number.isFinite)
      || length <= 0 || area <= 0 || dimensions.some((dimension) => dimension <= 0)) {
      setResults(null);
      setError('Enter positive stock dimensions and length.');
      return;
    }
    const weightPerMetre = area * 7850 / 1000000;
    setResults([
      { label: 'Estimated steel weight', value: `${format(weightPerMetre * length)} kg` },
      { label: 'Weight per metre', value: `${format(weightPerMetre)} kg/m` },
      { label: 'Cross-sectional area', value: `${format(area)} mm2` },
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
        <CalculatorPageHeading>Steel Weight Calculator</CalculatorPageHeading>
        <p>Estimate the weight of common steel plate, bar, and tube sections.</p>
      </header>
      <form onSubmit={handleCalculate}>
        <div className={styles.fields}>
          <div className={styles.inputGroup}><label htmlFor="shape">Steel section</label><select id="shape" name="shape" value={values.shape} onChange={handleChange}><option value="flat-bar">Flat bar</option><option value="round-bar">Round bar</option><option value="square-bar">Square bar</option><option value="hex-bar">Hex bar</option><option value="round-tube">Round tube / pipe</option><option value="plate">Plate</option></select></div>
          <div className={styles.inputGroup}><label htmlFor="length">Stock length (m)</label><input id="length" name="length" type="number" min="0" step="any" value={values.length} onChange={handleChange} /></div>
          {values.shape === 'round-bar' && <div className={styles.inputGroup}><label htmlFor="diameter">Diameter (mm)</label><input id="diameter" name="diameter" type="number" min="0" step="any" value={values.diameter} onChange={handleChange} /></div>}
          {values.shape === 'square-bar' && <div className={styles.inputGroup}><label htmlFor="side">Side length (mm)</label><input id="side" name="side" type="number" min="0" step="any" value={values.side} onChange={handleChange} /></div>}
          {values.shape === 'hex-bar' && <div className={styles.inputGroup}><label htmlFor="acrossFlats">Across flats (mm)</label><input id="acrossFlats" name="acrossFlats" type="number" min="0" step="any" value={values.acrossFlats} onChange={handleChange} /></div>}
          {['flat-bar', 'plate'].includes(values.shape) && <><div className={styles.inputGroup}><label htmlFor="width">{values.shape === 'plate' ? 'Width' : 'Flat width'} (mm)</label><input id="width" name="width" type="number" min="0" step="any" value={values.width} onChange={handleChange} /></div><div className={styles.inputGroup}><label htmlFor="thickness">Thickness (mm)</label><input id="thickness" name="thickness" type="number" min="0" step="any" value={values.thickness} onChange={handleChange} /></div></>}
          {values.shape === 'round-tube' && <><div className={styles.inputGroup}><label htmlFor="outerDiameter">Outside diameter (mm)</label><input id="outerDiameter" name="outerDiameter" type="number" min="0" step="any" value={values.outerDiameter} onChange={handleChange} /></div><div className={styles.inputGroup}><label htmlFor="wallThickness">Wall thickness (mm)</label><input id="wallThickness" name="wallThickness" type="number" min="0" step="any" value={values.wallThickness} onChange={handleChange} /></div></>}
        </div>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <div className={styles.actions}><button className={styles.calculateBtn} type="submit">Calculate</button><button className={styles.resetBtn} type="button" onClick={reset}>Reset</button></div>
      </form>
      {results && <div className={styles.resultContainer} aria-live="polite"><h2>Results</h2><div className={styles.resultGrid}>{results.map((item) => <div className={styles.resultItem} key={item.label}><p>{item.label}</p><strong>{item.value}</strong></div>)}</div></div>}
      <p className={styles.note}>Uses nominal dimensions and steel density of 7850 kg/m3. Hex-bar dimensions are measured across flats.</p>
    </section>
  );
};

export default SteelWeightCalculator;

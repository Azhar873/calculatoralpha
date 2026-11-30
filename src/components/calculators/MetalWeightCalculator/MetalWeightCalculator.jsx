import { useState } from 'react';
import CalculatorPageHeading from '../../CalculatorPageHeading';
import styles from './MetalWeightCalculator.module.scss';

const initialValues = { shape: 'round-bar', material: '7850', length: '1', diameter: '25', side: '25', width: '50', height: '25', thickness: '6', outerDiameter: '50', wallThickness: '3' };
const materials = [
  { value: '7850', label: 'Carbon steel' },
  { value: '8000', label: 'Stainless steel' },
  { value: '2700', label: 'Aluminum' },
  { value: '8960', label: 'Copper' },
  { value: '8500', label: 'Brass' },
];
const format = (value) => Number(value).toLocaleString(undefined, { maximumFractionDigits: 2 });

const MetalWeightCalculator = () => {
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
    const density = Number(values.material);
    let area = 0;
    if (values.shape === 'round-bar') {
      const diameter = Number(values.diameter);
      area = Math.PI * diameter ** 2 / 4;
    } else if (values.shape === 'square-bar') {
      const side = Number(values.side);
      area = side ** 2;
    } else if (values.shape === 'rectangular-bar') {
      area = Number(values.width) * Number(values.height);
    } else if (values.shape === 'plate') {
      area = Number(values.width) * Number(values.thickness);
    } else if (values.shape === 'round-tube') {
      const outerDiameter = Number(values.outerDiameter);
      const wallThickness = Number(values.wallThickness);
      if (wallThickness * 2 >= outerDiameter) {
        setResults(null);
        setError('Wall thickness must be less than half the outside diameter.');
        return;
      }
      area = Math.PI / 4 * (outerDiameter ** 2 - (outerDiameter - 2 * wallThickness) ** 2);
    }

    const dimensions = values.shape === 'round-bar'
      ? [Number(values.diameter)]
      : values.shape === 'square-bar'
        ? [Number(values.side)]
        : values.shape === 'rectangular-bar'
          ? [Number(values.width), Number(values.height)]
          : values.shape === 'plate'
            ? [Number(values.width), Number(values.thickness)]
            : [Number(values.outerDiameter), Number(values.wallThickness)];
    if (![length, density, area, ...dimensions].every(Number.isFinite)
      || length <= 0 || density <= 0 || area <= 0 || dimensions.some((dimension) => dimension <= 0)) {
      setResults(null);
      setError('Enter positive dimensions, stock length, and material density.');
      return;
    }

    const weightPerMetre = area * density / 1000000;
    setResults([
      { label: 'Estimated stock weight', value: `${format(weightPerMetre * length)} kg` },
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
        <CalculatorPageHeading>Metal Weight Calculator</CalculatorPageHeading>
        <p>Estimate the weight of common solid and hollow metal stock shapes.</p>
      </header>
      <form onSubmit={handleCalculate}>
        <div className={styles.fields}>
          <div className={styles.inputGroup}><label htmlFor="shape">Stock shape</label><select id="shape" name="shape" value={values.shape} onChange={handleChange}><option value="round-bar">Round bar</option><option value="square-bar">Square bar</option><option value="rectangular-bar">Rectangular bar</option><option value="round-tube">Round tube / pipe</option><option value="plate">Plate / flat section</option></select></div>
          <div className={styles.inputGroup}><label htmlFor="material">Material</label><select id="material" name="material" value={values.material} onChange={handleChange}>{materials.map((material) => <option key={material.value} value={material.value}>{material.label} ({material.value} kg/m3)</option>)}</select></div>
          <div className={styles.inputGroup}><label htmlFor="length">Stock length (m)</label><input id="length" name="length" type="number" min="0" step="any" value={values.length} onChange={handleChange} /></div>
          {values.shape === 'round-bar' && <div className={styles.inputGroup}><label htmlFor="diameter">Diameter (mm)</label><input id="diameter" name="diameter" type="number" min="0" step="any" value={values.diameter} onChange={handleChange} /></div>}
          {values.shape === 'square-bar' && <div className={styles.inputGroup}><label htmlFor="side">Side length (mm)</label><input id="side" name="side" type="number" min="0" step="any" value={values.side} onChange={handleChange} /></div>}
          {values.shape === 'rectangular-bar' && <><div className={styles.inputGroup}><label htmlFor="width">Width (mm)</label><input id="width" name="width" type="number" min="0" step="any" value={values.width} onChange={handleChange} /></div><div className={styles.inputGroup}><label htmlFor="height">Height (mm)</label><input id="height" name="height" type="number" min="0" step="any" value={values.height} onChange={handleChange} /></div></>}
          {values.shape === 'plate' && <><div className={styles.inputGroup}><label htmlFor="width">Width (mm)</label><input id="width" name="width" type="number" min="0" step="any" value={values.width} onChange={handleChange} /></div><div className={styles.inputGroup}><label htmlFor="thickness">Thickness (mm)</label><input id="thickness" name="thickness" type="number" min="0" step="any" value={values.thickness} onChange={handleChange} /></div></>}
          {values.shape === 'round-tube' && <><div className={styles.inputGroup}><label htmlFor="outerDiameter">Outside diameter (mm)</label><input id="outerDiameter" name="outerDiameter" type="number" min="0" step="any" value={values.outerDiameter} onChange={handleChange} /></div><div className={styles.inputGroup}><label htmlFor="wallThickness">Wall thickness (mm)</label><input id="wallThickness" name="wallThickness" type="number" min="0" step="any" value={values.wallThickness} onChange={handleChange} /></div></>}
        </div>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <div className={styles.actions}><button className={styles.calculateBtn} type="submit">Calculate</button><button className={styles.resetBtn} type="button" onClick={reset}>Reset</button></div>
      </form>
      {results && <div className={styles.resultContainer} aria-live="polite"><h2>Results</h2><div className={styles.resultGrid}>{results.map((item) => <div className={styles.resultItem} key={item.label}><p>{item.label}</p><strong>{item.value}</strong></div>)}</div></div>}
      <p className={styles.note}>Uses nominal dimensions and material density. Tube weight is based on a circular annulus; corners, tolerances, and coatings are ignored.</p>
    </section>
  );
};

export default MetalWeightCalculator;

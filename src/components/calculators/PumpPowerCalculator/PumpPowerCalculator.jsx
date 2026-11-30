import { useState } from 'react';
import CalculatorPageHeading from '../../CalculatorPageHeading';
import styles from './PumpPowerCalculator.module.scss';

const initialValues = { flowRate: '100', head: '20', efficiency: '70', density: '1000' };
const format = (value) => Number(value).toLocaleString(undefined, { maximumFractionDigits: 2 });

const PumpPowerCalculator = () => {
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
    const flowRate = Number(values.flowRate);
    const head = Number(values.head);
    const efficiency = Number(values.efficiency);
    const density = Number(values.density);
    if (![flowRate, head, efficiency, density].every(Number.isFinite)
      || flowRate <= 0 || head <= 0 || efficiency <= 0 || efficiency > 100 || density <= 0) {
      setResults(null);
      setError('Enter positive flow, head, and density values, with efficiency greater than 0% and no more than 100%.');
      return;
    }
    const hydraulicPowerKw = density * 9.80665 * (flowRate / 60000) * head / 1000;
    const inputPowerKw = hydraulicPowerKw / (efficiency / 100);
    setResults([
      { label: 'Required input power', value: `${format(inputPowerKw)} kW` },
      { label: 'Required input power', value: `${format(inputPowerKw / 0.745699872)} hp` },
      { label: 'Hydraulic power', value: `${format(hydraulicPowerKw)} kW` },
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
        <CalculatorPageHeading>Pump Power Calculator</CalculatorPageHeading>
        <p>Estimate the power needed to move a fluid at a given flow and head.</p>
      </header>
      <form onSubmit={handleCalculate}>
        <div className={styles.fields}>
          <div className={styles.inputGroup}><label htmlFor="flowRate">Flow rate (L/min)</label><input id="flowRate" name="flowRate" type="number" min="0" step="any" value={values.flowRate} onChange={handleChange} /></div>
          <div className={styles.inputGroup}><label htmlFor="head">Total dynamic head (m)</label><input id="head" name="head" type="number" min="0" step="any" value={values.head} onChange={handleChange} /></div>
          <div className={styles.inputGroup}><label htmlFor="efficiency">Pump efficiency (%)</label><input id="efficiency" name="efficiency" type="number" min="0" max="100" step="any" value={values.efficiency} onChange={handleChange} /></div>
          <div className={styles.inputGroup}><label htmlFor="density">Fluid density (kg/m3)</label><input id="density" name="density" type="number" min="0" step="any" value={values.density} onChange={handleChange} /></div>
        </div>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <div className={styles.actions}><button className={styles.calculateBtn} type="submit">Calculate</button><button className={styles.resetBtn} type="button" onClick={reset}>Reset</button></div>
      </form>
      {results && <div className={styles.resultContainer} aria-live="polite"><h2>Results</h2><div className={styles.resultGrid}>{results.map((item, index) => <div className={styles.resultItem} key={`${item.label}-${index}`}><p>{item.label}</p><strong>{item.value}</strong></div>)}</div></div>}
      <p className={styles.note}>Uses P = density x gravity x flow x head / efficiency. Water density is approximately 1000 kg/m3.</p>
    </section>
  );
};

export default PumpPowerCalculator;

import { useState } from 'react';
import CalculatorPageHeading from '../../CalculatorPageHeading';
import styles from './GearRatioCalculator.module.scss';

const initialValues = { driverTeeth: '20', drivenTeeth: '60', inputRpm: '1800', inputTorque: '10', efficiency: '95' };
const format = (value) => Number(value).toLocaleString(undefined, { maximumFractionDigits: 2 });

const GearRatioCalculator = () => {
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
    const driverTeeth = Number(values.driverTeeth);
    const drivenTeeth = Number(values.drivenTeeth);
    const inputRpm = Number(values.inputRpm);
    const inputTorque = Number(values.inputTorque);
    const efficiency = Number(values.efficiency);
    if (![driverTeeth, drivenTeeth, inputRpm, inputTorque, efficiency].every(Number.isFinite)
      || !Number.isInteger(driverTeeth) || !Number.isInteger(drivenTeeth)
      || driverTeeth <= 0 || drivenTeeth <= 0 || inputRpm <= 0 || inputTorque < 0
      || efficiency <= 0 || efficiency > 100) {
      setResults(null);
      setError('Enter whole-number tooth counts, positive speed, non-negative torque, and efficiency greater than 0% and no more than 100%.');
      return;
    }

    const ratio = drivenTeeth / driverTeeth;
    setResults([
      { label: 'Gear ratio', value: `${format(ratio)}:1` },
      { label: 'Output speed', value: `${format(inputRpm / ratio)} rpm` },
      { label: 'Estimated output torque', value: `${format(inputTorque * ratio * efficiency / 100)} N-m` },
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
        <CalculatorPageHeading>Gear Ratio Calculator</CalculatorPageHeading>
        <p>Calculate a gear pair's ratio, output speed, and estimated output torque.</p>
      </header>
      <form onSubmit={handleCalculate}>
        <div className={styles.fields}>
          <div className={styles.inputGroup}><label htmlFor="driverTeeth">Driving gear teeth</label><input id="driverTeeth" name="driverTeeth" type="number" min="1" step="1" value={values.driverTeeth} onChange={handleChange} /></div>
          <div className={styles.inputGroup}><label htmlFor="drivenTeeth">Driven gear teeth</label><input id="drivenTeeth" name="drivenTeeth" type="number" min="1" step="1" value={values.drivenTeeth} onChange={handleChange} /></div>
          <div className={styles.inputGroup}><label htmlFor="inputRpm">Input speed (rpm)</label><input id="inputRpm" name="inputRpm" type="number" min="0" step="any" value={values.inputRpm} onChange={handleChange} /></div>
          <div className={styles.inputGroup}><label htmlFor="inputTorque">Input torque (N-m)</label><input id="inputTorque" name="inputTorque" type="number" min="0" step="any" value={values.inputTorque} onChange={handleChange} /></div>
          <div className={styles.inputGroup}><label htmlFor="efficiency">Gear efficiency (%)</label><input id="efficiency" name="efficiency" type="number" min="0" max="100" step="any" value={values.efficiency} onChange={handleChange} /></div>
        </div>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <div className={styles.actions}><button className={styles.calculateBtn} type="submit">Calculate</button><button className={styles.resetBtn} type="button" onClick={reset}>Reset</button></div>
      </form>
      {results && <div className={styles.resultContainer} aria-live="polite"><h2>Results</h2><div className={styles.resultGrid}>{results.map((item) => <div className={styles.resultItem} key={item.label}><p>{item.label}</p><strong>{item.value}</strong></div>)}</div></div>}
      <p className={styles.note}>Assumes a simple gear pair. Output torque includes efficiency; real systems can have additional losses.</p>
    </section>
  );
};

export default GearRatioCalculator;

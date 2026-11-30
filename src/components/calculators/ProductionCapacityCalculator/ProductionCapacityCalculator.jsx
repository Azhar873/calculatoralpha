import { useState } from 'react';
import CalculatorPageHeading from '../../CalculatorPageHeading';
import styles from './ProductionCapacityCalculator.module.scss';

const initialValues = { shiftHours: '8', shifts: '1', daysPerMonth: '22', cycleTime: '30', efficiency: '85' };
const format = (value) => Number(value).toLocaleString(undefined, { maximumFractionDigits: 2 });

const ProductionCapacityCalculator = () => {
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
    const shiftHours = Number(values.shiftHours);
    const shifts = Number(values.shifts);
    const days = Number(values.daysPerMonth);
    const cycleTime = Number(values.cycleTime);
    const efficiency = Number(values.efficiency);
    if (![shiftHours, shifts, days, cycleTime, efficiency].every(Number.isFinite)
      || shiftHours <= 0 || !Number.isInteger(shifts) || shifts <= 0
      || days <= 0 || cycleTime <= 0 || efficiency <= 0 || efficiency > 100) {
      setResults(null);
      setError('Enter positive hours, days, cycle time, and shifts, with utilization greater than 0% and no more than 100%.');
      return;
    }
    const unitsPerDay = shiftHours * shifts * 3600 / cycleTime * efficiency / 100;
    setResults([
      { label: 'Estimated daily capacity', value: `${format(unitsPerDay)} units/day` },
      { label: 'Estimated monthly capacity', value: `${format(unitsPerDay * days)} units/month` },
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
        <CalculatorPageHeading>Production Capacity Calculator</CalculatorPageHeading>
        <p>Estimate production output from cycle time, shifts, operating days, and utilization.</p>
      </header>
      <form onSubmit={handleCalculate}>
        <div className={styles.fields}>
          <div className={styles.inputGroup}><label htmlFor="shiftHours">Hours per shift</label><input id="shiftHours" name="shiftHours" type="number" min="0" step="any" value={values.shiftHours} onChange={handleChange} /></div>
          <div className={styles.inputGroup}><label htmlFor="shifts">Shifts per day</label><input id="shifts" name="shifts" type="number" min="1" step="1" value={values.shifts} onChange={handleChange} /></div>
          <div className={styles.inputGroup}><label htmlFor="daysPerMonth">Operating days per month</label><input id="daysPerMonth" name="daysPerMonth" type="number" min="0" step="any" value={values.daysPerMonth} onChange={handleChange} /></div>
          <div className={styles.inputGroup}><label htmlFor="cycleTime">Cycle time per unit (seconds)</label><input id="cycleTime" name="cycleTime" type="number" min="0" step="any" value={values.cycleTime} onChange={handleChange} /></div>
          <div className={styles.inputGroup}><label htmlFor="efficiency">Effective utilization (%)</label><input id="efficiency" name="efficiency" type="number" min="0" max="100" step="any" value={values.efficiency} onChange={handleChange} /></div>
        </div>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <div className={styles.actions}><button className={styles.calculateBtn} type="submit">Calculate</button><button className={styles.resetBtn} type="button" onClick={reset}>Reset</button></div>
      </form>
      {results && <div className={styles.resultContainer} aria-live="polite"><h2>Results</h2><div className={styles.resultGrid}>{results.map((item) => <div className={styles.resultItem} key={item.label}><p>{item.label}</p><strong>{item.value}</strong></div>)}</div></div>}
      <p className={styles.note}>Capacity assumes the entered cycle time continues throughout productive time. Utilization is applied as a production-time factor.</p>
    </section>
  );
};

export default ProductionCapacityCalculator;

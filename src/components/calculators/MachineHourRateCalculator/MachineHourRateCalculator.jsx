import { useState } from 'react';
import CalculatorPageHeading from '../../CalculatorPageHeading';
import styles from './MachineHourRateCalculator.module.scss';

const initialValues = { purchaseCost: '100000', salvageValue: '10000', lifeYears: '10', annualHours: '2000', operatingCost: '5', laborCost: '0' };
const format = (value) => Number(value).toLocaleString(undefined, { maximumFractionDigits: 2 });

const MachineHourRateCalculator = () => {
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
    const purchase = Number(values.purchaseCost);
    const salvage = Number(values.salvageValue);
    const years = Number(values.lifeYears);
    const annualHours = Number(values.annualHours);
    const operating = Number(values.operatingCost);
    const labor = Number(values.laborCost);
    if (![purchase, salvage, years, annualHours, operating, labor].every(Number.isFinite)
      || purchase < 0 || salvage < 0 || salvage > purchase || years <= 0 || annualHours <= 0
      || operating < 0 || labor < 0) {
      setResults(null);
      setError('Enter valid non-negative costs, salvage value no greater than purchase cost, and positive life and working hours.');
      return;
    }
    const depreciationPerHour = (purchase - salvage) / (years * annualHours);
    setResults([
      { label: 'Total machine hour rate', value: `${format(depreciationPerHour + operating + labor)} currency/hour` },
      { label: 'Depreciation per hour', value: `${format(depreciationPerHour)} currency/hour` },
      { label: 'Operating and labor costs', value: `${format(operating + labor)} currency/hour` },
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
        <CalculatorPageHeading>Machine Hour Rate Calculator</CalculatorPageHeading>
        <p>Estimate machine cost per productive hour using depreciation and hourly costs.</p>
      </header>
      <form onSubmit={handleCalculate}>
        <div className={styles.fields}>
          <div className={styles.inputGroup}><label htmlFor="purchaseCost">Machine purchase cost</label><input id="purchaseCost" name="purchaseCost" type="number" min="0" step="any" value={values.purchaseCost} onChange={handleChange} /></div>
          <div className={styles.inputGroup}><label htmlFor="salvageValue">Estimated salvage value</label><input id="salvageValue" name="salvageValue" type="number" min="0" step="any" value={values.salvageValue} onChange={handleChange} /></div>
          <div className={styles.inputGroup}><label htmlFor="lifeYears">Useful life (years)</label><input id="lifeYears" name="lifeYears" type="number" min="0" step="any" value={values.lifeYears} onChange={handleChange} /></div>
          <div className={styles.inputGroup}><label htmlFor="annualHours">Productive hours per year</label><input id="annualHours" name="annualHours" type="number" min="0" step="any" value={values.annualHours} onChange={handleChange} /></div>
          <div className={styles.inputGroup}><label htmlFor="operatingCost">Other operating cost (currency/hour)</label><input id="operatingCost" name="operatingCost" type="number" min="0" step="any" value={values.operatingCost} onChange={handleChange} /></div>
          <div className={styles.inputGroup}><label htmlFor="laborCost">Labor cost (currency/hour)</label><input id="laborCost" name="laborCost" type="number" min="0" step="any" value={values.laborCost} onChange={handleChange} /></div>
        </div>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <div className={styles.actions}><button className={styles.calculateBtn} type="submit">Calculate</button><button className={styles.resetBtn} type="button" onClick={reset}>Reset</button></div>
      </form>
      {results && <div className={styles.resultContainer} aria-live="polite"><h2>Results</h2><div className={styles.resultGrid}>{results.map((item) => <div className={styles.resultItem} key={item.label}><p>{item.label}</p><strong>{item.value}</strong></div>)}</div></div>}
      <p className={styles.note}>Enter all money amounts in the same currency. Uses straight-line depreciation; financing, taxes, and residual-value changes are not included.</p>
    </section>
  );
};

export default MachineHourRateCalculator;

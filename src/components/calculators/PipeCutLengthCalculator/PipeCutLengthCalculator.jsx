import { useState } from "react";
import CalculatorPageHeading from "../../CalculatorPageHeading";
import styles from "./PipeCutLengthCalculator.module.scss";

const initialValues = { assemblyLength: "1200", leftTakeout: "50", rightTakeout: "50", kerf: "3", quantity: "4" };
const format = (value) => Number(value).toLocaleString(undefined, { maximumFractionDigits: 2 });

const PipeCutLengthCalculator = () => {
  const [values, setValues] = useState(initialValues);
  const [results, setResults] = useState(null);
  const [error, setError] = useState("");

  const handleChange = ({ target }) => {
    setValues((current) => ({ ...current, [target.name]: target.value }));
    setResults(null);
    setError("");
  };

  const calculate = (event) => {
    event.preventDefault();
    const assemblyLength = Number(values.assemblyLength);
    const leftTakeout = Number(values.leftTakeout);
    const rightTakeout = Number(values.rightTakeout);
    const kerf = Number(values.kerf);
    const quantity = Number(values.quantity);
    const cutLength = assemblyLength - leftTakeout - rightTakeout;
    if (![assemblyLength, leftTakeout, rightTakeout, kerf, quantity].every(Number.isFinite)
      || assemblyLength <= 0 || leftTakeout < 0 || rightTakeout < 0 || kerf < 0
      || !Number.isInteger(quantity) || quantity <= 0 || cutLength <= 0) {
      setError("Enter a positive assembly length and quantity; takeouts and kerf cannot be negative, and the resulting cut length must be positive.");
      setResults(null);
      return;
    }

    setResults([
      { label: "Cut length per piece", value: `${format(cutLength)} mm` },
      { label: "Net pipe for all pieces", value: `${format(cutLength * quantity)} mm` },
      { label: "Stock allowance including kerf", value: `${format((cutLength + kerf) * quantity)} mm` },
      { label: "Stock allowance", value: `${format(((cutLength + kerf) * quantity) / 1000)} m` },
    ]);
  };

  const reset = () => {
    setValues(initialValues);
    setResults(null);
    setError("");
  };

  return (
    <section className={styles.container}>
      <header className={styles.header}>
        <CalculatorPageHeading>Pipe Cut Length Calculator</CalculatorPageHeading>
        <p>Find the pipe blank length from assembly dimensions and fitting takeouts.</p>
      </header>
      <form onSubmit={calculate} noValidate>
        <div className={styles.fields}>
          <div className={styles.inputGroup}><label htmlFor="cut-assembly">Finished face-to-face length (mm)</label><input id="cut-assembly" name="assemblyLength" type="number" min="0" step="any" value={values.assemblyLength} onChange={handleChange} /></div>
          <div className={styles.inputGroup}><label htmlFor="cut-left-takeout">First fitting takeout (mm)</label><input id="cut-left-takeout" name="leftTakeout" type="number" min="0" step="any" value={values.leftTakeout} onChange={handleChange} /></div>
          <div className={styles.inputGroup}><label htmlFor="cut-right-takeout">Second fitting takeout (mm)</label><input id="cut-right-takeout" name="rightTakeout" type="number" min="0" step="any" value={values.rightTakeout} onChange={handleChange} /></div>
          <div className={styles.inputGroup}><label htmlFor="cut-kerf">Saw kerf per cut (mm)</label><input id="cut-kerf" name="kerf" type="number" min="0" step="any" value={values.kerf} onChange={handleChange} /></div>
          <div className={styles.inputGroup}><label htmlFor="cut-quantity">Number of pieces</label><input id="cut-quantity" name="quantity" type="number" min="1" step="1" value={values.quantity} onChange={handleChange} /></div>
        </div>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <div className={styles.actions}><button className={styles.calculateBtn} type="submit">Calculate cut length</button><button className={styles.resetBtn} type="button" onClick={reset}>Reset</button></div>
      </form>
      {results && <div className={styles.resultContainer} aria-live="polite"><h2>Results</h2><div className={styles.resultGrid}>{results.map((item) => <div className={styles.resultItem} key={item.label}><p>{item.label}</p><strong>{item.value}</strong></div>)}</div></div>}
      <p className={styles.note}>Cut length = finished face-to-face length minus both fitting takeouts. Stock allowance adds one saw kerf per piece and excludes end-preparation allowances.</p>
    </section>
  );
};

export default PipeCutLengthCalculator;

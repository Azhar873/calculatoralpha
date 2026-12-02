import { useState } from "react";
import CalculatorPageHeading from "../../CalculatorPageHeading";
import styles from "./PipeFittingWeightCalculator.module.scss";

const initialValues = { diameter: "100", thickness: "5", developedLength: "250", density: "7850", quantity: "4" };
const format = (value) => Number(value).toLocaleString(undefined, { maximumFractionDigits: 3 });

const PipeFittingWeightCalculator = () => {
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
    const diameter = Number(values.diameter);
    const thickness = Number(values.thickness);
    const developedLength = Number(values.developedLength);
    const density = Number(values.density);
    const quantity = Number(values.quantity);
    if (![diameter, thickness, developedLength, density, quantity].every(Number.isFinite)
      || diameter <= 0 || thickness <= 0 || thickness * 2 >= diameter || developedLength <= 0 || density <= 0
      || !Number.isInteger(quantity) || quantity <= 0) {
      setError("Enter positive dimensions, length, density, and a whole-number quantity. Wall thickness must be less than half the outside diameter.");
      setResults(null);
      return;
    }

    const innerDiameter = diameter - 2 * thickness;
    const metalAreaM2 = Math.PI * (diameter ** 2 - innerDiameter ** 2) / 4 / 1e6;
    const weightPerPiece = metalAreaM2 * (developedLength / 1000) * density;
    setResults([
      { label: "Estimated weight per fitting", value: `${format(weightPerPiece)} kg` },
      { label: "Estimated total weight", value: `${format(weightPerPiece * quantity)} kg` },
      { label: "Equivalent developed length", value: `${format(developedLength)} mm` },
      { label: "Pipe-shell metal area", value: `${format(metalAreaM2 * 1e6)} mm²` },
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
        <CalculatorPageHeading>Pipe Fitting Weight Calculator</CalculatorPageHeading>
        <p>Estimate fitting weight using its equivalent developed pipe length and material density.</p>
      </header>
      <form onSubmit={calculate} noValidate>
        <div className={styles.fields}>
          <div className={styles.inputGroup}><label htmlFor="fitting-diameter">Pipe outside diameter (mm)</label><input id="fitting-diameter" name="diameter" type="number" min="0" step="any" value={values.diameter} onChange={handleChange} /></div>
          <div className={styles.inputGroup}><label htmlFor="fitting-thickness">Wall thickness (mm)</label><input id="fitting-thickness" name="thickness" type="number" min="0" step="any" value={values.thickness} onChange={handleChange} /></div>
          <div className={styles.inputGroup}><label htmlFor="fitting-length">Equivalent developed length (mm)</label><input id="fitting-length" name="developedLength" type="number" min="0" step="any" value={values.developedLength} onChange={handleChange} /></div>
          <div className={styles.inputGroup}><label htmlFor="fitting-density">Material density (kg/m³)</label><input id="fitting-density" name="density" type="number" min="0" step="any" value={values.density} onChange={handleChange} /></div>
          <div className={styles.inputGroup}><label htmlFor="fitting-quantity">Number of fittings</label><input id="fitting-quantity" name="quantity" type="number" min="1" step="1" value={values.quantity} onChange={handleChange} /></div>
        </div>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <div className={styles.actions}><button className={styles.calculateBtn} type="submit">Estimate weight</button><button className={styles.resetBtn} type="button" onClick={reset}>Reset</button></div>
      </form>
      {results && <div className={styles.resultContainer} aria-live="polite"><h2>Results</h2><div className={styles.resultGrid}>{results.map((item) => <div className={styles.resultItem} key={item.label}><p>{item.label}</p><strong>{item.value}</strong></div>)}</div></div>}
      <p className={styles.note}>Estimate treats the fitting as a uniform pipe shell over the equivalent developed length; forged, cast, reinforced, and welded fitting geometry can differ substantially.</p>
    </section>
  );
};

export default PipeFittingWeightCalculator;

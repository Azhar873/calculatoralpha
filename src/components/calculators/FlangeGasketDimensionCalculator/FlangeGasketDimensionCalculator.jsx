import { useState } from "react";
import CalculatorPageHeading from "../../CalculatorPageHeading";
import styles from "./FlangeGasketDimensionCalculator.module.scss";

const initialValues = { flangeOd: "300", boltCircle: "240", holeDiameter: "22", holes: "8", gasketId: "165", gasketOd: "220" };
const format = (value) => Number(value).toLocaleString(undefined, { maximumFractionDigits: 2 });

const FlangeGasketDimensionCalculator = () => {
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
    const flangeOd = Number(values.flangeOd);
    const boltCircle = Number(values.boltCircle);
    const holeDiameter = Number(values.holeDiameter);
    const holes = Number(values.holes);
    const gasketId = Number(values.gasketId);
    const gasketOd = Number(values.gasketOd);
    if (![flangeOd, boltCircle, holeDiameter, holes, gasketId, gasketOd].every(Number.isFinite)
      || flangeOd <= 0 || boltCircle <= 0 || holeDiameter <= 0 || !Number.isInteger(holes) || holes < 2
      || gasketId <= 0 || gasketOd <= gasketId || gasketOd > flangeOd || boltCircle >= flangeOd) {
      setError("Check the dimensions: all diameters must be positive, gasket OD must exceed gasket ID and not exceed flange OD, and the bolt circle must be smaller than the flange OD.");
      setResults(null);
      return;
    }

    const boltPitch = boltCircle * Math.sin(Math.PI / holes);
    const boltEdge = (flangeOd - boltCircle - holeDiameter) / 2;
    if (boltEdge < 0) {
      setError("The bolt holes extend beyond the flange edge. Reduce the bolt circle or hole diameter.");
      setResults(null);
      return;
    }
    const gasketWidth = (gasketOd - gasketId) / 2;
    const gasketArea = Math.PI * (gasketOd ** 2 - gasketId ** 2) / 4;
    setResults([
      { label: "Gasket radial width", value: `${format(gasketWidth)} mm` },
      { label: "Gasket annular area", value: `${format(gasketArea)} mm²` },
      { label: "Adjacent bolt-center spacing", value: `${format(boltPitch)} mm` },
      { label: "Bolt-hole edge clearance", value: `${format(boltEdge)} mm` },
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
        <CalculatorPageHeading>Flange &amp; Gasket Dimension Calculator</CalculatorPageHeading>
        <p>Calculate gasket ring dimensions and check basic flange bolt layout clearances.</p>
      </header>
      <form onSubmit={calculate} noValidate>
        <div className={styles.fields}>
          <div className={styles.inputGroup}><label htmlFor="flange-od">Flange outside diameter (mm)</label><input id="flange-od" name="flangeOd" type="number" min="0" step="any" value={values.flangeOd} onChange={handleChange} /></div>
          <div className={styles.inputGroup}><label htmlFor="flange-bcd">Bolt-circle diameter (mm)</label><input id="flange-bcd" name="boltCircle" type="number" min="0" step="any" value={values.boltCircle} onChange={handleChange} /></div>
          <div className={styles.inputGroup}><label htmlFor="flange-hole">Bolt-hole diameter (mm)</label><input id="flange-hole" name="holeDiameter" type="number" min="0" step="any" value={values.holeDiameter} onChange={handleChange} /></div>
          <div className={styles.inputGroup}><label htmlFor="flange-holes">Number of bolt holes</label><input id="flange-holes" name="holes" type="number" min="2" step="1" value={values.holes} onChange={handleChange} /></div>
          <div className={styles.inputGroup}><label htmlFor="gasket-id">Gasket inside diameter (mm)</label><input id="gasket-id" name="gasketId" type="number" min="0" step="any" value={values.gasketId} onChange={handleChange} /></div>
          <div className={styles.inputGroup}><label htmlFor="gasket-od">Gasket outside diameter (mm)</label><input id="gasket-od" name="gasketOd" type="number" min="0" step="any" value={values.gasketOd} onChange={handleChange} /></div>
        </div>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <div className={styles.actions}><button className={styles.calculateBtn} type="submit">Calculate dimensions</button><button className={styles.resetBtn} type="button" onClick={reset}>Reset</button></div>
      </form>
      {results && <div className={styles.resultContainer} aria-live="polite"><h2>Results</h2><div className={styles.resultGrid}>{results.map((item) => <div className={styles.resultItem} key={item.label}><p>{item.label}</p><strong>{item.value}</strong></div>)}</div></div>}
      <p className={styles.note}>This is a geometry helper, not a flange-standard lookup. Confirm dimensions, pressure class, facing, gasket type, and bolt requirements against the applicable engineering standard.</p>
    </section>
  );
};

export default FlangeGasketDimensionCalculator;

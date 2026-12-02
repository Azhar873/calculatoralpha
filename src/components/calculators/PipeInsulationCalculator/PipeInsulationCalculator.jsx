import { useState } from "react";
import CalculatorPageHeading from "../../CalculatorPageHeading";
import styles from "./PipeInsulationCalculator.module.scss";

const initialValues = { diameter: "100", thickness: "50", length: "12", density: "80", allowance: "10" };
const format = (value) => Number(value).toLocaleString(undefined, { maximumFractionDigits: 3 });

const PipeInsulationCalculator = () => {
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
    const length = Number(values.length);
    const density = Number(values.density);
    const allowance = Number(values.allowance);
    if (![diameter, thickness, length, density, allowance].every(Number.isFinite)
      || diameter <= 0 || thickness <= 0 || length <= 0 || density <= 0 || allowance < 0 || allowance > 100) {
      setError("Enter positive pipe, insulation, length, and density values; allowance must be between 0% and 100%.");
      setResults(null);
      return;
    }

    const innerRadius = diameter / 2000;
    const outerRadius = innerRadius + thickness / 1000;
    const volume = Math.PI * (outerRadius ** 2 - innerRadius ** 2) * length;
    const surfaceArea = 2 * Math.PI * outerRadius * length;
    setResults([
      { label: "Installed insulation volume", value: `${format(volume)} m³` },
      { label: "Volume to order", value: `${format(volume * (1 + allowance / 100))} m³` },
      { label: "Insulation outer surface", value: `${format(surfaceArea)} m²` },
      { label: "Estimated insulation mass", value: `${format(volume * density)} kg` },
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
        <CalculatorPageHeading>Pipe Insulation Calculator</CalculatorPageHeading>
        <p>Estimate insulation volume, outer surface area, and material mass for a straight pipe run.</p>
      </header>
      <form onSubmit={calculate} noValidate>
        <div className={styles.fields}>
          <div className={styles.inputGroup}><label htmlFor="insulation-diameter">Pipe outside diameter (mm)</label><input id="insulation-diameter" name="diameter" type="number" min="0" step="any" value={values.diameter} onChange={handleChange} /></div>
          <div className={styles.inputGroup}><label htmlFor="insulation-thickness">Insulation thickness (mm)</label><input id="insulation-thickness" name="thickness" type="number" min="0" step="any" value={values.thickness} onChange={handleChange} /></div>
          <div className={styles.inputGroup}><label htmlFor="insulation-length">Pipe run length (m)</label><input id="insulation-length" name="length" type="number" min="0" step="any" value={values.length} onChange={handleChange} /></div>
          <div className={styles.inputGroup}><label htmlFor="insulation-density">Insulation density (kg/m³)</label><input id="insulation-density" name="density" type="number" min="0" step="any" value={values.density} onChange={handleChange} /></div>
          <div className={styles.inputGroup}><label htmlFor="insulation-allowance">Ordering allowance (%)</label><input id="insulation-allowance" name="allowance" type="number" min="0" max="100" step="any" value={values.allowance} onChange={handleChange} /></div>
        </div>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <div className={styles.actions}><button className={styles.calculateBtn} type="submit">Calculate insulation</button><button className={styles.resetBtn} type="button" onClick={reset}>Reset</button></div>
      </form>
      {results && <div className={styles.resultContainer} aria-live="polite"><h2>Results</h2><div className={styles.resultGrid}>{results.map((item) => <div className={styles.resultItem} key={item.label}><p>{item.label}</p><strong>{item.value}</strong></div>)}</div></div>}
      <p className={styles.note}>Assumes a uniform concentric insulation layer around a straight run. Fittings, joints, cladding, and thermal performance are not included.</p>
    </section>
  );
};

export default PipeInsulationCalculator;

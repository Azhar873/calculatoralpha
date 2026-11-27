import CalculatorPageHeading from "../../CalculatorPageHeading";
import { useState } from "react";
import styles from "../ScienceTools/ScienceTools.module.scss";

const createIsotopes = (count) =>
  Array.from({ length: count }, (_, index) => ({
    abundance: index === 0 ? "15" : index === 1 ? String(100 - 15) : "0",
    mass: "45",
  }));

const formatValue = (value) =>
  new Intl.NumberFormat(undefined, { maximumSignificantDigits: 8 }).format(value);

const AverageAtomicMassCalculator = () => {
  const [isotopes, setIsotopes] = useState(createIsotopes(2));
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const changeIsotopeCount = (event) => {
    const count = Number(event.target.value);
    setIsotopes((current) =>
      Array.from({ length: count }, (_, index) => current[index] || { abundance: "0", mass: "" }),
    );
    setResult(null);
    setError("");
  };

  const updateIsotope = (index, key, value) => {
    setIsotopes((current) =>
      current.map((isotope, isotopeIndex) =>
        isotopeIndex === index ? { ...isotope, [key]: value } : isotope,
      ),
    );
    setResult(null);
    setError("");
  };

  const calculateAverageMass = (event) => {
    event.preventDefault();
    const parsed = isotopes.map((isotope) => ({
      abundance: Number(isotope.abundance),
      mass: Number(isotope.mass),
    }));

    if (
      parsed.some(
        (isotope, index) =>
          isotopes[index].abundance.trim() === "" ||
          isotopes[index].mass.trim() === "" ||
          !Number.isFinite(isotope.abundance) ||
          !Number.isFinite(isotope.mass) ||
          isotope.abundance < 0 ||
          isotope.mass <= 0,
      )
    ) {
      setError("Enter a non-negative abundance and positive mass for each isotope.");
      setResult(null);
      return;
    }

    const abundanceTotal = parsed.reduce((sum, isotope) => sum + isotope.abundance, 0);
    if (Math.abs(abundanceTotal - 100) > 1e-6) {
      setError(`Isotope abundances must add up to 100%. Current total: ${formatValue(abundanceTotal)}%.`);
      setResult(null);
      return;
    }

    const averageMass = parsed.reduce(
      (sum, isotope) => sum + (isotope.abundance / 100) * isotope.mass,
      0,
    );
    setError("");
    setResult(averageMass);
  };

  return (
    <div className={styles.container}>
      <form className={styles.calculator} onSubmit={calculateAverageMass} noValidate>
        <div className={styles.header}>
          <CalculatorPageHeading>Average Atomic Mass Calculator</CalculatorPageHeading>
          <p>Calculate the weighted average mass of an element's isotopes</p>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="isotope-count">Number of Isotopes</label>
          <select id="isotope-count" value={isotopes.length} onChange={changeIsotopeCount}>
            {[2, 3, 4, 5].map((count) => <option key={count} value={count}>{count}</option>)}
          </select>
        </div>
        {isotopes.map((isotope, index) => (
          <div key={index}>
            <div className={styles.inputGroup}>
              <label htmlFor={`isotope-abundance-${index}`}>% of Isotope {index + 1} (f{index + 1})</label>
              <div className={styles.withUnit}>
                <input
                  id={`isotope-abundance-${index}`}
                  type="number"
                  min="0"
                  max="100"
                  step="any"
                  value={isotope.abundance}
                  onChange={(event) => updateIsotope(index, "abundance", event.target.value)}
                />
                <span>%</span>
              </div>
            </div>
            <div className={styles.inputGroup}>
              <label htmlFor={`isotope-mass-${index}`}>Mass of Isotope {index + 1} (m{index + 1})</label>
              <div className={styles.withUnit}>
                <input
                  id={`isotope-mass-${index}`}
                  type="number"
                  min="0"
                  step="any"
                  value={isotope.mass}
                  onChange={(event) => updateIsotope(index, "mass", event.target.value)}
                />
                <span>amu</span>
              </div>
            </div>
          </div>
        ))}
        {error && <p className={styles.error} role="alert">{error}</p>}
        <button className={styles.calculateBtn} type="submit">Calculate</button>
        {result !== null && (
          <div className={styles.resultContainer} aria-live="polite">
            <div className={styles.resultLabel}>Average Atomic Mass</div>
            <div className={styles.resultValue}>{formatValue(result)} amu</div>
          </div>
        )}
      </form>
    </div>
  );
};

export default AverageAtomicMassCalculator;

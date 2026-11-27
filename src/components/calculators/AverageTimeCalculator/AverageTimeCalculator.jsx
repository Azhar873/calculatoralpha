import CalculatorPageHeading from "../../CalculatorPageHeading";
import { useState } from "react";
import styles from "../ScienceTools/ScienceTools.module.scss";
import { formatHealthValue } from "../HealthTools/healthUtils";

const units = [
  { key: "hours", label: "Hours", milliseconds: 3600000 },
  { key: "minutes", label: "Minutes", milliseconds: 60000 },
  { key: "seconds", label: "Seconds", milliseconds: 1000 },
  { key: "milliseconds", label: "Milliseconds", milliseconds: 1 },
];

const createRow = () => ({ hours: "", minutes: "", seconds: "", milliseconds: "" });

const AverageTimeCalculator = () => {
  const [rows, setRows] = useState([createRow(), createRow()]);
  const [selectedUnits, setSelectedUnits] = useState({
    hours: true, minutes: true, seconds: true, milliseconds: true,
  });
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const updateCell = (rowIndex, key, value) => {
    setRows((current) => current.map((row, index) => index === rowIndex ? { ...row, [key]: value } : row));
    setResult(null);
    setError("");
  };

  const calculate = (event) => {
    event.preventDefault();
    const activeUnits = units.filter((unit) => selectedUnits[unit.key]);
    if (!activeUnits.length) {
      setError("Select at least one time unit to include.");
      setResult(null);
      return;
    }

    let totalMilliseconds = 0;
    let includedRows = 0;
    for (const row of rows) {
      const hasEntry = activeUnits.some((unit) => row[unit.key].trim() !== "");
      if (!hasEntry) continue;
      let rowMilliseconds = 0;
      for (const unit of activeUnits) {
        const rawValue = row[unit.key];
        if (rawValue.trim() === "") continue;
        const value = Number(rawValue);
        if (!Number.isFinite(value) || value < 0) {
          setError("Time values must be valid non-negative numbers.");
          setResult(null);
          return;
        }
        rowMilliseconds += value * unit.milliseconds;
      }
      totalMilliseconds += rowMilliseconds;
      includedRows += 1;
    }
    if (includedRows === 0) {
      setError("Enter at least one time value.");
      setResult(null);
      return;
    }

    let remainder = Math.round(totalMilliseconds / includedRows);
    const average = {};
    for (const unit of units) {
      average[unit.key] = Math.floor(remainder / unit.milliseconds);
      remainder %= unit.milliseconds;
    }
    setError("");
    setResult({ average, count: includedRows });
  };

  const addRow = () => {
    setRows((current) => [...current, createRow()]);
    setResult(null);
  };

  return (
    <div className={styles.container}>
      <form className={styles.calculator} onSubmit={calculate} noValidate>
        <div className={styles.header}>
          <CalculatorPageHeading>Average Time Calculator</CalculatorPageHeading>
          <p>Enter time values to find their average duration</p>
        </div>
        <fieldset className={styles.calculationType}>
          <legend>Time units to include</legend>
          {units.map((unit) => (
            <label key={unit.key}>
              <input
                type="checkbox"
                checked={selectedUnits[unit.key]}
                onChange={(event) => {
                  setSelectedUnits((current) => ({ ...current, [unit.key]: event.target.checked }));
                  setResult(null);
                  setError("");
                }}
              />
              {unit.label}
            </label>
          ))}
        </fieldset>
        <div className={styles.tableWrap}>
          <table className={styles.dataTable}>
            <thead>
              <tr><th>Time</th>{units.filter((unit) => selectedUnits[unit.key]).map((unit) => <th key={unit.key}>{unit.label}</th>)}</tr>
            </thead>
            <tbody>
              {rows.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  <th scope="row">{rowIndex + 1}</th>
                  {units.filter((unit) => selectedUnits[unit.key]).map((unit) => (
                    <td key={unit.key}>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        aria-label={`Time ${rowIndex + 1} ${unit.label.toLowerCase()}`}
                        value={row[unit.key]}
                        onChange={(event) => updateCell(rowIndex, unit.key, event.target.value)}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <button className={styles.secondaryBtn} type="button" onClick={addRow}>Add Row</button>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <button className={styles.calculateBtn} type="submit">Calculate</button>
        {result && (
          <div className={styles.resultContainer} aria-live="polite">
            <div className={styles.resultLabel}>Average of {result.count} entered time{result.count === 1 ? "" : "s"}</div>
            <div className={styles.resultValue}>
              {units.map((unit) => `${formatHealthValue(result.average[unit.key])} ${unit.label.toLowerCase()}`).join(" ")}
            </div>
          </div>
        )}
      </form>
    </div>
  );
};

export default AverageTimeCalculator;

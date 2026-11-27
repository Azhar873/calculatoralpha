import CalculatorPageHeading from "../../CalculatorPageHeading";
import { useState } from "react";
import {
  CartesianGrid,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import styles from "../ScienceTools/ScienceTools.module.scss";

const parseValues = (value) => {
  const entries = value.trim().split(/[\s,]+/).filter(Boolean);
  if (!entries.length) return null;
  const numbers = entries.map(Number);
  return numbers.every(Number.isFinite) ? numbers : null;
};

const ScatterPlotMaker = () => {
  const [xValues, setXValues] = useState("16, 17, 18, 12, 4, 5, 16, 6, 19");
  const [yValues, setYValues] = useState("14, 5, 15, 17, 8, 18, 6, 14, 11");
  const [points, setPoints] = useState(null);
  const [error, setError] = useState("");

  const update = (setter) => (event) => {
    setter(event.target.value);
    setPoints(null);
    setError("");
  };

  const calculate = (event) => {
    event.preventDefault();
    const x = parseValues(xValues);
    const y = parseValues(yValues);
    if (!x || !y || x.length !== y.length || x.length < 2) {
      setError("Enter matching X and Y lists with at least two valid values each.");
      setPoints(null);
      return;
    }
    setError("");
    setPoints(x.map((xValue, index) => ({ x: xValue, y: y[index] })));
  };

  return (
    <div className={styles.container}>
      <form className={styles.calculator} onSubmit={calculate} noValidate>
        <div className={styles.header}>
          <CalculatorPageHeading>Scatter Plot Maker</CalculatorPageHeading>
          <p>Enter paired X and Y data to create a scatter plot</p>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="scatter-x">X Data (comma separated)</label>
          <textarea id="scatter-x" rows="3" value={xValues} onChange={update(setXValues)} placeholder="Enter X values" />
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="scatter-y">Y Data (comma separated)</label>
          <textarea id="scatter-y" rows="3" value={yValues} onChange={update(setYValues)} placeholder="Enter matching Y values" />
        </div>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <button className={styles.calculateBtn} type="submit">Create Scatter Plot</button>
        {points && (
          <div className={styles.resultContainer}>
            <div className={styles.resultLabel}>{points.length} paired data points</div>
            <div className={styles.chartFrame} role="img" aria-label="Scatter plot of the entered X and Y values">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 12, right: 18, bottom: 12, left: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                  <XAxis type="number" dataKey="x" name="X" tick={{ fill: "var(--text-secondary)" }} />
                  <YAxis type="number" dataKey="y" name="Y" tick={{ fill: "var(--text-secondary)" }} />
                  <Tooltip cursor={{ strokeDasharray: "3 3" }} />
                  <Scatter data={points} fill="var(--accent-purple)" />
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </form>
    </div>
  );
};

export default ScatterPlotMaker;

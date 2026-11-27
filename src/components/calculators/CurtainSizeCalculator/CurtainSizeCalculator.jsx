import CalculatorPageHeading from "../../CalculatorPageHeading";
import { useState } from "react";
import styles from "../ScienceTools/ScienceTools.module.scss";
import { formatHealthValue } from "../HealthTools/healthUtils";

const curtainDrops = [
  { value: "sill", label: "Sill length", extraInches: 0 },
  { value: "apron", label: "Apron length", extraInches: 6 },
  { value: "floor", label: "Floor length", extraInches: 12 },
];
const fullnessOptions = [
  { value: 1.5, label: "Standard Fullness (1.5×)" },
  { value: 2, label: "Extra Fullness (2×)" },
  { value: 2.5, label: "Luxury Fullness (2.5×)" },
];

const CurtainSizeCalculator = () => {
  const [curtainType, setCurtainType] = useState("sill");
  const [fullness, setFullness] = useState("1.5");
  const [height, setHeight] = useState("5");
  const [width, setWidth] = useState("10");
  const [unit, setUnit] = useState("in");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const update = (setter) => (event) => {
    setter(event.target.value);
    setResult(null);
    setError("");
  };

  const calculate = (event) => {
    event.preventDefault();
    const heightValue = Number(height);
    const widthValue = Number(width);
    if (
      height.trim() === "" || width.trim() === "" ||
      !Number.isFinite(heightValue) || !Number.isFinite(widthValue) ||
      heightValue <= 0 || widthValue <= 0
    ) {
      setError("Enter positive, valid window height and width.");
      setResult(null);
      return;
    }

    const inchesPerUnit = unit === "cm" ? 1 / 2.54 : 1;
    const windowHeightInches = heightValue * inchesPerUnit;
    const windowWidthInches = widthValue * inchesPerUnit;
    const drop = curtainDrops.find((item) => item.value === curtainType);
    const curtainDrop = windowHeightInches + drop.extraInches;
    const totalFabricWidth = windowWidthInches * Number(fullness);
    const conversion = unit === "cm" ? 2.54 : 1;
    setError("");
    setResult({
      drop: curtainDrop * conversion,
      totalWidth: totalFabricWidth * conversion,
      panelWidth: totalFabricWidth * conversion / 2,
      unit,
      type: drop.label,
    });
  };

  return (
    <div className={styles.container}>
      <form className={styles.calculator} onSubmit={calculate} noValidate>
        <div className={styles.header}>
          <CalculatorPageHeading>Curtain Size Calculator</CalculatorPageHeading>
          <p>Estimate curtain drop and fabric width from your window measurements</p>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="curtain-type">Curtain Type</label>
          <select id="curtain-type" value={curtainType} onChange={update(setCurtainType)}>
            {curtainDrops.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="curtain-fullness">Curtain Fullness</label>
          <select id="curtain-fullness" value={fullness} onChange={update(setFullness)}>
            {fullnessOptions.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="curtain-height">Window Height</label>
          <div className={styles.withUnit}>
            <input id="curtain-height" type="number" min="0" step="any" value={height} onChange={update(setHeight)} />
            <select value={unit} onChange={update(setUnit)} aria-label="Window measurement unit"><option value="in">in</option><option value="cm">cm</option></select>
          </div>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="curtain-width">Window Width</label>
          <div className={styles.withUnit}>
            <input id="curtain-width" type="number" min="0" step="any" value={width} onChange={update(setWidth)} />
            <select value={unit} onChange={update(setUnit)} aria-label="Window measurement unit"><option value="in">in</option><option value="cm">cm</option></select>
          </div>
        </div>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <button className={styles.calculateBtn} type="submit">Calculate</button>
        {result && (
          <div className={styles.resultContainer} aria-live="polite">
            <div className={styles.resultLabel}>Recommended Curtain Measurements</div>
            <div className={styles.resultRow}><span>{result.type} drop</span><span>{formatHealthValue(result.drop, 1)} {result.unit}</span></div>
            <div className={styles.resultRow}><span>Total fabric width</span><span>{formatHealthValue(result.totalWidth, 1)} {result.unit}</span></div>
            <div className={styles.resultRow}><span>Width per panel (2 panels)</span><span>{formatHealthValue(result.panelWidth, 1)} {result.unit}</span></div>
            <p className={styles.note} role="note">Drop estimates include 0 in for sill, 6 in for apron, or 12 in for floor length below the window. Confirm your rod and floor measurements before buying.</p>
          </div>
        )}
      </form>
    </div>
  );
};

export default CurtainSizeCalculator;

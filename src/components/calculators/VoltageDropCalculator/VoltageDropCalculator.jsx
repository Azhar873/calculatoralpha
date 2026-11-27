import CalculatorPageHeading from "../../CalculatorPageHeading";
import { useState } from "react";
import styles from "../ScienceTools/ScienceTools.module.scss";

const wireSizes = [
  { gauge: "4", copperOhmsPerKm: 0.815 },
  { gauge: "6", copperOhmsPerKm: 1.296 },
  { gauge: "8", copperOhmsPerKm: 2.061 },
  { gauge: "10", copperOhmsPerKm: 3.277 },
  { gauge: "12", copperOhmsPerKm: 5.211 },
  { gauge: "14", copperOhmsPerKm: 8.286 },
  { gauge: "16", copperOhmsPerKm: 13.17 },
  { gauge: "18", copperOhmsPerKm: 20.95 },
  { gauge: "20", copperOhmsPerKm: 33.31 },
];

const lengthUnits = [
  { value: "ft", label: "feet", meters: 0.3048 },
  { value: "m", label: "meters", meters: 1 },
];

const sourceVoltages = [12, 24, 120, 208, 240, 277, 480];

const formatValue = (value) =>
  new Intl.NumberFormat(undefined, { maximumFractionDigits: 4 }).format(value);

const VoltageDropCalculator = () => {
  const [wireGauge, setWireGauge] = useState("12");
  const [wireLength, setWireLength] = useState("");
  const [lengthUnit, setLengthUnit] = useState("ft");
  const [current, setCurrent] = useState("");
  const [sourceVoltage, setSourceVoltage] = useState("");
  const [wireMaterial, setWireMaterial] = useState("copper");
  const [circuitType, setCircuitType] = useState("dc");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const updateInput = (setter) => (event) => {
    setter(event.target.value);
    setResult(null);
    setError("");
  };

  const calculateVoltageDrop = (event) => {
    event.preventDefault();
    const lengthValue = Number(wireLength);
    const currentValue = Number(current);
    const voltageValue = Number(sourceVoltage);
    const wire = wireSizes.find((size) => size.gauge === wireGauge);
    const lengthFactor = lengthUnits.find((unit) => unit.value === lengthUnit)?.meters;

    if (
      [wireLength, current, sourceVoltage].some((value) => value.trim() === "") ||
      ![lengthValue, currentValue, voltageValue].every(Number.isFinite) ||
      lengthValue <= 0 ||
      currentValue < 0 ||
      voltageValue <= 0
    ) {
      setError("Enter a positive wire length and source voltage, and a non-negative current.");
      setResult(null);
      return;
    }

    const materialFactor = wireMaterial === "aluminum" ? 1.64 : 1;
    const phaseFactor = circuitType === "three-phase" ? Math.sqrt(3) : 2;
    const resistanceOhms = wire.copperOhmsPerKm * materialFactor * lengthValue * lengthFactor / 1000;
    const voltageDrop = phaseFactor * currentValue * resistanceOhms;
    const dropPercentage = (voltageDrop / voltageValue) * 100;

    if (!Number.isFinite(voltageDrop) || !Number.isFinite(dropPercentage)) {
      setError("The entered values are too large to calculate.");
      setResult(null);
      return;
    }

    setError("");
    setResult({
      voltageDrop,
      dropPercentage,
      loadVoltage: voltageValue - voltageDrop,
      resistanceOhms,
    });
  };

  return (
    <div className={styles.container}>
      <form className={styles.calculator} onSubmit={calculateVoltageDrop} noValidate>
        <div className={styles.header}>
          <CalculatorPageHeading>Voltage Drop Calculator</CalculatorPageHeading>
          <p>Estimate wire voltage drop from length, current and material</p>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="voltage-wire-size">Wire Size</label>
          <select id="voltage-wire-size" value={wireGauge} onChange={updateInput(setWireGauge)}>
            {wireSizes.map((wire) => <option key={wire.gauge} value={wire.gauge}>{wire.gauge} AWG</option>)}
          </select>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="voltage-wire-length">Wire Length (one-way)</label>
          <div className={styles.withUnit}>
            <input id="voltage-wire-length" type="number" min="0" step="any" value={wireLength} onChange={updateInput(setWireLength)} placeholder="Enter wire length" />
            <select value={lengthUnit} onChange={updateInput(setLengthUnit)} aria-label="Wire length unit">
              {lengthUnits.map((unit) => <option key={unit.value} value={unit.value}>{unit.label}</option>)}
            </select>
          </div>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="voltage-current">Current</label>
          <div className={styles.withUnit}>
            <input id="voltage-current" type="number" min="0" step="any" value={current} onChange={updateInput(setCurrent)} placeholder="Enter current" />
            <span>A</span>
          </div>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="voltage-source">Source Voltage</label>
          <select id="voltage-source" value={sourceVoltage} onChange={updateInput(setSourceVoltage)}>
            <option value="">Select voltage...</option>
            {sourceVoltages.map((voltage) => <option key={voltage} value={voltage}>{voltage} V</option>)}
          </select>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="voltage-material">Wire Material</label>
          <select id="voltage-material" value={wireMaterial} onChange={updateInput(setWireMaterial)}>
            <option value="copper">Copper</option>
            <option value="aluminum">Aluminum</option>
          </select>
        </div>
        <div className={styles.inputGroup}>
          <label htmlFor="voltage-circuit-type">Circuit Type</label>
          <select id="voltage-circuit-type" value={circuitType} onChange={updateInput(setCircuitType)}>
            <option value="dc">DC</option>
            <option value="single-phase">Single-phase AC</option>
            <option value="three-phase">Three-phase AC</option>
          </select>
        </div>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <button className={styles.calculateBtn} type="submit">Calculate Voltage Drop</button>
        {result && (
          <div className={styles.resultContainer} aria-live="polite">
            <div className={styles.resultLabel}>Voltage Drop</div>
            <div className={styles.resultValue}>{formatValue(result.voltageDrop)} V</div>
            <div className={styles.resultRow}><span>Percentage Drop</span><span>{formatValue(result.dropPercentage)}%</span></div>
            <div className={styles.resultRow}><span>Voltage at Load</span><span>{formatValue(result.loadVoltage)} V</span></div>
            <div className={styles.resultRow}><span>Wire Resistance (one-way)</span><span>{formatValue(result.resistanceOhms)} Ω</span></div>
          </div>
        )}
      </form>
    </div>
  );
};

export default VoltageDropCalculator;

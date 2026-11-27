import CalculatorPageHeading from "../../CalculatorPageHeading";
import { useState } from "react";
import styles from "../ScienceTools/ScienceTools.module.scss";
import { formatScientificNumber } from "../ScienceTools/ScienceCalculatorUtils";

const fields = [
  { key: "voltage", label: "Voltage", units: [{ symbol: "V", factor: 1 }, { symbol: "mV", factor: 1e-3 }, { symbol: "kV", factor: 1e3 }] },
  { key: "current", label: "Current", units: [{ symbol: "A", factor: 1 }, { symbol: "mA", factor: 1e-3 }] },
  { key: "resistance", label: "Resistance", units: [{ symbol: "Ω", factor: 1 }, { symbol: "kΩ", factor: 1e3 }] },
  { key: "power", label: "Power", units: [{ symbol: "W", factor: 1 }, { symbol: "kW", factor: 1e3 }] },
];

const OhmsLawCalculator = () => {
  const [values, setValues] = useState({ voltage: "", current: "", resistance: "", power: "" });
  const [units, setUnits] = useState({ voltage: "V", current: "A", resistance: "Ω", power: "W" });
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const updateValue = (key, value) => {
    setValues((current) => ({ ...current, [key]: value }));
    setResult(null);
    setError("");
  };

  const updateUnit = (key, value) => {
    setUnits((current) => ({ ...current, [key]: value }));
    setResult(null);
    setError("");
  };

  const calculate = (event) => {
    event.preventDefault();
    const entered = Object.entries(values).filter(([, value]) => value.trim() !== "");
    if (entered.length !== 2) {
      setError("Enter exactly two values to calculate the other two.");
      setResult(null);
      return;
    }

    const known = Object.fromEntries(entered.map(([key, value]) => {
      const field = fields.find((item) => item.key === key);
      const unit = field.units.find((item) => item.symbol === units[key]);
      return [key, Number(value) * unit.factor];
    }));
    if (Object.values(known).some((value) => !Number.isFinite(value) || value <= 0)) {
      setError("Enter positive, valid values for both quantities.");
      setResult(null);
      return;
    }

    const pair = entered.map(([key]) => key).sort().join(",");
    const formulas = {
      "current,power": () => {
        const current = known.current;
        const power = known.power;
        return { voltage: power / current, resistance: power / current ** 2 };
      },
      "current,resistance": () => {
        const current = known.current;
        const resistance = known.resistance;
        return { voltage: current * resistance, power: current ** 2 * resistance };
      },
      "current,voltage": () => {
        const current = known.current;
        const voltage = known.voltage;
        return { resistance: voltage / current, power: voltage * current };
      },
      "power,resistance": () => {
        const power = known.power;
        const resistance = known.resistance;
        const current = Math.sqrt(power / resistance);
        return { current, voltage: Math.sqrt(power * resistance) };
      },
      "power,voltage": () => {
        const power = known.power;
        const voltage = known.voltage;
        return { current: power / voltage, resistance: voltage ** 2 / power };
      },
      "resistance,voltage": () => {
        const resistance = known.resistance;
        const voltage = known.voltage;
        const current = voltage / resistance;
        return { current, power: voltage ** 2 / resistance };
      },
    };
    const calculated = formulas[pair]();
    const complete = { ...known, ...calculated };
    if (Object.values(complete).some((value) => !Number.isFinite(value))) {
      setError("The entered values are too large to calculate.");
      setResult(null);
      return;
    }
    setError("");
    setResult(complete);
  };

  return (
    <div className={styles.container}>
      <form className={styles.calculator} onSubmit={calculate} noValidate>
        <div className={styles.header}>
          <CalculatorPageHeading>Ohm&apos;s Law Calculator</CalculatorPageHeading>
          <p>Enter any two values to calculate the other electrical quantities</p>
        </div>
        {fields.map((field) => (
          <div className={styles.inputGroup} key={field.key}>
            <label htmlFor={`ohms-${field.key}`}>{field.label}</label>
            <div className={styles.withUnit}>
              <input
                id={`ohms-${field.key}`}
                type="number"
                min="0"
                step="any"
                placeholder={`Enter ${field.label.toLowerCase()}`}
                value={values[field.key]}
                onChange={(event) => updateValue(field.key, event.target.value)}
              />
              <select value={units[field.key]} onChange={(event) => updateUnit(field.key, event.target.value)} aria-label={`${field.label} unit`}>
                {field.units.map((unit) => <option key={unit.symbol} value={unit.symbol}>{unit.symbol}</option>)}
              </select>
            </div>
          </div>
        ))}
        {error && <p className={styles.error} role="alert">{error}</p>}
        <button className={styles.calculateBtn} type="submit">Calculate</button>
        {result && (
          <div className={styles.resultContainer} aria-live="polite">
            <div className={styles.resultLabel}>Electrical Values</div>
            {fields.map((field) => (
              <div className={styles.resultRow} key={field.key}>
                <span>{field.label}</span>
                <span>
                  {formatScientificNumber(result[field.key] / field.units.find((unit) => unit.symbol === units[field.key]).factor)} {units[field.key]}
                </span>
              </div>
            ))}
          </div>
        )}
      </form>
    </div>
  );
};

export default OhmsLawCalculator;

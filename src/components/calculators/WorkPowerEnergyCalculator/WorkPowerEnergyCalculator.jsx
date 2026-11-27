import CalculatorPageHeading from "../../CalculatorPageHeading";
import { useState } from "react";
import styles from "../ScienceTools/ScienceTools.module.scss";
import { formatScientificNumber } from "../ScienceTools/ScienceCalculatorUtils";

const WorkPowerEnergyCalculator = () => {
  const [force, setForce] = useState("");
  const [distance, setDistance] = useState("");
  const [angle, setAngle] = useState("");
  const [time, setTime] = useState("");
  const [mass, setMass] = useState("");
  const [velocity, setVelocity] = useState("");
  const [height, setHeight] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const update = (setter) => (event) => {
    setter(event.target.value);
    setResult(null);
    setError("");
  };

  const calculate = (event) => {
    event.preventDefault();
    const values = { force, distance, angle, time, mass, velocity, height };
    const numbers = Object.fromEntries(
      Object.entries(values).filter(([, value]) => value.trim() !== "").map(([key, value]) => [key, Number(value)])
    );
    if (Object.values(numbers).some((value) => !Number.isFinite(value))) {
      setError("Enter valid numeric values.");
      setResult(null);
      return;
    }
    if (force.trim() === "" || distance.trim() === "" || numbers.distance < 0 ||
      (numbers.time !== undefined && numbers.time <= 0) ||
      (numbers.mass !== undefined && numbers.mass < 0) ||
      (numbers.velocity !== undefined && numbers.velocity < 0) ||
      (numbers.angle !== undefined && (numbers.angle < 0 || numbers.angle > 360))) {
      setError("Enter force and non-negative distance. Optional time must be positive, and angle must be 0°–360°.");
      setResult(null);
      return;
    }

    const work = numbers.force * numbers.distance * Math.cos(((numbers.angle || 0) * Math.PI) / 180);
    const calculated = { work };
    if (numbers.time !== undefined) calculated.power = work / numbers.time;
    if (numbers.mass !== undefined && numbers.velocity !== undefined) {
      calculated.kineticEnergy = 0.5 * numbers.mass * numbers.velocity ** 2;
    }
    if (numbers.mass !== undefined && numbers.height !== undefined) {
      calculated.potentialEnergy = numbers.mass * 9.81 * numbers.height;
    }
    if (Object.values(calculated).some((value) => !Number.isFinite(value))) {
      setError("The entered values are too large to calculate.");
      setResult(null);
      return;
    }
    setError("");
    setResult(calculated);
  };

  const input = (id, label, value, setter, unit, options = {}) => (
    <div className={styles.inputGroup}>
      <label htmlFor={`work-${id}`}>{label}</label>
      <div className={styles.withUnit}>
        <input id={`work-${id}`} type="number" step="any" placeholder={label} value={value} onChange={update(setter)} {...options} />
        <span>{unit}</span>
      </div>
    </div>
  );

  return (
    <div className={styles.container}>
      <form className={styles.calculator} onSubmit={calculate} noValidate>
        <div className={styles.header}>
          <CalculatorPageHeading>Work, Power &amp; Energy Calculator</CalculatorPageHeading>
          <p>Calculate work and related energy values from the provided quantities</p>
        </div>
        {input("force", "Force", force, setForce, "N")}
        {input("distance", "Distance", distance, setDistance, "m", { min: "0" })}
        {input("angle", "Angle (optional)", angle, setAngle, "°", { min: "0", max: "360" })}
        {input("time", "Time (optional)", time, setTime, "s", { min: "0" })}
        {input("mass", "Mass (optional)", mass, setMass, "kg", { min: "0" })}
        {input("velocity", "Velocity (optional)", velocity, setVelocity, "m/s", { min: "0" })}
        {input("height", "Height (optional)", height, setHeight, "m")}
        {error && <p className={styles.error} role="alert">{error}</p>}
        <button className={styles.calculateBtn} type="submit">Calculate</button>
        {result && (
          <div className={styles.resultContainer} aria-live="polite">
            <div className={styles.resultLabel}>Calculated Values</div>
            <div className={styles.resultRow}><span>Work</span><span>{formatScientificNumber(result.work)} J</span></div>
            {result.power !== undefined && <div className={styles.resultRow}><span>Average Power</span><span>{formatScientificNumber(result.power)} W</span></div>}
            {result.kineticEnergy !== undefined && <div className={styles.resultRow}><span>Kinetic Energy</span><span>{formatScientificNumber(result.kineticEnergy)} J</span></div>}
            {result.potentialEnergy !== undefined && <div className={styles.resultRow}><span>Gravitational Potential Energy</span><span>{formatScientificNumber(result.potentialEnergy)} J</span></div>}
          </div>
        )}
      </form>
    </div>
  );
};

export default WorkPowerEnergyCalculator;

import CalculatorPageHeading from "../../CalculatorPageHeading";
import { useState } from "react";
import styles from "./ActivationEnergyCalculator.module.scss";

const temperatureUnits = [
  { value: "celsius", label: "Celsius (°C)" },
  { value: "kelvin", label: "Kelvin (K)" },
  { value: "fahrenheit", label: "Fahrenheit (°F)" },
];

const rateUnits = [
  { value: "seconds", label: "second⁻¹", seconds: 1 },
  { value: "minutes", label: "minute⁻¹", seconds: 60 },
  { value: "hours", label: "hour⁻¹", seconds: 3600 },
];

const GAS_CONSTANT = 8.31446261815324;

const formatEnergy = (value) =>
  new Intl.NumberFormat(undefined, {
    maximumFractionDigits: 6,
  }).format(value);

const ActivationEnergyCalculator = () => {
  const [temperature, setTemperature] = useState("150");
  const [temperatureUnit, setTemperatureUnit] = useState("celsius");
  const [rateConstant, setRateConstant] = useState("30");
  const [rateUnit, setRateUnit] = useState("seconds");
  const [frequencyFactor, setFrequencyFactor] = useState("800");
  const [frequencyUnit, setFrequencyUnit] = useState("seconds");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const updateInput = (setter) => (event) => {
    setter(event.target.value);
    setResult(null);
    setError("");
  };

  const calculateActivationEnergy = (event) => {
    event.preventDefault();

    const temperatureValue = Number(temperature);
    const rateValue = Number(rateConstant);
    const factorValue = Number(frequencyFactor);
    const rateUnitSeconds = rateUnits.find(
      (unit) => unit.value === rateUnit,
    )?.seconds;
    const factorUnitSeconds = rateUnits.find(
      (unit) => unit.value === frequencyUnit,
    )?.seconds;

    if (
      temperature.trim() === "" ||
      rateConstant.trim() === "" ||
      frequencyFactor.trim() === "" ||
      !Number.isFinite(temperatureValue) ||
      !Number.isFinite(rateValue) ||
      !Number.isFinite(factorValue) ||
      rateValue <= 0 ||
      factorValue <= 0
    ) {
      setError("Enter a valid temperature and positive reaction-rate values.");
      setResult(null);
      return;
    }

    let temperatureKelvin;
    if (temperatureUnit === "celsius") {
      temperatureKelvin = temperatureValue + 273.15;
    } else if (temperatureUnit === "fahrenheit") {
      temperatureKelvin = ((temperatureValue - 32) * 5) / 9 + 273.15;
    } else {
      temperatureKelvin = temperatureValue;
    }

    if (!Number.isFinite(temperatureKelvin) || temperatureKelvin <= 0) {
      setError("Temperature must be above absolute zero.");
      setResult(null);
      return;
    }

    const logRateRatio =
      Math.log(rateValue) -
      Math.log(rateUnitSeconds) -
      Math.log(factorValue) +
      Math.log(factorUnitSeconds);
    const energyJoulesPerMole =
      -GAS_CONSTANT * temperatureKelvin * logRateRatio;

    if (!Number.isFinite(energyJoulesPerMole)) {
      setError("The entered values are too large to calculate.");
      setResult(null);
      return;
    }

    setError("");
    setResult({
      joulesPerMole: energyJoulesPerMole,
      kilojoulesPerMole: energyJoulesPerMole / 1000,
      temperatureKelvin,
    });
  };

  return (
    <div className={styles.activationEnergyCalculatorContainer}>
      <form
        className={styles.activationEnergyCalculator}
        onSubmit={calculateActivationEnergy}
        noValidate
      >
        <div className={styles.header}>
          <CalculatorPageHeading>Activation Energy Calculator</CalculatorPageHeading>
          <p>Calculate activation energy using Eₐ = −RT ln(k/A)</p>
        </div>

        <div className={styles.inputGroup}>
          <label htmlFor="activation-temperature">Temperature (T)</label>
          <div className={styles.valueWithUnit}>
            <input
              id="activation-temperature"
              type="number"
              step="any"
              inputMode="decimal"
              value={temperature}
              onChange={updateInput(setTemperature)}
            />
            <select
              value={temperatureUnit}
              onChange={updateInput(setTemperatureUnit)}
              aria-label="Temperature unit"
            >
              {temperatureUnits.map((unit) => (
                <option key={unit.value} value={unit.value}>
                  {unit.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className={styles.inputGroup}>
          <label htmlFor="activation-rate">Reaction Rate Coefficient (k)</label>
          <div className={styles.valueWithUnit}>
            <input
              id="activation-rate"
              type="number"
              min="0"
              step="any"
              inputMode="decimal"
              value={rateConstant}
              onChange={updateInput(setRateConstant)}
            />
            <select
              value={rateUnit}
              onChange={updateInput(setRateUnit)}
              aria-label="Reaction rate coefficient unit"
            >
              {rateUnits.map((unit) => (
                <option key={unit.value} value={unit.value}>
                  {unit.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className={styles.inputGroup}>
          <label htmlFor="activation-frequency-factor">Frequency Factor (A)</label>
          <div className={styles.valueWithUnit}>
            <input
              id="activation-frequency-factor"
              type="number"
              min="0"
              step="any"
              inputMode="decimal"
              value={frequencyFactor}
              onChange={updateInput(setFrequencyFactor)}
            />
            <select
              value={frequencyUnit}
              onChange={updateInput(setFrequencyUnit)}
              aria-label="Frequency factor unit"
            >
              {rateUnits.map((unit) => (
                <option key={unit.value} value={unit.value}>
                  {unit.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {error && <p className={styles.error} role="alert">{error}</p>}

        <button className={styles.calculateBtn} type="submit">
          Calculate
        </button>

        {result && (
          <div className={styles.resultContainer} aria-live="polite">
            <div className={styles.resultLabel}>Activation Energy</div>
            <div className={styles.resultValue}>
              {formatEnergy(result.kilojoulesPerMole)} kJ/mol
            </div>
            <div className={styles.resultRowSecondary}>
              <span>Activation Energy in Joules:</span>
              <span>{formatEnergy(result.joulesPerMole)} J/mol</span>
            </div>
            <div className={styles.resultRowSecondary}>
              <span>Temperature:</span>
              <span>{formatEnergy(result.temperatureKelvin)} K</span>
            </div>
          </div>
        )}
      </form>
    </div>
  );
};

export default ActivationEnergyCalculator;

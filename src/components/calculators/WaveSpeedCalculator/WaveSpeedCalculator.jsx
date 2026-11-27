import CalculatorPageHeading from "../../CalculatorPageHeading";
import { useState } from "react";
import styles from "./WaveSpeedCalculator.module.scss";

const wavelengthUnits = [
  { value: "m", label: "m", factor: 1 },
  { value: "km", label: "km", factor: 1000 },
  { value: "cm", label: "cm", factor: 0.01 },
  { value: "mm", label: "mm", factor: 0.001 },
  { value: "um", label: "µm", factor: 1e-6 },
  { value: "nm", label: "nm", factor: 1e-9 },
];

const frequencyUnits = [
  { value: "Hz", label: "Hz", factor: 1 },
  { value: "kHz", label: "kHz", factor: 1e3 },
  { value: "MHz", label: "MHz", factor: 1e6 },
  { value: "GHz", label: "GHz", factor: 1e9 },
];

const formatSpeed = (value) => {
  if (value !== 0 && (Math.abs(value) >= 1e9 || Math.abs(value) < 1e-6)) {
    const [mantissa, exponent] = value.toExponential(3).split("e");
    const formattedMantissa = Number(mantissa);
    return `${formattedMantissa} × 10^${Number(exponent)}`;
  }

  return new Intl.NumberFormat(undefined, {
    maximumSignificantDigits: 8,
  }).format(value);
};

const WaveSpeedCalculator = () => {
  const [wavelength, setWavelength] = useState("0.5");
  const [wavelengthUnit, setWavelengthUnit] = useState("m");
  const [frequency, setFrequency] = useState("1000");
  const [frequencyUnit, setFrequencyUnit] = useState("Hz");
  const [speed, setSpeed] = useState(null);
  const [error, setError] = useState("");

  const updateInput = (setter) => (event) => {
    setter(event.target.value);
    setSpeed(null);
    setError("");
  };

  const calculateSpeed = (event) => {
    event.preventDefault();

    const wavelengthValue = Number(wavelength);
    const frequencyValue = Number(frequency);
    const wavelengthFactor = wavelengthUnits.find(
      (unit) => unit.value === wavelengthUnit,
    )?.factor;
    const frequencyFactor = frequencyUnits.find(
      (unit) => unit.value === frequencyUnit,
    )?.factor;

    if (
      wavelength.trim() === "" ||
      frequency.trim() === "" ||
      !Number.isFinite(wavelengthValue) ||
      !Number.isFinite(frequencyValue) ||
      wavelengthValue <= 0 ||
      frequencyValue <= 0
    ) {
      setError("Enter a valid positive wavelength and frequency.");
      setSpeed(null);
      return;
    }

    const speedInMetersPerSecond =
      wavelengthValue * wavelengthFactor * frequencyValue * frequencyFactor;

    if (!Number.isFinite(speedInMetersPerSecond)) {
      setError("The entered values are too large to calculate.");
      setSpeed(null);
      return;
    }

    setError("");
    setSpeed(speedInMetersPerSecond);
  };

  return (
    <div className={styles.waveSpeedCalculatorContainer}>
      <form className={styles.waveSpeedCalculator} onSubmit={calculateSpeed} noValidate>
        <div className={styles.header}>
          <CalculatorPageHeading>Wave Speed Calculator</CalculatorPageHeading>
          <p>Calculate wave speed from wavelength and frequency</p>
        </div>

        <div className={styles.inputGroup}>
          <label htmlFor="wave-wavelength">Wavelength (λ)</label>
          <div className={styles.valueWithUnit}>
            <input
              id="wave-wavelength"
              type="number"
              min="0"
              step="any"
              inputMode="decimal"
              value={wavelength}
              onChange={updateInput(setWavelength)}
            />
            <select
              value={wavelengthUnit}
              onChange={updateInput(setWavelengthUnit)}
              aria-label="Wavelength unit"
            >
              {wavelengthUnits.map((unit) => (
                <option key={unit.value} value={unit.value}>
                  {unit.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className={styles.inputGroup}>
          <label htmlFor="wave-frequency">Wave Frequency (f)</label>
          <div className={styles.valueWithUnit}>
            <input
              id="wave-frequency"
              type="number"
              min="0"
              step="any"
              inputMode="decimal"
              value={frequency}
              onChange={updateInput(setFrequency)}
            />
            <select
              value={frequencyUnit}
              onChange={updateInput(setFrequencyUnit)}
              aria-label="Frequency unit"
            >
              {frequencyUnits.map((unit) => (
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

        {speed !== null && (
          <div className={styles.resultContainer} aria-live="polite">
            <div className={styles.resultLabel}>Wave Speed</div>
            <div className={styles.resultValue}>
              {formatSpeed(speed)} m/s
            </div>
            <div className={styles.resultRowSecondary}>
              <span>Speed in Kilometers per Second:</span>
              <span>{formatSpeed(speed / 1000)} km/s</span>
            </div>
          </div>
        )}
      </form>
    </div>
  );
};

export default WaveSpeedCalculator;

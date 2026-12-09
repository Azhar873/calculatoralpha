import { useState } from "react";

const formatNumber = (value, digits = 2) =>
  Number(value).toLocaleString(undefined, { maximumFractionDigits: digits });

function useAutomotiveCalculator(initialValues, calculate) {
  const [values, setValues] = useState(initialValues);
  const [results, setResults] = useState(null);
  const [error, setError] = useState("");

  const handleChange = ({ target }) => {
    setValues((current) => ({ ...current, [target.name]: target.value }));
    setResults(null);
    setError("");
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const parsedValues = {};
    for (const [key, rawValue] of Object.entries(values)) {
      if (rawValue.trim() === "") {
        setResults(null);
        setError("Enter a value for every field.");
        return;
      }
      parsedValues[key] = Number(rawValue);
      if (!Number.isFinite(parsedValues[key])) {
        setResults(null);
        setError("Enter valid numbers in every field.");
        return;
      }
    }

    const nextResults = calculate(parsedValues);
    if (!Array.isArray(nextResults)) {
      setResults(null);
      setError(nextResults.error);
      return;
    }
    setError("");
    setResults(nextResults);
  };

  const handleReset = () => {
    setValues(initialValues);
    setResults(null);
    setError("");
  };

  return { values, handleChange, handleSubmit, handleReset, results, error };
}

export { formatNumber, useAutomotiveCalculator };

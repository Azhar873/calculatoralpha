import CalculatorPageHeading from "../../CalculatorPageHeading";

function AutomotiveCalculatorLayout({
  styles,
  title,
  description,
  note,
  fields,
  onSubmit,
  onReset,
  results,
  error,
}) {
  return (
    <section className={styles.container}>
      <header className={styles.header}>
        <CalculatorPageHeading>{title}</CalculatorPageHeading>
        <p>{description}</p>
      </header>
      <form onSubmit={onSubmit} noValidate>
        <div className={styles.fields}>
          {fields.map((field) => {
            const inputId = `${field.name}-input`;
            return (
              <div className={styles.inputGroup} key={field.name}>
                <label htmlFor={inputId}>
                  {field.label}{field.unit ? ` (${field.unit})` : ""}
                </label>
                <input
                  id={inputId}
                  name={field.name}
                  type="number"
                  min={field.min}
                  max={field.max}
                  step={field.step || "any"}
                  value={field.value}
                  onChange={field.onChange}
                  inputMode="decimal"
                />
              </div>
            );
          })}
        </div>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <div className={styles.actions}>
          <button className={styles.calculateBtn} type="submit">Calculate</button>
          <button className={styles.resetBtn} type="button" onClick={onReset}>Reset</button>
        </div>
      </form>
      {results && (
        <div className={styles.resultContainer} aria-live="polite">
          <h2>Results</h2>
          <div className={styles.resultGrid}>
            {results.map((item) => (
              <div className={styles.resultItem} key={item.label}>
                <p>{item.label}</p>
                <strong>{item.value}</strong>
              </div>
            ))}
          </div>
        </div>
      )}
      <p className={styles.note}>{note}</p>
    </section>
  );
}

export default AutomotiveCalculatorLayout;

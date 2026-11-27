import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, Link } from "react-router-dom";
import SEO from "../components/SEO/SEO";
import NotFound from "./NotFound";
import { useCalculators } from "../context/CalculatorsContext";
import CalculatorHeadingContext from "../context/CalculatorHeadingContext";
import { submitContactForm } from "../services/api";
import { loadMathJax } from "../services/mathJax";
import AgeCalculator from "../components/calculators/AgeCalculator/AgeCalculator";
import ActivationEnergyCalculator from "../components/calculators/ActivationEnergyCalculator/ActivationEnergyCalculator";
import AngleOfDeviationCalculator from "../components/calculators/AngleOfDeviationCalculator/AngleOfDeviationCalculator";
import AIChatAssistant from "../components/calculators/AIChatAssistant/AIChatAssistant";
import AITranslator from "../components/calculators/AITranslator/AITranslator";
import AIQuestionGenerator from "../components/calculators/AIQuestionGenerator/AIQuestionGenerator";
import AmortizationCalculator from "../components/calculators/AmortizationCalculator/AmortizationCalculator";
import AspectRatioCalculator from "../components/calculators/AspectRatioCalculator/AspectRatioCalculator";
import AverageTimeCalculator from "../components/calculators/AverageTimeCalculator/AverageTimeCalculator";
import AverageAtomicMassCalculator from "../components/calculators/AverageAtomicMassCalculator/AverageAtomicMassCalculator";
import AutoLoanCalculator from "../components/calculators/AutoLoanCalculator/AutoLoanCalculator";
import BMICalculator from "../components/calculators/BMICalculator/BMICalculator";
import BMRCalculator from "../components/calculators/BMRCalculator/BMRCalculator";
import BetaCalculator from "../components/calculators/BetaCalculator/BetaCalculator";
import BodyFatCalculator from "../components/calculators/BodyFatCalculator/BodyFatCalculator";
import BloodPressureCalculator from "../components/calculators/BloodPressureCalculator/BloodPressureCalculator";
import BoyleLawCalculator from "../components/calculators/BoylesLawCalculator/BoylesLawCalculator";
import CalorieCalculator from "../components/calculators/CalorieCalculator/CalorieCalculator";
import CaloriesBurnCalculator from "../components/calculators/CaloriesBurnCalculator/CaloriesBurnCalculator";
import CashBackCalculator from "../components/calculators/CashBackCalculator/CashBackCalculator";
import CapacitanceCalculator from "../components/calculators/CapacitanceCalculator/CapacitanceCalculator";
import CeilingFanSizeCalculator from "../components/calculators/CeilingFanSizeCalculator/CeilingFanSizeCalculator";
import CholesterolRatioCalculator from "../components/calculators/CholesterolRatioCalculator/CholesterolRatioCalculator";
import CompoundInterestCalculator from "../components/calculators/CompoundInterestCalculator/CompoundInterestCalculator";
import ConcreteCalculator from "../components/calculators/ConcreteCalculator/ConcreteCalculator";
import ConversionCalculator from "../components/calculators/ConversionCalculator/ConversionCalculator";
import CurtainSizeCalculator from "../components/calculators/CurtainSizeCalculator/CurtainSizeCalculator";
import DiabetesRiskCalculator from "../components/calculators/DiabetesRiskCalculator/DiabetesRiskCalculator";
import DateCalculator from "../components/calculators/DateCalculator/DateCalculator";
import DueDateCalculator from "../components/calculators/DueDateCalculator/DueDateCalculator";
import DBmToWattsCalculator from "../components/calculators/DBmToWattsCalculator/DBmToWattsCalculator";
import DilutionRatioCalculator from "../components/calculators/DilutionRatioCalculator/DilutionRatioCalculator";
import ElectricFluxCalculator from "../components/calculators/ElectricFluxCalculator/ElectricFluxCalculator";
import ElectricPotentialCalculator from "../components/calculators/ElectricPotentialCalculator/ElectricPotentialCalculator";
import DBmToMilliwattsCalculator from "../components/calculators/DBmToMilliwattsCalculator/DBmToMilliwattsCalculator";
import FactorialCalculator from "../components/calculators/FactorialCalculator/FactorialCalculator";
import MilliwattsToDBmCalculator from "../components/calculators/MilliwattsToDBmCalculator/MilliwattsToDBmCalculator";
import FinanceCalculator from "../components/calculators/FinanceCalculator/FinanceCalculator";
import FractionCalculator from "../components/calculators/FractionCalculator/FractionCalculator";
import GPACalculator from "../components/calculators/GPACalculator/GPACalculator";
import GPMCalculator from "../components/calculators/GPMCalculator/GPMCalculator";
import GravitationalForceCalculator from "../components/calculators/GravitationalForceCalculator/GravitationalForceCalculator";
import GradeCalculator from "../components/calculators/GradeCalculator/GradeCalculator";
import HookesLawCalculator from "../components/calculators/HookesLawCalculator/HookesLawCalculator";
import HoursCalculator from "../components/calculators/HoursCalculator/HoursCalculator";
import IdealWeightCalculator from "../components/calculators/IdealWeightCalculator/IdealWeightCalculator";
import IncomeTaxCalculator from "../components/calculators/IncomeTaxCalculator/IncomeTaxCalculator";
import InflationCalculator from "../components/calculators/InflationCalculator/InflationCalculator";
import InterestCalculator from "../components/calculators/InterestCalculator/InterestCalculator";
import InterestRateCalculator from "../components/calculators/InterestRateCalculator/InterestRateCalculator";
import InvestmentCalculator from "../components/calculators/InvestmentCalculator/InvestmentCalculator";
import LoanCalculator from "../components/calculators/LoanCalculator/LoanCalculator";
import LoanEMICalculator from "../components/calculators/LoanEMICalculator/LoanEMICalculator";
import MacronutrientCalculator from "../components/calculators/MacronutrientCalculator/MacronutrientCalculator";
import MeanCalculator from "../components/calculators/MeanCalculator/MeanCalculator";
import OhmsLawCalculator from "../components/calculators/OhmsLawCalculator/OhmsLawCalculator";
import OrbitalSpeedCalculator from "../components/calculators/OrbitalSpeedCalculator/OrbitalSpeedCalculator";
import ProjectileMotionCalculator from "../components/calculators/ProjectileMotionCalculator/ProjectileMotionCalculator";
import MortgageCalculator from "../components/calculators/MortgageCalculator/MortgageCalculator";
import PaceCalculator from "../components/calculators/PaceCalculator/PaceCalculator";
import PasswordGenerator from "../components/calculators/PasswordGenerator/PasswordGenerator";
import PaymentCalculator from "../components/calculators/PaymentCalculator/PaymentCalculator";
import PercentageCalculator from "../components/calculators/PercentageCalculator/PercentageCalculator";
import PipeWeightCalculator from "../components/calculators/PipeWeightCalculator/PipeWeightCalculator";
import PipeVolumeCalculator from "../components/calculators/PipeVolumeCalculator/PipeVolumeCalculator";
import PipeScheduleLookup from "../components/calculators/PipeScheduleLookup/PipeScheduleLookup";
import PipeCostEstimator from "../components/calculators/PipeCostEstimator/PipeCostEstimator";
import PregnancyCalculator from "../components/calculators/PregnancyCalculator/PregnancyCalculator";
import PregnancyConceptionCalculator from "../components/calculators/PregnancyConceptionCalculator/PregnancyConceptionCalculator";
import RandomNumberGenerator from "../components/calculators/RandomNumberGenerator/RandomNumberGenerator";
import ReadingTimeCalculator from "../components/calculators/ReadingTimeCalculator/ReadingTimeCalculator";
import RetirementCalculator from "../components/calculators/RetirementCalculator/RetirementCalculator";
import SalaryCalculator from "../components/calculators/SalaryCalculator/SalaryCalculator";
import SampleDistributionCalculator from "../components/calculators/SampleDistributionCalculator/SampleDistributionCalculator";
import SalesTaxCalculator from "../components/calculators/SalesTaxCalculator/SalesTaxCalculator";
import ScientificCalculator from "../components/calculators/ScientificCalculator/ScientificCalculator";
import ScatterPlotMaker from "../components/calculators/ScatterPlotMaker/ScatterPlotMaker";
import SavingsGoalCalculator from "../components/calculators/SavingsGoalCalculator/SavingsGoalCalculator";
import SSECalculator from "../components/calculators/SSECalculator/SSECalculator";
// import ScreenshotCalculatorPage from "./ScreenshotCalculatorPage";
import StandardDeviationCalculator from "../components/calculators/StandardDeviationCalculator/StandardDeviationCalculator";
import SubnetCalculator from "../components/calculators/SubnetCalculator/SubnetCalculator";
import WaterIntakeCalculator from "../components/calculators/WaterIntakeCalculator/WaterIntakeCalculator";
import WeightGainCalculator from "../components/calculators/WeightGainCalculator/WeightGainCalculator";
import WeightLossCalculator from "../components/calculators/WeightLossCalculator/WeightLossCalculator";
import VO2MaxCalculator from "../components/calculators/VO2MaxCalculator/VO2MaxCalculator";
import TimeCalculator from "../components/calculators/TimeCalculator/TimeCalculator";
import TriangleCalculator from "../components/calculators/TriangleCalculator/TriangleCalculator";
import UnitConverter from "../components/calculators/UnitConverter/UnitConverter";
import VATGSTCalculator from "../components/calculators/VATGSTCalculator/VATGSTCalculator";
import VelocityCalculator from "../components/calculators/VelocityCalculator/VelocityCalculator";
import VoltageDropCalculator from "../components/calculators/VoltageDropCalculator/VoltageDropCalculator";
import WattsToDBmCalculator from "../components/calculators/WattsToDBmCalculator/WattsToDBmCalculator";
import WaveSpeedCalculator from "../components/calculators/WaveSpeedCalculator/WaveSpeedCalculator";
import WordsPerMinuteCalculator from "../components/calculators/WordsPerMinuteCalculator/WordsPerMinuteCalculator";
import WorkPowerEnergyCalculator from "../components/calculators/WorkPowerEnergyCalculator/WorkPowerEnergyCalculator";
import "./CalculatorPage.css";

const calculatorComponents = {
  "chat-with-ai": AIChatAssistant,
  "ai-translator": AITranslator,
  "ai-question-generator": AIQuestionGenerator,
  "age-calculator": AgeCalculator,
  "activation-energy-calculator": ActivationEnergyCalculator,
  "angle-of-deviation-calculator": AngleOfDeviationCalculator,
  "amortization-calculator": AmortizationCalculator,
  "aspect-ratio-calculator": AspectRatioCalculator,
  "average-time-calculator": AverageTimeCalculator,
  "average-atomic-mass-calculator": AverageAtomicMassCalculator,
  "auto-loan-calculator": AutoLoanCalculator,
  "bmi-calculator": BMICalculator,
  "bmr-calculator": BMRCalculator,
  "beta-calculator": BetaCalculator,
  "blood-pressure-calculator": BloodPressureCalculator,
  "body-fat-calculator": BodyFatCalculator,
  "boyles-law-calculator": BoyleLawCalculator,
  "calorie-calculator": CalorieCalculator,
  "calories-burn-calculator": CaloriesBurnCalculator,
  "cash-back-calculator": CashBackCalculator,
  "capacitance-calculator": CapacitanceCalculator,
  "ceiling-fan-size-calculator": CeilingFanSizeCalculator,
  "cholesterol-ratio-calculator": CholesterolRatioCalculator,
  "compound-interest-calculator": CompoundInterestCalculator,
  "concrete-calculator": ConcreteCalculator,
  "conversion-calculator": ConversionCalculator,
  "curtain-size-calculator": CurtainSizeCalculator,
  "date-calculator": DateCalculator,
  "due-date-calculator": DueDateCalculator,
  "diabetes-risk-calculator": DiabetesRiskCalculator,
  "dbm-to-watts-calculator": DBmToWattsCalculator,
  "dbm-to-milliwatts-calculator": DBmToMilliwattsCalculator,
  "dilution-ratio-calculator": DilutionRatioCalculator,
  "electric-flux-calculator": ElectricFluxCalculator,
  "electric-potential-calculator": ElectricPotentialCalculator,
  "factorial-calculator": FactorialCalculator,
  "finance-calculator": FinanceCalculator,
  "fraction-calculator": FractionCalculator,
  "gravitational-force-calculator": GravitationalForceCalculator,
  "gpm-calculator": GPMCalculator,
  "gpa-calculator": GPACalculator,
  "grade-calculator": GradeCalculator,
  "hookes-law-calculator": HookesLawCalculator,
  "hours-calculator": HoursCalculator,
  "ideal-weight-calculator": IdealWeightCalculator,
  "income-tax-calculator": IncomeTaxCalculator,
  "inflation-calculator": InflationCalculator,
  "interest-calculator": InterestCalculator,
  "interest-rate-calculator": InterestRateCalculator,
  "investment-calculator": InvestmentCalculator,
  "loan-calculator": LoanCalculator,
  "loan-emi-calculator": LoanEMICalculator,
  "macronutrient-calculator": MacronutrientCalculator,
  "mean-calculator": MeanCalculator,
  "milliwatts-to-dbm-calculator": MilliwattsToDBmCalculator,
  "mortgage-calculator": MortgageCalculator,
  "ohms-law-calculator": OhmsLawCalculator,
  "orbital-speed-calculator": OrbitalSpeedCalculator,
  "pace-calculator": PaceCalculator,
  "password-generator": PasswordGenerator,
  "payment-calculator": PaymentCalculator,
  "percentage-calculator": PercentageCalculator,
  "projectile-motion-calculator": ProjectileMotionCalculator,
  "pipe-weight-calculator": PipeWeightCalculator,
  "pipe-volume-calculator": PipeVolumeCalculator,
  "pipe-schedule-lookup": PipeScheduleLookup,
  "pipe-cost-estimator": PipeCostEstimator,
  "pregnancy-calculator": PregnancyCalculator,
  "pregnancy-conception-calculator": PregnancyConceptionCalculator,
  "random-number-generator": RandomNumberGenerator,
  "reading-time-calculator": ReadingTimeCalculator,
  "retirement-calculator": RetirementCalculator,
  "salary-calculator": SalaryCalculator,
  "sample-distribution-calculator": SampleDistributionCalculator,
  "sales-tax-calculator": SalesTaxCalculator,
  "scatter-plot-maker": ScatterPlotMaker,
  "savings-goal-calculator": SavingsGoalCalculator,
  "sse-calculator": SSECalculator,
  "scientific-calculator": ScientificCalculator,
  // "screenshot-calculator": ScreenshotCalculatorPage,
  "standard-deviation-calculator": StandardDeviationCalculator,
  "subnet-calculator": SubnetCalculator,
  "time-calculator": TimeCalculator,
  "triangle-calculator": TriangleCalculator,
  "unit-converter": UnitConverter,
  "vat-gst-calculator": VATGSTCalculator,
  "velocity-calculator": VelocityCalculator,
  "voltage-drop-calculator": VoltageDropCalculator,
  "words-per-minute-calculator": WordsPerMinuteCalculator,
  "vo2-max-calculator": VO2MaxCalculator,
  "water-intake-calculator": WaterIntakeCalculator,
  "weight-gain-calculator": WeightGainCalculator,
  "weight-loss-calculator": WeightLossCalculator,
  "watts-to-dbm-calculator": WattsToDBmCalculator,
  "wave-speed-calculator": WaveSpeedCalculator,
  "work-power-energy-calculator": WorkPowerEnergyCalculator,
};

const getIconUrl = (iconPath) => {
  if (!iconPath) return "";
  if (iconPath.startsWith("http")) return iconPath;

  const apiBase = import.meta.env.VITE_API_URL || "";
  const baseUrl = apiBase.replace(/\/api\/?$/, "");

  if (iconPath.startsWith("/")) {
    return `${baseUrl}${iconPath}`;
  }
  if (iconPath.startsWith("uploads/")) {
    return `${baseUrl}/${iconPath}`;
  }

  return `${baseUrl}/uploads/icons/${iconPath}`;
};

const createDescriptionContent = (description = "", renderMath = false) => {
  if (typeof DOMParser === "undefined") {
    return { html: description, headings: [] };
  }

  const document = new DOMParser().parseFromString(description, "text/html");
  if (renderMath) {
    document.querySelectorAll("code").forEach((code) => {
      if (/\\\(|\\\[/.test(code.textContent)) {
        code.replaceWith(document.createTextNode(code.textContent));
      }
    });

    document.querySelectorAll("pre").forEach((codeBlock) => {
      const equation = codeBlock.textContent.trim();
      if (!equation) return;

      const mathBlock = document.createElement("div");
      mathBlock.className = "calculator-page__math";
      mathBlock.textContent =
        equation.startsWith("\\[") && equation.endsWith("\\]")
          ? equation
          : `\\[${equation}\\]`;
      codeBlock.replaceWith(mathBlock);
    });
  }

  const usedIds = new Set();
  const headings = Array.from(document.querySelectorAll("h2, h3"))
    .map((heading, index) => {
      const text = heading.textContent.trim();
      if (!text) return null;

      const baseId = text
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || `section-${index + 1}`;
      let id = baseId;
      let suffix = 2;

      while (usedIds.has(id)) {
        id = `${baseId}-${suffix}`;
        suffix += 1;
      }

      usedIds.add(id);
      heading.id = id;
      return { id, text };
    })
    .filter(Boolean);

  return { html: document.body.innerHTML, headings };
};

const CalculatorPage = ({ calculatorSlug: propCalculatorSlug }) => {
  const { calculatorSlug, slug } = useParams();
  const resolvedSlug = propCalculatorSlug || calculatorSlug || slug;
  const { calculatorsData = [], isLoading, error } = useCalculators();
  const [feedbackForm, setFeedbackForm] = useState({ email: "", message: "" });
  const [feedbackStatus, setFeedbackStatus] = useState({
    state: "idle",
    message: "",
  });
  const [sidebarSectionsOpen, setSidebarSectionsOpen] = useState({
    related: true,
    categories: true,
  });

  const toggleSidebarSection = (section) => {
    setSidebarSectionsOpen((current) => ({
      ...current,
      [section]: !current[section],
    }));
  };

  const handleFeedbackChange = (event) => {
    const { name, value } = event.target;
    setFeedbackForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleFeedbackSubmit = async (event) => {
    event.preventDefault();
    setFeedbackStatus({ state: "loading", message: "Sending..." });

    try {
      const response = await submitContactForm({
        name: "Calculator Feedback",
        email: feedbackForm.email,
        subject: `${calculator?.name || "Calculator"} feedback`,
        message: feedbackForm.message,
      });
      setFeedbackForm({ email: "", message: "" });
      setFeedbackStatus({
        state: "success",
        message: response.message || "Thank you for your feedback.",
      });
    } catch (feedbackError) {
      setFeedbackStatus({
        state: "error",
        message: feedbackError.message || "Unable to send feedback.",
      });
    }
  };

  const normalizeCalculatorId = (calc) =>
    (calc.path || `/${calc.slug || ""}`)
      .replace(/\/+/g, "/")
      .replace(/^\//, "");

  const getCalculatorUrl = (calc) => {
    const rawPath = calc.path || `/${calc.slug || ""}`;
    return rawPath.startsWith("/") ? rawPath : `/${rawPath}`;
  };

  const matchesCalculatorSlug = useMemo(
    () => (calc, slug) => {
      const normalizedPath = normalizeCalculatorId(calc);
      return (
        calc.slug === slug || normalizedPath === slug || calc.path === `/${slug}`
      );
    },
    [],
  );

  const calculator = useMemo(() => {
    if (!resolvedSlug) return null;

    const flatCalculators = calculatorsData.flatMap(
      (category) => category.calculators || [],
    );
    const slugValue = resolvedSlug.replace(/^\//, "");

    return flatCalculators.find((calc) =>
      matchesCalculatorSlug(calc, slugValue),
    );
  }, [calculatorsData, matchesCalculatorSlug, resolvedSlug]);

  const relatedCalculators = useMemo(() => {
    if (!resolvedSlug || !calculator) return [];

    const slugValue = resolvedSlug.replace(/^\//, "");
    const category = calculatorsData.find((category) =>
      (category.calculators || []).some((calc) =>
        matchesCalculatorSlug(calc, slugValue),
      ),
    );

    if (!category) return [];

    return (category.calculators || [])
      .filter((calc) => !matchesCalculatorSlug(calc, slugValue))
      .slice(0, 5);
  }, [calculatorsData, calculator, matchesCalculatorSlug, resolvedSlug]);

  const currentCategory = useMemo(
    () =>
      calculatorsData.find((category) =>
        (category.calculators || []).some((calc) =>
          matchesCalculatorSlug(calc, resolvedSlug?.replace(/^\//, "")),
        ),
      ),
    [calculatorsData, matchesCalculatorSlug, resolvedSlug],
  );
  const descriptionRef = useRef(null);
  const descriptionHasMath = Boolean(
    calculator?.description?.includes("\\(") ||
      calculator?.description?.includes("\\["),
  );
  const mathjaxEnabled =
    Number(calculator?.mathjax) === 1 || descriptionHasMath;
  const descriptionContent = useMemo(
    () => createDescriptionContent(calculator?.description, mathjaxEnabled),
    [calculator?.description, mathjaxEnabled],
  );

  useEffect(() => {
    if (!mathjaxEnabled || !descriptionRef.current) return undefined;

    let cancelled = false;
    const contentElement = descriptionRef.current;

    loadMathJax()
      .then((mathJax) => {
        if (cancelled || !contentElement?.isConnected) return;
        mathJax.typesetClear?.([contentElement]);
        return mathJax.typesetPromise([contentElement]);
      })
      .catch((error) => {
        console.error("Failed to render calculator equations", error);
      });

    return () => {
      cancelled = true;
      if (window.MathJax?.typesetClear && contentElement) {
        window.MathJax.typesetClear([contentElement]);
      }
    };
  }, [descriptionContent.html, mathjaxEnabled]);

  if (isLoading) {
    return (
      <div
        style={{
          padding: "2rem",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "60vh",
        }}
      >
        <style>{`
          .page-view-loader {
            width: 50px;
            aspect-ratio: 1;
            display: grid;
            border: 4px solid #1e1b4b;
            border-radius: 50%;
            border-color: #fff #1e1b4b;
            animation: l16 1s infinite linear;
          }
          .page-view-loader::before,
          .page-view-loader::after {
            content: "";
            grid-area: 1/1;
            margin: 2px;
            border: inherit;
            border-radius: 50%;
          }
          .page-view-loader::before {
            border-color: #5844E7 #1e1b4b;
            animation: inherit;
            animation-duration: 0.5s;
            animation-direction: reverse;
          }
          .page-view-loader::after {
            margin: 8px;
          }
          @keyframes l16 {
            100% {
              transform: rotate(1turn);
            }
          }
        `}</style>
        <div className="page-view-loader" aria-label="Loading" />
        <p style={{ marginTop: "1rem", color: "#1e1b4b" }}>Loading page...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="calculator-page">
        <div className="calculator-page__status">
          Error loading calculator: {error}
        </div>
      </div>
    );
  }

  if (!calculator) {
    return <NotFound />;
  }

  const CalculatorComponent = calculatorComponents[calculator.slug];
  const categorySlug = calculator.category_slug || calculator.category;
  const categoryName = calculator.category_name || categorySlug;
  const displayHeading = calculator.heading?.trim() || calculator.name;
  const pageTitle = calculator.meta_title || calculator.name;
  const pageDescription =
    calculator.meta_description ||
    calculator.description ||
    calculator.heading ||
    "";
  const pageKeywords = calculator.meta_keywords || "";

  return (
    <div className="calculator-page">
      <nav className="calculator-page__breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span aria-hidden="true">/</span>
        {categorySlug ? (
          <>
            <Link to={`/${categorySlug}`}>{categoryName}</Link>
            <span aria-hidden="true">/</span>
          </>
        ) : null}
        <span aria-current="page">{calculator.name}</span>
      </nav>

      <SEO
        title={pageTitle}
        description={pageDescription}
        keywords={pageKeywords}
      />

      <div className="calculator-page__layout">
        <main className="calculator-page__main">
          <div className="calculator-page__calculator-container">
            {CalculatorComponent ? (
              <CalculatorHeadingContext.Provider value={displayHeading}>
                <CalculatorComponent />
              </CalculatorHeadingContext.Provider>
            ) : (
              <>
                <h1 className="calculator-page__heading">{displayHeading}</h1>
                <div className="calculator-page__status">
                  Calculator component not available for this slug.
                </div>
              </>
            )}
          </div>
          <div className="calculator-page__content-row">
            <div className="calculator-page__support-column">
              {descriptionContent.headings.length > 0 && (
                <nav className="calculator-page__toc" aria-label="Table of contents">
                  <h2>Table of Content</h2>
                  <ul>
                    {descriptionContent.headings.map((heading) => (
                      <li key={heading.id}>
                        <a href={`#${heading.id}`}>{heading.text}</a>
                      </li>
                    ))}
                  </ul>
                </nav>
              )}
              <section className="calculator-page__feedback" aria-labelledby="feedback-title">
                <h2 id="feedback-title">Give feedback</h2>
                {feedbackStatus.state !== "idle" && (
                  <p
                    className={`calculator-page__feedback-status calculator-page__feedback-status--${feedbackStatus.state}`}
                    role="status"
                  >
                    {feedbackStatus.message}
                  </p>
                )}
                <form onSubmit={handleFeedbackSubmit}>
                  <label htmlFor="calculator-feedback-email">Your Email</label>
                  <input
                    id="calculator-feedback-email"
                    type="email"
                    name="email"
                    placeholder="e.g. example@gmail.com"
                    value={feedbackForm.email}
                    onChange={handleFeedbackChange}
                    required
                  />
                  <label htmlFor="calculator-feedback-message">
                    What suggestions do you have for improvement?
                  </label>
                  <textarea
                    id="calculator-feedback-message"
                    name="message"
                    value={feedbackForm.message}
                    onChange={handleFeedbackChange}
                    required
                    rows={5}
                  />
                  <button type="submit" disabled={feedbackStatus.state === "loading"}>
                    {feedbackStatus.state === "loading" ? "Sending..." : "Submit"}
                  </button>
                </form>
              </section>
            </div>

            <div className="calculator-page__description">
              <h2 className="calculator-page__description-title">Description</h2>
              {calculator.description ? (
                <div
                  ref={descriptionRef}
                  className="calculator-page__description-content"
                  dangerouslySetInnerHTML={{ __html: descriptionContent.html }}
                />
              ) : (
                <p>No description available.</p>
              )}
            </div>
          </div>
        </main>

        <aside className="calculator-page__sidebar">
          {relatedCalculators.length > 0 && (
            <section className="calculator-page__sidebar-section">
              <div className="calculator-page__sidebar-section-header">
                <h2 id="related-calculators-heading">Related Calculators</h2>
                <button
                  type="button"
                  className="calculator-page__sidebar-toggle"
                  aria-expanded={sidebarSectionsOpen.related}
                  aria-controls="related-calculators-list"
                  aria-label={`${sidebarSectionsOpen.related ? "Collapse" : "Expand"} related calculators`}
                  onClick={() => toggleSidebarSection("related")}
                >
                  {sidebarSectionsOpen.related ? "−" : "+"}
                </button>
              </div>
              <div
                className={`calculator-page__sidebar-section-content${sidebarSectionsOpen.related ? "" : " is-collapsed"}`}
                aria-hidden={!sidebarSectionsOpen.related}
              >
                <div className="calculator-page__sidebar-section-inner">
                  <ul id="related-calculators-list">
                    {relatedCalculators.map((related) => (
                      <li key={related.path || related.slug}>
                        <Link to={getCalculatorUrl(related)}>
                          {related.name || related.title || related.slug}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
          )}

          <section className="calculator-page__sidebar-section">
            <div className="calculator-page__sidebar-section-header">
              <h2 id="calculator-categories-heading">Categories</h2>
              <button
                type="button"
                className="calculator-page__sidebar-toggle"
                aria-expanded={sidebarSectionsOpen.categories}
                aria-controls="calculator-categories-list"
                aria-label={`${sidebarSectionsOpen.categories ? "Collapse" : "Expand"} categories`}
                onClick={() => toggleSidebarSection("categories")}
              >
                {sidebarSectionsOpen.categories ? "−" : "+"}
              </button>
            </div>
            <div
              className={`calculator-page__sidebar-section-content${sidebarSectionsOpen.categories ? "" : " is-collapsed"}`}
              aria-hidden={!sidebarSectionsOpen.categories}
            >
              <div className="calculator-page__sidebar-section-inner">
                <ul id="calculator-categories-list" className="calculator-page__category-list">
                  {calculatorsData.map((category) => (
                    <li
                      key={category.slug}
                      className={category.slug === currentCategory?.slug ? "active" : ""}
                    >
                      <Link to={`/${category.slug}`}>
                        {category.icon && (
                          <img src={getIconUrl(category.icon)} alt="" />
                        )}
                        <span>{category.title || category.name}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
};

export default CalculatorPage;

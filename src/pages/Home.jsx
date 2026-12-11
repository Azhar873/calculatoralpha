import CategoryCard from "../components/CategoryCard";
import ScientificCalculator from "../components/calculators/ScientificCalculator/ScientificCalculator";
import SEO from "../components/SEO/SEO";
import { organizationSchema } from "../utils/seo-config";
import "./Home.css";
import { useCalculators } from "../context/CalculatorsContext";

const isOtherCategory = (category) =>
  [category.title, category.name, category.slug].some((value) => {
    const normalized = (value || "").toLowerCase().replace(/[^a-z0-9]/g, "");
    return normalized === "other" ||
      normalized === "othercalculators" ||
      normalized.endsWith("other");
  });

function Home() {
  const { calculatorsData: categories, isLoading } = useCalculators();
  const visibleCategories = categories
    ? categories
        .filter(
          (category) =>
            (Array.isArray(category.calculators) &&
              category.calculators.length > 0) ||
            isOtherCategory(category),
        )
        .sort((left, right) => {
          const leftIsOther = isOtherCategory(left);
          const rightIsOther = isOtherCategory(right);
          if (leftIsOther === rightIsOther) return 0;
          return leftIsOther ? 1 : -1;
        })
    : [];

  console.log("Home categories:", categories);

  return (
    <div className="home">
      <SEO pageKey="home" schemaData={organizationSchema} />
      <div className="hero-section">
        <div className="container">
          <div className="hero-content">
            <div className="hero-text">
              <h1 className="hero-title">
                Free Online <span className="gradient-text">Calculators</span>
              </h1>
              <p className="hero-description">
                Professional calculators for math, finance, fitness, and more.
                Fast, accurate, and easy to use.
              </p>
            </div>

            <div className="featured-calculator">
              <ScientificCalculator className="home-featured-calculator" headingLevel="h3" isHomePage />
            </div>
          </div>
        </div>
      </div>

      <div className="features-section">
        <div className="container">
          <div className="features-grid">
            <div className="feature-item">
              <div className="feature-icon">⚡</div>
              <h3>Fast & Accurate</h3>
              <p>Instant calculations with precision you can trust</p>
            </div>
            <div className="feature-item">
              <div className="feature-icon">📱</div>
              <h3>Mobile Friendly</h3>
              <p>Works perfectly on all devices and screen sizes</p>
            </div>
            <div className="feature-item">
              <div className="feature-icon">🎨</div>
              <h3>Modern Design</h3>
              <p>Beautiful, intuitive interface for the best experience</p>
            </div>
            <div className="feature-item">
              <div className="feature-icon">🔒</div>
              <h3>100% Free</h3>
              <p>No registration, no fees, no hidden costs</p>
            </div>
          </div>
        </div>
      </div>

      <div className="categories-section">
        <div className="container">
          <div className="section-header">
            <h2>Calculator Categories</h2>
            <p>Choose from our wide range of specialized calculators</p>
          </div>

          <div className="categories-grid">
            {isLoading ? (
              <div
                style={{
                  textAlign: "center",
                  gridColumn: "1 / -1",
                  padding: "40px",
                  color: "var(--text-secondary)",
                }}
              >
                Loading categories...
              </div>
            ) : visibleCategories.length > 0 ? (
              visibleCategories.map((category, index) => (
                  <CategoryCard
                    key={index}
                    slug={category.slug}
                    title={category.title}
                    icon={category.icon}
                    calculators={category.calculators || []}
                    gradient={category.gradient}
                  />
                ))
            ) : (
              <div
                style={{
                  textAlign: "center",
                  gridColumn: "1 / -1",
                  padding: "40px",
                  color: "var(--text-secondary)",
                }}
              >
                No categories found.
              </div>
            )}
          </div>
        </div>
      </div>

      <section className="about-section" aria-labelledby="about-title">
        <div className="container">
          <div className="about-card">
            <div className="about-illustration" aria-hidden="true">
              <img src="/about_us.png" alt="" className="about-illustration-image" />
            </div>
            <div className="about-divider" aria-hidden="true" />
            <div className="about-content">
              <h2 id="about-title"><span className="about-title-accent">About</span> CalculatorAlpha</h2>
              <p>
                Calculator Alpha is your go-to destination for a wide range of easy-to-use online calculators. From maths and scientific calculators to finance, health, and fitness tools, our platform makes everyday calculations simple and accessible for everyone.
              </p>
              <p>
                Whether you are solving equations, calculating percentages, working with fractions, or estimating financial payments, Calculator Alpha provides practical tools to help you get accurate results quickly. Our goal is to simplify calculations and make reliable online calculators accessible whenever you need them.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;

import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Search, Zap } from "lucide-react";
import SEO from "../components/SEO/SEO";
import { getAllCalculators, getCategoryBySlug } from "../services/api";
import { useCalculators } from "../context/CalculatorsContext";
import industrialHeroImage from "../assets/industrial-manufacturing-hero.jpg";
import "./CategoryPage.css";

const CategoryPage = () => {
  const { categorySlug, slug } = useParams();
  const currentCategorySlug = categorySlug || slug;
  const [category, setCategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [categorySearch, setCategorySearch] = useState("");
  const { calculatorsData = [] } = useCalculators();

  useEffect(() => {
    const loadCategory = async () => {
      try {
        const [data, allCalculators] = await Promise.all([
          getCategoryBySlug(currentCategorySlug),
          getAllCalculators(),
        ]);
        const matchingCategory = calculatorsData.find(
          (item) => item.slug === currentCategorySlug,
        );
        const calculatorsFromList = Array.isArray(allCalculators)
          ? allCalculators.filter(
              (calculator) =>
                calculator.category_slug === currentCategorySlug ||
                calculator.category === currentCategorySlug,
            )
          : [];
        const calculators = [
          ...(Array.isArray(data.calculators) ? data.calculators : []),
          ...calculatorsFromList,
          ...(matchingCategory?.calculators || []),
        ].filter(
          (calculator, index, list) =>
            list.findIndex(
              (item) => item.slug === calculator.slug,
            ) === index,
        );

        setCategory({
          ...data,
          calculators,
        });
      } catch (err) {
        console.error("Failed to load category", err);
        const fallbackCategory = calculatorsData.find(
          (item) => item.slug === currentCategorySlug,
        );

        if (fallbackCategory) {
          setCategory(fallbackCategory);
        } else {
          setError("Category not found.");
        }
      } finally {
        setLoading(false);
      }
    };
    loadCategory();
  }, [currentCategorySlug, calculatorsData]);

  if (loading) {
    return (
      <div className="category-page-loading">
        <div className="page-view-loader" aria-label="Loading" />
        <p>Loading page...</p>
      </div>
    );
  }

  if (error || !category) {
    return (
      <div style={{ padding: "2rem", textAlign: "center" }}>
        <h1>Category not found</h1>
      </div>
    );
  }

  const pageTitle = category.meta_title || category.name;
  const pageDescription =
    category.meta_description || category.description || "";
  const pageKeywords = category.meta_keywords || "";
  const calculators = Array.isArray(category.calculators)
    ? category.calculators
    : [];
  const firstCalculator = calculators[0];
  const visibleCalculators = calculators.filter((calculator) =>
    (calculator.name || "").toLowerCase().includes(categorySearch.toLowerCase()),
  );

  const getAssetUrl = (assetPath) => {
    if (!assetPath) return "";
    if (/^https?:\/\//i.test(assetPath)) return assetPath;

    const apiBase = import.meta.env.VITE_API_URL || "";
    const baseUrl = apiBase.replace(/\/api\/?$/, "");

    if (assetPath.startsWith("/")) {
      return `${baseUrl}${assetPath}`;
    }
    if (assetPath.startsWith("uploads/")) {
      return `${baseUrl}/${assetPath}`;
    }

    return `${baseUrl}/uploads/icons/${assetPath}`;
  };

  const isImageIcon = (iconPath) =>
    /^(https?:\/\/|\/|uploads\/)/i.test(iconPath || "") ||
    /\.(png|jpe?g|svg|webp|gif)$/i.test(iconPath || "");

  const hasHtml = (value) => /<[^>]+>/.test(value || "");

  const renderDescription = (value, className) => {
    if (!value) return null;

    return hasHtml(value) ? (
      <div
        className={className}
        dangerouslySetInnerHTML={{ __html: value }}
      />
    ) : (
      <p className={className}>{value}</p>
    );
  };

  const bannerImage = category.banner_image
    ? getAssetUrl(category.banner_image)
    : category.banner_image == null && currentCategorySlug === "industrial"
      ? industrialHeroImage
      : "";

  return (
    <div
      className="page-container category-page"
      style={{ padding: "2rem", maxWidth: 1200, margin: "0 auto" }}
    >
      <SEO
        title={pageTitle}
        description={pageDescription}
        keywords={pageKeywords}
      />
      <section className="category-hero">
        {bannerImage ? (
          <img
            className="category-hero-image"
            src={bannerImage}
            alt=""
            aria-hidden="true"
          />
        ) : (
          <div className="category-hero-fallback" aria-hidden="true" />
        )}
        <div className="category-hero-content">
          <div className="category-hero-kicker">
            {category.icon && isImageIcon(category.icon) ? (
              <img src={getAssetUrl(category.icon)} alt="" />
            ) : category.icon ? (
              <span className="category-hero-icon" aria-hidden="true">{category.icon}</span>
            ) : null}
            <span>Calculator collection</span>
          </div>
          <h1>
            {category.name}
            <span>{category.hero_subtitle || `Explore ${category.name.toLowerCase()} calculators.`}</span>
          </h1>
          {category.description ? (
            renderDescription(category.description, "category-hero-description")
          ) : (
            <p className="category-hero-description">
              Find practical {category.name.toLowerCase()} tools and get clear
              results for everyday decisions.
            </p>
          )}
          <div className="category-hero-actions">
            {firstCalculator ? (
              <Link
                className="category-primary-action"
                to={firstCalculator.path || `/${firstCalculator.slug}`}
              >
                <Zap aria-hidden="true" />
                <span>Open a calculator</span>
                <ArrowUpRight aria-hidden="true" />
              </Link>
            ) : (
              <a className="category-primary-action" href="#category-tools">
                <span>Explore calculators</span>
                <ArrowRight aria-hidden="true" />
              </a>
            )}
            <a className="category-secondary-action" href="#category-tools">
              Explore all tools
              <ArrowRight aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      <div className="category-tools-heading" id="category-tools">
        <div>
          <span className="category-section-kicker">THE TOOLKIT</span>
          <h2>{category.name} calculators</h2>
          <p>Pick a tool and get a clear result in seconds.</p>
        </div>
        <label className="category-search">
          <Search aria-hidden="true" />
          <input
            type="search"
            placeholder="Find a calculator..."
            value={categorySearch}
            onChange={(event) => setCategorySearch(event.target.value)}
            aria-label={`Search ${category.name} calculators`}
          />
          <span>{visibleCalculators.length} tools</span>
        </label>
      </div>

      {visibleCalculators.length > 0 ? (
        <div className="category-calculator-grid">
          {visibleCalculators.map((calculator, index) => (
            <Link
              key={calculator.slug}
              to={calculator.path || `/${calculator.slug}`}
              className="category-calculator-card"
            >
              <span className="category-card-index">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="category-card-name">{calculator.name}</span>
              <ArrowRight className="category-card-arrow" aria-hidden="true" />
            </Link>
          ))}
        </div>
      ) : (
        <p className="category-empty-state">
          {categorySearch
            ? `No calculators match "${categorySearch}". Try another search.`
            : "No calculators found in this category."}
        </p>
      )}
    </div>
  );
};

export default CategoryPage;

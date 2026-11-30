import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Pencil, Trash2 } from "lucide-react";
import {
  getAdminCategories,
  getAdminCalculators,
  updateAdminCalculator,
  deleteAdminCalculator,
} from "../../services/adminApi";
import { calculatorComponentOptions } from "../../components/calculators/calculatorComponentRegistry";

const categoryTerms = {
  finance: ["finance", "financial"],
  health: ["health", "fitness"],
  industrial: ["industrial"],
  math: ["math"],
  science: ["science"],
  other: ["other"],
};

const findCategoryName = (categories, group) => {
  const terms = categoryTerms[group] || [];
  return categories.find((category) => {
    const categoryText = `${category.name || ""} ${category.slug || ""}`
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");
    return terms.some((term) =>
      categoryText.includes(term.replace(/[^a-z0-9]/g, "")),
    );
  })?.name;
};

const CalculatorsList = () => {
  const [calculators, setCalculators] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [entriesPerPage, setEntriesPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [sortConfig, setSortConfig] = useState({
    key: "name",
    direction: "asc",
  });

  useEffect(() => {
    fetchCalculators();
  }, []);

  const fetchCalculators = async () => {
    try {
      const [data, categories] = await Promise.all([
        getAdminCalculators(),
        getAdminCategories(),
      ]);
      const savedCalculators = data.map((calc) => ({
        ...calc,
        is_active: Number(calc.is_active) === 1 ? 1 : 0,
        is_registry_draft: false,
      }));
      const configuredComponentKeys = new Set(
        savedCalculators
          .map((calc) => calc.component_key || calc.slug)
          .filter(Boolean),
      );
      const unconfiguredCalculators = calculatorComponentOptions
        .filter((option) => !configuredComponentKeys.has(option.key))
        .map((option) => ({
          id: `component:${option.key}`,
          component_key: option.key,
          name: option.label,
          heading: option.label,
          slug: option.key,
          category_name:
            findCategoryName(categories, option.categoryGroup) ||
            "Choose category",
          is_active: 0,
          is_registry_draft: true,
        }));

      setCalculators([...savedCalculators, ...unconfiguredCalculators]);
    } catch (error) {
      console.error("Error fetching calculators", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this calculator?")) {
      try {
        await deleteAdminCalculator(id);
        fetchCalculators();
      } catch (error) {
        alert("Failed to delete calculator", error);
      }
    }
  };

  const handleToggleActive = async (id, isActive) => {
    try {
      const nextValue = Number(isActive) === 1 ? 0 : 1;
      await updateAdminCalculator(id, { is_active: nextValue });
      await fetchCalculators();
    } catch (error) {
      alert("Failed to update calculator status", error);
    }
  };

  const filteredCalculators = calculators.filter(
    (calc) =>
      calc.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      calc.category_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      calc.slug?.toLowerCase().includes(searchTerm.toLowerCase()),
  );
  const sortedCalculators = [...filteredCalculators].sort((left, right) => {
    let leftValue;
    let rightValue;

    switch (sortConfig.key) {
      case "id":
        leftValue = left.is_registry_draft
          ? Number.MAX_SAFE_INTEGER
          : Number(left.id);
        rightValue = right.is_registry_draft
          ? Number.MAX_SAFE_INTEGER
          : Number(right.id);
        break;
      case "heading":
        leftValue = left.heading || "";
        rightValue = right.heading || "";
        break;
      case "category":
        leftValue = left.category_name || "";
        rightValue = right.category_name || "";
        break;
      case "status":
        leftValue = left.is_registry_draft
          ? "Not configured"
          : left.is_active
            ? "Active"
            : "Draft";
        rightValue = right.is_registry_draft
          ? "Not configured"
          : right.is_active
            ? "Active"
            : "Draft";
        break;
      default:
        leftValue = left.name || "";
        rightValue = right.name || "";
    }

    const comparison =
      typeof leftValue === "number" && typeof rightValue === "number"
        ? leftValue - rightValue
        : String(leftValue).localeCompare(String(rightValue), undefined, {
            numeric: true,
            sensitivity: "base",
          });

    return sortConfig.direction === "asc" ? comparison : -comparison;
  });
  const totalPages = Math.max(
    1,
    Math.ceil(sortedCalculators.length / entriesPerPage),
  );
  const visiblePage = Math.min(currentPage, totalPages);
  const firstEntryIndex = (visiblePage - 1) * entriesPerPage;
  const visibleCalculators = sortedCalculators.slice(
    firstEntryIndex,
    firstEntryIndex + entriesPerPage,
  );

  const handleSort = (key) => {
    setSortConfig((current) => ({
      key,
      direction:
        current.key === key && current.direction === "asc" ? "desc" : "asc",
    }));
    setCurrentPage(1);
  };

  const renderSortHeader = (label, key) => (
    <button
      type="button"
      onClick={() => handleSort(key)}
      style={{
        padding: 0,
        border: 0,
        background: "none",
        color: "inherit",
        font: "inherit",
        fontWeight: "inherit",
        cursor: "pointer",
      }}
      aria-label={`Sort by ${label} ${
        sortConfig.key === key && sortConfig.direction === "asc"
          ? "descending"
          : "ascending"
      }`}
    >
      {label}
      {sortConfig.key === key
        ? sortConfig.direction === "asc"
          ? " ↑"
          : " ↓"
        : ""}
    </button>
  );
  const getAriaSort = (key) =>
    sortConfig.key === key
      ? sortConfig.direction === "asc"
        ? "ascending"
        : "descending"
      : "none";

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  if (loading) {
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
  };

  return (
    <div>
      <h1 className="admin-page-title">Calculators</h1>
      <p>
        Implemented calculator types appear here automatically. Configure a
        draft before enabling it on the public site.
      </p>

      <div className="admin-card">
        <div className="admin-table-controls">
          <div>
            Show{" "}
            <input
              type="number"
              min="1"
              value={entriesPerPage}
              onChange={(event) => {
                const nextValue = Number.parseInt(event.target.value, 10);
                if (Number.isInteger(nextValue) && nextValue > 0) {
                  setEntriesPerPage(nextValue);
                  setCurrentPage(1);
                }
              }}
              style={{ width: "60px" }}
              aria-label="Entries per page"
            />{" "}
            entries
          </div>
          <div>
            <Link to="/admin/calculators/new" className="admin-btn">
              Add new Calculator
            </Link>
          </div>
        </div>
        <div
          className="admin-table-controls"
          style={{ justifyContent: "flex-end" }}
        >
          <div>
            Search:{" "}
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>
        </div>

        <table className="admin-table">
          <thead>
            <tr>
              <th aria-sort={getAriaSort("id")}>
                {renderSortHeader("#", "id")}
              </th>
              <th aria-sort={getAriaSort("name")}>
                {renderSortHeader("Calculator Name", "name")}
              </th>
              <th aria-sort={getAriaSort("heading")}>
                {renderSortHeader("Calculator Heading", "heading")}
              </th>
              <th aria-sort={getAriaSort("category")}>
                {renderSortHeader("Category", "category")}
              </th>
              <th aria-sort={getAriaSort("status")}>
                {renderSortHeader("Status", "status")}
              </th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {visibleCalculators.map((calc) => (
              <tr key={calc.id}>
                <td>{calc.is_registry_draft ? "—" : calc.id}</td>
                <td>{calc.name}</td>
                <td>{calc.heading}</td>
                <td>{calc.category_name?.toUpperCase()}</td>
                <td>
                  {calc.is_registry_draft
                    ? "Not configured"
                    : calc.is_active
                      ? "Active"
                      : "Draft"}
                </td>
                <td>
                  {calc.is_registry_draft ? (
                    <Link
                      to={`/admin/calculators/new?component=${encodeURIComponent(calc.component_key)}`}
                      className="admin-btn"
                    >
                      Configure
                    </Link>
                  ) : (
                    <>
                      <Link
                        to={`/admin/calculators/edit/${calc.id}`}
                        style={{ color: "#4caf50", marginRight: "10px" }}
                        aria-label={`Edit ${calc.name}`}
                      >
                        <Pencil size={16} />
                      </Link>
                      <button
                        onClick={() =>
                          handleToggleActive(calc.id, calc.is_active)
                        }
                        style={{
                          color: calc.is_active ? "#f39c12" : "#2e7d32",
                          background: "none",
                          border: "none",
                          cursor: "pointer",
                          marginRight: "10px",
                        }}
                      >
                        {calc.is_active ? "Disable" : "Enable"}
                      </button>
                      <button
                        onClick={() => handleDelete(calc.id)}
                        style={{
                          color: "#f44336",
                          background: "none",
                          border: "none",
                          cursor: "pointer",
                        }}
                        aria-label={`Delete ${calc.name}`}
                      >
                        <Trash2 size={16} />
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
            {filteredCalculators.length === 0 && (
              <tr>
                <td colSpan="6">No calculators found.</td>
              </tr>
            )}
          </tbody>
        </table>
        <div
          style={{
            marginTop: "1rem",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div>
            Showing{" "}
            {filteredCalculators.length === 0 ? 0 : firstEntryIndex + 1} to{" "}
            {Math.min(firstEntryIndex + entriesPerPage, filteredCalculators.length)}{" "}
            of {filteredCalculators.length} entries
            {filteredCalculators.length !== calculators.length &&
              ` (filtered from ${calculators.length} total entries)`}
          </div>
          <div style={{ display: "flex", gap: "5px" }}>
            <button
              type="button"
              className="admin-btn-outline"
              style={{ padding: "5px 10px" }}
              disabled={visiblePage === 1}
              onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
            >
              Previous
            </button>
            {Array.from({ length: totalPages }, (_, index) => index + 1).map(
              (page) => (
                <button
                  type="button"
                  key={page}
                  className={visiblePage === page ? "admin-btn" : "admin-btn-outline"}
                  style={{ padding: "5px 10px" }}
                  aria-current={visiblePage === page ? "page" : undefined}
                  onClick={() => setCurrentPage(page)}
                >
                  {page}
                </button>
              ),
            )}
            <button
              type="button"
              className="admin-btn-outline"
              style={{ padding: "5px 10px" }}
              disabled={visiblePage === totalPages}
              onClick={() =>
                setCurrentPage((page) => Math.min(totalPages, page + 1))
              }
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CalculatorsList;

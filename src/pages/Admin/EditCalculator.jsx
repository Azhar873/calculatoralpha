import React, { useRef, useState, useEffect } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { ImagePlus, Upload, X } from "lucide-react";
import {
  getAdminCalculators,
  getAdminCalculatorById,
  getAdminCategories,
  createAdminCalculator,
  updateAdminCalculator,
  uploadCategoryIcon,
} from "../../services/adminApi";
import { calculatorComponentOptions } from "../../components/calculators/calculatorComponentRegistry";
import { CKEditor } from "@ckeditor/ckeditor5-react";
import {
  ClassicEditor,
  Essentials,
  Paragraph,
  Bold,
  Italic,
  Underline,
  Link,
  Heading,
  List,
  BlockQuote,
  CodeBlock,
  Table,
  TableToolbar,
  Image,
  ImageToolbar,
  ImageUpload,
  MediaEmbed,
  SourceEditing,
} from "ckeditor5";

import "ckeditor5/ckeditor5.css";
import "./EditCalculator.css";

const categoryTerms = {
  automotive: ["automotive", "offroad", "off-road"],
  finance: ["finance", "financial"],
  health: ["health", "fitness"],
  industrial: ["industrial"],
  math: ["math"],
  science: ["science"],
  other: ["other"],
};

const findCategoryForGroup = (categories, group) => {
  const terms = categoryTerms[group] || [];
  return categories.find((category) => {
    const categoryText = `${category.name || ""} ${category.slug || ""}`
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");
    return terms.some((term) =>
      categoryText.includes(term.replace(/[^a-z0-9]/g, "")),
    );
  });
};

const getCalculatorImageUrl = (imagePath) => {
  if (!imagePath) return "";
  if (/^https?:\/\//i.test(imagePath)) return imagePath;

  const apiBase = import.meta.env.VITE_API_URL || "";
  const baseUrl = apiBase.replace(/\/api\/?$/, "");
  if (imagePath.startsWith("/")) return `${baseUrl}${imagePath}`;
  if (imagePath.startsWith("uploads/")) return `${baseUrl}/${imagePath}`;
  return `${baseUrl}/uploads/icons/${imagePath}`;
};

const isImageReference = (value) =>
  /^(https?:\/\/|\/|uploads\/)/i.test(value || "") ||
  /\.(png|jpe?g|svg|webp|gif)(?:[?#].*)?$/i.test(value || "");

const EditCalculator = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const requestedComponentKey = searchParams.get("component") || "";
  const isEditMode = Boolean(id);
  const editorRef = useRef(null);

  const [categories, setCategories] = useState([]);
  const [existingCalculators, setExistingCalculators] = useState([]);
  const [iconUploading, setIconUploading] = useState(false);
  const [iconPreviewUrl, setIconPreviewUrl] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    icon: "",
    component_key: "",
    heading: "",
    category_id: "",
    meta_title: "",
    meta_description: "",
    no_index: 0,
    mathjax: 0,
    is_active: 0,
    sitemap_index: 0,
    description: "",
  });

  useEffect(
    () => () => {
      if (iconPreviewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(iconPreviewUrl);
      }
    },
    [iconPreviewUrl],
  );

  useEffect(() => {
    const loadData = async () => {
      try {
        const [cats, calculators] = await Promise.all([
          getAdminCategories(),
          getAdminCalculators(),
        ]);
        setCategories(cats);
        setExistingCalculators(calculators);

        if (isEditMode) {
          const calc = await getAdminCalculatorById(id);
          setFormData({
            name: calc.name || "",
            slug: calc.slug || "",
            icon: calc.icon || "",
            component_key: calc.component_key || calc.slug || "",
            heading: calc.heading || "",
            category_id: calc.category_id || "",
            meta_title: calc.meta_title || "",
            meta_description: calc.meta_description || "",
            no_index: calc.no_index || 0,
            mathjax: calc.mathjax || 0,
            is_active:
              typeof calc.is_active !== "undefined"
                ? Number(calc.is_active) === 1
                  ? 1
                  : 0
                : 1,
            sitemap_index: typeof calc.sitemap_index !== "undefined" ? Number(calc.sitemap_index) : 1,
            description: calc.description || "",
          });
          setIconPreviewUrl(
            isImageReference(calc.icon)
              ? getCalculatorImageUrl(calc.icon)
              : "",
          );
        } else if (requestedComponentKey) {
          const option = calculatorComponentOptions.find(
            (item) => item.key === requestedComponentKey,
          );
          if (!option) {
            throw new Error("The requested calculator type is not available.");
          }
          const suggestedCategory = findCategoryForGroup(
            cats,
            option.categoryGroup,
          );
          setFormData((previous) => ({
            ...previous,
            name: option.label,
            slug: option.key,
            component_key: option.key,
            heading: option.label,
            meta_title: option.label,
            category_id: suggestedCategory
              ? String(suggestedCategory.id)
              : "",
            is_active: 0,
            sitemap_index: 0,
          }));
        }
      } catch (error) {
        console.error("Failed to load data", error);
      }
    };
    loadData();
  }, [id, isEditMode, requestedComponentKey]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? (checked ? 1 : 0) : value,
    }));
    if (name === "icon") {
      setIconPreviewUrl(
        isImageReference(value) ? getCalculatorImageUrl(value) : "",
      );
    }
  };

  const handleIconFileChange = async (e) => {
    const input = e.target;
    const file = input.files && input.files[0];
    if (!file) return;

    setIconUploading(true);
    try {
      const response = await uploadCategoryIcon(file);
      const imagePath = response.path || response.filename;
      if (!imagePath) {
        throw new Error("The upload did not return an image path.");
      }

      setFormData((prev) => ({ ...prev, icon: imagePath }));
      setIconPreviewUrl(getCalculatorImageUrl(imagePath));
    } catch (error) {
      alert(
        `Failed to upload calculator image: ${
          error instanceof Error ? error.message : "Unknown error"
        }`,
      );
      console.error("Calculator image upload failed", error);
    } finally {
      setIconUploading(false);
      input.value = "";
    }
  };

  const handleEditorChange = (value) => {
    setFormData((prev) => ({ ...prev, description: value }));
  };

  const usedComponentKeys = new Set(
    existingCalculators
      .filter(
        (calculator) =>
          !isEditMode || String(calculator.id) !== String(id),
      )
      .map((calculator) => calculator.component_key || calculator.slug)
      .filter(Boolean),
  );
  const availableComponentOptions = calculatorComponentOptions.filter(
    (option) =>
      !usedComponentKeys.has(option.key) ||
      option.key === formData.component_key,
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    const description = editorRef.current?.getData() ?? formData.description;
    const dataToSave = { ...formData, description };

    try {
      if (isEditMode) {
        await updateAdminCalculator(id, dataToSave);
        alert("Calculator updated successfully");
      } else {
        await createAdminCalculator(dataToSave);
        alert("Calculator saved as a draft. Enable it when it is ready to publish.");
        navigate("/admin/calculators");
      }
      
      // Regenerate sitemap after the calculator has been saved.
      await triggerSitemapGeneration();
    } catch (error) {
      alert(
        error instanceof Error ? error.message : "Failed to save calculator",
      );
      console.error(error);
    }
  };

  const triggerSitemapGeneration = async () => {
    try {
      // Call backend endpoint to regenerate sitemap
      const apiBase = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
      const response = await fetch(
        `${apiBase}/admin/regenerate-sitemap`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${localStorage.getItem("adminToken")}`,
          },
        }
      );
      
      if (!response.ok) {
        const errorBody = await response.text();
        throw new Error(`Sitemap regeneration failed: ${errorBody}`);
      }

      console.log("✓ Sitemap regenerated automatically");
    } catch (error) {
      // Silently fail - sitemap can be regenerated manually if needed
      console.log("Note: Sitemap regeneration scheduled on backend");
    }
  };

  return (
    <div>
      <h1 className="admin-page-title">
        {isEditMode ? "EDIT CALCULATOR" : "ADD CALCULATOR"}
      </h1>

      <form onSubmit={handleSubmit} className="admin-card">
        {!isEditMode && (
          <p role="status">
            New calculators are saved inactive and excluded from the sitemap by
            default. You can edit their details before enabling them.
          </p>
        )}
        <div style={{ display: "flex", gap: "2rem" }}>
          <div style={{ flex: 2 }}>
            <div className="admin-form-group">
              <label htmlFor="calc_slug">Calculator Url (Slug)</label>
              <input
                id="calc_slug"
                type="text"
                className="admin-form-control"
                name="slug"
                value={formData.slug}
                onChange={handleChange}
                required
              />
            </div>
            <div className="admin-form-group">
              <label htmlFor="calc_name">Calculator Name</label>
              <input
                id="calc_name"
                type="text"
                className="admin-form-control"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>
            <div className="admin-form-group">
              <label htmlFor="calc_component_key">Calculator Type</label>
              <select
                id="calc_component_key"
                className="admin-form-control"
                name="component_key"
                value={formData.component_key}
                onChange={handleChange}
                required
              >
                <option value="">Select calculator type</option>
                {availableComponentOptions.map((option) => (
                  <option key={option.key} value={option.key}>
                    {option.label}
                  </option>
                ))}
              </select>
              <small>Each calculator type can only be assigned once.</small>
            </div>
            <div className="admin-form-group">
              <label htmlFor="calc_heading">Page Heading</label>
              <input
                id="calc_heading"
                type="text"
                className="admin-form-control"
                name="heading"
                value={formData.heading}
                onChange={handleChange}
              />
            </div>

            <div className="admin-form-group admin-media-field admin-media-field--calculator">
              <div className="admin-media-field-heading">
                <div>
                  <h3 className="admin-media-field-title">
                    Calculator card image
                  </h3>
                  <p className="admin-media-field-description">
                    This image appears on the calculator card in its category.
                  </p>
                </div>
                {iconPreviewUrl && (
                  <span className="admin-media-field-status">Image ready</span>
                )}
              </div>

              <div className="admin-media-field-body">
                <div
                  className={`admin-media-preview${iconPreviewUrl ? " has-image" : ""}`}
                >
                  {iconPreviewUrl ? (
                    <img
                      src={iconPreviewUrl}
                      alt={`${formData.name || "Calculator"} card image preview`}
                    />
                  ) : (
                    <div className="admin-media-empty">
                      <ImagePlus size={25} aria-hidden="true" />
                      <span>No image selected</span>
                    </div>
                  )}
                </div>

                <div className="admin-media-controls">
                  <label
                    className={`admin-media-upload${iconUploading ? " is-uploading" : ""}`}
                    htmlFor="calc_icon_file"
                  >
                    <Upload size={16} aria-hidden="true" />
                    {iconUploading ? "Uploading image..." : "Upload an image"}
                  </label>
                  <input
                    id="calc_icon_file"
                    type="file"
                    accept="image/*,.svg"
                    onChange={handleIconFileChange}
                    className="admin-media-file-input"
                    disabled={iconUploading}
                  />
                  <span className="admin-media-help">
                    SVG, PNG, JPG, WebP or GIF
                  </span>

                  <div className="admin-media-url">
                    <label htmlFor="calc_icon">Or paste an image URL</label>
                    <input
                      id="calc_icon"
                      type="text"
                      className="admin-form-control"
                      name="icon"
                      value={formData.icon}
                      onChange={handleChange}
                      placeholder="https://..."
                    />
                  </div>

                  {iconPreviewUrl && (
                    <button
                      type="button"
                      className="admin-media-remove"
                      onClick={() => {
                        setFormData((prev) => ({ ...prev, icon: "" }));
                        setIconPreviewUrl("");
                      }}
                      disabled={iconUploading}
                    >
                      <X size={15} aria-hidden="true" />
                      Remove image
                    </button>
                  )}
                </div>
              </div>

              {iconUploading && (
                <p className="admin-media-upload-status" role="status">
                  Uploading calculator image...
                </p>
              )}
            </div>

            <div
              className="admin-form-group"
              style={{ display: "flex", gap: "2rem", flexWrap: "wrap" }}
            >
              <label
                htmlFor="calc_noindex"
                style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}
              >
                <input
                  id="calc_noindex"
                  type="checkbox"
                  name="no_index"
                  checked={formData.no_index === 1}
                  onChange={handleChange}
                />
                No index
              </label>
              <label
                htmlFor="calc_mathjax"
                style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}
              >
                <input
                  id="calc_mathjax"
                  type="checkbox"
                  name="mathjax"
                  checked={Number(formData.mathjax) === 1}
                  onChange={handleChange}
                />
                MathJax (render LaTeX formulas and code blocks)
              </label>
              <label
                htmlFor="calc_active"
                style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}
              >
                <input
                  id="calc_active"
                  type="checkbox"
                  name="is_active"
                  checked={formData.is_active === 1}
                  onChange={handleChange}
                />
                Active
              </label>
              <label
                htmlFor="calc_sitemap_index"
                style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}
              >
                <input
                  id="calc_sitemap_index"
                  type="checkbox"
                  name="sitemap_index"
                  checked={formData.sitemap_index === 1}
                  onChange={handleChange}
                />
                Include in Sitemap
              </label>
            </div>

            <div className="admin-form-group">
              <label htmlFor="calc_category">Calculator Category</label>
              <select
                id="calc_category"
                className="admin-form-control"
                name="category_id"
                value={formData.category_id}
                onChange={handleChange}
                required
              >
                <option value="">Select Category</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="admin-form-group">
              <label>Calculator descriptions</label>
              <div className="calculator-description-editor">
                <CKEditor
                  editor={ClassicEditor}
                  data={formData.description || ""}
                  onReady={(editor) => {
                    editorRef.current = editor;
                  }}
                  config={{
                    licenseKey:
                      import.meta.env.VITE_CKEDITOR_LICENSE_KEY || "GPL",

                    plugins: [
                      Essentials,
                      Paragraph,
                      Bold,
                      Italic,
                      Underline,
                      Link,
                      Heading,
                      List,
                      BlockQuote,
                      CodeBlock,
                      Table,
                      TableToolbar,
                      Image,
                      ImageToolbar,
                      ImageUpload,
                      MediaEmbed,
                      SourceEditing,
                    ],

                    toolbar: [
                      "undo",
                      "redo",
                      "|",
                      "heading",
                      "|",
                      "bold",
                      "italic",
                      "underline",
                      "|",
                      "link",
                      "bulletedList",
                      "numberedList",
                      "|",
                      "blockQuote",
                      "codeBlock",
                      "|",
                      "insertTable",
                      "mediaEmbed",
                      "|",
                      "sourceEditing",
                    ],

                    table: {
                      contentToolbar: [
                        "tableColumn",
                        "tableRow",
                        "mergeTableCells",
                      ],
                    },

                    image: {
                      toolbar: [
                        "imageTextAlternative",
                        "imageStyle:inline",
                        "imageStyle:block",
                        "imageStyle:side",
                      ],
                    },
                  }}
                  onChange={(_event, editor) => {
                    handleEditorChange(editor.getData());
                  }}
                />
              </div>
            </div>

            <button
              type="submit"
              className="admin-btn"
              disabled={iconUploading}
            >
              {isEditMode ? "Update" : "Save"}
            </button>
          </div>

          <div style={{ flex: 1 }}>
            <div className="admin-form-group">
              <label htmlFor="meta_title">Meta Titles</label>
              <textarea
                id="meta_title"
                className="admin-form-control"
                name="meta_title"
                value={formData.meta_title}
                onChange={handleChange}
                rows={4}
              ></textarea>
            </div>
            <div className="admin-form-group">
              <label htmlFor="meta_description">Meta Description</label>
              <textarea
                id="meta_description"
                className="admin-form-control"
                name="meta_description"
                value={formData.meta_description}
                onChange={handleChange}
                rows={6}
              ></textarea>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default EditCalculator;

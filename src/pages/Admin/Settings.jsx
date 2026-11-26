import React, { useEffect, useState } from "react";
import { getAdminSettings, updateAdminSettings } from "../../services/adminApi";

const Settings = () => {
  const [sections, setSections] = useState({
    section1: "",
    section2: "",
    section3: "",
    section4: "",
    section5: "",
    section6: "",
    section7: "",
    section8: "",
    footerText: "",
    footerCopyright: "",
    socialFacebookUrl: "",
    socialInstagramUrl: "",
    socialYouTubeUrl: "",
    socialXUrl: "",
    socialLinkedInUrl: "",
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const data = await getAdminSettings();
        if (data) {
          setSections((prev) => ({ ...prev, ...data }));
        }
      } catch (error) {
        console.error("Failed to load settings", error);
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setSections((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await updateAdminSettings(sections);
      alert("Settings updated successfully");
    } catch (error) {
      console.error("Failed to update settings", error);
      alert("Failed to update settings");
    }
  };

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

  const sectionLabels = [
    "Section 1 (Science)",
    "Section 2 (Mathematics)",
    "Section 3 (Finance)",
    "Section 4 (Health)",
    "Section 5 (Knowledge)",
    "Section 6 (Real Estate)",
    "Section 7 (Conversions)",
    "Section 8 (Popular Tools)",
  ];

  const socialFields = [
    { key: "socialFacebookUrl", label: "Facebook URL", placeholder: "https://facebook.com/your-page" },
    { key: "socialInstagramUrl", label: "Instagram URL", placeholder: "https://instagram.com/your-profile" },
    { key: "socialYouTubeUrl", label: "YouTube URL", placeholder: "https://youtube.com/@your-channel" },
    { key: "socialXUrl", label: "X URL", placeholder: "https://x.com/your-profile" },
    { key: "socialLinkedInUrl", label: "LinkedIn URL", placeholder: "https://linkedin.com/company/your-company" },
  ];

  return (
    <div>
      <h1 className="admin-page-title">SETTINGS</h1>

      <form onSubmit={handleSubmit} className="admin-card">
        <p style={{ marginBottom: "2rem", color: "#666" }}>
          Add Calculators ID and Set out the home page
        </p>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "1.5rem",
          }}
        >
          {Object.keys(sections)
            .filter((key) => key.startsWith("section"))
            .map((key, index) => (
              <div
                key={key}
                className="admin-form-group"
                style={{ marginBottom: "0" }}
              >
                <label>{sectionLabels[index]}</label>
                <input
                  type="text"
                  className="admin-form-control"
                  name={key}
                  value={sections[key] || ""}
                  onChange={handleChange}
                />
              </div>
            ))}
        </div>

        <div style={{ marginTop: "2rem", display: "grid", gap: "1.5rem" }}>
          <div className="admin-form-group">
            <label>Footer text</label>
            <textarea
              className="admin-form-control"
              name="footerText"
              value={sections.footerText || ""}
              onChange={handleChange}
              rows={3}
            />
          </div>
          <div className="admin-form-group">
            <label>Footer copyright</label>
            <input
              type="text"
              className="admin-form-control"
              name="footerCopyright"
              value={sections.footerCopyright || ""}
              onChange={handleChange}
            />
          </div>
          <fieldset
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
              gap: "1rem",
              padding: "1rem",
              border: "1px solid #ddd",
              borderRadius: "8px",
            }}
          >
            <legend style={{ padding: "0 0.5rem", fontWeight: 600 }}>
              Footer social media links
            </legend>
            <p style={{ gridColumn: "1 / -1", margin: 0, color: "#666" }}>
              Leave a link blank to hide its icon from the footer.
            </p>
            {socialFields.map((field) => (
              <div className="admin-form-group" key={field.key}>
                <label htmlFor={field.key}>{field.label}</label>
                <input
                  id={field.key}
                  type="url"
                  className="admin-form-control"
                  name={field.key}
                  value={sections[field.key] || ""}
                  onChange={handleChange}
                  placeholder={field.placeholder}
                />
              </div>
            ))}
          </fieldset>
          <button
            type="submit"
            className="admin-btn"
            style={{ width: "200px", justifyContent: "center" }}
          >
            Update
          </button>
        </div>
      </form>
    </div>
  );
};

export default Settings;

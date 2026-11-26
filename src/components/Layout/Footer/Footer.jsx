import React, { useEffect, useState } from "react";
import styles from "./Footer.module.scss";
import { getSiteSettings, getAllPages } from "../../../services/api";
import { Link } from "react-router-dom";

const socialPlatforms = [
  {
    key: "socialFacebookUrl",
    label: "Facebook",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#1877f2" d="M13.5 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.5 1.6-1.5h1.7V3.9c-.3 0-1.4-.1-2.6-.1-2.6 0-4.4 1.6-4.4 4.5V10H7v3h2.8v8h3.7Z" />
      </svg>
    ),
  },
  {
    key: "socialInstagramUrl",
    label: "Instagram",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="5" stroke="#c13584" strokeWidth="2" />
        <circle cx="12" cy="12" r="4" stroke="#c13584" strokeWidth="2" />
        <circle cx="17.5" cy="6.8" r="1.2" fill="#c13584" />
      </svg>
    ),
  },
  {
    key: "socialYouTubeUrl",
    label: "YouTube",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#ff0033" d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8Z" />
        <path fill="#fff" d="m9.7 15.5 5.9-3.5-5.9-3.5v7Z" />
      </svg>
    ),
  },
  {
    key: "socialXUrl",
    label: "X",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path fill="currentColor" d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3L12 14.6 5.5 22H2.3l7.3-8.4L1.8 2h6.5l4.5 6.7L18.9 2Zm-1.1 18h1.7L7.3 3.9H5.5L17.8 20Z" />
      </svg>
    ),
  },
  {
    key: "socialLinkedInUrl",
    label: "LinkedIn",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#0a66c2" d="M20.4 3H3.6A.6.6 0 0 0 3 3.6v16.8a.6.6 0 0 0 .6.6h16.8a.6.6 0 0 0 .6-.6V3.6a.6.6 0 0 0-.6-.6ZM8.7 18H5.8V9.4h2.9V18ZM7.2 8.2a1.7 1.7 0 1 1 0-3.4 1.7 1.7 0 0 1 0 3.4ZM18.2 18h-2.9v-4.2c0-1 0-2.3-1.4-2.3s-1.6 1.1-1.6 2.2V18H9.4V9.4h2.8v1.2h.1a3 3 0 0 1 2.7-1.5c2.9 0 3.4 1.9 3.4 4.3V18Z" />
      </svg>
    ),
  },
];

const getSafeSocialUrl = (value) => {
  if (typeof value !== "string" || !value.trim()) return null;
  try {
    const url = new URL(value.trim());
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
};

const Footer = () => {
  const [settings, setSettings] = useState({});

  const [pages, setPages] = useState([]);
  const [loadingPages, setLoadingPages] = useState(false);
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const data = await getSiteSettings();
        setSettings(data || {});
      } catch (error) {
        console.error("Failed to load footer settings", error);
      }
    };

    loadSettings();
    // load public pages for footer links
    const loadPages = async () => {
      setLoadingPages(true);
      try {
        const p = await getAllPages();
        console.debug("Footer: fetched pages", p);
        setPages(Array.isArray(p) ? p : []);
      } catch (err) {
        console.error("Failed to load footer pages", err);
        setPages([]);
      } finally {
        setLoadingPages(false);
      }
    };

    loadPages();
  }, []);

  const footerText =
    settings.footerText ||
    "Smart calculators and easy math tools for daily life, finance, health and study. Everything you need in one clean, modern hub.";
  const footerCopyright =
    settings.footerCopyright ||
    `© ${new Date().getFullYear()} Calculatoralpha. All rights reserved.`;

  const explorePages = pages.filter((pg) => {
    const section = (pg.footer_section || "").toString().trim().toLowerCase();
    return section === "explore";
  });

  const resourcePages = pages.filter((pg) => {
    const section = (pg.footer_section || "").toString().trim().toLowerCase();
    return section === "resources";
  });

  const configuredSocialLinks = socialPlatforms
    .map((platform) => ({
      ...platform,
      href: getSafeSocialUrl(settings[platform.key]) || "#",
    }));

  return (
    <footer className={styles.footer}>
      <div className={styles.wrapper}>
        <div className={styles.grid}>
          <div className={styles.brand}>
            <Link to="/" className={styles.logo}>
              <img src="/logo.png" alt="CalculatorAlpha" width="200" />
            </Link>
            <p>{footerText}</p>
            {configuredSocialLinks.length > 0 && (
              <div className={styles.socialSection}>
                <h3>Follow us</h3>
                <div className={styles.socialLinks}>
                  {configuredSocialLinks.map((platform) => (
                    <a
                      key={platform.key}
                      className={styles.socialLink}
                      href={platform.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={platform.label}
                    >
                      {platform.icon}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className={styles.column}>
            <h3>Explore</h3>
            <ul className={styles.linkList}>
              <li>
                <Link to="/">Home</Link>
              </li>
              {explorePages.length === 0 && !loadingPages && (
                <li className={styles.muted}>No pages</li>
              )}
              {explorePages.map((pg) => (
                <li key={pg.id}>
                  <Link to={`/${pg.slug}`}>{pg.title}</Link>
                </li>
              ))}
              <li>
                <Link to="/sitemap">Sitemap</Link>
              </li>
            </ul>
          </div>

          <div className={styles.column}>
            {resourcePages.length !== 0 && resourcePages && <h3>Resources</h3>}
            <ul className={styles.linkList}>
              {resourcePages.map((pg) => (
                <li key={pg.id}>
                  <Link to={`/${pg.slug}`}>{pg.title}</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className={styles.bottom}>
          <p>{footerCopyright}</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import {
  ContactRound,
  Copy,
  Download,
  Link,
  Mail,
  MessageSquareText,
  Phone,
  Trash2,
  Upload,
  Wifi,
} from "lucide-react";
import CalculatorPageHeading from "../../CalculatorPageHeading";
import styles from "./QRGenerator.module.scss";

const qrTypes = [
  { id: "url", label: "URL", icon: Link },
  { id: "text", label: "Text", icon: MessageSquareText },
  { id: "wifi", label: "Wi-Fi", icon: Wifi },
  { id: "email", label: "Email", icon: Mail },
  { id: "phone", label: "Phone", icon: Phone },
  { id: "vcard", label: "vCard", icon: ContactRound },
];

const emptyValues = {
  url: "https://calculatoralpha.com",
  text: "Hello from Calculator Alpha",
  wifiSsid: "My Wi-Fi",
  wifiPassword: "",
  wifiSecurity: "WPA",
  wifiHidden: false,
  email: "hello@example.com",
  emailSubject: "",
  emailBody: "",
  phone: "+1 555 123 4567",
  vcardName: "John Doe",
  vcardOrganization: "Calculator Alpha",
  vcardPhone: "+1 555 123 4567",
  vcardEmail: "john@example.com",
  vcardWebsite: "https://calculatoralpha.com",
};

const normalizeUrl = (value) => {
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
};

const escapeWifiValue = (value) =>
  value.replace(/([\\;,:"])/g, "\\$1");

const QRGenerator = () => {
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);
  const [type, setType] = useState("url");
  const [values, setValues] = useState(emptyValues);
  const [size, setSize] = useState(512);
  const [margin, setMargin] = useState(4);
  const [foreground, setForeground] = useState("#111827");
  const [background, setBackground] = useState("#ffffff");
  const [errorCorrection, setErrorCorrection] = useState("M");
  const [logo, setLogo] = useState("");
  const [logoName, setLogoName] = useState("");
  const [logoSize, setLogoSize] = useState(18);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const handleChange = (event) => {
    const { name, value, checked, type: inputType } = event.target;
    setValues((current) => ({
      ...current,
      [name]: inputType === "checkbox" ? checked : value,
    }));
  };

  const getPayload = () => {
    switch (type) {
      case "url":
        return normalizeUrl(values.url);
      case "text":
        return values.text.trim();
      case "wifi":
        if (!values.wifiSsid.trim()) return "";
        return `WIFI:T:${values.wifiSecurity};S:${escapeWifiValue(values.wifiSsid)};P:${escapeWifiValue(values.wifiPassword)};H:${values.wifiHidden ? "true" : "false"};;`;
      case "email":
        if (!values.email.trim()) return "";
        const emailParams = new URLSearchParams();
        if (values.emailSubject.trim()) emailParams.set("subject", values.emailSubject);
        if (values.emailBody.trim()) emailParams.set("body", values.emailBody);
        return `mailto:${values.email.trim()}${emailParams.size ? `?${emailParams.toString()}` : ""}`;
      case "phone":
        return values.phone.trim() ? `tel:${values.phone.replace(/[^\d+]/g, "")}` : "";
      case "vcard":
        if (!values.vcardName.trim()) return "";
        return [
          "BEGIN:VCARD",
          "VERSION:3.0",
          `FN:${values.vcardName.trim()}`,
          values.vcardOrganization.trim() ? `ORG:${values.vcardOrganization.trim()}` : "",
          values.vcardPhone.trim() ? `TEL:${values.vcardPhone.trim()}` : "",
          values.vcardEmail.trim() ? `EMAIL:${values.vcardEmail.trim()}` : "",
          values.vcardWebsite.trim() ? `URL:${normalizeUrl(values.vcardWebsite)}` : "",
          "END:VCARD",
        ].filter(Boolean).join("\n");
      default:
        return "";
    }
  };

  const drawLogo = (canvas) => {
    if (!logo) return;
    const image = new Image();
    image.onload = () => {
      const context = canvas.getContext("2d");
      if (!context) return;
      const logoDimension = Math.round(canvas.width * logoSize / 100);
      const x = (canvas.width - logoDimension) / 2;
      const y = (canvas.height - logoDimension) / 2;
      const padding = Math.max(4, Math.round(logoDimension * 0.12));
      context.save();
      context.fillStyle = background;
      context.beginPath();
      context.roundRect(x - padding, y - padding, logoDimension + padding * 2, logoDimension + padding * 2, Math.round(padding));
      context.fill();
      context.drawImage(image, x, y, logoDimension, logoDimension);
      context.restore();
    };
    image.src = logo;
  };

  useEffect(() => {
    let active = true;
    const payload = getPayload();
    if (!payload) {
      setError("Enter the required information to generate a QR code.");
      return undefined;
    }

    setError("");
    QRCode.toCanvas(canvasRef.current, payload, {
      width: size,
      margin,
      errorCorrectionLevel: errorCorrection,
      color: { dark: foreground, light: background },
    })
      .then(() => {
        if (active && canvasRef.current) drawLogo(canvasRef.current);
      })
      .catch(() => {
        if (active) setError("QR code could not be generated. Try a shorter value or lower image settings.");
      });

    return () => {
      active = false;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type, values, size, margin, foreground, background, errorCorrection, logo, logoSize]);

  const handleLogo = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please select an image file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Logo image must be smaller than 5 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setLogo(String(reader.result));
      setLogoName(file.name);
      setError("");
    };
    reader.readAsDataURL(file);
  };

  const removeLogo = () => {
    setLogo("");
    setLogoName("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const downloadPng = () => {
    if (!canvasRef.current) return;
    const link = document.createElement("a");
    link.download = `qr-code-${type}-${size}px.png`;
    link.href = canvasRef.current.toDataURL("image/png");
    link.click();
  };

  const downloadSvg = async () => {
    const payload = getPayload();
    if (!payload) return;
    try {
      const svg = await QRCode.toString(payload, {
        type: "svg",
        margin,
        errorCorrectionLevel: errorCorrection,
        color: { dark: foreground, light: background },
      });
      const blob = new Blob([svg], { type: "image/svg+xml" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.download = `qr-code-${type}.svg`;
      link.href = url;
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      setError("SVG export could not be created.");
    }
  };

  const copyPayload = async () => {
    const payload = getPayload();
    if (!payload) return;
    try {
      await navigator.clipboard.writeText(payload);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setError("Could not copy the QR content.");
    }
  };

  const renderFields = () => {
    if (type === "url") {
      return (
        <label className={styles.field}>
          <span>Website URL</span>
          <input name="url" value={values.url} onChange={handleChange} placeholder="https://example.com" />
        </label>
      );
    }
    if (type === "text") {
      return (
        <label className={styles.field}>
          <span>Text</span>
          <textarea name="text" value={values.text} onChange={handleChange} rows={5} />
        </label>
      );
    }
    if (type === "wifi") {
      return (
        <>
          <label className={styles.field}>
            <span>Network name</span>
            <input name="wifiSsid" value={values.wifiSsid} onChange={handleChange} />
          </label>
          <label className={styles.field}>
            <span>Password</span>
            <input name="wifiPassword" value={values.wifiPassword} onChange={handleChange} type="password" />
          </label>
          <div className={styles.fieldRow}>
            <label className={styles.field}>
              <span>Security</span>
              <select name="wifiSecurity" value={values.wifiSecurity} onChange={handleChange}>
                <option value="WPA">WPA/WPA2</option>
                <option value="WEP">WEP</option>
                <option value="nopass">No password</option>
              </select>
            </label>
            <label className={styles.checkField}>
              <input name="wifiHidden" type="checkbox" checked={values.wifiHidden} onChange={handleChange} />
              <span>Hidden network</span>
            </label>
          </div>
        </>
      );
    }
    if (type === "email") {
      return (
        <>
          <label className={styles.field}>
            <span>Email address</span>
            <input name="email" type="email" value={values.email} onChange={handleChange} />
          </label>
          <label className={styles.field}>
            <span>Subject <small>(optional)</small></span>
            <input name="emailSubject" value={values.emailSubject} onChange={handleChange} />
          </label>
          <label className={styles.field}>
            <span>Message <small>(optional)</small></span>
            <textarea name="emailBody" value={values.emailBody} onChange={handleChange} rows={4} />
          </label>
        </>
      );
    }
    if (type === "phone") {
      return (
        <label className={styles.field}>
          <span>Phone number</span>
          <input name="phone" type="tel" value={values.phone} onChange={handleChange} />
        </label>
      );
    }
    return (
      <>
        <label className={styles.field}>
          <span>Full name</span>
          <input name="vcardName" value={values.vcardName} onChange={handleChange} />
        </label>
        <label className={styles.field}>
          <span>Organization <small>(optional)</small></span>
          <input name="vcardOrganization" value={values.vcardOrganization} onChange={handleChange} />
        </label>
        <label className={styles.field}>
          <span>Phone <small>(optional)</small></span>
          <input name="vcardPhone" type="tel" value={values.vcardPhone} onChange={handleChange} />
        </label>
        <label className={styles.field}>
          <span>Email <small>(optional)</small></span>
          <input name="vcardEmail" type="email" value={values.vcardEmail} onChange={handleChange} />
        </label>
        <label className={styles.field}>
          <span>Website <small>(optional)</small></span>
          <input name="vcardWebsite" value={values.vcardWebsite} onChange={handleChange} />
        </label>
      </>
    );
  };

  return (
    <section className={styles.container}>
      <header className={styles.header}>
        <CalculatorPageHeading>QR Code Generator</CalculatorPageHeading>
        <p>Create QR codes for links, text, Wi-Fi, email, phone numbers, and contacts.</p>
      </header>

      <div className={styles.layout}>
        <div className={styles.settings}>
          <div className={styles.section}>
            <h2>QR code content</h2>
            <div className={styles.typeGrid}>
              {qrTypes.map(({ id, label, icon: Icon }) => (
                <button
                  type="button"
                  key={id}
                  className={`${styles.typeButton} ${type === id ? styles.active : ""}`}
                  onClick={() => setType(id)}
                  aria-pressed={type === id}
                >
                  <Icon size={18} />
                  <span>{label}</span>
                </button>
              ))}
            </div>
            <div className={styles.fields}>{renderFields()}</div>
          </div>

          <div className={styles.section}>
            <h2>Customize</h2>
            <div className={styles.customGrid}>
              <label className={styles.field}>
                <span>Foreground</span>
                <div className={styles.colorField}>
                  <input type="color" value={foreground} onChange={(event) => setForeground(event.target.value)} />
                  <input type="text" value={foreground} onChange={(event) => setForeground(event.target.value)} maxLength={7} />
                </div>
              </label>
              <label className={styles.field}>
                <span>Background</span>
                <div className={styles.colorField}>
                  <input type="color" value={background} onChange={(event) => setBackground(event.target.value)} />
                  <input type="text" value={background} onChange={(event) => setBackground(event.target.value)} maxLength={7} />
                </div>
              </label>
              <label className={styles.field}>
                <span>Export size</span>
                <select value={size} onChange={(event) => setSize(Number(event.target.value))}>
                  <option value={256}>256 px</option>
                  <option value={512}>512 px</option>
                  <option value={1024}>1024 px</option>
                  <option value={2048}>2048 px</option>
                </select>
              </label>
              <label className={styles.field}>
                <span>Error correction</span>
                <select value={errorCorrection} onChange={(event) => setErrorCorrection(event.target.value)}>
                  <option value="L">Low (7%)</option>
                  <option value="M">Medium (15%)</option>
                  <option value="Q">Quartile (25%)</option>
                  <option value="H">High (30%)</option>
                </select>
              </label>
              <label className={styles.rangeField}>
                <span>White margin <strong>{margin}</strong></span>
                <input type="range" min="0" max="10" value={margin} onChange={(event) => setMargin(Number(event.target.value))} />
              </label>
              {logo && (
                <label className={styles.rangeField}>
                  <span>Logo size <strong>{logoSize}%</strong></span>
                  <input type="range" min="10" max="30" value={logoSize} onChange={(event) => setLogoSize(Number(event.target.value))} />
                </label>
              )}
            </div>

            <div className={styles.logoUpload}>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/svg+xml"
                onChange={handleLogo}
              />
              {logo ? (
                <div className={styles.logoSelected}>
                  <img src={logo} alt="QR logo preview" />
                  <span>{logoName}</span>
                  <button type="button" onClick={removeLogo} aria-label="Remove logo"><Trash2 size={16} /></button>
                </div>
              ) : (
                <button type="button" className={styles.uploadButton} onClick={() => fileInputRef.current?.click()}>
                  <Upload size={18} />
                  Upload center logo
                </button>
              )}
            </div>
          </div>
        </div>

        <aside className={styles.previewColumn}>
          <div className={styles.previewCard}>
            <h2>Preview</h2>
            <div className={styles.previewFrame}>
              <canvas ref={canvasRef} />
            </div>
            {error && <p className={styles.error} role="alert">{error}</p>}
            <div className={styles.actions}>
              <button type="button" className={styles.primaryAction} onClick={downloadPng} disabled={Boolean(error)}>
                <Download size={18} />
                Download PNG
              </button>
              <button type="button" className={styles.secondaryAction} onClick={downloadSvg} disabled={Boolean(error)}>
                <Download size={18} />
                SVG
              </button>
              <button type="button" className={styles.secondaryAction} onClick={copyPayload} disabled={Boolean(error)}>
                <Copy size={18} />
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
};

export default QRGenerator;

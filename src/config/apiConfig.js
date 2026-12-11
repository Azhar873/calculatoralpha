const LIVE_API_URL =
  import.meta.env.VITE_API_URL || "https://calculatoralpha.com/backend/api";
const LOCAL_API_URL =
  import.meta.env.VITE_LOCAL_API_URL || "http://localhost/calchub/backend/api";

export const isLocalEnvironment = () =>
  ["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname);

export const getApiBaseUrl = () =>
  (isLocalEnvironment() ? LOCAL_API_URL : LIVE_API_URL).replace(/\/+$/, "");

export const getBackendBaseUrl = () =>
  getApiBaseUrl().replace(/\/api\/?$/, "");

export const getAssetUrl = (assetPath, fallbackFolder = "") => {
  if (!assetPath) return "";
  if (/^https?:\/\//i.test(assetPath)) return assetPath;

  const baseUrl = getBackendBaseUrl();
  if (assetPath.startsWith("/")) return `${baseUrl}${assetPath}`;
  if (assetPath.startsWith("uploads/")) return `${baseUrl}/${assetPath}`;
  if (fallbackFolder) return `${baseUrl}/${fallbackFolder}/${assetPath}`;
  return `${baseUrl}/${assetPath}`;
};

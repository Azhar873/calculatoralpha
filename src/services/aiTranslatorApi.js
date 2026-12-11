import { getApiBaseUrl } from "../config/apiConfig";

const API_BASE_URL = getApiBaseUrl();

export async function translateText({
  text,
  sourceLanguage,
  targetLanguage,
  image,
}) {
  const formData = new FormData();
  formData.append("text", text);
  formData.append("source_language", sourceLanguage);
  formData.append("target_language", targetLanguage);
  if (image) formData.append("source_image", image);

  const endpoint = API_BASE_URL
    ? `${API_BASE_URL}/ai-translator`
    : "/api/ai-translator";
  const response = await fetch(endpoint, { method: "POST", body: formData });
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || "Could not translate this content. Please try again.");
  }
  if (typeof data.translation !== "string" || !data.translation.trim()) {
    throw new Error("The translation service returned no usable text.");
  }

  return data.translation.trim();
}

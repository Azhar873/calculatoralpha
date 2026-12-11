import { getApiBaseUrl } from "../config/apiConfig";

const API_BASE_URL = getApiBaseUrl();

export async function sendChatMessage(messages, image) {
  const formData = new FormData();
  formData.append(
    "messages",
    JSON.stringify(messages.map(({ role, content }) => ({ role, content }))),
  );
  if (image) formData.append("source_image", image);

  const endpoint = API_BASE_URL
    ? `${API_BASE_URL}/ai-chat`
    : "/api/ai-chat";
  const response = await fetch(endpoint, { method: "POST", body: formData });
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || "Could not get an AI response. Please try again.");
  }
  if (typeof data.reply !== "string" || !data.reply.trim()) {
    throw new Error("The AI service returned no usable response.");
  }

  return data.reply.trim();
}

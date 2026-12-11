import { getApiBaseUrl } from "../config/apiConfig";

const API_BASE_URL = getApiBaseUrl();

async function postForm(endpointName, formData, fallbackError) {
  const endpoint = API_BASE_URL
    ? `${API_BASE_URL}/${endpointName}`
    : `/api/${endpointName}`;
  const response = await fetch(endpoint, { method: "POST", body: formData });
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || fallbackError);
  }

  return data;
}

export async function generateQuestions({
  content,
  language,
  questionCount,
  optionCount,
  difficulty,
  image,
}) {
  const formData = new FormData();
  formData.append("content", content);
  formData.append("language", language);
  formData.append("question_count", String(questionCount));
  formData.append("option_count", String(optionCount));
  formData.append("difficulty", difficulty);
  if (image) formData.append("source_image", image);

  const data = await postForm(
    "question-generator",
    formData,
    "Could not generate questions. Please try again.",
  );
  if (!Array.isArray(data.questions) || data.questions.length === 0) {
    throw new Error("The question service returned no usable questions.");
  }

  return data.questions;
}

export async function generateExampleParagraph({ language, previousExample }) {
  const formData = new FormData();
  formData.append("language", language);
  formData.append("previous_example", previousExample);

  const data = await postForm(
    "question-generator-example",
    formData,
    "Could not load a new example. Please try again.",
  );
  if (typeof data.example !== "string" || !data.example.trim()) {
    throw new Error("The AI did not return a usable example.");
  }

  return data.example.trim();
}

import CalculatorPageHeading from "../../CalculatorPageHeading";
import { useEffect, useRef, useState } from "react";
import * as pdfjsLib from "pdfjs-dist";
import { Camera, FileText, ImagePlus, LoaderCircle, Sparkles, X } from "lucide-react";
import sharedStyles from "../ScienceTools/ScienceTools.module.scss";
import {
  generateExampleParagraph,
  generateQuestions,
} from "../../../services/aiQuestionGeneratorApi";
import styles from "./AIQuestionGenerator.module.scss";

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url,
).toString();

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const MAX_PDF_PAGES = 30;
const MAX_SOURCE_LENGTH = 30000;

async function extractPdfText(file) {
  const pdf = await pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise;
  if (pdf.numPages > MAX_PDF_PAGES) {
    throw new Error(`PDFs are limited to ${MAX_PDF_PAGES} pages.`);
  }

  const pageTexts = [];
  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber);
    const textContent = await page.getTextContent();
    pageTexts.push(textContent.items.map((item) => item.str || "").join(" "));
  }

  const text = pageTexts.join("\n").trim();
  if (!text) {
    throw new Error("No selectable text was found in the PDF. For scanned documents, upload a clear image instead.");
  }
  if (text.length > MAX_SOURCE_LENGTH) {
    throw new Error("The PDF text is too long. Use a document with less than 30,000 characters.");
  }
  return text;
}

const AIQuestionGenerator = () => {
  const [content, setContent] = useState("");
  const [pdfText, setPdfText] = useState("");
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [language, setLanguage] = useState("English");
  const [questionCount, setQuestionCount] = useState("5");
  const [optionCount, setOptionCount] = useState("4");
  const [difficulty, setDifficulty] = useState("Medium");
  const [questions, setQuestions] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isLoadingExample, setIsLoadingExample] = useState(false);
  const [isReadingPdf, setIsReadingPdf] = useState(false);
  const [error, setError] = useState("");
  const imageInputRef = useRef(null);
  const cameraInputRef = useRef(null);
  const lastGeneratedExampleRef = useRef("");

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFile = async (selectedFile) => {
    if (!selectedFile) return;
    setError("");
    setQuestions([]);

    if (selectedFile.size > MAX_FILE_SIZE) {
      setError("Choose a file smaller than 10 MB.");
      return;
    }

    const isPdf = selectedFile.type === "application/pdf" || selectedFile.name.toLowerCase().endsWith(".pdf");
    const isImage = selectedFile.type.startsWith("image/");
    if (!isPdf && !isImage) {
      setError("Choose a PDF or an image file (PNG, JPG, or WEBP).");
      return;
    }
    if (isImage && !["image/png", "image/jpeg", "image/webp"].includes(selectedFile.type)) {
      setError("Supported image types are PNG, JPG, and WEBP.");
      return;
    }

    setFile(selectedFile);
    setPdfText("");
    if (isPdf) {
      setPreviewUrl("");
      setIsReadingPdf(true);
      try {
        setPdfText(await extractPdfText(selectedFile));
      } catch (pdfError) {
        setFile(null);
        setError(pdfError.message || "Could not read this PDF.");
      } finally {
        setIsReadingPdf(false);
      }
    } else {
      setPreviewUrl(URL.createObjectURL(selectedFile));
    }
  };

  const clearFile = () => {
    setFile(null);
    setPdfText("");
    setPreviewUrl("");
    setError("");
  };

  const handleLoadExample = async () => {
    setIsLoadingExample(true);
    setQuestions([]);
    setError("");
    try {
      const example = await generateExampleParagraph({
        language,
        previousExample: lastGeneratedExampleRef.current,
      });
      lastGeneratedExampleRef.current = example;
      setContent(example);
    } catch (exampleError) {
      setError(exampleError.message || "Could not load a new example.");
    } finally {
      setIsLoadingExample(false);
    }
  };

  const handleGenerate = async (event) => {
    event.preventDefault();
    const sourceText = [content.trim(), pdfText].filter(Boolean).join("\n\n");
    if (!sourceText && !file) {
      setError("Enter a topic or passage, or upload an image or PDF.");
      setQuestions([]);
      return;
    }
    if (sourceText.length > MAX_SOURCE_LENGTH) {
      setError("Keep the source text under 30,000 characters.");
      setQuestions([]);
      return;
    }

    setError("");
    setIsGenerating(true);
    try {
      const generated = await generateQuestions({
        content: sourceText,
        language,
        questionCount: Number(questionCount),
        optionCount: Number(optionCount),
        difficulty,
        image: file?.type.startsWith("image/") ? file : null,
      });
      setQuestions(generated);
    } catch (generationError) {
      setQuestions([]);
      setError(generationError.message || "Could not generate questions.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className={sharedStyles.container}>
      <div className={`${sharedStyles.calculator} ${styles.generator}`}>
        <header className={styles.pageHeader}>
          <CalculatorPageHeading>AI Question Generator</CalculatorPageHeading>
          <p>Provide a passage, topic, image, or PDF to generate multiple-choice questions.</p>
        </header>

        <form className={styles.panel} onSubmit={handleGenerate}>
          <div className={styles.panelTop}>
            <button
              className={styles.exampleButton}
              type="button"
              disabled={isLoadingExample || isGenerating || isReadingPdf}
              onClick={handleLoadExample}
            >
              {isLoadingExample
                ? <><LoaderCircle className={styles.spinner} size={16} /> Creating example...</>
                : "↙ Load Example"}
            </button>
          </div>

          <label className={styles.visuallyHidden} htmlFor="question-source">
            Source text or topic
          </label>
          <textarea
            id="question-source"
            className={styles.sourceInput}
            value={content}
            onChange={(event) => {
              setContent(event.target.value);
              setQuestions([]);
              setError("");
            }}
            placeholder="Please enter some content or a topic"
            maxLength={MAX_SOURCE_LENGTH}
          />
          <div className={styles.sourceFooter}>
            <div className={styles.uploadButtons}>
              <button
                type="button"
                className={styles.uploadButton}
                aria-label="Upload an image or PDF"
                onClick={() => imageInputRef.current?.click()}
              >
                <ImagePlus size={19} />
              </button>
              <button
                type="button"
                className={styles.uploadButton}
                aria-label="Take or upload a photo"
                onClick={() => cameraInputRef.current?.click()}
              >
                <Camera size={19} />
              </button>
              <input
                ref={imageInputRef}
                className={styles.fileInput}
                type="file"
                accept="application/pdf,image/png,image/jpeg,image/webp"
                onChange={(event) => {
                  handleFile(event.target.files?.[0]);
                  event.target.value = "";
                }}
              />
              <input
                ref={cameraInputRef}
                className={styles.fileInput}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                capture="environment"
                onChange={(event) => {
                  handleFile(event.target.files?.[0]);
                  event.target.value = "";
                }}
              />
            </div>
            <span className={styles.characterCount}>{content.length.toLocaleString()} / 30,000</span>
          </div>

          {file && (
            <div className={styles.attachment}>
              {previewUrl ? <img src={previewUrl} alt="Selected image preview" /> : <FileText size={20} />}
              <span>{file.name}{isReadingPdf ? " · Reading PDF..." : ""}</span>
              <button type="button" aria-label="Remove attachment" onClick={clearFile}>
                <X size={17} />
              </button>
            </div>
          )}

          <div className={styles.optionsGrid}>
            <div className={sharedStyles.inputGroup}>
              <label htmlFor="question-language">Language:</label>
              <select id="question-language" value={language} onChange={(event) => setLanguage(event.target.value)}>
                <option>English</option>
                <option>Urdu</option>
                <option>Spanish</option>
                <option>French</option>
                <option>Arabic</option>
              </select>
            </div>
            <div className={sharedStyles.inputGroup}>
              <label htmlFor="question-count">Question:</label>
              <select id="question-count" value={questionCount} onChange={(event) => setQuestionCount(event.target.value)}>
                {[3, 5, 10].map((count) => <option key={count} value={count}>{count}</option>)}
              </select>
            </div>
            <div className={sharedStyles.inputGroup}>
              <label htmlFor="question-option-count">Option:</label>
              <select id="question-option-count" value={optionCount} onChange={(event) => setOptionCount(event.target.value)}>
                {[2, 3, 4, 5].map((count) => <option key={count} value={count}>{count}</option>)}
              </select>
            </div>
            <div className={sharedStyles.inputGroup}>
              <label htmlFor="question-difficulty">Difficulty Level:</label>
              <select id="question-difficulty" value={difficulty} onChange={(event) => setDifficulty(event.target.value)}>
                <option>Easy</option>
                <option>Medium</option>
                <option>Hard</option>
              </select>
            </div>
          </div>

          {error && <p className={sharedStyles.error} role="alert">{error}</p>}
          <p className={styles.privacyNote}>
            Source text and images are sent to the configured AI service to generate questions. Avoid uploading sensitive information.
          </p>
          <div className={styles.generateRow}>
            <button className={`${sharedStyles.calculateBtn} ${styles.generateButton}`} type="submit" disabled={isGenerating || isLoadingExample || isReadingPdf}>
              {isGenerating ? <><LoaderCircle className={styles.spinner} size={19} /> Generating...</> : <><Sparkles size={18} /> GENERATE</>}
            </button>
          </div>
        </form>

        {questions.length > 0 && (
          <section className={styles.results} aria-live="polite" aria-labelledby="generated-questions-title">
            <h2 id="generated-questions-title">Generated Questions</h2>
            <p className={styles.reviewNote}>Review AI-generated questions and answers before using them.</p>
            {questions.map((question, questionIndex) => (
              <article className={styles.questionCard} key={`${questionIndex}-${question.question}`}>
                <h3><span>Question {questionIndex + 1} : </span>{question.question}</h3>
                <ol className={styles.answerOptions} type="A">
                  {question.options.map((option, optionIndex) => (
                    <li className={optionIndex === question.answer_index ? styles.correctOption : ""} key={`${optionIndex}-${option}`}>
                      {option}
                      {optionIndex === question.answer_index && <strong>Correct answer</strong>}
                    </li>
                  ))}
                </ol>
                {question.explanation && <p className={styles.explanation}><strong>Explanation:</strong> {question.explanation}</p>}
              </article>
            ))}
          </section>
        )}
      </div>
    </div>
  );
};

export default AIQuestionGenerator;

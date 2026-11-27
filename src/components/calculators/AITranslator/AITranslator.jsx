import CalculatorPageHeading from "../../CalculatorPageHeading";
import { useEffect, useRef, useState } from "react";
import * as pdfjsLib from "pdfjs-dist";
import {
  ArrowRightLeft,
  Check,
  Copy,
  FileText,
  ImagePlus,
  LoaderCircle,
  Mic,
  MicOff,
  X,
} from "lucide-react";
import sharedStyles from "../ScienceTools/ScienceTools.module.scss";
import { translateText } from "../../../services/aiTranslatorApi";
import styles from "./AITranslator.module.scss";

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url,
).toString();

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const MAX_PDF_PAGES = 30;
const MAX_SOURCE_LENGTH = 30000;

const languages = [
  { name: "Arabic", speech: "ar-SA" },
  { name: "Bengali", speech: "bn-BD" },
  { name: "Chinese (Simplified)", speech: "zh-CN" },
  { name: "Chinese (Traditional)", speech: "zh-TW" },
  { name: "Dutch", speech: "nl-NL" },
  { name: "English", speech: "en-US" },
  { name: "French", speech: "fr-FR" },
  { name: "German", speech: "de-DE" },
  { name: "Greek", speech: "el-GR" },
  { name: "Hindi", speech: "hi-IN" },
  { name: "Indonesian", speech: "id-ID" },
  { name: "Italian", speech: "it-IT" },
  { name: "Japanese", speech: "ja-JP" },
  { name: "Korean", speech: "ko-KR" },
  { name: "Malay", speech: "ms-MY" },
  { name: "Persian", speech: "fa-IR" },
  { name: "Polish", speech: "pl-PL" },
  { name: "Portuguese", speech: "pt-BR" },
  { name: "Punjabi", speech: "pa-IN" },
  { name: "Russian", speech: "ru-RU" },
  { name: "Spanish", speech: "es-ES" },
  { name: "Swahili", speech: "sw-KE" },
  { name: "Tamil", speech: "ta-IN" },
  { name: "Telugu", speech: "te-IN" },
  { name: "Thai", speech: "th-TH" },
  { name: "Turkish", speech: "tr-TR" },
  { name: "Ukrainian", speech: "uk-UA" },
  { name: "Urdu", speech: "ur-PK" },
  { name: "Vietnamese", speech: "vi-VN" },
];

async function extractPdfText(file) {
  const pdf = await pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise;
  if (pdf.numPages > MAX_PDF_PAGES) {
    throw new Error(`PDFs are limited to ${MAX_PDF_PAGES} pages.`);
  }

  const pages = [];
  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber);
    const textContent = await page.getTextContent();
    pages.push(textContent.items.map((item) => item.str || "").join(" "));
  }

  const text = pages.join("\n").trim();
  if (!text) {
    throw new Error("No selectable text was found in the PDF. For scanned documents, upload a clear image instead.");
  }
  return text;
}

function AITranslator() {
  const [sourceLanguage, setSourceLanguage] = useState("Auto Detect");
  const [targetLanguage, setTargetLanguage] = useState("French");
  const [sourceText, setSourceText] = useState("");
  const [translation, setTranslation] = useState("");
  const [file, setFile] = useState(null);
  const [image, setImage] = useState(null);
  const [isTranslating, setIsTranslating] = useState(false);
  const [isReadingFile, setIsReadingFile] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef(null);
  const recognitionRef = useRef(null);
  const wordCount = sourceText.trim() ? sourceText.trim().split(/\s+/).length : 0;

  useEffect(() => () => recognitionRef.current?.abort(), []);

  const handleSourceChange = (value) => {
    setSourceText(value);
    setTranslation("");
    setIsCopied(false);
    setError("");
  };

  const handleFile = async (selectedFile) => {
    if (!selectedFile) return;
    setError("");
    setTranslation("");

    if (selectedFile.size > MAX_FILE_SIZE) {
      setError("Choose a file smaller than 10 MB.");
      return;
    }

    const lowerName = selectedFile.name.toLowerCase();
    const isPdf = selectedFile.type === "application/pdf" || lowerName.endsWith(".pdf");
    const isText = selectedFile.type === "text/plain" || lowerName.endsWith(".txt");
    const isImage = ["image/png", "image/jpeg", "image/webp"].includes(selectedFile.type)
      || /\.(png|jpe?g|webp)$/i.test(lowerName);

    if (!isPdf && !isText && !isImage) {
      setError("Choose a PDF, TXT, PNG, JPG, or WEBP file.");
      return;
    }

    setFile(selectedFile);
    setImage(isImage ? selectedFile : null);
    if (isPdf || isText) {
      setIsReadingFile(true);
      try {
        const extractedText = isPdf ? await extractPdfText(selectedFile) : await selectedFile.text();
        if (!extractedText.trim()) throw new Error("This document contains no readable text.");
        if (extractedText.length > MAX_SOURCE_LENGTH) {
          throw new Error("Keep document text under 30,000 characters.");
        }
        handleSourceChange(extractedText);
      } catch (fileError) {
        setFile(null);
        setImage(null);
        setError(fileError.message || "Could not read this document.");
      } finally {
        setIsReadingFile(false);
      }
    }
  };

  const clearFile = () => {
    setFile(null);
    setImage(null);
    if (file && (file.type === "application/pdf" || file.type === "text/plain" || /\.(pdf|txt)$/i.test(file.name))) {
      handleSourceChange("");
    }
    setError("");
  };

  const handleVoiceInput = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError("Voice input is not supported by this browser. You can type or upload a file instead.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = sourceLanguage === "Auto Detect"
      ? navigator.language
      : languages.find((language) => language.name === sourceLanguage)?.speech || "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript.trim();
      if (transcript) handleSourceChange([sourceText.trim(), transcript].filter(Boolean).join(" "));
    };
    recognition.onerror = () => setError("Voice input could not be captured. Please try again.");
    recognition.onend = () => setIsListening(false);
    recognitionRef.current = recognition;
    setError("");
    setIsListening(true);
    recognition.start();
  };

  const handleSwapLanguages = () => {
    setSourceLanguage(targetLanguage);
    setTargetLanguage(sourceLanguage === "Auto Detect" ? "English" : sourceLanguage);
    setTranslation("");
  };

  const handleTranslate = async (event) => {
    event.preventDefault();
    if (!sourceText.trim() && !image) {
      setError("Enter text or upload an image or document to translate.");
      setTranslation("");
      return;
    }
    if (sourceText.length > MAX_SOURCE_LENGTH) {
      setError("Keep the source text under 30,000 characters.");
      return;
    }

    setIsTranslating(true);
    setError("");
    setTranslation("");
    setIsCopied(false);
    try {
      const result = await translateText({
        text: sourceText,
        sourceLanguage,
        targetLanguage,
        image,
      });
      setTranslation(result);
    } catch (translationError) {
      setError(translationError.message || "Could not translate this content.");
    } finally {
      setIsTranslating(false);
    }
  };

  const handleClear = () => {
    setSourceText("");
    setTranslation("");
    setFile(null);
    setImage(null);
    setError("");
    setIsCopied(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(translation);
      setIsCopied(true);
      setError("");
    } catch {
      setError("Could not copy the translation. Please select and copy it manually.");
    }
  };

  return (
    <div className={sharedStyles.container}>
      <div className={`${sharedStyles.calculator} ${styles.translator}`}>
        <header className={styles.pageHeader}>
          <CalculatorPageHeading>AI Translator</CalculatorPageHeading>
          <p>Translate text, images, and documents into another language.</p>
        </header>

        <form className={styles.panel} onSubmit={handleTranslate}>
          <div className={styles.languageRow}>
            <label className={styles.languageSelect}>
              <span className={styles.visuallyHidden}>Source language</span>
              <select value={sourceLanguage} onChange={(event) => setSourceLanguage(event.target.value)}>
                <option>Auto Detect</option>
                {languages.map(({ name }) => <option key={name}>{name}</option>)}
              </select>
            </label>
            <button
              className={styles.swapButton}
              type="button"
              onClick={handleSwapLanguages}
              aria-label="Swap source and target languages"
              title="Swap languages"
            >
              <ArrowRightLeft size={18} />
            </button>
            <label className={styles.languageSelect}>
              <span className={styles.visuallyHidden}>Target language</span>
              <select value={targetLanguage} onChange={(event) => setTargetLanguage(event.target.value)}>
                {languages.map(({ name }) => <option key={name}>{name}</option>)}
              </select>
            </label>
          </div>

          <div className={styles.translationGrid}>
            <section className={styles.pane}>
              <label className={styles.visuallyHidden} htmlFor="translator-source">Text to translate</label>
              <textarea
                id="translator-source"
                className={styles.textArea}
                value={sourceText}
                onChange={(event) => handleSourceChange(event.target.value)}
                placeholder="Enter text to translate"
                maxLength={MAX_SOURCE_LENGTH}
              />
              <div className={styles.paneFooter}>
                <div className={styles.tools}>
                  <button
                    className={`${styles.toolButton} ${isListening ? styles.listening : ""}`}
                    type="button"
                    onClick={handleVoiceInput}
                    aria-label={isListening ? "Stop voice input" : "Start voice input"}
                    title={isListening ? "Stop voice input" : "Voice input"}
                  >
                    {isListening ? <MicOff size={19} /> : <Mic size={19} />}
                  </button>
                  <button
                    className={styles.toolButton}
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    aria-label="Upload an image"
                    title="Upload an image"
                  >
                    <ImagePlus size={19} />
                  </button>
                  <button
                    className={styles.toolButton}
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    aria-label="Upload a document"
                    title="Upload a PDF or TXT document"
                  >
                    <FileText size={19} />
                  </button>
                  <input
                    ref={fileInputRef}
                    className={styles.fileInput}
                    type="file"
                    accept="application/pdf,text/plain,image/png,image/jpeg,image/webp,.txt"
                    onChange={(event) => {
                      handleFile(event.target.files?.[0]);
                      event.target.value = "";
                    }}
                  />
                </div>
                <span className={styles.wordCount}>Total words: {wordCount}</span>
              </div>
              {file && (
                <div className={styles.attachment}>
                  <span>{file.name}{isReadingFile ? " · Reading..." : ""}</span>
                  <button type="button" onClick={clearFile} aria-label="Remove uploaded file">
                    <X size={16} />
                  </button>
                </div>
              )}
            </section>

            <section className={styles.pane}>
              <label className={styles.visuallyHidden} htmlFor="translator-output">Translated text</label>
              <textarea
                id="translator-output"
                className={`${styles.textArea} ${styles.outputArea}`}
                value={translation}
                readOnly
                placeholder="Translation will appear here"
                aria-live="polite"
              />
              <div className={`${styles.paneFooter} ${styles.outputFooter}`}>
                <span />
                <button
                  className={styles.toolButton}
                  type="button"
                  onClick={handleCopy}
                  disabled={!translation}
                  aria-label={isCopied ? "Translation copied" : "Copy translation"}
                  title={isCopied ? "Copied" : "Copy translation"}
                >
                  {isCopied ? <Check size={19} /> : <Copy size={19} />}
                </button>
              </div>
            </section>
          </div>

          {error && <p className={sharedStyles.error} role="alert">{error}</p>}
          <p className={styles.privacyNote}>
            Text and images are sent to the configured AI service for translation. Avoid uploading sensitive information.
          </p>
          <div className={styles.actionRow}>
            <button
              className={`${sharedStyles.calculateBtn} ${styles.translateButton}`}
              type="submit"
              disabled={isTranslating || isReadingFile}
            >
              {isTranslating
                ? <><LoaderCircle className={styles.spinner} size={18} /> Translating...</>
                : "Translate"}
            </button>
            <button className={styles.clearButton} type="button" onClick={handleClear}>
              Clear Text
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AITranslator;

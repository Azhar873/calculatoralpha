import CalculatorPageHeading from "../../CalculatorPageHeading";
import { useEffect, useRef, useState } from "react";
import * as pdfjsLib from "pdfjs-dist";
import {
  Bot,
  FileText,
  LoaderCircle,
  Mic,
  MicOff,
  Paperclip,
  Send,
  Trash2,
  X,
} from "lucide-react";
import sharedStyles from "../ScienceTools/ScienceTools.module.scss";
import { sendChatMessage } from "../../../services/aiChatApi";
import { loadMathJax } from "../../../services/mathJax";
import styles from "./AIChatAssistant.module.scss";

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url,
).toString();

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const MAX_PDF_PAGES = 30;
const MAX_TEXT_LENGTH = 20000;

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
    throw new Error("No selectable text was found in the PDF. For scanned documents, attach a clear image instead.");
  }
  return text;
}

function AIChatAssistant() {
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [file, setFile] = useState(null);
  const [fileText, setFileText] = useState("");
  const [image, setImage] = useState(null);
  const [isReadingFile, setIsReadingFile] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState("");
  const [pendingMessage, setPendingMessage] = useState(null);
  const fileInputRef = useRef(null);
  const recognitionRef = useRef(null);
  const conversationEndRef = useRef(null);
  const conversationRef = useRef(null);

  useEffect(() => () => recognitionRef.current?.abort(), []);

  useEffect(() => {
    const conversationElement = conversationRef.current;
    if (!conversationElement || !/\\\(|\\\[/.test(conversationElement.textContent || "")) {
      return undefined;
    }

    let cancelled = false;
    loadMathJax()
      .then((mathJax) => {
        if (cancelled || !conversationElement.isConnected) return;
        mathJax.typesetClear?.([conversationElement]);
        return mathJax.typesetPromise([conversationElement]);
      })
      .catch((mathError) => {
        console.error("Failed to render chat equations", mathError);
      });

    return () => {
      cancelled = true;
      if (window.MathJax?.typesetClear) {
        window.MathJax.typesetClear([conversationElement]);
      }
    };
  }, [messages, pendingMessage, isSending]);

  useEffect(() => {
    conversationEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, pendingMessage, isSending]);

  const handleFile = async (selectedFile) => {
    if (!selectedFile) return;
    setError("");

    if (selectedFile.size > MAX_FILE_SIZE) {
      setError("Choose a file smaller than 10 MB.");
      return;
    }

    const name = selectedFile.name.toLowerCase();
    const isPdf = selectedFile.type === "application/pdf" || name.endsWith(".pdf");
    const isText = selectedFile.type === "text/plain" || name.endsWith(".txt");
    const isImage = ["image/png", "image/jpeg", "image/webp"].includes(selectedFile.type)
      || /\.(png|jpe?g|webp)$/i.test(name);

    if (!isPdf && !isText && !isImage) {
      setError("Attach a PDF, TXT, PNG, JPG, or WEBP file.");
      return;
    }

    setFile(selectedFile);
    setFileText("");
    setImage(isImage ? selectedFile : null);

    if (isPdf || isText) {
      setIsReadingFile(true);
      try {
        const text = isPdf ? await extractPdfText(selectedFile) : await selectedFile.text();
        if (!text.trim()) throw new Error("This document contains no readable text.");
        if (text.length > MAX_TEXT_LENGTH) {
          throw new Error("Keep document text under 20,000 characters.");
        }
        setFileText(text.trim());
      } catch (fileError) {
        setFile(null);
        setFileText("");
        setImage(null);
        setError(fileError.message || "Could not read this document.");
      } finally {
        setIsReadingFile(false);
      }
    }
  };

  const removeFile = () => {
    setFile(null);
    setFileText("");
    setImage(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleVoiceInput = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError("Voice input is not supported by this browser. You can type or attach a file instead.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = navigator.language || "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript.trim();
      if (transcript) {
        setDraft((currentDraft) => [currentDraft.trim(), transcript].filter(Boolean).join(" "));
      }
    };
    recognition.onerror = () => setError("Voice input could not be captured. Please try again.");
    recognition.onend = () => setIsListening(false);
    recognitionRef.current = recognition;
    setError("");
    setIsListening(true);
    recognition.start();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const content = [draft.trim(), fileText].filter(Boolean).join("\n\n");
    if (!content && !image) {
      setError("Type a message or attach an image or document.");
      return;
    }
    if (content.length > MAX_TEXT_LENGTH) {
      setError("Keep each message under 20,000 characters.");
      return;
    }

    const userMessage = {
      role: "user",
      content: content || "Please look at the attached image and help me understand it.",
      displayContent: draft.trim() || (file ? `Please help me with the attached file: ${file.name}` : ""),
      attachmentName: file?.name || "",
    };
    const conversation = [...messages, userMessage].slice(-20);
    setPendingMessage(userMessage);
    setError("");
    setIsSending(true);

    try {
      const reply = await sendChatMessage(conversation, image);
      setMessages((currentMessages) => [
        ...currentMessages,
        userMessage,
        { role: "assistant", content: reply },
      ].slice(-20));
      setDraft("");
      removeFile();
    } catch (sendError) {
      setError(sendError.message || "Could not send your message.");
    } finally {
      setPendingMessage(null);
      setIsSending(false);
    }
  };

  const handleClearConversation = () => {
    setMessages([]);
    setDraft("");
    setError("");
    removeFile();
  };

  const handleComposerKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  };

  const visibleMessages = [...messages, ...(pendingMessage && isSending ? [pendingMessage] : [])];

  return (
    <div className={sharedStyles.container}>
      <div className={`${sharedStyles.calculator} ${styles.chatAssistant}`}>
        <header className={messages.length ? styles.compactHeader : styles.heroHeader}>
          <CalculatorPageHeading>Chat with AI for Answers, Ideas &amp; Problem Solution</CalculatorPageHeading>
          <p>Ask me anything and I&apos;ll help you find the answers.</p>
        </header>

        {visibleMessages.length > 0 && (
          <section
            ref={conversationRef}
            className={styles.conversation}
            aria-label="Conversation"
            aria-live="polite"
          >
            {visibleMessages.map((message, index) => (
              <article
                className={`${styles.message} ${message.role === "user" ? styles.userMessage : styles.assistantMessage}`}
                key={`${message.role}-${index}`}
              >
                {message.role === "assistant" && (
                  <span className={styles.avatar} aria-hidden="true"><Bot size={19} /></span>
                )}
                <div className={styles.messageBody}>
                  {message.attachmentName && (
                    <p className={styles.messageAttachment}>
                      <FileText size={15} /> {message.attachmentName}
                    </p>
                  )}
                  <p>{message.displayContent || message.content}</p>
                </div>
              </article>
            ))}
            {isSending && (
              <div className={`${styles.message} ${styles.assistantMessage}`} role="status">
                <span className={styles.avatar} aria-hidden="true"><Bot size={19} /></span>
                <div className={styles.typingIndicator}>
                  <LoaderCircle className={styles.spinner} size={17} /> Thinking...
                </div>
              </div>
            )}
            <div ref={conversationEndRef} />
          </section>
        )}

        <form className={styles.composer} onSubmit={handleSubmit}>
          {file && (
            <div className={styles.attachment}>
              <FileText size={16} />
              <span>{file.name}{isReadingFile ? " · Reading..." : ""}</span>
              <button type="button" onClick={removeFile} aria-label="Remove attachment">
                <X size={16} />
              </button>
            </div>
          )}
          <label className={styles.visuallyHidden} htmlFor="ai-chat-prompt">Your message</label>
          <textarea
            id="ai-chat-prompt"
            className={styles.promptInput}
            value={draft}
            onChange={(event) => {
              setDraft(event.target.value);
              setError("");
            }}
            onKeyDown={handleComposerKeyDown}
            placeholder="What can I help you with today?"
            maxLength={MAX_TEXT_LENGTH}
            disabled={isSending}
            rows={3}
          />
          <div className={styles.composerFooter}>
            <div className={styles.composerTools}>
              <button
                className={styles.iconButton}
                type="button"
                onClick={() => fileInputRef.current?.click()}
                aria-label="Attach a file"
                title="Attach a PDF, TXT, or image"
                disabled={isSending || isReadingFile}
              >
                <Paperclip size={19} />
              </button>
              <button
                className={`${styles.iconButton} ${isListening ? styles.listening : ""}`}
                type="button"
                onClick={handleVoiceInput}
                aria-label={isListening ? "Stop voice input" : "Start voice input"}
                title={isListening ? "Stop voice input" : "Voice input"}
                disabled={isSending}
              >
                {isListening ? <MicOff size={19} /> : <Mic size={19} />}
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
            {messages.length > 0 && (
              <button
                className={styles.clearButton}
                type="button"
                onClick={handleClearConversation}
                disabled={isSending}
                aria-label="Clear conversation"
                title="Clear conversation"
              >
                <Trash2 size={17} />
              </button>
            )}
            <button
              className={styles.sendButton}
              type="submit"
              disabled={isSending || isReadingFile || (!draft.trim() && !file)}
              aria-label="Send message"
              title="Send message"
            >
              {isSending ? <LoaderCircle className={styles.spinner} size={20} /> : <Send size={20} />}
            </button>
          </div>
        </form>

        {error && <p className={`${sharedStyles.error} ${styles.error}`} role="alert">{error}</p>}
        <p className={styles.privacyNote}>
          Messages and attachments are sent to the configured AI service. Avoid sharing sensitive information.
        </p>
      </div>
    </div>
  );
}

export default AIChatAssistant;

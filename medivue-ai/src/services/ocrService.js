// ─── File → Base64 ──────────────────────────────────────────────────────────
export function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload  = (e) => resolve(e.target.result);
    reader.onerror = ()  => reject(new Error("Failed to read file."));
    reader.readAsDataURL(file);
  });
}

export function stripBase64Prefix(dataUrl) {
  if (!dataUrl) return "";
  return dataUrl.includes(",") ? dataUrl.split(",")[1] : dataUrl;
}

export function getMimeTypeFromDataUrl(dataUrl) {
  const match = dataUrl?.match(/^data:([^;]+);base64,/);
  return match ? match[1] : "image/jpeg";
}

// ─── Tesseract OCR ───────────────────────────────────────────────────────────
/**
 * Extracts text from an image file using Tesseract.js (browser OCR).
 * Falls back gracefully if Tesseract fails.
 * @param {File} file
 * @param {Function} onProgress - called with 0-100 progress
 * @returns {string} extracted text
 */
export async function extractTextFromImage(file, onProgress) {
  try {
    // Dynamically import tesseract to avoid bundle bloat
    const { createWorker } = await import("tesseract.js");
    const worker = await createWorker("eng", 1, {
      logger: (m) => {
        if (m.status === "recognizing text" && onProgress) {
          onProgress(Math.round(m.progress * 100));
        }
      },
    });
    const { data: { text } } = await worker.recognize(file);
    await worker.terminate();
    return text?.trim() || "";
  } catch (err) {
    console.warn("[OCR] Tesseract failed, using fallback:", err.message);
    return "";
  }
}

/**
 * Extracts text from PDF using PDF.js (built into most browsers).
 * Falls back to empty string if it fails.
 */
export async function extractTextFromPDF(file) {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const pdfjsLib = window["pdfjs-dist/build/pdf"];
    if (!pdfjsLib) return "";
    const pdf  = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    let text   = "";
    for (let i = 1; i <= Math.min(pdf.numPages, 5); i++) {
      const page    = await pdf.getPage(i);
      const content = await page.getTextContent();
      text += content.items.map(s => s.str).join(" ") + "\n";
    }
    return text.trim();
  } catch {
    return "";
  }
}

/**
 * Smart extractor — tries PDF text first, then Tesseract OCR for images.
 * Returns extracted text or empty string.
 */
export async function extractReportText(file, onProgress) {
  if (!file) return "";
  if (file.type === "application/pdf") {
    const pdfText = await extractTextFromPDF(file);
    if (pdfText.length > 50) return pdfText;
  }
  // For images or failed PDF extraction — use Tesseract
  return await extractTextFromImage(file, onProgress);
}

// ─── File Type Helpers ───────────────────────────────────────────────────────
const ALLOWED_TYPES = ["application/pdf","image/png","image/jpeg","image/jpg","image/webp"];

export function getMimeType(file) {
  if (!file?.type) return "image/jpeg";
  if (file.type === "application/pdf") return "application/pdf";
  if (file.type.startsWith("image/")) return file.type;
  const ext = file.name?.split(".").pop()?.toLowerCase();
  const map = { pdf:"application/pdf", png:"image/png", jpg:"image/jpeg", jpeg:"image/jpeg", webp:"image/webp" };
  return map[ext] || "image/jpeg";
}

export function isValidReportFile(file) {
  if (!file) return false;
  if (ALLOWED_TYPES.includes(file.type)) return true;
  const ext = file.name?.split(".").pop()?.toLowerCase();
  return ["pdf","png","jpg","jpeg","webp"].includes(ext);
}

export function getFileValidationError(file) {
  if (!file) return "No file selected.";
  if (!isValidReportFile(file)) return `Unsupported format. Please upload PDF or image.`;
  if (file.size > 20 * 1024 * 1024) return "File too large. Max 20MB.";
  if (file.size === 0) return "File is empty.";
  return null;
}

export function formatFileSize(bytes) {
  if (!bytes) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024*1024) return `${(bytes/1024).toFixed(1)} KB`;
  return `${(bytes/(1024*1024)).toFixed(1)} MB`;
}

export function isImageFile(file) { return file?.type?.startsWith("image/") || false; }
export function isPdfFile(file)   { return file?.type === "application/pdf"; }
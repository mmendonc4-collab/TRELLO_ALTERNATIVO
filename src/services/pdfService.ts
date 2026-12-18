import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

// Configura o Web Worker do PDF.js como asset estático empacotado pelo Vite (seguro para Cloudflare Pages)
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

/**
 * Cache em memória de Object URLs dos PDFs carregados na sessão atual.
 * Mantido fora do localStorage para não estourar o limite de 5 MB do navegador.
 */
const sessionPdfBlobUrls = new Map<string, string>();

export function registerPdfBlobUrl(documentId: string, file: File): string {
  const existing = sessionPdfBlobUrls.get(documentId);
  if (existing) {
    URL.revokeObjectURL(existing);
  }
  const url = URL.createObjectURL(file);
  sessionPdfBlobUrls.set(documentId, url);
  return url;
}

export function getPdfBlobUrl(documentId: string): string | null {
  return sessionPdfBlobUrls.get(documentId) ?? null;
}

export function revokePdfBlobUrl(documentId: string): void {
  const url = sessionPdfBlobUrls.get(documentId);
  if (url) {
    URL.revokeObjectURL(url);
    sessionPdfBlobUrls.delete(documentId);
  }
}

export interface PdfExtractionResult {
  text: string;
  pageCount: number;
  truncated: boolean;
}

const MAX_STORED_CHARS = 180_000;

interface PdfTextItemLike {
  str?: string;
  hasEOL?: boolean;
}

/**
 * Extrai o texto de um arquivo PDF diretamente no navegador via pdfjs-dist.
 */
export async function extractTextFromPdf(
  file: File,
  onProgress?: (currentPage: number, totalPages: number) => void
): Promise<PdfExtractionResult> {
  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({
    data: new Uint8Array(arrayBuffer),
    useSystemFonts: true,
  });

  const pdf = await loadingTask.promise;
  const totalPages = pdf.numPages;
  const pageChunks: string[] = [];
  let charCount = 0;
  let truncated = false;

  for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
    onProgress?.(pageNum, totalPages);

    const page = await pdf.getPage(pageNum);
    const textContent = await page.getTextContent();

    const lines: string[] = [];
    let currentLine = '';

    for (const rawItem of textContent.items) {
      const item = rawItem as PdfTextItemLike;
      if (typeof item.str !== 'string') continue;

      currentLine += item.str;
      if (item.hasEOL) {
        lines.push(currentLine.trim());
        currentLine = '';
      } else if (item.str && !item.str.endsWith(' ')) {
        currentLine += ' ';
      }
    }
    if (currentLine.trim()) {
      lines.push(currentLine.trim());
    }

    const pageText = lines.filter(Boolean).join('\n').replace(/[ \t]{2,}/g, ' ').trim();
    const formattedPage = `--- Página ${pageNum} ---\n${pageText}`;

    if (charCount + formattedPage.length > MAX_STORED_CHARS) {
      const remaining = Math.max(0, MAX_STORED_CHARS - charCount);
      if (remaining > 200) {
        pageChunks.push(formattedPage.slice(0, remaining));
      }
      truncated = true;
      break;
    }

    pageChunks.push(formattedPage);
    charCount += formattedPage.length;
  }

  await pdf.destroy();

  const finalText =
    pageChunks.join('\n\n').trim() ||
    '[Aviso: Nenhum texto pesquisável foi detectado neste PDF. O arquivo pode ser um documento digitalizado em imagem (sem camada OCR).]';

  return {
    text: finalText,
    pageCount: totalPages,
    truncated,
  };
}

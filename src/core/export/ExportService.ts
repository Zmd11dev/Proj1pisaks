/**
 * Export Service
 * 
 * Handles exporting documents to various formats:
 * - PNG (high DPI)
 * - PDF (multi-page)
 * - SVG (vector, layered)
 * 
 * Optimized for performance and quality.
 */

import jsPDF from 'jspdf';
import type { Document, ExportOptions } from '@/types';
import { CanvasRenderer } from '@/renderers/canvas/CanvasRenderer';

export class ExportService {
  private renderer: CanvasRenderer;

  constructor(renderer: CanvasRenderer) {
    this.renderer = renderer;
  }

  /**
   * Export document to specified format
   */
  async exportDocument(document: Document, options: ExportOptions): Promise<Blob> {
    switch (options.format) {
      case 'png':
        return this.exportToPNG(document, options);
      case 'pdf':
        return this.exportToPDF(document, options);
      case 'svg':
        return this.exportToSVG(document, options);
      default:
        throw new Error(`Unsupported export format: ${options.format}`);
    }
  }

  /**
   * Export to PNG
   */
  private async exportToPNG(document: Document, options: ExportOptions): Promise<Blob> {
    const dpi = options.dpi || 192; // High DPI by default
    const scale = dpi / 96; // Convert to scale factor

    // Create a temporary canvas with high DPI
    const tempCanvas = document.createElement('canvas');
    const page = document.pages[0]; // First page for now (multi-page PNG support needed)
    const format = page.format;

    tempCanvas.width = format.width * scale;
    tempCanvas.height = format.height * scale;

    const tempRenderer = new CanvasRenderer(tempCanvas, {
      scale,
      useOffscreenCanvas: true,
      batchSize: 20,
      enableCaching: true,
    });

    // Render document
    await tempRenderer.renderDocument(document);

    // Convert to blob
    const quality = options.quality || 1.0;
    const dataUrl = tempCanvas.exportAsImage('png', quality);

    return this.dataUrlToBlob(dataUrl);
  }

  /**
   * Export to PDF
   */
  private async exportToPDF(document: Document, options: ExportOptions): Promise<Blob> {
    const dpi = options.dpi || 96;
    const pdf = new jsPDF({
      orientation: 'p',
      unit: 'pt',
      format: 'a4',
      hotfixes: ['px_scaling'],
    });

    const pageWidth = 595.28; // A4 width in points
    const pageHeight = 841.89; // A4 height in points

    // Render each page
    for (let i = 0; i < document.pages.length; i++) {
      if (i > 0) {
        pdf.addPage();
      }

      const page = document.pages[i];
      
      // Create a temporary canvas for this page
      const tempCanvas = document.createElement('canvas');
      const scale = dpi / 96;
      const format = page.format;

      tempCanvas.width = format.width * scale;
      tempCanvas.height = format.height * scale;

      const tempRenderer = new CanvasRenderer(tempCanvas, {
        scale,
        useOffscreenCanvas: true,
        batchSize: 20,
        enableCaching: true,
      });

      // Render single page
      const singlePageDoc: Document = {
        ...document,
        pages: [page],
      };

      await tempRenderer.renderDocument(singlePageDoc);

      // Add page to PDF
      const imageData = tempCanvas.toDataURL('image/png', options.quality || 1.0);
      pdf.addImage(
        imageData,
        'PNG',
        0,
        0,
        pageWidth,
        pageHeight
      );
    }

    // Generate PDF blob
    const pdfBlob = pdf.output('blob');
    return pdfBlob;
  }

  /**
   * Export to SVG
   */
  private async exportToSVG(document: Document, options: ExportOptions): Promise<Blob> {
    const page = document.pages[0]; // First page for now (multi-page SVG support needed)
    const format = page.format;

    // Create SVG container
    const svgElement = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svgElement.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    svgElement.setAttribute('width', format.width.toString());
    svgElement.setAttribute('height', format.height.toString());
    svgElement.setAttribute('viewBox', `0 0 ${format.width} ${format.height}`);

    // Add background
    const background = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    background.setAttribute('width', format.width.toString());
    background.setAttribute('height', format.height.toString());
    background.setAttribute('fill', '#ffffff');
    svgElement.appendChild(background);

    // Add content groups
    const contentGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    contentGroup.setAttribute('id', 'content');
    svgElement.appendChild(contentGroup);

    // Render text content as SVG
    let currentY = format.marginTop;
    const config = this.renderer['handwritingEngine'].getConfig();
    const fontSize = config.font.size;

    for (const block of page.content) {
      if (block.id.startsWith('para')) {
        const paragraph = block as any;
        const lines = this.renderer['handwritingEngine'].processParagraph(
          paragraph.text,
          format.width - format.marginLeft - format.marginRight - paragraph.indent
        );

        for (const line of lines) {
          currentY += fontSize * paragraph.lineHeight;

          for (const char of line.characters) {
            const textElement = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            textElement.setAttribute('x', (format.marginLeft + paragraph.indent + char.x).toString());
            textElement.setAttribute('y', (currentY + line.baselineOffset + char.baselineOffset).toString());
            textElement.setAttribute('font-size', (fontSize * char.scale).toString());
            textElement.setAttribute('font-family', config.font.family);
            textElement.setAttribute('fill', config.color.primary);
            textElement.setAttribute('opacity', char.opacity.toString());
            textElement.textContent = char.char;

            // Apply rotation
            if (char.rotation !== 0) {
              textElement.setAttribute('transform', `rotate(${char.rotation * 180 / Math.PI})`);
            }

            contentGroup.appendChild(textElement);
          }
        }

        currentY += paragraph.spacing;
      }
    }

    // Add metadata
    const metadata = document.createElementNS('http://www.w3.org/2000/svg', 'metadata');
    metadata.textContent = JSON.stringify({
      title: document.title,
      createdAt: document.createdAt,
      exportedAt: new Date().toISOString(),
      format: options.format,
      dpi: options.dpi,
    });
    svgElement.appendChild(metadata);

    // Convert to blob
    const svgString = new XMLSerializer().serializeToString(svgElement);
    const blob = new Blob([svgString], { type: 'image/svg+xml' });

    return blob;
  }

  /**
   * Download a blob as a file
   */
  async downloadBlob(blob: Blob, filename: string): Promise<void> {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  /**
   * Get export filename based on document title and format
   */
  getExportFilename(document: Document, format: ExportOptions['format']): string {
    const baseFilename = document.title.replace(/[^a-zA-Z0-9\s-_]/g, '').trim() || 'document';
    const timestamp = new Date().toISOString().split('T')[0];
    const extension = format.toUpperCase();
    return `${baseFilename}_${timestamp}.${extension}`;
  }

  /**
   * Get file size estimate
   */
  async getFileSizeEstimate(document: Document, format: ExportOptions['format']): Promise<number> {
    const tempBlob = await this.exportDocument(document, {
      format,
      dpi: 96,
      quality: 0.5, // Lower quality for estimation
      includeMetadata: false,
    });

    return tempBlob.size;
  }

  /**
   * Convert data URL to blob
   */
  private dataUrlToBlob(dataUrl: string): Promise<Blob> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d')!;
        ctx.drawImage(img, 0, 0);

        canvas.toBlob(
          blob => {
            if (blob) {
              resolve(blob);
            } else {
              reject(new Error('Failed to create blob'));
            }
          },
          'image/png',
          1.0
        );
      };
      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = dataUrl;
    });
  }

  /**
   * Export multiple pages as separate files
   */
  async exportPagesSeparately(
    document: Document,
    options: ExportOptions
  ): Promise<{ filename: string; blob: Blob }[]> {
    const results: { filename: string; blob: Blob }[] = [];

    for (let i = 0; i < document.pages.length; i++) {
      const singlePageDoc: Document = {
        ...document,
        pages: [document.pages[i]],
        title: `${document.title} - Page ${i + 1}`,
      };

      const blob = await this.exportDocument(singlePageDoc, options);
      const filename = this.getExportFilename(singlePageDoc, options.format);

      results.push({ filename, blob });
    }

    return results;
  }
}

export default ExportService;

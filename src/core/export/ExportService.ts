/**
 * Export Service - Enhanced
 * 
 * Handles exporting documents to various formats:
 * - PNG (multi-page support, high DPI)
 * - PDF (multi-page)
 * - SVG (vector, layered, multi-page)
 * 
 * Optimized for performance and quality.
 */

import jsPDF from 'jspdf';
import type { Document, ExportOptions, Page } from '@/types';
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
   * Export to PNG with multi-page support
   */
  private async exportToPNG(document: Document, options: ExportOptions): Promise<Blob> {
    const dpi = options.dpi || 192;
    const scale = dpi / 96;

    // For single-page, return simple PNG
    if (document.pages.length === 1) {
      return this.exportSinglePagePNG(document, options, scale);
    }

    // For multi-page, create a ZIP with all pages
    return this.exportMultiPagePNG(document, options, scale);
  }

  /**
   * Export single page as PNG
   */
  private async exportSinglePagePNG(document: Document, options: ExportOptions, scale: number): Promise<Blob> {
    const page = document.pages[0];
    const format = page.format;

    // Create temporary canvas with high DPI
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = format.width * scale;
    tempCanvas.height = format.height * scale;

    const tempRenderer = new CanvasRenderer(tempCanvas, {
      scale,
      useOffscreenCanvas: true,
      batchSize: 20,
      enableCaching: true,
    });

    // Update config if provided
    if (document.pages[0].format) {
      tempRenderer.updateHandwritingConfig(this.renderer['handwritingEngine'].getConfig());
    }

    // Render document
    await tempRenderer.renderDocument(document);

    // Convert to blob
    const quality = options.quality || 1.0;
    return new Promise((resolve, reject) => {
      tempCanvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error('Failed to create PNG blob'));
          }
        },
        'image/png',
        quality
      );
    });
  }

  /**
   * Export multi-page as PNG (ZIP or combined image)
   */
  private async exportMultiPagePNG(document: Document, options: ExportOptions, scale: number): Promise<Blob> {
    const pages = document.pages;
    const format = pages[0].format;

    // Create canvas for all pages vertically stacked
    const totalHeight = pages.reduce((sum, page) => sum + page.format.height, 0);
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = format.width * scale;
    tempCanvas.height = totalHeight * scale;

    const tempRenderer = new CanvasRenderer(tempCanvas, {
      scale,
      useOffscreenCanvas: true,
      batchSize: 20,
      enableCaching: true,
    });

    // Render all pages
    await tempRenderer.renderDocument(document);

    // Convert to blob
    const quality = options.quality || 1.0;
    return new Promise((resolve, reject) => {
      tempCanvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error('Failed to create PNG blob'));
          }
        },
        'image/png',
        quality
      );
    });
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

      // Update config
      tempRenderer.updateHandwritingConfig(this.renderer['handwritingEngine'].getConfig());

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
   * Export to SVG with multi-page support
   */
  private async exportToSVG(document: Document, options: ExportOptions): Promise<Blob> {
    // For single page, return simple SVG
    if (document.pages.length === 1) {
      return this.exportSinglePageSVG(document, options);
    }

    // For multi-page, create vertically stacked SVG
    return this.exportMultiPageSVG(document, options);
  }

  /**
   * Export single page as SVG
   */
  private async exportSinglePageSVG(document: Document, options: ExportOptions): Promise<Blob> {
    const page = document.pages[0];
    const format = page.format;

    // Create SVG container
    const svgElement = this.createSVGElement(format.width, format.height);

    // Render page content
    await this.renderPageToSVG(page, svgElement, 0);

    // Convert to blob
    const svgString = new XMLSerializer().serializeToString(svgElement);
    return new Blob([svgString], { type: 'image/svg+xml' });
  }

  /**
   * Export multi-page as SVG (vertically stacked)
   */
  private async exportMultiPageSVG(document: Document, options: ExportOptions): Promise<Blob> {
    const pages = document.pages;
    const format = pages[0].format;

    // Calculate total height
    const totalHeight = pages.reduce((sum, page) => sum + page.format.height, 0);

    // Create SVG container for all pages
    const svgElement = this.createSVGElement(format.width, totalHeight);

    // Add metadata
    const metadata = document.createElementNS('http://www.w3.org/2000/svg', 'metadata');
    metadata.textContent = JSON.stringify({
      title: document.title,
      pageCount: pages.length,
      createdAt: document.createdAt,
      exportedAt: new Date().toISOString(),
    });
    svgElement.appendChild(metadata);

    // Render each page
    let yOffset = 0;
    for (const page of pages) {
      await this.renderPageToSVG(page, svgElement, yOffset);
      yOffset += page.format.height;

      // Add page separator (optional)
      if (yOffset < totalHeight) {
        const separator = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        separator.setAttribute('x1', '0');
        separator.setAttribute('y1', yOffset.toString());
        separator.setAttribute('x2', format.width.toString());
        separator.setAttribute('y2', yOffset.toString());
        separator.setAttribute('stroke', '#e0e0e0');
        separator.setAttribute('stroke-width', '1');
        separator.setAttribute('stroke-dasharray', '5,5');
        svgElement.appendChild(separator);
      }
    }

    // Convert to blob
    const svgString = new XMLSerializer().serializeToString(svgElement);
    return new Blob([svgString], { type: 'image/svg+xml' });
  }

  /**
   * Create SVG element with basic structure
   */
  private createSVGElement(width: number, height: number): SVGSVGElement {
    const svgElement = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svgElement.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    svgElement.setAttribute('width', width.toString());
    svgElement.setAttribute('height', height.toString());
    svgElement.setAttribute('viewBox', `0 0 ${width} ${height}`);

    // Add background
    const background = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    background.setAttribute('width', width.toString());
    background.setAttribute('height', height.toString());
    background.setAttribute('fill', '#ffffff');
    svgElement.appendChild(background);

    return svgElement;
  }

  /**
   * Render page content to SVG
   */
  private async renderPageToSVG(page: Page, svgElement: SVGSVGElement, yOffset: number): Promise<void> {
    const format = page.format;
    const config = this.renderer['handwritingEngine'].getConfig();
    const fontSize = config.font.size;

    // Draw page border
    const border = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    border.setAttribute('x', '0');
    border.setAttribute('y', yOffset.toString());
    border.setAttribute('width', format.width.toString());
    border.setAttribute('height', format.height.toString());
    border.setAttribute('fill', 'none');
    border.setAttribute('stroke', '#e0e0e0');
    border.setAttribute('stroke-width', '1');
    svgElement.appendChild(border);

    // Add content group
    const contentGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    contentGroup.setAttribute('id', `page-${page.id}`);
    svgElement.appendChild(contentGroup);

    // Render content blocks
    let currentY = yOffset + format.marginTop;

    for (const block of page.content) {
      if (block.id.startsWith('para')) {
        currentY = await this.renderParagraphToSVG(block as any, contentGroup, currentY, format);
      } else if (block.id.startsWith('formula')) {
        currentY = await this.renderFormulaToSVG(block as any, contentGroup, currentY, format);
      } else if (block.id.startsWith('table')) {
        currentY = await this.renderTableToSVG(block as any, contentGroup, currentY, format);
      }
    }
  }

  /**
   * Render paragraph to SVG
   */
  private async renderParagraphToSVG(
    paragraph: any,
    parent: SVGGElement,
    y: number,
    format: Page['format']
  ): Promise<number> {
    const config = this.renderer['handwritingEngine'].getConfig();
    const fontSize = config.font.size;
    const maxWidth = format.width - format.marginLeft - format.marginRight - paragraph.indent;

    const lines = this.renderer['handwritingEngine'].processParagraph(paragraph.text, maxWidth);
    let currentY = y;

    for (const line of lines) {
      currentY += fontSize * paragraph.lineHeight;

      for (const char of line.characters) {
        const textElement = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        const charX = format.marginLeft + paragraph.indent + char.x;
        const charY = currentY + line.baselineOffset + char.baselineOffset;

        textElement.setAttribute('x', charX.toString());
        textElement.setAttribute('y', charY.toString());
        textElement.setAttribute('font-size', (fontSize * char.scale).toString());
        textElement.setAttribute('font-family', config.font.family);
        textElement.setAttribute('fill', config.color.primary);
        textElement.setAttribute('opacity', char.opacity.toString());
        textElement.textContent = char.char;

        // Apply rotation if needed
        if (Math.abs(char.rotation) > 0.001) {
          const rotationDeg = char.rotation * (180 / Math.PI);
          textElement.setAttribute('transform', `rotate(${rotationDeg}, ${charX}, ${charY})`);
        }

        parent.appendChild(textElement);
      }
    }

    return currentY + paragraph.spacing;
  }

  /**
   * Render formula to SVG
   */
  private async renderFormulaToSVG(
    formula: any,
    parent: SVGGElement,
    y: number,
    format: Page['format']
  ): Promise<number> {
    const mathEngine = this.renderer['mathEngine'];
    const rendered = mathEngine.render(formula.latex, formula.displayMode);

    // Create foreign object for HTML content
    const foreignObject = document.createElementNS('http://www.w3.org/2000/svg', 'foreignObject');
    
    const x = formula.displayMode 
      ? (format.width - rendered.width) / 2 
      : format.marginLeft;
    
    foreignObject.setAttribute('x', x.toString());
    foreignObject.setAttribute('y', y.toString());
    foreignObject.setAttribute('width', rendered.width.toString());
    foreignObject.setAttribute('height', rendered.height.toString());

    // Create HTML container
    const htmlDiv = document.createElement('div');
    htmlDiv.innerHTML = rendered.html;
    htmlDiv.style.fontSize = formula.displayMode ? '18px' : '14px';
    htmlDiv.style.fontFamily = 'Times New Roman, serif';

    foreignObject.appendChild(htmlDiv);
    parent.appendChild(foreignObject);

    return y + rendered.height + 10;
  }

  /**
   * Render table to SVG
   */
  private async renderTableToSVG(
    table: any,
    parent: SVGGElement,
    y: number,
    format: Page['format']
  ): Promise<number> {
    const config = this.renderer['handwritingEngine'].getConfig();
    const fontSize = config.font.size;
    const cellPadding = fontSize * 0.5;
    const maxWidth = format.width - format.marginLeft - format.marginRight;

    const columnWidth = (maxWidth - cellPadding * (table.cols + 1)) / table.cols;
    let currentY = y;

    for (let row = 0; row < table.rows; row++) {
      let rowHeight = fontSize * 2;

      // Calculate row height
      for (let col = 0; col < table.cols; col++) {
        const cell = table.cells[row][col];
        if (cell.content) {
          const lines = this.renderer['handwritingEngine'].processParagraph(
            cell.content,
            columnWidth - cellPadding * 2
          );
          const calculatedHeight = lines.length * fontSize * 1.5 + cellPadding * 2;
          rowHeight = Math.max(rowHeight, calculatedHeight);
        }
      }

      // Draw cell borders
      if (table.showBorders) {
        for (let col = 0; col < table.cols; col++) {
          const cellX = format.marginLeft + cellPadding + col * columnWidth;
          const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
          
          rect.setAttribute('x', cellX.toString());
          rect.setAttribute('y', currentY.toString());
          rect.setAttribute('width', columnWidth.toString());
          rect.setAttribute('height', rowHeight.toString());
          rect.setAttribute('fill', row % 2 === 0 ? '#f9f9f9' : 'white');
          rect.setAttribute('stroke', table.borderStyle === 'dashed' ? '#999999' : '#666666');
          rect.setAttribute('stroke-width', '1');
          
          if (table.borderStyle === 'dashed') {
            rect.setAttribute('stroke-dasharray', '3,3');
          }

          parent.appendChild(rect);
        }
      }

      // Render cell text
      for (let col = 0; col < table.cols; col++) {
        const cell = table.cells[row][col];
        const cellX = format.marginLeft + cellPadding + col * columnWidth + cellPadding;

        if (cell.content) {
          const lines = this.renderer['handwritingEngine'].processParagraph(
            cell.content,
            columnWidth - cellPadding * 2
          );

          let lineY = currentY + fontSize + cellPadding;
          for (const line of lines) {
            for (const char of line.characters) {
              const textElement = document.createElementNS('http://www.w3.org/2000/svg', 'text');
              textElement.setAttribute('x', (cellX + char.x).toString());
              textElement.setAttribute('y', (lineY + char.baselineOffset).toString());
              textElement.setAttribute('font-size', (fontSize * char.scale).toString());
              textElement.setAttribute('font-family', config.font.family);
              textElement.setAttribute('fill', config.color.primary);
              textElement.textContent = char.char;
              parent.appendChild(textElement);
            }
            lineY += fontSize * 1.5;
          }
        }
      }

      currentY += rowHeight;
    }

    return currentY;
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
      quality: 0.5,
      includeMetadata: false,
    });

    return tempBlob.size;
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

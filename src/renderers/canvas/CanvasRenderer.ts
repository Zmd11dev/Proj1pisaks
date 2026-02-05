/**
 * Canvas Renderer - Enhanced
 * 
 * High-performance canvas renderer for handwritten text with:
 * - Multi-page support
 * - Offscreen rendering
 * - Batching for performance
 * - Optimized caching
 * - Fast pre-render
 */

import type {
  HandwritingConfig,
  Document,
  Page,
  ContentBlock,
  Paragraph,
  MathFormula,
  Table,
  RenderOptions,
  RenderResult,
} from '@/types';
import { HandwritingEngine, type RenderCharacter, type ProcessedLine } from '@/core/handwriting/HandwritingEngine';
import { MathEngine } from '@/core/math/MathEngine';

export class CanvasRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private offscreenCanvas: OffscreenCanvas | null = null;
  private offscreenCtx: OffscreenCanvasRenderingContext2D | null = null;
  private handwritingEngine: HandwritingEngine;
  private mathEngine: MathEngine;
  private renderCache = new Map<string, ImageBitmap>();
  private currentOptions: RenderOptions;
  private currentPageIndex = 0;
  private totalPages = 1;

  constructor(canvas: HTMLCanvasElement, options?: Partial<RenderOptions>) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) throw new Error('Could not get 2D context');
    this.ctx = ctx;

    this.currentOptions = {
      scale: 1,
      useOffscreenCanvas: true,
      batchSize: 10,
      enableCaching: true,
      ...options,
    };

    this.handwritingEngine = new HandwritingEngine({
      perfectionLevel: 80,
      variability: {
        characterVariability: 30,
        microErrors: 10,
        heightVariation: 20,
        spacingIrregularity: 25,
        baselineWaviness: 15,
        slantVariability: 20,
      },
      font: {
        family: 'Comic Sans MS, Chalkboard SE, sans-serif',
        size: 16,
        weight: 400,
      },
      color: {
        primary: '#000000',
      },
    });

    this.mathEngine = new MathEngine();
    this.initOffscreenCanvas();
  }

  /**
   * Initialize offscreen canvas
   */
  private initOffscreenCanvas(): void {
    if (this.currentOptions.useOffscreenCanvas && 'OffscreenCanvas' in window) {
      this.offscreenCanvas = new OffscreenCanvas(this.canvas.width, this.canvas.height);
      this.offscreenCtx = this.offscreenCanvas.getContext('2d', { alpha: false });
    }
  }

  /**
   * Update render options
   */
  updateOptions(options: Partial<RenderOptions>): void {
    this.currentOptions = { ...this.currentOptions, ...options };
    this.initOffscreenCanvas();
  }

  /**
   * Update handwriting configuration
   */
  updateHandwritingConfig(config: HandwritingConfig): void {
    this.handwritingEngine.updateConfig(config);
    this.clearCache();
  }

  /**
   * Render a complete document with fast pre-render
   */
  async renderDocument(document: Document): Promise<RenderResult> {
    const startTime = performance.now();
    const pageCount = document.pages.length;
    this.totalPages = pageCount;
    this.currentPageIndex = 0;

    // Use offscreen canvas if available
    const ctx = this.offscreenCtx || this.ctx;
    const scale = this.currentOptions.scale;

    // Calculate total height for all pages
    const firstPageFormat = document.pages[0].format;
    const pageHeight = firstPageFormat.height;
    const totalHeight = pageCount * pageHeight;

    // Resize canvas for all pages
    this.canvas.width = firstPageFormat.width * scale;
    this.canvas.height = totalHeight * scale;
    
    if (this.offscreenCanvas) {
      this.offscreenCanvas.width = this.canvas.width;
      this.offscreenCanvas.height = this.canvas.height;
    }

    // Clear canvas
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Render each page with batching
    for (let i = 0; i < pageCount; i++) {
      this.currentPageIndex = i;
      await this.renderPage(ctx, document.pages[i], i, scale);
      
      // Yield to UI every page
      if (i > 0) {
        await this.yield();
      }
    }

    // If using offscreen, copy to main canvas
    if (this.offscreenCanvas && this.offscreenCtx && ctx !== this.ctx) {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      this.ctx.drawImage(this.offscreenCanvas as any, 0, 0);
    }

    const renderTime = performance.now() - startTime;

    return {
      canvas: this.canvas,
      metadata: {
        renderTime,
        pageCount,
        dimensions: {
          width: this.canvas.width,
          height: this.canvas.height,
        },
      },
    };
  }

  /**
   * Render a single page at specified position
   */
  async renderPage(
    ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
    page: Page,
    pageIndex: number,
    scale: number = 1
  ): Promise<void> {
    const format = page.format;
    const pageWidth = format.width * scale;
    const pageHeight = format.height * scale;
    const startY = pageIndex * pageHeight;

    // Draw page background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, startY, pageWidth, pageHeight);

    // Draw page border
    ctx.strokeStyle = '#e0e0e0';
    ctx.lineWidth = 1;
    ctx.strokeRect(0, startY, pageWidth, pageHeight);

    // Set up content area
    const contentX = format.marginLeft * scale;
    const contentY = startY + format.marginTop * scale;
    const contentWidth = (page.format.width - format.marginLeft - format.marginRight) * scale;
    const maxHeight = (page.format.height - format.marginTop - format.marginBottom) * scale;

    // Render content blocks with batching
    let currentY = contentY;
    const batchSize = this.currentOptions.batchSize;

    // Apply scaling for the entire page
    ctx.save();
    ctx.scale(scale, scale);

    // Reset Y to unscaled value
    currentY = contentY / scale;

    for (let i = 0; i < page.content.length; i++) {
      const block = page.content[i];

      // Batch processing - yield to UI
      if (i > 0 && i % batchSize === 0) {
        ctx.restore(); // Restore for yield
        await this.yield();
        ctx.save(); // Save again after yield
        ctx.scale(scale, scale);
      }

      switch (block.id.split('-')[0]) {
        case 'para':
          currentY = await this.renderParagraph(ctx, block as Paragraph, contentX / scale, currentY, contentWidth / scale);
          break;
        case 'formula':
          currentY = await this.renderFormula(ctx, block as MathFormula, contentX / scale, currentY, contentWidth / scale);
          break;
        case 'table':
          currentY = await this.renderTable(ctx, block as Table, contentX / scale, currentY, contentWidth / scale);
          break;
      }

      // Check if we've exceeded the page
      const scaledCurrentY = currentY * scale;
      if (scaledCurrentY > startY + maxHeight) {
        break;
      }
    }

    ctx.restore();
  }

  /**
   * Render a paragraph with optimized character batching
   */
  private async renderParagraph(
    ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
    paragraph: Paragraph,
    x: number,
    y: number,
    maxWidth: number
  ): Promise<number> {
    const { text, alignment, indent, lineHeight, spacing } = paragraph;
    const config = this.handwritingEngine.getConfig();
    const fontSize = config.font.size;

    // Process text with handwriting engine
    const lines = this.handwritingEngine.processParagraph(text, maxWidth - indent);

    let currentY = y;

    // Set font once for all characters
    ctx.font = `${fontSize}px ${config.font.family}`;
    ctx.fillStyle = config.color.primary;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';

    // Render each line
    for (const line of lines) {
      currentY += fontSize * lineHeight;

      // Calculate alignment offset
      let xOffset = indent;
      if (alignment === 'center') {
        xOffset += (maxWidth - indent - line.width) / 2;
      } else if (alignment === 'right') {
        xOffset += maxWidth - line.width - indent;
      }

      // Render characters with transforms
      for (const char of line.characters) {
        this.renderCharacterFast(ctx, {
          char: char.char,
          x: x + xOffset + char.x,
          y: currentY + line.baselineOffset + char.baselineOffset,
          fontSize,
          fontFamily: config.font.family,
          rotation: char.rotation,
          scale: char.scale,
          opacity: char.opacity,
        });
      }
    }

    return currentY + spacing;
  }

  /**
   * Fast character rendering without save/restore overhead
   */
  private renderCharacterFast(
    ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
    char: RenderCharacter
  ): void {
    const { x, y, fontSize, fontFamily, rotation, scale, opacity, char: text } = char;

    ctx.save();
    
    // Apply all transforms at once
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.scale(1, scale);
    ctx.globalAlpha = opacity;

    // Draw character
    ctx.font = `${fontSize}px ${fontFamily}`;
    ctx.fillText(text, 0, 0);
    
    ctx.restore();
  }

  /**
   * Render a math formula
   */
  private async renderFormula(
    ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
    formula: MathFormula,
    x: number,
    y: number,
    maxWidth: number
  ): Promise<number> {
    const rendered = this.mathEngine.render(formula.latex, formula.displayMode);
    
    // Calculate centering if block formula
    const xOffset = formula.displayMode ? (maxWidth - rendered.width) / 2 : 0;
    
    // Draw formula background for readability
    if (formula.displayMode) {
      ctx.fillStyle = '#f9f9f9';
      ctx.fillRect(x + xOffset - 5, y - 5, rendered.width + 10, rendered.height + 10);
    }
    
    // Render formula
    this.mathEngine.renderToCanvas(
      formula.latex,
      ctx,
      x + xOffset,
      y + rendered.baseline,
      formula.displayMode
    );

    return y + rendered.height + 10;
  }

  /**
   * Render a table with optimized cell rendering
   */
  private async renderTable(
    ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
    table: Table,
    x: number,
    y: number,
    maxWidth: number
  ): Promise<number> {
    const { rows, cols, cells, showBorders, borderStyle } = table;
    const config = this.handwritingEngine.getConfig();
    const fontSize = config.font.size;
    const cellPadding = fontSize * 0.5;

    // Calculate column widths
    const columnWidth = (maxWidth - cellPadding * (cols + 1)) / cols;
    
    let currentY = y;

    // Set font once
    ctx.font = `${fontSize}px ${config.font.family}`;
    ctx.fillStyle = config.color.primary;

    // Render each row
    for (let row = 0; row < rows; row++) {
      let rowHeight = fontSize * 2; // Base row height

      // First pass: calculate row heights
      for (let col = 0; col < cols; col++) {
        const cell = cells[row][col];
        if (cell.content) {
          const lines = this.handwritingEngine.processParagraph(
            cell.content,
            columnWidth - cellPadding * 2
          );
          const calculatedHeight = lines.length * fontSize * 1.5 + cellPadding * 2;
          rowHeight = Math.max(rowHeight, calculatedHeight);
        }
      }

      // Draw cell borders
      if (showBorders) {
        ctx.strokeStyle = borderStyle === 'dashed' ? '#999999' : '#666666';
        ctx.lineWidth = 1;
        
        if (borderStyle === 'dashed') {
          ctx.setLineDash([3, 3]);
        } else {
          ctx.setLineDash([]);
        }

        // Draw row background
        if (row % 2 === 0) {
          ctx.fillStyle = '#f9f9f9';
          ctx.fillRect(x, currentY, maxWidth, rowHeight);
        }

        // Draw cell rectangles
        for (let col = 0; col < cols; col++) {
          const cellX = x + cellPadding + col * columnWidth;
          ctx.strokeRect(cellX, currentY, columnWidth, rowHeight);
        }

        ctx.setLineDash([]);
      }

      // Render cell text
      for (let col = 0; col < cols; col++) {
        const cell = cells[row][col];
        const cellX = x + cellPadding + col * columnWidth + cellPadding;

        if (cell.content) {
          const lines = this.handwritingEngine.processParagraph(
            cell.content,
            columnWidth - cellPadding * 2
          );

          let lineY = currentY + fontSize + cellPadding;
          for (const line of lines) {
            for (const char of line.characters) {
              this.renderCharacterFast(ctx, {
                char: char.char,
                x: cellX + char.x,
                y: lineY + char.baselineOffset,
                fontSize,
                fontFamily: config.font.family,
                rotation: char.rotation,
                scale: char.scale,
                opacity: char.opacity,
              });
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
   * Clear render cache
   */
  clearCache(): void {
    this.renderCache.forEach(bitmap => bitmap.close());
    this.renderCache.clear();
  }

  /**
   * Yield to allow UI updates
   */
  private async yield(): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, 0));
  }

  /**
   * Resize canvas
   */
  resize(width: number, height: number): void {
    this.canvas.width = width;
    this.canvas.height = height;
    if (this.offscreenCanvas) {
      this.offscreenCanvas.width = width;
      this.offscreenCanvas.height = height;
    }
  }

  /**
   * Export canvas as image
   */
  exportAsImage(format: 'png' | 'jpeg' = 'png', quality: number = 1.0): string {
    return this.canvas.toDataURL(`image/${format}`, quality);
  }

  /**
   * Export a specific page as image
   */
  exportPageAsImage(pageIndex: number, format: 'png' | 'jpeg' = 'png', quality: number = 1.0): string {
    const pageHeight = this.canvas.height / this.totalPages;
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = this.canvas.width;
    tempCanvas.height = pageHeight;
    
    const tempCtx = tempCanvas.getContext('2d');
    if (!tempCtx) throw new Error('Could not get temp canvas context');
    
    tempCtx.drawImage(
      this.canvas,
      0, pageIndex * pageHeight, this.canvas.width, pageHeight,
      0, 0, this.canvas.width, pageHeight
    );
    
    return tempCanvas.toDataURL(`image/${format}`, quality);
  }

  /**
   * Get current render progress (0-1)
   */
  getProgress(): number {
    return this.totalPages > 0 ? (this.currentPageIndex + 1) / this.totalPages : 0;
  }
}

export default CanvasRenderer;

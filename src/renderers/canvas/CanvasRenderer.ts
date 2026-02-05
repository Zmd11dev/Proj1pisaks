/**
 * Canvas Renderer
 * 
 * High-performance canvas renderer for handwritten text.
 * Uses offscreen rendering for better performance and
 * batching to minimize redraws.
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
import { HandwritingEngine, type RenderCharacter } from '@/core/handwriting/HandwritingEngine';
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

  constructor(canvas: HTMLCanvasElement, options?: Partial<RenderOptions>) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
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
      this.offscreenCtx = this.offscreenCanvas.getContext('2d');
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
  updateHandwritingConfig(config: any): void {
    this.handwritingEngine.updateConfig(config);
    this.clearCache();
  }

  /**
   * Render a complete document
   */
  async renderDocument(document: Document): Promise<RenderResult> {
    const startTime = performance.now();
    const pageCount = document.pages.length;

    // Use offscreen canvas if available
    const ctx = this.offscreenCtx || this.ctx;

    // Clear canvas
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Render each page
    for (let i = 0; i < document.pages.length; i++) {
      const page = document.pages[i];
      await this.renderPage(ctx, page, i);
    }

    // If using offscreen, copy to main canvas
    if (this.offscreenCanvas && this.offscreenCtx) {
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
   * Render a single page
   */
  async renderPage(
    ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
    page: Page,
    pageIndex: number
  ): Promise<void> {
    const format = page.format;
    const pageHeight = format.height;
    const pageWidth = format.width;
    const startY = pageIndex * pageHeight;

    // Draw page background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, startY, pageWidth, pageHeight);

    // Draw page borders
    ctx.strokeStyle = '#e0e0e0';
    ctx.lineWidth = 1;
    ctx.strokeRect(0, startY, pageWidth, pageHeight);

    // Set up content area
    const contentX = format.marginLeft;
    const contentY = startY + format.marginTop;
    const contentWidth = pageWidth - format.marginLeft - format.marginRight;
    const maxHeight = pageHeight - format.marginTop - format.marginBottom;

    // Render content blocks
    let currentY = contentY;
    const batchSize = this.currentOptions.batchSize;

    for (let i = 0; i < page.content.length; i++) {
      const block = page.content[i];

      // Batch processing
      if (i > 0 && i % batchSize === 0) {
        await this.yield(); // Allow UI to update
      }

      switch (block.id.split('-')[0]) {
        case 'para':
          currentY = await this.renderParagraph(ctx, block as Paragraph, contentX, currentY, contentWidth);
          break;
        case 'formula':
          currentY = await this.renderFormula(ctx, block as MathFormula, contentX, currentY, contentWidth);
          break;
        case 'table':
          currentY = await this.renderTable(ctx, block as Table, contentX, currentY, contentWidth);
          break;
      }

      // Check if we've exceeded the page
      if (currentY > startY + maxHeight) {
        break;
      }
    }
  }

  /**
   * Render a paragraph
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

      // Render each character
      for (const char of line.characters) {
        await this.renderCharacter(
          ctx,
          {
            char: char.char,
            x: x + xOffset + char.x,
            y: currentY + line.baselineOffset + char.baselineOffset,
            fontSize,
            fontFamily: config.font.family,
            rotation: char.rotation,
            scale: char.scale,
            baselineOffset: char.baselineOffset,
            opacity: char.opacity,
          }
        );
      }
    }

    return currentY + spacing;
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
    
    // Render formula
    this.mathEngine.renderToCanvas(
      formula.latex,
      ctx,
      x + xOffset,
      y,
      formula.displayMode
    );

    return y + rendered.height + 10;
  }

  /**
   * Render a table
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

    // Render each row
    for (let row = 0; row < rows; row++) {
      let rowHeight = fontSize * 2; // Base row height

      // Render each cell
      for (let col = 0; col < cols; col++) {
        const cell = cells[row][col];
        const cellX = x + cellPadding + col * columnWidth;
        const cellY = currentY + cellPadding;

        // Render cell content
        if (cell.content) {
          const lines = this.handwritingEngine.processParagraph(
            cell.content,
            columnWidth - cellPadding * 2
          );

          for (const line of lines) {
            rowHeight = Math.max(rowHeight, line.height + fontSize);
          }
        }
      }

      // Draw cell borders
      if (showBorders) {
        ctx.strokeStyle = borderStyle === 'dashed' ? '#999999' : '#666666';
        ctx.lineWidth = 1;
        
        if (borderStyle === 'dashed') {
          ctx.setLineDash([5, 5]);
        } else {
          ctx.setLineDash([]);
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
        const cellX = x + cellPadding + col * columnWidth;
        const cellY = currentY + cellPadding;

        if (cell.content) {
          const lines = this.handwritingEngine.processParagraph(
            cell.content,
            columnWidth - cellPadding * 2
          );

          let lineY = cellY + fontSize;
          for (const line of lines) {
            for (const char of line.characters) {
              await this.renderCharacter(
                ctx,
                {
                  char: char.char,
                  x: cellX + char.x,
                  y: lineY + char.baselineOffset,
                  fontSize,
                  fontFamily: config.font.family,
                  rotation: char.rotation,
                  scale: char.scale,
                  baselineOffset: char.baselineOffset,
                  opacity: char.opacity,
                }
              );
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
   * Render a single character with transformations
   */
  private async renderCharacter(
    ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
    char: RenderCharacter
  ): Promise<void> {
    ctx.save();

    // Apply transformations
    ctx.translate(char.x, char.y);
    ctx.rotate(char.rotation);
    ctx.scale(1, char.scale);
    ctx.globalAlpha = char.opacity;

    // Set font
    ctx.font = `${char.fontSize}px ${char.fontFamily}`;
    ctx.fillStyle = '#000000';

    // Draw character
    ctx.fillText(char.char, 0, 0);

    ctx.restore();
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
}

export default CanvasRenderer;

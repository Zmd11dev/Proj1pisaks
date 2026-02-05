/**
 * Math Engine
 * 
 * Handles mathematical formula rendering using KaTeX.
 * Supports inline and block mode formulas with handwriting style integration.
 */

import katex from 'katex';

export interface MathRenderResult {
  html: string;
  width: number;
  height: number;
  baseline: number;
}

export interface MathRenderOptions {
  displayMode: boolean;
  throwOnError?: boolean;
  strict?: boolean;
}

export class MathEngine {
  private cache = new Map<string, MathRenderResult>();

  /**
   * Render LaTeX formula to HTML
   */
  render(latex: string, displayMode: boolean = false): MathRenderResult {
    // Check cache
    const cacheKey = `${latex}-${displayMode}`;
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey)!;
    }

    try {
      const html = katex.renderToString(latex, {
        displayMode,
        throwOnError: true,
        strict: false,
        trust: false,
      });

      // Estimate dimensions (in production, measure actual DOM)
      const width = this.estimateWidth(latex, displayMode);
      const height = displayMode ? 40 : 20;
      const baseline = displayMode ? 15 : 10;

      const result: MathRenderResult = {
        html,
        width,
        height,
        baseline,
      };

      // Cache result
      this.cache.set(cacheKey, result);

      return result;
    } catch (error) {
      console.error('Math rendering error:', error);
      return {
        html: `<span class="katex-error">${latex}</span>`,
        width: this.estimateWidth(latex, displayMode),
        height: 20,
        baseline: 10,
      };
    }
  }

  /**
   * Render LaTeX formula directly to canvas context
   */
  renderToCanvas(
    latex: string,
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    displayMode: boolean = false
  ): void {
    const result = this.render(latex, displayMode);

    // Create temporary container for KaTeX HTML
    const container = document.createElement('div');
    container.innerHTML = result.html;
    container.style.position = 'absolute';
    container.style.visibility = 'hidden';
    container.style.whiteSpace = 'nowrap';
    document.body.appendChild(container);

    // Get actual dimensions
    const width = container.offsetWidth || result.width;
    const height = container.offsetHeight || result.height;

    // Use html2canvas or similar in production
    // For now, render as text fallback
    ctx.font = displayMode ? '18px "Times New Roman", serif' : '14px "Times New Roman", serif';
    ctx.fillStyle = '#000000';
    ctx.textAlign = 'left';
    ctx.fillText(latex, x, y + result.baseline);

    // Cleanup
    document.body.removeChild(container);
  }

  /**
   * Estimate width of formula
   */
  private estimateWidth(latex: string, displayMode: boolean): number {
    // Simple estimation based on formula complexity
    const complexity = this.calculateComplexity(latex);
    const baseWidth = displayMode ? 200 : 100;
    return baseWidth + complexity * 5;
  }

  /**
   * Calculate formula complexity for estimation
   */
  private calculateComplexity(latex: string): number {
    const symbols = latex.length;
    const commands = (latex.match(/\\[a-zA-Z]+/g) || []).length;
    const braces = (latex.match(/[{}]/g) || []).length;
    const subscripts = (latex.match(/_/g) || []).length;
    const superscripts = (latex.match(/\^/g) || []).length;

    return symbols + commands * 2 + braces + subscripts * 3 + superscripts * 3;
  }

  /**
   * Validate LaTeX syntax
   */
  validate(latex: string): { valid: boolean; error?: string } {
    try {
      katex.renderToString(latex, {
        displayMode: false,
        throwOnError: true,
        strict: true,
      });
      return { valid: true };
    } catch (error) {
      return {
        valid: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Get math symbols with handwriting variants
   */
  getHandwritingVariant(symbol: string): string {
    const variants: Record<string, string[]> = {
      '+': ['+', '+', '+'], // Could add handwritten variants
      '-': ['−', '-', '—'],
      '=': ['=', '=', '='],
      '×': ['×', '⋅', 'x'],
      '÷': ['÷', '/', ':'],
      '∫': ['∫', '∫'],
      '∑': ['∑', '∑'],
      '∞': ['∞', '∞'],
      'π': ['π', 'π'],
    };

    const symbolVariants = variants[symbol];
    if (symbolVariants) {
      return symbolVariants[Math.floor(Math.random() * symbolVariants.length)];
    }

    return symbol;
  }

  /**
   * Clear render cache
   */
  clearCache(): void {
    this.cache.clear();
  }

  /**
   * Get cache size
   */
  getCacheSize(): number {
    return this.cache.size;
  }
}

export default MathEngine;

/**
 * Math Engine
 * 
 * Handles mathematical formula rendering and processing.
 * Supports:
 * - Inline formulas
 * - Block formulas
 * - LaTeX-like syntax
 * - Integration with KaTeX
 * 
 * Formulas are rendered with handwriting style applied.
 */

import katex from 'katex';
import type { RenderOptions } from '@/types';

// ============================================================================
// MATH ENGINE
// ============================================================================

export class MathEngine {
  private cache = new Map<string, RenderedFormula>();
  private options: MathEngineOptions;

  constructor(options?: Partial<MathEngineOptions>) {
    this.options = {
      enableCache: true,
      fontSize: 16,
      displayMode: false,
      throwOnError: false,
      ...options,
    };
  }

  /**
   * Render a LaTeX formula
   */
  render(latex: string, displayMode: boolean = false): RenderedFormula {
    const cacheKey = `${latex}|${displayMode}`;

    // Check cache first
    if (this.options.enableCache && this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey)!;
    }

    try {
      const html = katex.renderToString(latex, {
        displayMode,
        throwOnError: this.options.throwOnError,
        output: 'html',
        fontSize: this.options.fontSize,
      });

      const rendered: RenderedFormula = {
        latex,
        html,
        displayMode,
        isValid: true,
        width: this.estimateWidth(latex, displayMode),
        height: this.estimateHeight(latex, displayMode),
      };

      // Cache result
      if (this.options.enableCache) {
        this.cache.set(cacheKey, rendered);
      }

      return rendered;
    } catch (error) {
      return {
        latex,
        html: `<span class="katex-error">${latex}</span>`,
        displayMode,
        isValid: false,
        error: (error as Error).message,
        width: this.estimateWidth(latex, displayMode),
        height: this.estimateHeight(latex, displayMode),
      };
    }
  }

  /**
   * Render formula for canvas
   */
  renderToCanvas(
    latex: string,
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    displayMode: boolean = false
  ): { width: number; height: number } {
    const rendered = this.render(latex, displayMode);
    
    // For canvas, we need to parse the HTML and draw each element
    // This is simplified - in production, use proper HTML-to-Canvas rendering
    
    const fontSize = this.options.fontSize;
    ctx.font = `${displayMode ? fontSize * 1.5 : fontSize}px "Computer Modern", serif`;
    
    // Simple approximation - just draw the LaTeX text
    ctx.fillText(rendered.latex, x, y);
    
    return {
      width: rendered.width,
      height: rendered.height,
    };
  }

  /**
   * Render formula to SVG
   */
  renderToSVG(
    latex: string,
    displayMode: boolean = false
  ): SVGElement {
    const rendered = this.render(latex, displayMode);
    
    // Create SVG container
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', rendered.width.toString());
    svg.setAttribute('height', rendered.height.toString());
    
    // Create foreignObject to embed HTML
    const foreignObject = document.createElementNS('http://www.w3.org/2000/svg', 'foreignObject');
    foreignObject.setAttribute('width', rendered.width.toString());
    foreignObject.setAttribute('height', rendered.height.toString());
    
    // Create HTML container
    const htmlDiv = document.createElement('div');
    htmlDiv.innerHTML = rendered.html;
    htmlDiv.style.fontSize = this.options.fontSize + 'px';
    
    foreignObject.appendChild(htmlDiv);
    svg.appendChild(foreignObject);
    
    return svg;
  }

  /**
   * Validate LaTeX syntax
   */
  validate(latex: string): { valid: boolean; error?: string } {
    try {
      katex.renderToString(latex, {
        displayMode: false,
        throwOnError: true,
        output: 'html',
      });
      return { valid: true };
    } catch (error) {
      return {
        valid: false,
        error: (error as Error).message,
      };
    }
  }

  /**
   * Convert plain text math to LaTeX
   */
  textToLaTeX(text: string): string {
    let latex = text;

    // Convert common patterns
    latex = latex.replace(/(\d+)\s*\/\s*(\d+)/g, '\\frac{$1}{$2}'); // Fractions: a/b -> \frac{a}{b}
    latex = latex.replace(/(\w+)\^(\d+)/g, '$1^{$2}'); // Powers: x^2 -> x^{2}
    latex = latex.replace(/sqrt\s*\(\s*(\w+)\s*\)/g, '\\sqrt{$1}'); // Square roots: sqrt(x) -> \sqrt{x}
    latex = latex.replace(/(\w+)_(\d+)/g, '$1_{$2}'); // Subscripts: x_1 -> x_{1}
    latex = latex.replace(/pi/gi, '\\pi'); // Pi symbol
    latex = latex.replace(/infinity|infty/gi, '\\infty'); // Infinity
    latex = latex.replace(/alpha/gi, '\\alpha'); // Greek letters
    latex = latex.replace(/beta/gi, '\\beta');
    latex = latex.replace(/gamma/gi, '\\gamma');
    latex = latex.replace(/delta/gi, '\\delta');
    latex = latex.replace(/theta/gi, '\\theta');
    latex = latex.replace(/sigma/gi, '\\sigma');
    latex = latex.replace(/sum/gi, '\\sum'); // Summation
    latex = latex.replace(/int/gi, '\\int'); // Integral
    latex = latex.replace(/partial/gi, '\\partial'); // Partial derivative
    latex = latex.replace(/le/g, '\\leq'); // Less or equal
    latex = latex.replace(/ge/g, '\\geq'); // Greater or equal
    latex = latex.replace(/!=/g, '\\neq'); // Not equal
    latex = latex.replace(/->/g, '\\rightarrow'); // Arrow

    return latex;
  }

  /**
   * Get common math templates
   */
  getTemplates(): MathTemplate[] {
    return [
      {
        name: 'Fraction',
        latex: '\\frac{a}{b}',
        displayMode: false,
        category: 'basic',
      },
      {
        name: 'Square Root',
        latex: '\\sqrt{x}',
        displayMode: false,
        category: 'basic',
      },
      {
        name: 'Power',
        latex: 'x^{n}',
        displayMode: false,
        category: 'basic',
      },
      {
        name: 'Subscript',
        latex: 'x_{i}',
        displayMode: false,
        category: 'basic',
      },
      {
        name: 'Quadratic Formula',
        latex: 'x = \\frac{-b \\pm \\sqrt{b^{2} - 4ac}}{2a}',
        displayMode: true,
        category: 'algebra',
      },
      {
        name: 'Pythagorean Theorem',
        latex: 'a^{2} + b^{2} = c^{2}',
        displayMode: true,
        category: 'geometry',
      },
      {
        name: 'Summation',
        latex: '\\sum_{i=1}^{n} i = \\frac{n(n+1)}{2}',
        displayMode: true,
        category: 'calculus',
      },
      {
        name: 'Integral',
        latex: '\\int_{a}^{b} f(x) dx',
        displayMode: true,
        category: 'calculus',
      },
      {
        name: 'Limit',
        latex: '\\lim_{x \\to \\infty} f(x)',
        displayMode: true,
        category: 'calculus',
      },
      {
        name: 'Derivative',
        latex: '\\frac{d}{dx}f(x)',
        displayMode: true,
        category: 'calculus',
      },
      {
        name: 'Euler\'s Formula',
        latex: 'e^{i\\pi} + 1 = 0',
        displayMode: true,
        category: 'advanced',
      },
      {
        name: 'Binomial Theorem',
        latex: '(a+b)^{n} = \\sum_{k=0}^{n} \\binom{n}{k}a^{k}b^{n-k}',
        displayMode: true,
        category: 'algebra',
      },
    ];
  }

  /**
   * Apply handwriting style to rendered formula
   */
  applyHandwritingStyle(
    rendered: RenderedFormula,
    ctx: CanvasRenderingContext2D,
    options: {
      variability: number;
      rotation: number;
      scale: number;
    }
  ): void {
    // Apply handwriting transformations
    ctx.save();
    
    if (options.rotation !== 0) {
      ctx.rotate(options.rotation * Math.PI / 180);
    }
    
    if (options.scale !== 1) {
      ctx.scale(options.scale, options.scale);
    }
    
    // Add slight randomness
    const variability = options.variability;
    if (variability > 0) {
      ctx.translate(
        (Math.random() - 0.5) * variability * 2,
        (Math.random() - 0.5) * variability * 2
      );
    }
    
    ctx.restore();
  }

  /**
   * Estimate formula width
   */
  private estimateWidth(latex: string, displayMode: boolean): number {
    // Simple heuristic estimation
    const charCount = latex.length;
    const fontSize = this.options.fontSize;
    const baseWidth = charCount * fontSize * 0.6;
    return displayMode ? baseWidth * 1.2 : baseWidth;
  }

  /**
   * Estimate formula height
   */
  private estimateHeight(latex: string, displayMode: boolean): number {
    const fontSize = this.options.fontSize;
    return displayMode ? fontSize * 2.5 : fontSize * 1.5;
  }

  /**
   * Clear cache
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

  /**
   * Update options
   */
  updateOptions(options: Partial<MathEngineOptions>): void {
    this.options = { ...this.options, ...options };
    this.clearCache(); // Clear cache when options change
  }
}

// ============================================================================
// SUPPORTING TYPES
// ============================================================================

interface MathEngineOptions {
  enableCache: boolean;
  fontSize: number;
  displayMode: boolean;
  throwOnError: boolean;
}

export interface RenderedFormula {
  latex: string;
  html: string;
  displayMode: boolean;
  isValid: boolean;
  error?: string;
  width: number;
  height: number;
}

export interface MathTemplate {
  name: string;
  latex: string;
  displayMode: boolean;
  category: 'basic' | 'algebra' | 'geometry' | 'calculus' | 'advanced';
}

// ============================================================================
// MATH FORMATTER UTILITY
// ============================================================================

/**
 * Utility class for formatting and manipulating mathematical expressions
 */
export class MathFormatter {
  /**
   * Extract all formulas from text
   */
  static extractFormulas(text: string): { text: string; isFormula: boolean }[] {
    const parts: { text: string; isFormula: boolean }[] = [];
    const regex = /\$\$?([^$]+)\$\$?/g;
    let lastIndex = 0;
    let match;

    while ((match = regex.exec(text)) !== null) {
      // Add text before formula
      if (match.index > lastIndex) {
        parts.push({
          text: text.slice(lastIndex, match.index),
          isFormula: false,
        });
      }

      // Add formula
      const isDisplay = match[0].startsWith('$$');
      parts.push({
        text: match[1].trim(),
        isFormula: true,
      });

      lastIndex = regex.lastIndex;
    }

    // Add remaining text
    if (lastIndex < text.length) {
      parts.push({
        text: text.slice(lastIndex),
        isFormula: false,
      });
    }

    return parts;
  }

  /**
   * Convert simple math notation to LaTeX
   */
  static simpleToLaTeX(input: string): string {
    return input
      .replace(/(\d+)\/(\d+)/g, '\\frac{$1}{$2}')
      .replace(/(\w+)\^(\d+)/g, '$1^{$2}')
      .replace(/(\w+)_(\d+)/g, '$1_{$2}')
      .replace(/sqrt\(([^)]+)\)/g, '\\sqrt{$1}')
      .replace(/->/g, '\\rightarrow')
      .replace(/<=/g, '\\leq')
      .replace(/>=/g, '\\geq')
      .replace(/!=/g, '\\neq');
  }

  /**
   * Sanitize LaTeX input
   */
  static sanitizeLatex(latex: string): string {
    return latex
      .replace(/</g, '\\lt ')
      .replace(/>/g, '\\gt ')
      .replace(/&/g, '\\& ')
      .replace(/%/g, '\\% ')
      .replace(/#/g, '\\# ')
      .replace(/_/g, '\\_ ');
  }
}

export default MathEngine;

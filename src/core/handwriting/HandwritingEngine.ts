/**
 * Handwriting Engine
 * 
 * Core engine for generating handwritten text with human-like variations.
 * This component handles:
 * - Character variability
 * - Micro-errors
 * - Height variations
 * - Spacing irregularities
 * - Baseline waviness
 * - Slant variations
 * 
 * The engine is designed for high performance and extensibility.
 */

import type {
  HandwritingConfig,
  HandwritingFont,
  CharacterVariant,
} from '@/types';

export class HandwritingEngine {
  private config: HandwritingConfig;
  private font: HandwritingFont | null = null;
  private characterCache = new Map<string, CharacterVariant[]>();
  private randomSeed: number;

  constructor(config: HandwritingConfig) {
    this.config = config;
    this.randomSeed = Date.now();
  }

  /**
   * Update handwriting configuration
   */
  updateConfig(config: Partial<HandwritingConfig>): void {
    this.config = { ...this.config, ...config };
  }

  /**
   * Set the handwriting font
   */
  setFont(font: HandwritingFont): void {
    this.font = font;
    this.characterCache.clear();
  }

  /**
   * Process text and apply handwriting transformations
   */
  processText(text: string): ProcessedCharacter[] {
    const perfectionFactor = this.config.perfectionLevel / 100;
    const chars = Array.from(text);

    return chars.map((char, index) => {
      const variant = this.getCharacterVariant(char);
      const transformations = this.generateTransformations(index, perfectionFactor);
      
      return {
        char: variant.char,
        originalChar: char,
        x: 0, // Will be calculated during layout
        y: 0,
        baselineOffset: transformations.baselineOffset,
        rotation: transformations.rotation,
        scale: transformations.scale,
        xOffset: transformations.xOffset,
        opacity: transformations.opacity,
        ...variant,
      };
    });
  }

  /**
   * Process an entire paragraph
   */
  processParagraph(text: string, maxWidth: number): ProcessedLine[] {
    const characters = this.processText(text);
    const lines: ProcessedLine[] = [];
    
    let currentLine: ProcessedLine = {
      characters: [],
      width: 0,
      baselineOffset: 0,
    };
    
    const fontSize = this.config.font.size;
    const charSpacing = fontSize * 0.5; // Base character spacing
    const variability = this.config.variability.spacingIrregularity / 100;
    
    // Line breaking algorithm
    for (let i = 0; i < characters.length; i++) {
      const char = characters[i];
      const charWidth = this.estimateCharacterWidth(char, fontSize);
      const spacingVariation = (Math.random() - 0.5) * variability * charSpacing;
      
      // Check if character fits in current line
      if (currentLine.width + charWidth + charSpacing > maxWidth && currentLine.characters.length > 0) {
        lines.push(currentLine);
        currentLine = {
          characters: [],
          width: 0,
          baselineOffset: this.generateBaselineOffset(),
        };
      }
      
      char.x = currentLine.width + spacingVariation;
      char.y = 0; // Will be positioned during render
      
      currentLine.characters.push(char);
      currentLine.width += charWidth + charSpacing + spacingVariation;
    }
    
    // Add last line
    if (currentLine.characters.length > 0) {
      lines.push(currentLine);
    }
    
    return lines;
  }

  /**
   * Calculate spacing between paragraphs
   */
  getParagraphSpacing(lineHeight: number): number {
    const baseSpacing = this.config.font.size * 0.5;
    const variability = this.config.variability.spacingIrregularity / 100;
    return baseSpacing + (Math.random() - 0.5) * variability * baseSpacing;
  }

  /**
   * Apply micro-errors to character
   */
  private applyMicroErrors(char: string): string {
    const microErrorsRate = this.config.variability.microErrors / 100;
    
    // Only apply micro-errors occasionally
    if (Math.random() > microErrorsRate * 0.3) {
      return char;
    }
    
    // Add slight visual irregularities (simulated through CSS/Canvas)
    return char;
  }

  /**
   * Get character variant
   */
  private getCharacterVariant(char: string): CharacterVariant {
    if (!this.font || !this.font.characterVariants) {
      return {
        char,
        variants: [char],
        frequency: [1],
      };
    }
    
    // Check cache first
    const cacheKey = `${this.font.id}-${char}`;
    if (this.characterCache.has(cacheKey)) {
      const variants = this.characterCache.get(cacheKey)!;
      return this.selectVariant(variants);
    }
    
    // Find character variants in font
    const variant = this.font.characterVariants.find(v => v.char === char);
    if (!variant) {
      return {
        char,
        variants: [char],
        frequency: [1],
      };
    }
    
    // Cache it
    this.characterCache.set(cacheKey, [variant]);
    return this.selectVariant([variant]);
  }

  /**
   * Select a random variant based on frequency
   */
  private selectVariant(variants: CharacterVariant[]): CharacterVariant {
    if (variants.length === 0) {
      return {
        char: '',
        variants: [],
        frequency: [],
      };
    }
    
    const variant = variants[0];
    const totalFreq = variant.frequency.reduce((a, b) => a + b, 0);
    let random = Math.random() * totalFreq;
    
    for (let i = 0; i < variant.variants.length; i++) {
      random -= variant.frequency[i];
      if (random <= 0) {
        return {
          char: variant.variants[i],
          variants: variant.variants,
          frequency: variant.frequency,
        };
      }
    }
    
    return {
      char: variant.variants[0],
      variants: variant.variants,
      frequency: variant.frequency,
    };
  }

  /**
   * Generate transformations for a character
   */
  private generateTransformations(index: number, perfectionFactor: number): CharacterTransformations {
    const variability = 1 - perfectionFactor; // Higher perfection = lower variability
    
    const transformations: CharacterTransformations = {
      baselineOffset: 0,
      rotation: 0,
      scale: 1,
      xOffset: 0,
      opacity: 1,
    };
    
    // Baseline waviness (more variation for later characters in a line)
    const baselineWaviness = this.config.variability.baselineWaviness / 100;
    transformations.baselineOffset = 
      Math.sin(index * 0.5 + this.randomSeed) * baselineWaviness * variability * 3;
    
    // Rotation (slant variability)
    const slantVariability = this.config.variability.slantVariability / 100;
    transformations.rotation = 
      (Math.random() - 0.5) * slantVariability * variability * 0.2; // radians
    
    // Height variation (scale Y)
    const heightVariation = this.config.variability.heightVariation / 100;
    const scaleY = 1 + (Math.random() - 0.5) * heightVariation * variability * 0.3;
    transformations.scale = scaleY;
    
    // Character spacing offset
    transformations.xOffset = (Math.random() - 0.5) * variability * 2;
    
    // Apply micro-errors (slight opacity variation)
    const microErrors = this.config.variability.microErrors / 100;
    if (Math.random() < microErrors * 0.1) {
      transformations.opacity = 0.85 + Math.random() * 0.15;
    }
    
    return transformations;
  }

  /**
   * Generate baseline offset for a line
   */
  private generateBaselineOffset(): number {
    const baselineWaviness = this.config.variability.baselineWaviness / 100;
    return (Math.random() - 0.5) * baselineWaviness * 5;
  }

  /**
   * Estimate character width (for layout)
   */
  private estimateCharacterWidth(char: ProcessedCharacter, fontSize: number): number {
    // Simple estimation based on character type
    const charCode = char.char.charCodeAt(0);
    
    // Latin letters
    if (charCode >= 65 && charCode <= 90) {
      return fontSize * 0.7; // Uppercase
    }
    if (charCode >= 97 && charCode <= 122) {
      return fontSize * 0.5; // Lowercase
    }
    
    // Cyrillic
    if (charCode >= 1040 && charCode <= 1071) {
      return fontSize * 0.7;
    }
    if (charCode >= 1072 && charCode <= 1103) {
      return fontSize * 0.5;
    }
    
    // Numbers and punctuation
    if (charCode >= 48 && charCode <= 57) {
      return fontSize * 0.5;
    }
    
    // Default
    return fontSize * 0.6;
  }

  /**
   * Set random seed (for reproducibility)
   */
  setRandomSeed(seed: number): void {
    this.randomSeed = seed;
  }

  /**
   * Get current configuration
   */
  getConfig(): HandwritingConfig {
    return { ...this.config };
  }

  /**
   * Clear cache
   */
  clearCache(): void {
    this.characterCache.clear();
  }
}

// ============================================================================
// SUPPORTING TYPES
// ============================================================================

/**
 * Processed character with transformations applied
 */
export interface ProcessedCharacter extends CharacterVariant {
  x: number;
  y: number;
  baselineOffset: number;
  rotation: number;
  scale: number;
  xOffset: number;
  opacity: number;
  originalChar: string;
}

/**
 * Character transformations
 */
interface CharacterTransformations {
  baselineOffset: number;
  rotation: number;
  scale: number;
  xOffset: number;
  opacity: number;
}

/**
 * Processed line of text
 */
export interface ProcessedLine {
  characters: ProcessedCharacter[];
  width: number;
  baselineOffset: number;
}

/**
 * Render character for canvas
 */
export interface RenderCharacter {
  char: string;
  x: number;
  y: number;
  fontSize: number;
  fontFamily: string;
  rotation: number;
  scale: number;
  baselineOffset: number;
  opacity: number;
}

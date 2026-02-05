/**
 * Core Types for Handwritten Text Generator
 * 
 * This file defines the fundamental types that power the entire application.
 * Each type is designed for extensibility and type safety.
 */

// ============================================================================
// DOCUMENT MODEL
// ============================================================================

/**
 * Represents a single paragraph in the document
 */
export interface Paragraph {
  id: string;
  text: string;
  alignment: 'left' | 'center' | 'right' | 'justify';
  indent: number; // in pixels
  lineHeight: number; // multiplier
  spacing: number; // spacing after paragraph in pixels
}

/**
 * Represents a mathematical formula (inline or block)
 */
export interface MathFormula {
  id: string;
  latex: string;
  displayMode: boolean; // false for inline, true for block
}

/**
 * Represents a table in the document
 */
export interface Table {
  id: string;
  rows: number;
  cols: number;
  cells: TableCell[][];
  showBorders: boolean;
  borderStyle: 'solid' | 'dashed' | 'none';
}

/**
 * Represents a single table cell
 */
export interface TableCell {
  content: string;
  colSpan: number;
  rowSpan: number;
}

/**
 * Represents a block of content (can be text, formula, or table)
 */
export type ContentBlock = Paragraph | MathFormula | Table;

/**
 * Represents a complete page in the document
 */
export interface Page {
  id: string;
  pageNumber: number;
  content: ContentBlock[];
  format: PageFormat;
}

/**
 * Page format specifications
 */
export interface PageFormat {
  width: number; // in pixels (e.g., A4 at 96 DPI: 794px)
  height: number; // in pixels (e.g., A4 at 96 DPI: 1123px)
  marginTop: number;
  marginBottom: number;
  marginLeft: number;
  marginRight: number;
}

/**
 * Complete document structure
 */
export interface Document {
  id: string;
  title: string;
  pages: Page[];
  defaultPageFormat: PageFormat;
  createdAt: Date;
  updatedAt: Date;
}

// ============================================================================
// HANDWRITING CONFIGURATION
// ============================================================================

/**
 * Main handwriting configuration with "humanity" settings
 */
export interface HandwritingConfig {
  /**
   * Overall perfection level (0-100)
   * 0 = very messy/human-like
   * 100 = perfect/machine-like
   */
  perfectionLevel: number;

  /**
   * Variability settings
   */
  variability: {
    /**
     * How much each character can vary from its baseline
     */
    characterVariability: number; // 0-100

    /**
     * Random micro-errors (e.g., slightly crossed t's)
     */
    microErrors: number; // 0-100

    /**
     * Height variation between characters
     */
    heightVariation: number; // 0-100

    /**
     * Character spacing irregularity
     */
    spacingIrregularity: number; // 0-100

    /**
     * Baseline variation (wavy lines)
     */
    baselineWaviness: number; // 0-100

    /**
     * Slant/slope variation
     */
    slantVariability: number; // 0-100
  };

  /**
   * Font selection
   */
  font: {
    family: string;
    size: number;
    weight: number;
  };

  /**
   * Color settings
   */
  color: {
    primary: string; // Main ink color
    secondary?: string; // For variety
  };
}

/**
 * Predefined handwriting styles
 */
export type HandwritingStyle = 
  | 'neat'
  | 'casual'
  | 'messy'
  | 'formal'
  | 'script'
  | 'print';

/**
 * Handwriting font metadata
 */
export interface HandwritingFont {
  id: string;
  name: string;
  style: HandwritingStyle;
  supportsLatin: boolean;
  supportsCyrillic: boolean;
  characterVariants: CharacterVariant[];
}

/**
 * Character variant (alternate glyph)
 */
export interface CharacterVariant {
  char: string;
  variants: string[]; // Different variations of the same character
  frequency: number[]; // Probability of each variant
}

// ============================================================================
// AI-RELATED TYPES
// ============================================================================

/**
 * AI generation request
 */
export interface AIGenerationRequest {
  type: 'letter' | 'essay' | 'notes' | 'summary' | 'solution' | 'explanation';
  topic?: string;
  tone?: 'formal' | 'neutral' | 'casual';
  length?: 'short' | 'medium' | 'long';
  language?: string;
  customPrompt?: string;
}

/**
 * AI generation response
 */
export interface AIGenerationResponse {
  text: string;
  metadata: {
    type: string;
    wordCount: number;
    characterCount: number;
    estimatedHandwritingPages: number;
  };
}

/**
 * AI rewrite request
 */
export interface AIRewriteRequest {
  originalText: string;
  targetTone?: 'formal' | 'neutral' | 'casual';
  format?: 'letter' | 'essay' | 'notes' | 'summary';
  lengthAdjustment?: -1 | 0 | 1; // -1: shorter, 0: same, 1: longer
}

/**
 * AI assistant action types
 */
export type AIAssistantAction =
  | 'continue'
  | 'rephrase'
  | 'correct'
  | 'expand'
  | 'summarize'
  | 'explain';

/**
 * AI assistant request
 */
export interface AIAssistantRequest {
  action: AIAssistantAction;
  context: string;
  selection?: string;
  cursorPosition?: number;
}

// ============================================================================
// RENDERING TYPES
// ============================================================================

/**
 * Render engine options
 */
export interface RenderOptions {
  scale: number; // DPI scaling (1 = 96 DPI, 2 = 192 DPI)
  useOffscreenCanvas: boolean;
  batchSize: number; // Number of paragraphs to render per batch
  enableCaching: boolean;
}

/**
 * Render result
 */
export interface RenderResult {
  canvas?: HTMLCanvasElement;
  svg?: SVGSVGElement;
  metadata: {
    renderTime: number;
    pageCount: number;
    dimensions: { width: number; height: number };
  };
}

/**
 * Export format
 */
export type ExportFormat = 'png' | 'pdf' | 'svg';

/**
 * Export options
 */
export interface ExportOptions {
  format: ExportFormat;
  dpi: number;
  quality: number; // 0-1 for lossy formats
  includeMetadata: boolean;
  filename?: string;
}

// ============================================================================
// UI/STATE TYPES
// ============================================================================

/**
 * Application state
 */
export interface AppState {
  document: Document | null;
  handwritingConfig: HandwritingConfig;
  selectedPages: Set<string>;
  isRendering: boolean;
  exportProgress: number | null;
  theme: 'light' | 'dark';
}

/**
 * Editor state
 */
export interface EditorState {
  currentPage: number;
  selectedBlock: string | null;
  cursorPosition: number;
  isEditing: boolean;
}

// ============================================================================
// PERFORMANCE TYPES
// ============================================================================

/**
 * Performance metrics
 */
export interface PerformanceMetrics {
  renderTime: number;
  memoryUsage: number;
  batchCount: number;
  cacheHits: number;
  cacheMisses: number;
}

/**
 * Cache entry for rendered content
 */
export interface RenderCacheEntry {
  key: string;
  result: RenderResult;
  timestamp: number;
  accessCount: number;
}

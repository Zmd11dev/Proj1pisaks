/**
 * Main Application Store
 * 
 * Zustand store for managing application state.
 * Handles document management, configuration, and UI state.
 */

import { create } from 'zustand';
import type {
  AppState,
  Document,
  HandwritingConfig,
  Paragraph,
  MathFormula,
  Table,
  AIGenerationRequest,
} from '@/types';
import { DocumentManager } from '@/core/document/DocumentManager';
import { HandwritingEngine } from '@/core/handwriting/HandwritingEngine';
import { AIService } from '@/core/ai/AIService';

interface AppStore extends AppState {
  // Actions
  createDocument: (title?: string) => void;
  loadDocument: (document: Document) => void;
  updateDocumentTitle: (title: string) => void;
  addPage: (afterPageId?: string) => void;
  deletePage: (pageId: string) => void;
  updateHandwritingConfig: (config: Partial<HandwritingConfig>) => void;
  setPerfectionLevel: (level: number) => void;
  toggleTheme: () => void;
  
  // Content actions
  addParagraph: (pageId: string, text?: string) => void;
  addFormula: (pageId: string, latex: string, displayMode?: boolean) => void;
  addTable: (pageId: string, rows: number, cols: number) => void;
  updateParagraph: (pageId: string, paragraphId: string, updates: Partial<Paragraph>) => void;
  deleteContentBlock: (pageId: string, blockId: string) => void;
  
  // Selection
  selectPages: (pageIds: string[]) => void;
  clearPageSelection: () => void;
  
  // Export
  setExportProgress: (progress: number | null) => void;
  
  // AI
  generateWithAI: (request: AIGenerationRequest) => Promise<string>;
  
  // Internal state (not exported)
  documentManager: DocumentManager;
  handwritingEngine: HandwritingEngine;
  aiService: AIService;
}

const initialHandwritingConfig: HandwritingConfig = {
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
};

export const useAppStore = create<AppStore>((set, get) => ({
  // Initial state
  document: null,
  handwritingConfig: initialHandwritingConfig,
  selectedPages: new Set(),
  isRendering: false,
  exportProgress: null,
  theme: 'light',

  // Initialize services
  documentManager: new DocumentManager(),
  handwritingEngine: new HandwritingEngine(initialHandwritingConfig),
  aiService: new AIService(),

  // Document actions
  createDocument: (title?: string) => {
    const { documentManager } = get();
    const document = documentManager.createDocument(title);
    set({ document });
  },

  loadDocument: (document: Document) => {
    const { documentManager } = get();
    documentManager.loadDocument(document);
    set({ document });
  },

  updateDocumentTitle: (title: string) => {
    const { documentManager, document } = get();
    if (!document) return;
    
    documentManager.updateTitle(title);
    set({ document: { ...document, title } });
  },

  addPage: (afterPageId?: string) => {
    const { documentManager, document } = get();
    if (!document) return;
    
    const newPage = documentManager.addPage(afterPageId);
    set({ document: { ...document, pages: [...document.pages, newPage] } });
  },

  deletePage: (pageId: string) => {
    const { documentManager, document } = get();
    if (!document) return;
    
    documentManager.deletePage(pageId);
    const updatedDoc = documentManager.getDocument()!;
    set({ document: updatedDoc });
  },

  updateHandwritingConfig: (config: Partial<HandwritingConfig>) => {
    const { handwritingEngine } = get();
    const updatedConfig = { ...get().handwritingConfig, ...config };
    handwritingEngine.updateConfig(updatedConfig);
    set({ handwritingConfig: updatedConfig });
  },

  setPerfectionLevel: (level: number) => {
    const { handwritingConfig } = get();
    const normalizedLevel = Math.max(0, Math.min(100, level));
    
    // Update all variability settings based on perfection level
    const factor = (100 - normalizedLevel) / 100;
    const updatedConfig: HandwritingConfig = {
      ...handwritingConfig,
      perfectionLevel: normalizedLevel,
      variability: {
        characterVariability: Math.round(30 * factor),
        microErrors: Math.round(10 * factor),
        heightVariation: Math.round(20 * factor),
        spacingIrregularity: Math.round(25 * factor),
        baselineWaviness: Math.round(15 * factor),
        slantVariability: Math.round(20 * factor),
      },
    };

    const { handwritingEngine } = get();
    handwritingEngine.updateConfig(updatedConfig);
    set({ handwritingConfig: updatedConfig });
  },

  toggleTheme: () => {
    const { theme } = get();
    set({ theme: theme === 'light' ? 'dark' : 'light' });
  },

  // Content actions
  addParagraph: (pageId: string, text?: string) => {
    const { documentManager, document } = get();
    if (!document) return;
    
    const paragraph = documentManager.addParagraph(pageId, text);
    const page = documentManager.getPage(pageId)!;
    set({ document: { ...document, pages: [...document.pages] } });
  },

  addFormula: (pageId: string, latex: string, displayMode?: boolean) => {
    const { documentManager, document } = get();
    if (!document) return;
    
    const formula = documentManager.addMathFormula(pageId, latex, displayMode);
    set({ document: { ...document, pages: [...document.pages] } });
  },

  addTable: (pageId: string, rows: number, cols: number) => {
    const { documentManager, document } = get();
    if (!document) return;
    
    const table = documentManager.addTable(pageId, rows, cols);
    set({ document: { ...document, pages: [...document.pages] } });
  },

  updateParagraph: (pageId: string, paragraphId: string, updates: Partial<Paragraph>) => {
    const { documentManager, document } = get();
    if (!document) return;
    
    documentManager.updateContentBlock(pageId, paragraphId, updates);
    set({ document: { ...document, pages: [...document.pages] } });
  },

  deleteContentBlock: (pageId: string, blockId: string) => {
    const { documentManager, document } = get();
    if (!document) return;
    
    documentManager.deleteContentBlock(pageId, blockId);
    set({ document: { ...document, pages: [...document.pages] } });
  },

  // Selection
  selectPages: (pageIds: string[]) => {
    set({ selectedPages: new Set(pageIds) });
  },

  clearPageSelection: () => {
    set({ selectedPages: new Set() });
  },

  // Export
  setExportProgress: (progress: number | null) => {
    set({ exportProgress: progress });
  },

  // AI
  generateWithAI: async (request: AIGenerationRequest) => {
    const { aiService } = get();
    try {
      const response = await aiService.generateText(request);
      return response.text;
    } catch (error) {
      console.error('AI generation failed:', error);
      throw error;
    }
  },
}));

// ============================================================================
// SELECTORS
// ============================================================================

/**
 * Get document statistics
 */
export const useDocumentStats = () => {
  return useAppStore(state => {
    if (!state.document) return null;
    
    const stats = state.documentManager.getDocumentStats();
    return stats;
  });
};

/**
 * Get current page
 */
export const useCurrentPage = (pageId: string) => {
  return useAppStore(state => {
    if (!state.document) return null;
    return state.documentManager.getPage(pageId) || null;
  });
};

/**
 * Check if document is empty
 */
export const useIsDocumentEmpty = () => {
  return useAppStore(state => {
    if (!state.document) return true;
    return state.document.pages.every(page => page.content.length === 0);
  });
};

export default useAppStore;

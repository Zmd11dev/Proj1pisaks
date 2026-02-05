import { create } from 'zustand';

export const useStore = create((set) => ({
  // Theme
  theme: 'light',
  setTheme: (theme) => set({ theme }),

  // Document content
  content: '',
  setContent: (content) => set({ content }),

  // Handwriting parameters
  handwritingParams: {
    humanness: 70,
    letterVariation: 60,
    lineWaviness: 50,
    spacing: 50,
    slant: 45,
    pressure: 60,
  },
  setHandwritingParams: (params) => 
    set((state) => ({ 
      handwritingParams: { ...state.handwritingParams, ...params } 
    })),

  // Page settings
  pageSettings: {
    format: 'A4',
    orientation: 'portrait',
    margin: 20,
    lineHeight: 1.5,
  },
  setPageSettings: (settings) =>
    set((state) => ({
      pageSettings: { ...state.pageSettings, ...settings }
    })),

  // Font
  selectedFont: 'handwriting-1',
  setSelectedFont: (font) => set({ selectedFont: font }),

  // AI
  aiGenerating: false,
  setAIGenerating: (generating) => set({ aiGenerating: generating }),
}));

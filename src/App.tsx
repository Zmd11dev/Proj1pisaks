/**
 * Main App Component
 * 
 * Root component of the application.
 * Sets up the layout and manages overall application structure.
 */

import React, { useEffect, useRef, useState } from 'react';
import { useAppStore } from '@/stores/appStore';
import Editor from '@/components/editor/Editor';
import Toolbar from '@/components/controls/Toolbar';
import HandwritingPanel from '@/components/controls/HandwritingPanel';
import AIPanel from '@/components/ai-panel/AIPanel';
import ExportModal from '@/components/export/ExportModal';

import './App.css';

const App: React.FC = () => {
  const {
    document,
    theme,
    createDocument,
    setExportProgress,
  } = useAppStore();

  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Create initial document if none exists
  useEffect(() => {
    if (!document) {
      createDocument('My Handwritten Document');
    }
  }, [document, createDocument]);

  // Apply theme to document
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  return (
    <div className={`app app--${theme}`}>
      {/* Header */}
      <header className="app__header">
        <div className="app__logo">
          <span className="app__logo-icon">✍️</span>
          <h1 className="app__title">Handwritten Text Generator</h1>
        </div>
        <div className="app__header-actions">
          <button
            className="btn btn--primary"
            onClick={() => setIsExportModalOpen(true)}
          >
            Export
          </button>
        </div>
      </header>

      {/* Main content */}
      <main className="app__main">
        {/* Left sidebar - Tools */}
        <aside className="app__sidebar app__sidebar--left">
          <Toolbar />
          <HandwritingPanel />
        </aside>

        {/* Center - Editor */}
        <section className="app__editor">
          {document && (
            <Editor
              document={document}
              canvasRef={canvasRef}
            />
          )}
        </section>

        {/* Right sidebar - AI */}
        <aside className="app__sidebar app__sidebar--right">
          <AIPanel />
        </aside>
      </main>

      {/* Export modal */}
      {isExportModalOpen && (
        <ExportModal
          onClose={() => setIsExportModalOpen(false)}
          onProgress={setExportProgress}
        />
      )}

      {/* Loading indicator */}
      <div className="app__loading">
        <div className="spinner"></div>
      </div>
    </div>
  );
};

export default App;

/**
 * Editor Component - Enhanced
 * 
 * Main editor component with:
 * - Real-time preview
 * - Content editing
 * - Page navigation
 * - Zoom controls
 * - Fast rendering
 */

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { CanvasRenderer } from '@/renderers/canvas/CanvasRenderer';
import { useAppStore } from '@/stores/appStore';
import type { Document } from '@/types';

import './Editor.css';

interface EditorProps {
  document: Document;
  canvasRef: React.RefObject<HTMLCanvasElement>;
}

const Editor: React.FC<EditorProps> = ({ document, canvasRef }) => {
  const { 
    isRendering, 
    setExportProgress,
    updateParagraph,
    updateDocumentTitle 
  } = useAppStore();
  
  const [renderer, setRenderer] = useState<CanvasRenderer | null>(null);
  const [scale, setScale] = useState(1);
  const containerRef = useRef<HTMLDivElement>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [isEditing, setIsEditing] = useState(false);
  const [editingBlockId, setEditingBlockId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');

  // Initialize renderer
  useEffect(() => {
    if (!canvasRef.current) return;

    const newRenderer = new CanvasRenderer(canvasRef.current, {
      scale,
      useOffscreenCanvas: true,
      batchSize: 20,
      enableCaching: true,
    });

    setRenderer(newRenderer);

    return () => {
      newRenderer.clearCache();
    };
  }, [canvasRef, scale]);

  // Render document with debouncing for performance
  const renderDocument = useCallback(async () => {
    if (!renderer || !document) return;

    setExportProgress(0);

    try {
      await renderer.renderDocument(document);
      setExportProgress(100);
    } catch (error) {
      console.error('Render failed:', error);
    }
  }, [renderer, document, setExportProgress]);

  useEffect(() => {
    const timeoutId = setTimeout(renderDocument, 100);
    return () => clearTimeout(timeoutId);
  }, [renderDocument]);

  // Handle zoom
  const handleZoomIn = useCallback(() => {
    setScale(prev => Math.min(prev + 0.25, 3));
  }, []);

  const handleZoomOut = useCallback(() => {
    setScale(prev => Math.max(prev - 0.25, 0.5));
  }, []);

  const handleResetZoom = useCallback(() => {
    setScale(1);
  }, []);

  // Page navigation
  const handlePreviousPage = useCallback(() => {
    setCurrentPage(prev => Math.max(0, prev - 1));
  }, []);

  const handleNextPage = useCallback(() => {
    setCurrentPage(prev => Math.min(document.pages.length - 1, prev + 1));
  }, [document.pages.length]);

  // Handle title edit
  const handleTitleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    updateDocumentTitle(e.target.value);
  }, [updateDocumentTitle]);

  // Handle paragraph edit
  const handleEditParagraph = useCallback((pageId: string, blockId: string, text: string) => {
    updateParagraph(pageId, blockId, { text });
  }, [updateParagraph]);

  // Calculate document stats
  const getDocumentStats = useCallback(() => {
    if (!document) return { words: 0, chars: 0, paragraphs: 0 };
    
    let words = 0;
    let chars = 0;
    let paragraphs = 0;

    for (const page of document.pages) {
      for (const block of page.content) {
        if ('text' in block) {
          paragraphs++;
          words += block.text.split(/\s+/).filter(w => w).length;
          chars += block.text.length;
        }
      }
    }

    return { words, chars, paragraphs };
  }, [document]);

  if (!document) return null;

  const stats = getDocumentStats();

  return (
    <div className="editor">
      {/* Title Bar */}
      <div className="editor__title-bar">
        <input
          type="text"
          className="editor__title-input"
          value={document.title}
          onChange={handleTitleChange}
          placeholder="Untitled Document"
        />
        <div className="editor__stats">
          <span className="editor__stat">{stats.words} words</span>
          <span className="editor__stat">{stats.paragraphs} paragraphs</span>
          <span className="editor__stat">{stats.chars} characters</span>
        </div>
      </div>

      {/* Toolbar */}
      <div className="editor__toolbar">
        <div className="editor__toolbar-group">
          <button
            className="btn btn--secondary btn--icon"
            onClick={handleZoomOut}
            disabled={scale <= 0.5}
            title="Zoom out"
            aria-label="Zoom out"
          >
            ➖
          </button>
          <span className="editor__zoom-level">{Math.round(scale * 100)}%</span>
          <button
            className="btn btn--secondary btn--icon"
            onClick={handleZoomIn}
            disabled={scale >= 3}
            title="Zoom in"
            aria-label="Zoom in"
          >
            ➕
          </button>
          <button
            className="btn btn--secondary btn--icon"
            onClick={handleResetZoom}
            title="Reset zoom"
            aria-label="Reset zoom"
          >
            ↺
          </button>
        </div>

        <div className="editor__toolbar-group">
          <button
            className="btn btn--secondary btn--icon"
            onClick={handlePreviousPage}
            disabled={currentPage === 0}
            title="Previous page"
            aria-label="Previous page"
          >
            ←
          </button>
          <span className="editor__page-indicator">
            Page {currentPage + 1} of {document.pages.length}
          </span>
          <button
            className="btn btn--secondary btn--icon"
            onClick={handleNextPage}
            disabled={currentPage === document.pages.length - 1}
            title="Next page"
            aria-label="Next page"
          >
            →
          </button>
        </div>

        <div className="editor__toolbar-group">
          <button
            className="btn btn--secondary"
            onClick={() => window.print()}
            title="Print document"
          >
            🖨️ Print
          </button>
        </div>
      </div>

      {/* Canvas container */}
      <div className="editor__canvas-container" ref={containerRef}>
        {document.pages.length > 0 && document.pages[0].content.length === 0 ? (
          <div className="editor__empty">
            <div className="editor__empty-icon">📝</div>
            <h3 className="editor__empty-title">Start Creating</h3>
            <p className="editor__empty-description">
              Add paragraphs, formulas, or tables to begin your handwritten document.
              Use the AI panel to generate content automatically.
            </p>
          </div>
        ) : (
          <div
            className="editor__canvas-wrapper"
            style={{
              transform: `scale(${scale})`,
            }}
          >
            <canvas
              ref={canvasRef}
              className="editor__canvas"
              style={{
                width: `${document.pages[0].format.width}px`,
                height: `${document.pages.reduce((sum, p) => sum + p.format.height, 0)}px`,
              }}
              aria-label="Document preview"
            />
          </div>
        )}
      </div>

      {/* Status bar */}
      <div className="editor__status-bar">
        <span className="editor__status-item">
          Pages: {document.pages.length}
        </span>
        <span className="editor__status-item">
          Words: {stats.words}
        </span>
        <span className="editor__status-item">
          Characters: {stats.chars}
        </span>
        {isRendering && (
          <span className="editor__status-item editor__status-item--loading">
            Rendering...
          </span>
        )}
      </div>
    </div>
  );
};

export default Editor;

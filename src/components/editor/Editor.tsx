/**
 * Editor Component
 * 
 * Main editor component that displays the document and handles editing.
 * Uses canvas rendering for high performance.
 */

import React, { useEffect, useRef, useState } from 'react';
import { CanvasRenderer } from '@/renderers/canvas/CanvasRenderer';
import { useAppStore } from '@/stores/appStore';
import type { Document } from '@/types';

import './Editor.css';

interface EditorProps {
  document: Document;
  canvasRef: React.RefObject<HTMLCanvasElement>;
}

const Editor: React.FC<EditorProps> = ({ document, canvasRef }) => {
  const { isRendering, setExportProgress } = useAppStore();
  const [renderer, setRenderer] = useState<CanvasRenderer | null>(null);
  const [scale, setScale] = useState(1);
  const containerRef = useRef<HTMLDivElement>(null);
  const [currentPage, setCurrentPage] = useState(0);

  // Initialize renderer
  useEffect(() => {
    if (!canvasRef.current) return;

    const newRenderer = new CanvasRenderer(canvasRef.current, {
      scale,
      useOffscreenCanvas: true,
      batchSize: 10,
      enableCaching: true,
    });

    setRenderer(newRenderer);

    return () => {
      newRenderer.clearCache();
    };
  }, [canvasRef, scale]);

  // Render document when it changes
  useEffect(() => {
    if (!renderer || !document) return;

    const renderDocument = async () => {
      setExportProgress(0);

      try {
        await renderer.renderDocument(document);
        setExportProgress(100);
      } catch (error) {
        console.error('Render failed:', error);
      }
    };

    renderDocument();
  }, [renderer, document, setExportProgress]);

  // Handle zoom
  const handleZoomIn = () => {
    setScale(prev => Math.min(prev + 0.25, 3));
  };

  const handleZoomOut = () => {
    setScale(prev => Math.max(prev - 0.25, 0.5));
  };

  const handleResetZoom = () => {
    setScale(1);
  };

  // Page navigation
  const handlePreviousPage = () => {
    setCurrentPage(prev => Math.max(0, prev - 1));
  };

  const handleNextPage = () => {
    setCurrentPage(prev => Math.min(document.pages.length - 1, prev + 1));
  };

  if (!document) return null;

  return (
    <div className="editor">
      {/* Toolbar */}
      <div className="editor__toolbar">
        <div className="editor__toolbar-group">
          <button
            className="btn btn--secondary btn--icon"
            onClick={handleZoomOut}
            disabled={scale <= 0.5}
            title="Zoom out"
          >
            ➖
          </button>
          <span className="editor__zoom-level">{Math.round(scale * 100)}%</span>
          <button
            className="btn btn--secondary btn--icon"
            onClick={handleZoomIn}
            disabled={scale >= 3}
            title="Zoom in"
          >
            ➕
          </button>
          <button
            className="btn btn--secondary btn--icon"
            onClick={handleResetZoom}
            title="Reset zoom"
          >
            ↺
          </button>
        </div>

        <div className="editor__toolbar-group">
          <button
            className="btn btn--secondary"
            onClick={handlePreviousPage}
            disabled={currentPage === 0}
            title="Previous page"
          >
            ← Previous
          </button>
          <span className="editor__page-indicator">
            Page {currentPage + 1} of {document.pages.length}
          </span>
          <button
            className="btn btn--secondary"
            onClick={handleNextPage}
            disabled={currentPage === document.pages.length - 1}
            title="Next page"
          >
            Next →
          </button>
        </div>
      </div>

      {/* Canvas container */}
      <div className="editor__canvas-container" ref={containerRef}>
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
              height: `${document.pages[0].format.height}px`,
            }}
          />
        </div>
      </div>

      {/* Status bar */}
      <div className="editor__status-bar">
        <span className="editor__status-item">
          Pages: {document.pages.length}
        </span>
        <span className="editor__status-item">
          Words: {document.pages.reduce((acc, page) => {
            return acc + page.content.reduce((pageAcc, block) => {
              if ('text' in block) {
                return pageAcc + block.text.split(/\s+/).filter(w => w).length;
              }
              return pageAcc;
            }, 0);
          }, 0)}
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

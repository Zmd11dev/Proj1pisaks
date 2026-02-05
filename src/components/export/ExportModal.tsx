/**
 * ExportModal Component
 * 
 * Modal for exporting documents to various formats.
 */

import React, { useState } from 'react';
import { useAppStore } from '@/stores/appStore';
import { ExportService } from '@/core/export/ExportService';
import { CanvasRenderer } from '@/renderers/canvas/CanvasRenderer';
import type { ExportOptions, ExportFormat } from '@/types';

import './ExportModal.css';

interface ExportModalProps {
  onClose: () => void;
  onProgress: (progress: number | null) => void;
}

const ExportModal: React.FC<ExportModalProps> = ({ onClose, onProgress }) => {
  const { document } = useAppStore();
  const [format, setFormat] = useState<ExportFormat>('pdf');
  const [dpi, setDpi] = useState(192);
  const [quality, setQuality] = useState(1.0);
  const [isExporting, setIsExporting] = useState(false);
  const [progress, setProgress] = useState(0);

  if (!document) return null;

  const handleExport = async () => {
    setIsExporting(true);
    setProgress(0);

    try {
      // Create a temporary canvas
      const tempCanvas = document.createElement('canvas');
      const page = document.pages[0];
      tempCanvas.width = page.format.width;
      tempCanvas.height = page.format.height;

      const renderer = new CanvasRenderer(tempCanvas, {
        scale: 1,
        useOffscreenCanvas: true,
        batchSize: 20,
        enableCaching: true,
      });

      const exportService = new ExportService(renderer);
      const options: ExportOptions = {
        format,
        dpi,
        quality,
        includeMetadata: true,
      };

      onProgress(10);

      // Simulate progress
      const progressInterval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 80) {
            clearInterval(progressInterval);
            return 80;
          }
          return prev + 10;
        });
      }, 100);

      const blob = await exportService.exportDocument(document, options);
      clearInterval(progressInterval);

      onProgress(90);

      // Download the file
      const filename = exportService.getExportFilename(document, format);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setProgress(100);
      onProgress(100);

      setTimeout(() => {
        onClose();
        onProgress(null);
      }, 500);
    } catch (error) {
      console.error('Export failed:', error);
      alert('Export failed. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  const formats: { value: ExportFormat; label: string; icon: string; description: string }[] = [
    { value: 'pdf', label: 'PDF', icon: '📄', description: 'Multi-page document, printable' },
    { value: 'png', label: 'PNG', icon: '🖼️', description: 'High-quality image, single page' },
    { value: 'svg', label: 'SVG', icon: '📐', description: 'Vector format, scalable' },
  ];

  const getEstimatedFileSize = () => {
    const baseSize = 100; // KB
    const sizeMultiplier = format === 'pdf' ? 2 : format === 'png' ? 5 : 1;
    const qualityMultiplier = quality;
    const dpiMultiplier = dpi / 96;
    return Math.round(baseSize * sizeMultiplier * qualityMultiplier * dpiMultiplier);
  };

  return (
    <div className="modal" onClick={onClose}>
      <div className="modal__content" onClick={(e) => e.stopPropagation()}>
        <div className="modal__header">
          <h2 className="modal__title">Export Document</h2>
          <button className="modal__close" onClick={onClose}>
            ×
          </button>
        </div>

        <div className="modal__body">
          {/* Format Selection */}
          <div className="export-modal__section">
            <label className="export-modal__label">Export Format</label>
            <div className="export-modal__formats">
              {formats.map((f) => (
                <button
                  key={f.value}
                  className={`export-modal__format-card ${
                    format === f.value ? 'export-modal__format-card--active' : ''
                  }`}
                  onClick={() => setFormat(f.value)}
                  disabled={isExporting}
                >
                  <span className="export-modal__format-icon">{f.icon}</span>
                  <span className="export-modal__format-label">{f.label}</span>
                  <span className="export-modal__format-description">{f.description}</span>
                </button>
              ))}
            </div>
          </div>

          {/* DPI Setting */}
          <div className="export-modal__section">
            <label className="export-modal__label">
              Resolution (DPI)
              <span className="export-modal__value">{dpi} DPI</span>
            </label>
            <input
              type="range"
              className="slider"
              min="72"
              max="300"
              step="24"
              value={dpi}
              onChange={(e) => setDpi(Number(e.target.value))}
              disabled={isExporting}
            />
            <div className="export-modal__hints">
              <span>72 DPI - Screen</span>
              <span>150 DPI - Print</span>
              <span>300 DPI - High Quality</span>
            </div>
          </div>

          {/* Quality Setting */}
          {format === 'png' && (
            <div className="export-modal__section">
              <label className="export-modal__label">
                Quality
                <span className="export-modal__value">{Math.round(quality * 100)}%</span>
              </label>
              <input
                type="range"
                className="slider"
                min="0.1"
                max="1.0"
                step="0.1"
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                disabled={isExporting}
              />
            </div>
          )}

          {/* Estimated File Size */}
          <div className="export-modal__section">
            <label className="export-modal__label">Estimated File Size</label>
            <div className="export-modal__file-size">
              ~{getEstimatedFileSize()} KB
            </div>
          </div>

          {/* Progress Bar */}
          {isExporting && (
            <div className="export-modal__progress">
              <div className="export-modal__progress-label">
                Exporting... {progress}%
              </div>
              <div className="progress-bar">
                <div
                  className="progress-bar__fill"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}
        </div>

        <div className="modal__footer">
          <button className="btn btn--secondary" onClick={onClose} disabled={isExporting}>
            Cancel
          </button>
          <button
            className="btn btn--primary"
            onClick={handleExport}
            disabled={isExporting}
          >
            {isExporting ? 'Exporting...' : 'Export'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ExportModal;

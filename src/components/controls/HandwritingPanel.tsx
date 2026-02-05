/**
 * HandwritingPanel Component
 * 
 * Panel for adjusting handwriting configuration
 * and "humanity" settings.
 */

import React from 'react';
import { useAppStore } from '@/stores/appStore';

import './HandwritingPanel.css';

const HandwritingPanel: React.FC = () => {
  const {
    handwritingConfig,
    setPerfectionLevel,
    updateHandwritingConfig,
  } = useAppStore();

  const { perfectionLevel, variability, font } = handwritingConfig;

  const handlePerfectionChange = (value: number) => {
    setPerfectionLevel(value);
  };

  const handleFontChange = (field: string, value: any) => {
    updateHandwritingConfig({
      font: { ...font, [field]: value },
    });
  };

  return (
    <div className="handwriting-panel">
      <h3 className="handwriting-panel__title">Handwriting Style</h3>

      {/* Perfection Level */}
      <div className="handwriting-panel__control">
        <label className="handwriting-panel__label">
          Perfection Level
          <span className="handwriting-panel__value">{perfectionLevel}%</span>
        </label>
        <input
          type="range"
          className="slider"
          min="0"
          max="100"
          value={perfectionLevel}
          onChange={(e) => handlePerfectionChange(Number(e.target.value))}
        />
        <div className="handwriting-panel__label-hint">
          <span>0% - Very human-like</span>
          <span>100% - Perfect machine</span>
        </div>
      </div>

      {/* Font Size */}
      <div className="handwriting-panel__control">
        <label className="handwriting-panel__label">
          Font Size
          <span className="handwriting-panel__value">{font.size}px</span>
        </label>
        <input
          type="range"
          className="slider"
          min="10"
          max="32"
          value={font.size}
          onChange={(e) => handleFontChange('size', Number(e.target.value))}
        />
      </div>

      {/* Font Family */}
      <div className="handwriting-panel__control">
        <label className="handwriting-panel__label">Font Family</label>
        <select
          className="select"
          value={font.family.split(',')[0]}
          onChange={(e) => handleFontChange('family', e.target.value)}
        >
          <option value="'Comic Sans MS', Chalkboard SE, sans-serif">
            Comic Sans MS
          </option>
          <option value="'Chalkboard SE', 'Comic Sans MS', sans-serif">
            Chalkboard SE
          </option>
          <option value="'Courier New', monospace">
            Courier New
          </option>
          <option value="'Times New Roman', serif">
            Times New Roman
          </option>
          <option value="Arial, sans-serif">
            Arial
          </option>
        </select>
      </div>

      {/* Advanced Settings */}
      <div className="handwriting-panel__section">
        <h4 className="handwriting-panel__subtitle">Advanced Variability</h4>

        {/* Character Variability */}
        <div className="handwriting-panel__control">
          <label className="handwriting-panel__label">
            Character Variability
            <span className="handwriting-panel__value">{variability.characterVariability}%</span>
          </label>
          <input
            type="range"
            className="slider"
            min="0"
            max="100"
            value={variability.characterVariability}
            onChange={(e) =>
              updateHandwritingConfig({
                variability: { ...variability, characterVariability: Number(e.target.value) },
              })
            }
          />
        </div>

        {/* Micro Errors */}
        <div className="handwriting-panel__control">
          <label className="handwriting-panel__label">
            Micro Errors
            <span className="handwriting-panel__value">{variability.microErrors}%</span>
          </label>
          <input
            type="range"
            className="slider"
            min="0"
            max="100"
            value={variability.microErrors}
            onChange={(e) =>
              updateHandwritingConfig({
                variability: { ...variability, microErrors: Number(e.target.value) },
              })
            }
          />
        </div>

        {/* Height Variation */}
        <div className="handwriting-panel__control">
          <label className="handwriting-panel__label">
            Height Variation
            <span className="handwriting-panel__value">{variability.heightVariation}%</span>
          </label>
          <input
            type="range"
            className="slider"
            min="0"
            max="100"
            value={variability.heightVariation}
            onChange={(e) =>
              updateHandwritingConfig({
                variability: { ...variability, heightVariation: Number(e.target.value) },
              })
            }
          />
        </div>

        {/* Spacing Irregularity */}
        <div className="handwriting-panel__control">
          <label className="handwriting-panel__label">
            Spacing Irregularity
            <span className="handwriting-panel__value">{variability.spacingIrregularity}%</span>
          </label>
          <input
            type="range"
            className="slider"
            min="0"
            max="100"
            value={variability.spacingIrregularity}
            onChange={(e) =>
              updateHandwritingConfig({
                variability: { ...variability, spacingIrregularity: Number(e.target.value) },
              })
            }
          />
        </div>

        {/* Baseline Waviness */}
        <div className="handwriting-panel__control">
          <label className="handwriting-panel__label">
            Baseline Waviness
            <span className="handwriting-panel__value">{variability.baselineWaviness}%</span>
          </label>
          <input
            type="range"
            className="slider"
            min="0"
            max="100"
            value={variability.baselineWaviness}
            onChange={(e) =>
              updateHandwritingConfig({
                variability: { ...variability, baselineWaviness: Number(e.target.value) },
              })
            }
          />
        </div>

        {/* Slant Variability */}
        <div className="handwriting-panel__control">
          <label className="handwriting-panel__label">
            Slant Variability
            <span className="handwriting-panel__value">{variability.slantVariability}%</span>
          </label>
          <input
            type="range"
            className="slider"
            min="0"
            max="100"
            value={variability.slantVariability}
            onChange={(e) =>
              updateHandwritingConfig({
                variability: { ...variability, slantVariability: Number(e.target.value) },
              })
            }
          />
        </div>
      </div>
    </div>
  );
};

export default HandwritingPanel;

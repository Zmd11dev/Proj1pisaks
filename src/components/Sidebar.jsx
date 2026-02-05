import React from 'react';
import { useStore } from '../store/useStore';

export default function Sidebar() {
  const { handwritingParams, setHandwritingParams, selectedFont, setSelectedFont } = useStore();

  const handleParamChange = (param, value) => {
    setHandwritingParams({ [param]: value });
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-section">
        <h3>Почерк</h3>
        <select 
          value={selectedFont} 
          onChange={(e) => setSelectedFont(e.target.value)}
          className="select"
        >
          <option value="handwriting-1">Почерк 1</option>
          <option value="handwriting-2">Почерк 2</option>
          <option value="handwriting-3">Почерк 3</option>
        </select>
      </div>

      <div className="sidebar-section">
        <h3>Человечность</h3>
        <input
          type="range"
          min="0"
          max="100"
          value={handwritingParams.humanness}
          onChange={(e) => handleParamChange('humanness', e.target.value)}
          className="slider"
        />
        <span className="slider-value">{handwritingParams.humanness}%</span>
      </div>

      <div className="sidebar-section">
        <h3>Параметры</h3>
        
        <label>Вариативность букв</label>
        <input
          type="range"
          min="0"
          max="100"
          value={handwritingParams.letterVariation}
          onChange={(e) => handleParamChange('letterVariation', e.target.value)}
          className="slider"
        />

        <label>Волнистость строк</label>
        <input
          type="range"
          min="0"
          max="100"
          value={handwritingParams.lineWaviness}
          onChange={(e) => handleParamChange('lineWaviness', e.target.value)}
          className="slider"
        />

        <label>Интервалы</label>
        <input
          type="range"
          min="0"
          max="100"
          value={handwritingParams.spacing}
          onChange={(e) => handleParamChange('spacing', e.target.value)}
          className="slider"
        />

        <label>Наклон</label>
        <input
          type="range"
          min="0"
          max="90"
          value={handwritingParams.slant}
          onChange={(e) => handleParamChange('slant', e.target.value)}
          className="slider"
        />
      </div>
    </aside>
  );
}

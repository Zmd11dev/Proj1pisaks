import React from 'react';
import { useStore } from '../store/useStore';

export default function Header({ onToggleAI }) {
  const { theme, setTheme } = useStore();

  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };

  return (
    <header className="header">
      <div className="header-left">
        <h1 className="logo">✍️ Handwritten</h1>
      </div>

      <div className="header-center">
        <button className="btn-header">
          <span>📄</span> Новый
        </button>
        <button className="btn-header">
          <span>📂</span> Открыть
        </button>
        <button className="btn-header">
          <span>💾</span> Сохранить
        </button>
      </div>

      <div className="header-right">
        <button className="btn-header" onClick={onToggleAI}>
          <span>🤖</span> AI
        </button>
        <button className="btn-header" onClick={toggleTheme}>
          <span>{theme === 'light' ? '🌙' : '☀️'}</span>
        </button>
        <button className="btn-header btn-export">
          <span>📤</span> Экспорт
        </button>
      </div>
    </header>
  );
}

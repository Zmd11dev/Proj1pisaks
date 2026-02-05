import React from 'react';
import { useStore } from '../store/useStore';

export default function Editor() {
  const { content, setContent } = useStore();

  return (
    <div className="editor">
      <div className="editor-toolbar">
        <button className="btn-toolbar" title="Жирный">
          <strong>B</strong>
        </button>
        <button className="btn-toolbar" title="Курсив">
          <em>I</em>
        </button>
        <button className="btn-toolbar" title="Подчеркнутый">
          <u>U</u>
        </button>
        <div className="toolbar-divider"></div>
        <button className="btn-toolbar" title="Формула">
          ∑
        </button>
        <button className="btn-toolbar" title="Таблица">
          ⊞
        </button>
      </div>

      <textarea
        className="editor-textarea"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Начните вводить текст или используйте AI для генерации..."
      />
    </div>
  );
}

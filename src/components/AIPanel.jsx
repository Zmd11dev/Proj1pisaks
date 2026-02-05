import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { generateAIText } from '../ai/generator';

export default function AIPanel({ onClose }) {
  const [prompt, setPrompt] = useState('');
  const [textType, setTextType] = useState('essay');
  const { setContent, aiGenerating, setAIGenerating } = useStore();

  const handleGenerate = async () => {
    setAIGenerating(true);
    try {
      const generatedText = await generateAIText(prompt, textType);
      setContent(generatedText);
    } catch (error) {
      console.error('AI generation error:', error);
    } finally {
      setAIGenerating(false);
    }
  };

  return (
    <div className="ai-panel">
      <div className="ai-panel-header">
        <h2>🤖 AI Генератор</h2>
        <button onClick={onClose} className="btn-close">✕</button>
      </div>

      <div className="ai-panel-content">
        <div className="form-group">
          <label>Тип текста</label>
          <select 
            value={textType} 
            onChange={(e) => setTextType(e.target.value)}
            className="select"
          >
            <option value="essay">Эссе</option>
            <option value="letter">Письмо</option>
            <option value="notes">Конспект</option>
            <option value="homework">Домашнее задание</option>
            <option value="explanation">Объяснение</option>
          </select>
        </div>

        <div className="form-group">
          <label>Описание / Тема</label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Например: напиши эссе про искусственный интеллект..."
            className="textarea"
            rows={5}
          />
        </div>

        <button 
          onClick={handleGenerate}
          disabled={aiGenerating || !prompt.trim()}
          className="btn-primary"
        >
          {aiGenerating ? '⏳ Генерация...' : '✨ Сгенерировать'}
        </button>

        <div className="ai-tips">
          <p><strong>Совет:</strong> Чем подробнее описание, тем лучше результат</p>
        </div>
      </div>
    </div>
  );
}

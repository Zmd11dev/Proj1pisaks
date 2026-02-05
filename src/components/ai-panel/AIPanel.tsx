/**
 * AIPanel Component
 * 
 * Panel for AI-powered text generation and assistance.
 */

import React, { useState } from 'react';
import { useAppStore } from '@/stores/appStore';
import type { AIGenerationRequest } from '@/types';

import './AIPanel.css';

const AIPanel: React.FC = () => {
  const { generateWithAI, addParagraph, document } = useAppStore();
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'generate' | 'assistant'>('generate');
  const [generationType, setGenerationType] = useState<AIGenerationRequest['type']>('letter');
  const [topic, setTopic] = useState('');
  const [tone, setTone] = useState<AIGenerationRequest['tone']>('neutral');
  const [length, setLength] = useState<AIGenerationRequest['length']>('medium');

  const handleGenerate = async () => {
    if (!document || isLoading) return;

    setIsLoading(true);

    try {
      const request: AIGenerationRequest = {
        type: generationType,
        topic: topic || undefined,
        tone,
        length,
      };

      const text = await generateWithAI(request);
      
      // Add generated text to current page
      const currentPage = document.pages[0];
      addParagraph(currentPage.id, text);
    } catch (error) {
      console.error('AI generation failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const templates: { type: AIGenerationRequest['type']; label: string; icon: string }[] = [
    { type: 'letter', label: 'Letter', icon: '✉️' },
    { type: 'essay', label: 'Essay', icon: '📝' },
    { type: 'notes', label: 'Notes', icon: '📋' },
    { type: 'summary', label: 'Summary', icon: '📄' },
    { type: 'solution', label: 'Solution', icon: '✅' },
    { type: 'explanation', label: 'Explanation', icon: '💡' },
  ];

  return (
    <div className="ai-panel">
      {/* Tabs */}
      <div className="ai-panel__tabs">
        <button
          className={`ai-panel__tab ${activeTab === 'generate' ? 'ai-panel__tab--active' : ''}`}
          onClick={() => setActiveTab('generate')}
        >
          ✨ Generate
        </button>
        <button
          className={`ai-panel__tab ${activeTab === 'assistant' ? 'ai-panel__tab--active' : ''}`}
          onClick={() => setActiveTab('assistant')}
        >
          🤖 Assistant
        </button>
      </div>

      {activeTab === 'generate' && (
        <div className="ai-panel__content">
          {/* Template Selection */}
          <div className="ai-panel__section">
            <label className="ai-panel__label">Content Type</label>
            <div className="ai-panel__templates">
              {templates.map((template) => (
                <button
                  key={template.type}
                  className={`ai-panel__template ${
                    generationType === template.type ? 'ai-panel__template--active' : ''
                  }`}
                  onClick={() => setGenerationType(template.type)}
                >
                  <span className="ai-panel__template-icon">{template.icon}</span>
                  <span className="ai-panel__template-label">{template.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Topic */}
          <div className="ai-panel__section">
            <label className="ai-panel__label">Topic (optional)</label>
            <input
              type="text"
              className="input"
              placeholder="Enter a topic..."
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
            />
          </div>

          {/* Tone */}
          <div className="ai-panel__section">
            <label className="ai-panel__label">Tone</label>
            <select
              className="select"
              value={tone}
              onChange={(e) => setTone(e.target.value as AIGenerationRequest['tone'])}
            >
              <option value="formal">Formal</option>
              <option value="neutral">Neutral</option>
              <option value="casual">Casual</option>
            </select>
          </div>

          {/* Length */}
          <div className="ai-panel__section">
            <label className="ai-panel__label">Length</label>
            <div className="ai-panel__length-options">
              {(['short', 'medium', 'long'] as const).map((option) => (
                <button
                  key={option}
                  className={`ai-panel__length-option ${
                    length === option ? 'ai-panel__length-option--active' : ''
                  }`}
                  onClick={() => setLength(option)}
                >
                  {option.charAt(0).toUpperCase() + option.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Generate Button */}
          <button
            className="btn btn--primary btn--full"
            onClick={handleGenerate}
            disabled={isLoading}
          >
            {isLoading ? 'Generating...' : 'Generate ✨'}
          </button>
        </div>
      )}

      {activeTab === 'assistant' && (
        <div className="ai-panel__content">
          <div className="ai-panel__section">
            <h4 className="ai-panel__section-title">AI Assistant</h4>
            <p className="ai-panel__description">
              Select text in the editor and use AI to continue, rephrase, or expand your content.
            </p>
          </div>

          <div className="ai-panel__assistant-actions">
            <button className="btn btn--secondary btn--full mb-sm">
              ▶️ Continue Writing
            </button>
            <button className="btn btn--secondary btn--full mb-sm">
              🔄 Rephrase
            </button>
            <button className="btn btn--secondary btn--full mb-sm">
              ✏️ Correct Grammar
            </button>
            <button className="btn btn--secondary btn--full mb-sm">
              📈 Expand Content
            </button>
            <button className="btn btn--secondary btn--full">
              📝 Summarize
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AIPanel;

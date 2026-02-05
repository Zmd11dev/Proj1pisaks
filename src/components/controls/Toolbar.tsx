/**
 * Toolbar Component
 * 
 * Main toolbar with document editing tools.
 */

import React, { useState } from 'react';
import { useAppStore } from '@/stores/appStore';

import './Toolbar.css';

const Toolbar: React.FC = () => {
  const { document, addPage, addParagraph, addFormula, addTable, updateParagraph } = useAppStore();
  const [showAddMenu, setShowAddMenu] = useState(false);

  const handleAddParagraph = () => {
    if (!document) return;
    const currentPage = document.pages[0];
    addParagraph(currentPage.id, 'Start typing here...');
    setShowAddMenu(false);
  };

  const handleAddFormula = () => {
    if (!document) return;
    const currentPage = document.pages[0];
    addFormula(currentPage.id, 'E = mc^2', false);
    setShowAddMenu(false);
  };

  const handleAddTable = () => {
    if (!document) return;
    const currentPage = document.pages[0];
    addTable(currentPage.id, 3, 3);
    setShowAddMenu(false);
  };

  return (
    <div className="toolbar">
      <div className="toolbar__section">
        <h3 className="toolbar__title">Document</h3>
        <div className="toolbar__actions">
          <button className="btn btn--secondary btn--full" onClick={addPage}>
            + Add Page
          </button>
        </div>
      </div>

      <div className="toolbar__section">
        <h3 className="toolbar__title">Content</h3>
        <div className="toolbar__actions">
          <div className="toolbar__add-menu">
            <button
              className="btn btn--primary btn--full"
              onClick={() => setShowAddMenu(!showAddMenu)}
            >
              + Add Content
            </button>
            {showAddMenu && (
              <div className="toolbar__add-dropdown">
                <button
                  className="toolbar__add-item"
                  onClick={handleAddParagraph}
                >
                  <span className="toolbar__add-icon">📝</span>
                  Paragraph
                </button>
                <button
                  className="toolbar__add-item"
                  onClick={handleAddFormula}
                >
                  <span className="toolbar__add-icon">∑</span>
                  Formula
                </button>
                <button
                  className="toolbar__add-item"
                  onClick={handleAddTable}
                >
                  <span className="toolbar__add-icon">▦</span>
                  Table
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="toolbar__section">
        <h3 className="toolbar__title">Quick Actions</h3>
        <div className="toolbar__actions toolbar__actions--vertical">
          <button
            className="btn btn--secondary btn--small btn--icon-left"
            onClick={handleAddParagraph}
          >
            <span>📝</span>
            Add Text
          </button>
          <button
            className="btn btn--secondary btn--small btn--icon-left"
            onClick={handleAddFormula}
          >
            <span>∑</span>
            Add Formula
          </button>
          <button
            className="btn btn--secondary btn--small btn--icon-left"
            onClick={handleAddTable}
          >
            <span>▦</span>
            Add Table
          </button>
        </div>
      </div>
    </div>
  );
};

export default Toolbar;

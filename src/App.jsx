import React, { useState } from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import Editor from './components/Editor';
import Canvas from './components/Canvas';
import AIPanel from './components/AIPanel';
import { useStore } from './store/useStore';

function App() {
  const { theme } = useStore();
  const [showAIPanel, setShowAIPanel] = useState(false);

  return (
    <div className={`app ${theme}`}>
      <Header onToggleAI={() => setShowAIPanel(!showAIPanel)} />
      
      <div className="main-layout">
        <Sidebar />
        
        <div className="content-area">
          <Editor />
          <Canvas />
        </div>

        {showAIPanel && (
          <AIPanel onClose={() => setShowAIPanel(false)} />
        )}
      </div>
    </div>
  );
}

export default App;

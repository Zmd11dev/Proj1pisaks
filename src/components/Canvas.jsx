import React, { useEffect, useRef } from 'react';
import { useStore } from '../store/useStore';
import { renderHandwriting } from '../engine/renderer';

export default function Canvas() {
  const canvasRef = useRef(null);
  const { content, handwritingParams, selectedFont } = useStore();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    
    // A4 размер в пикселях (300 DPI)
    canvas.width = 2480;
    canvas.height = 3508;

    // Очистка
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Рендер рукописного текста
    renderHandwriting(ctx, content, handwritingParams, selectedFont);

  }, [content, handwritingParams, selectedFont]);

  return (
    <div className="canvas-container">
      <div className="canvas-wrapper">
        <canvas ref={canvasRef} className="canvas" />
      </div>
    </div>
  );
}

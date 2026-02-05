/**
 * Рендер рукописного текста на canvas
 * Это упрощенная версия для демонстрации архитектуры
 */

export function renderHandwriting(ctx, text, params, fontStyle) {
  if (!text) return;

  const {
    humanness,
    letterVariation,
    lineWaviness,
    spacing,
    slant
  } = params;

  // Базовые параметры
  const fontSize = 24;
  const lineHeight = fontSize * 1.8;
  const marginLeft = 100;
  const marginTop = 150;

  ctx.font = `${fontSize}px cursive`;
  ctx.fillStyle = '#1a1a1a';
  ctx.textBaseline = 'top';

  const lines = text.split('\n');
  
  lines.forEach((line, lineIndex) => {
    let x = marginLeft;
    let y = marginTop + lineIndex * lineHeight;

    // Применяем волнистость строки
    const waveAmplitude = (lineWaviness / 100) * 5;
    
    // Рендер каждого символа
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      
      // Вариативность позиции
      const randomOffsetX = (Math.random() - 0.5) * (letterVariation / 100) * 3;
      const randomOffsetY = (Math.random() - 0.5) * (letterVariation / 100) * 3;
      
      // Волна
      const wave = Math.sin((i / line.length) * Math.PI * 2) * waveAmplitude;
      
      // Наклон
      const slantRad = ((slant - 45) / 45) * 0.3;
      
      ctx.save();
      ctx.translate(x + randomOffsetX, y + randomOffsetY + wave);
      ctx.transform(1, 0, slantRad, 1, 0, 0);
      
      // Рендер символа
      ctx.fillText(char, 0, 0);
      
      ctx.restore();
      
      // Следующая позиция с учётом интервала
      const charWidth = ctx.measureText(char).width;
      const spacingFactor = 0.8 + (spacing / 100) * 0.4;
      x += charWidth * spacingFactor;
    }
  });
}

# 🏗️ АРХИТЕКТУРА ПРОЕКТА

## 📊 Общая структура

```
┌─────────────────────────────────────────┐
│           USER INTERFACE                │
│  (React Components + Zustand State)     │
└─────────────┬───────────────────────────┘
              │
    ┌─────────┼──────────┬────────────┐
    ▼         ▼          ▼            ▼
┌────────┐ ┌─────┐ ┌─────────┐ ┌──────────┐
│   AI   │ │ UI  │ │ Engine  │ │  Export  │
│ Layer  │ │State│ │ (Render)│ │  Layer   │
└────────┘ └─────┘ └─────────┘ └──────────┘
```

---

## 🧩 Слои приложения

### 1️⃣ UI Layer (React)

**Компоненты:**
```
App.jsx                 — Root, композиция всех частей
├── Header.jsx          — Верхняя панель (экспорт, AI, темы)
├── Sidebar.jsx         — Параметры почерка
├── Editor.jsx          — Текстовый редактор
├── Canvas.jsx          — Рендер холста
└── AIPanel.jsx         — Панель AI генерации
```

**Ответственность:**
- Отображение интерфейса
- Обработка пользовательского ввода
- Подписка на изменения state

**НЕ делает:**
- Не содержит логики рендера
- Не содержит AI логики
- Не содержит логики экспорта

---

### 2️⃣ State Layer (Zustand)

**Файл:** `store/useStore.js`

**Хранит:**
```javascript
{
  // Тема
  theme: 'light' | 'dark',
  
  // Контент документа
  content: string,
  
  // Параметры почерка
  handwritingParams: {
    humanness: 0-100,
    letterVariation: 0-100,
    lineWaviness: 0-100,
    spacing: 0-100,
    slant: 0-90,
    pressure: 0-100
  },
  
  // Настройки страницы
  pageSettings: {
    format: 'A4' | 'Letter',
    orientation: 'portrait' | 'landscape',
    margin: number,
    lineHeight: number
  },
  
  // Выбранный шрифт
  selectedFont: string,
  
  // Статус AI
  aiGenerating: boolean
}
```

**Принцип:**
- Единственный источник правды (Single Source of Truth)
- Компоненты подписываются только на нужные части
- Изменения state → автоматический реrender компонентов

---

### 3️⃣ Engine Layer (Canvas Rendering)

**Файл:** `engine/renderer.js`

**Основная функция:**
```javascript
renderHandwriting(ctx, text, params, fontStyle)
```

**Что делает:**
1. Принимает текст и параметры
2. Разбивает на строки и символы
3. Применяет искажения:
   - Вариативность букв
   - Волнистость строк
   - Случайные отклонения
   - Наклон
4. Рисует на canvas

**Производительность:**
- Offscreen canvas для тяжёлых операций (TODO)
- Батчинг символов (TODO)
- Пререндер для статичных частей (TODO)
- Web Workers для длинных документов (TODO)

**Планы расширения:**
```javascript
// Будущая структура
engine/
├── renderer.js         — Главный рендер
├── layout.js           — Компоновка (строки, страницы)
├── fonts.js            — Работа со шрифтами
├── distortions.js      — Искажения и "человечность"
├── math.js             — Рендер формул
├── tables.js           — Рендер таблиц
└── effects.js          — Эффекты (тени, текстуры)
```

---

### 4️⃣ AI Layer

**Файл:** `ai/generator.js`

**Функция:**
```javascript
generateAIText(prompt, textType) → Promise<string>
```

**Типы текста:**
- `essay` — Эссе
- `letter` — Письмо
- `notes` — Конспект
- `homework` — Домашнее задание
- `explanation` — Объяснение

**Текущая реализация:**
- Mock-данные (шаблоны)
- Симуляция задержки сети

**Production реализация:**
```javascript
// Планируется
async function generateAIText(prompt, textType) {
  const response = await fetch('/api/ai/generate', {
    method: 'POST',
    body: JSON.stringify({ prompt, textType })
  });
  return response.json();
}
```

**Backend опции:**
1. OpenAI API (GPT-4)
2. Anthropic Claude
3. Локальная модель (llama.cpp)
4. Open-source API (HuggingFace)

---

### 5️⃣ Export Layer (TODO)

**Планируется:**
```javascript
export/
├── png.js     — Экспорт в PNG
├── pdf.js     — Экспорт в PDF (jsPDF)
├── svg.js     — Экспорт в SVG
└── print.js   — Печать
```

**Функции:**
```javascript
exportToPNG(canvas, options)
exportToPDF(pages, options)
exportToSVG(content, options)
```

---

## 🔄 Data Flow

### Пример: Изменение параметра "Человечность"

```
1. User двигает слайдер
   ↓
2. Sidebar.jsx вызывает setHandwritingParams()
   ↓
3. Zustand обновляет state
   ↓
4. Canvas.jsx получает обновление (useEffect)
   ↓
5. Вызывается renderHandwriting() с новыми параметрами
   ↓
6. Canvas перерисовывается
```

### Пример: AI генерация

```
1. User вводит prompt и нажимает "Сгенерировать"
   ↓
2. AIPanel.jsx вызывает generateAIText()
   ↓
3. AI Layer возвращает сгенерированный текст
   ↓
4. AIPanel.jsx вызывает setContent(text)
   ↓
5. Zustand обновляет content
   ↓
6. Editor.jsx показывает новый текст
   ↓
7. Canvas.jsx рендерит его как рукописный
```

---

## 🎯 Принципы разделения

### ✅ ПРАВИЛЬНО:

```javascript
// UI компонент
function Sidebar() {
  const { params, setParams } = useStore();
  return <input onChange={e => setParams({ value: e.target.value })} />;
}

// Engine
function renderHandwriting(ctx, text, params) {
  // Чистая логика рендера
}
```

### ❌ НЕПРАВИЛЬНО:

```javascript
// Смешивание UI и рендера
function Sidebar() {
  const ctx = useRef();
  return <input onChange={e => {
    // Прямой рендер из UI — плохо!
    ctx.current.fillText(e.target.value, 0, 0);
  }} />;
}
```

---

## 🚀 Расширяемость

### Добавление новой фичи: Таблицы

```
1. UI компонент:
   components/TableEditor.jsx
   
2. State:
   store/useStore.js → добавить tables: []
   
3. Engine:
   engine/tables.js → renderTable()
   
4. Интеграция:
   Canvas.jsx → импорт renderTable()
```

### Добавление нового экспорта: SVG

```
1. Создать модуль:
   export/svg.js
   
2. Функция:
   exportToSVG(content, params)
   
3. UI:
   Header.jsx → кнопка "Export SVG"
```

---

## 📏 Соглашения

### Именование файлов:
- Компоненты: `PascalCase.jsx`
- Утилиты: `camelCase.js`
- Константы: `UPPER_CASE.js`

### Структура компонента:
```javascript
// Импорты
import React from 'react';
import { useStore } from '../store/useStore';

// Компонент
export default function MyComponent() {
  // Hooks
  const { value, setValue } = useStore();
  
  // Handlers
  const handleChange = () => { };
  
  // Render
  return <div />;
}
```

### Комментарии:
```javascript
/**
 * Основная функция рендера
 * @param {CanvasRenderingContext2D} ctx
 * @param {string} text
 * @param {Object} params
 */
function render(ctx, text, params) { }
```

---

## 🔧 Технологический стек

```
┌──────────────────────────────────┐
│          Production              │
├──────────────────────────────────┤
│  Frontend:                       │
│  • React 18                      │
│  • Vite (build tool)             │
│  • Zustand (state)               │
│                                  │
│  Canvas:                         │
│  • Native Canvas API             │
│  • (opentype.js — планируется)   │
│                                  │
│  Export:                         │
│  • jsPDF (планируется)           │
│  • canvas-to-blob (планируется)  │
│                                  │
│  AI:                             │
│  • OpenAI API (планируется)      │
└──────────────────────────────────┘
```

---

## 📊 Метрики производительности (цели)

```
Пререндер текста (1000 символов):  < 100ms
Изменение параметра:                < 16ms (60 FPS)
AI генерация:                       < 3s
Экспорт PNG:                        < 500ms
Экспорт PDF (10 страниц):           < 2s
```

---

## 🧪 Тестирование (TODO)

```
tests/
├── unit/
│   ├── renderer.test.js
│   ├── ai.test.js
│   └── export.test.js
├── integration/
│   └── workflow.test.js
└── e2e/
    └── app.test.js
```

---

Архитектура спроектирована для:
✅ Масштабирования  
✅ Расширения  
✅ Производительности  
✅ Поддерживаемости  
✅ Тестируемости  

# 📚 Developer Documentation

## 🏗️ Architecture Overview

The Handwritten Text Generator is built with a clear separation of concerns:

```
┌─────────────────────────────────────────────────────────────┐
│                        React UI Layer                    │
│  ┌──────────┐  ┌──────────┐  ┌──────────────────┐  │
│  │ Editor   │  │ Panels   │  │  Modals         │  │
│  └────┬─────┘  └────┬─────┘  └────────┬─────────┘  │
│       │              │                    │              │
└───────┼──────────────┼────────────────────┼──────────────┘
        │              │                    │
        └──────────────┼────────────────────┘
                       │
              ┌────────▼────────────┐
              │  Zustand Store     │
              └────────┬───────────┘
                       │
        ┌──────────────┼──────────────┐
        │              │              │
   ┌────▼────┐  ┌──▼──────┐  ┌─▼────────┐
   │  AI     │  │   Doc   │  │ Export   │
   │ Service │  │ Manager │  │ Service  │
   └─────────┘  └─────────┘  └────┬─────┘
                                    │
                               ┌────▼─────┐
                               │ Renderer  │
                               └──────────┘
```

## 📁 Core Modules

### 1. Document Manager (`src/core/document/`)

**Purpose:** Manage document structure and CRUD operations

**Key Methods:**
- `createDocument(title)` - Create new document
- `addPage(afterPageId)` - Add new page
- `addParagraph(pageId, text)` - Add paragraph
- `addMathFormula(pageId, latex)` - Add formula
- `addTable(pageId, rows, cols)` - Add table
- `updateContentBlock(pageId, blockId, updates)` - Update block
- `deleteContentBlock(pageId, blockId)` - Delete block

**Data Model:**
```typescript
interface Document {
  id: string;
  title: string;
  pages: Page[];
  defaultPageFormat: PageFormat;
  createdAt: Date;
  updatedAt: Date;
}

interface Page {
  id: string;
  pageNumber: number;
  content: ContentBlock[]; // Paragraph | MathFormula | Table
  format: PageFormat;
}
```

### 2. Handwriting Engine (`src/core/handwriting/`)

**Purpose:** Apply human-like transformations to text

**Key Methods:**
- `processText(text)` - Process text into characters with transformations
- `processParagraph(text, maxWidth)` - Break text into lines
- `updateConfig(config)` - Update handwriting settings

**Transformations Applied:**
- Baseline offset (wavy lines)
- Character rotation (slant)
- Height variation (scale)
- Position offset (x/y jitter)
- Opacity variation (ink consistency)

### 3. Math Engine (`src/core/math/`)

**Purpose:** Render LaTeX formulas in handwritten style

**Key Methods:**
- `render(latex, displayMode)` - Render formula to HTML
- `renderToCanvas(latex, ctx, x, y, displayMode)` - Render to canvas
- `validate(latex)` - Validate LaTeX syntax

**Supported Elements:**
- Fractions (`\frac{a}{b}`)
- Roots (`\sqrt{x}`)
- Powers (`x^n`)
- Subscripts (`x_n`)
- Summations (`\sum`)
- Integrals (`\int`)
- Greek letters (`\alpha`, `\beta`, etc.)

### 4. AI Service (`src/core/ai/`)

**Purpose:** Generate and transform text content

**Key Methods:**
- `generateText(request)` - Generate new text
- `rewriteText(request)` - Rewrite existing text
- `assistantAction(request)` - AI assistant actions

**AI Provider Interface:**
```typescript
interface AIProvider {
  generateText(request: AIGenerationRequest): Promise<AIGenerationResponse>;
  rewriteText(request: AIRewriteRequest): Promise<AIGenerationResponse>;
  assistantAction(request: AIAssistantRequest): Promise<string>;
  isAvailable(): boolean;
}
```

### 5. Export Service (`src/core/export/`)

**Purpose:** Export documents to various formats

**Key Methods:**
- `exportDocument(document, options)` - Export to specified format
- `downloadBlob(blob, filename)` - Download file
- `getExportFilename(document, format)` - Generate filename
- `exportPagesSeparately(document, options)` - Export each page separately

**Supported Formats:**
- PNG (high DPI, single/multi-page)
- PDF (multi-page, A4)
- SVG (vector, layered)

### 6. Canvas Renderer (`src/renderers/canvas/`)

**Purpose:** High-performance canvas rendering

**Key Methods:**
- `renderDocument(document)` - Render entire document
- `renderPage(ctx, page, pageIndex)` - Render single page
- `exportAsImage(format, quality)` - Export canvas as image
- `clearCache()` - Clear render cache

**Performance Optimizations:**
- Offscreen canvas rendering
- Batch processing (configurable batch size)
- Character-level caching
- Efficient transforms (minimize save/restore)

## 🗄️ State Management (Zustand)

**Store Location:** `src/stores/appStore.ts`

**State Structure:**
```typescript
interface AppState {
  document: Document | null;
  handwritingConfig: HandwritingConfig;
  selectedPages: Set<string>;
  isRendering: boolean;
  exportProgress: number | null;
  theme: 'light' | 'dark';
}
```

**Actions:**
- `createDocument(title)` - Create new document
- `updateDocumentTitle(title)` - Update title
- `addPage(afterPageId)` - Add page
- `deletePage(pageId)` - Delete page
- `addParagraph(pageId, text)` - Add paragraph
- `addFormula(pageId, latex, displayMode)` - Add formula
- `addTable(pageId, rows, cols)` - Add table
- `updateParagraph(pageId, paragraphId, updates)` - Update paragraph
- `deleteContentBlock(pageId, blockId)` - Delete content
- `setPerfectionLevel(level)` - Set perfection level
- `updateHandwritingConfig(config)` - Update config
- `toggleTheme()` - Toggle light/dark theme
- `generateWithAI(request)` - Generate AI content

## 🎨 Component Structure

### Editor Component (`src/components/editor/`)

**Props:**
```typescript
interface EditorProps {
  document: Document;
  canvasRef: React.RefObject<HTMLCanvasElement>;
}
```

**Features:**
- Canvas rendering
- Zoom controls
- Page navigation
- Title editing
- Document stats
- Print support

### Panels

**HandwritingPanel** (`src/components/controls/HandwritingPanel.tsx`)
- Perfection level slider
- Font family selector
- Font size slider
- Advanced variability settings

**AIPanel** (`src/components/ai-panel/AIPanel.tsx`)
- Generate tab (content type, topic, tone, length)
- Assistant tab (continue, rephrase, correct, etc.)

**Toolbar** (`src/components/controls/Toolbar.tsx`)
- Add page button
- Add content dropdown (paragraph, formula, table)
- Quick action buttons

**ExportModal** (`src/components/export/ExportModal.tsx`)
- Format selection (PNG, PDF, SVG)
- DPI setting (72-300)
- Quality slider (PNG only)
- Progress indicator

## 🔧 Adding New Features

### Adding a New Export Format

1. Add format to `ExportFormat` type in `src/types/index.ts`:
```typescript
export type ExportFormat = 'png' | 'pdf' | 'svg' | 'webp';
```

2. Add export method to `ExportService`:
```typescript
private async exportToWebP(document: Document, options: ExportOptions): Promise<Blob> {
  // Implementation
}
```

3. Add format to export switch:
```typescript
case 'webp':
  return this.exportToWebP(document, options);
```

4. Add format option to `ExportModal` component.

### Adding a New AI Provider

1. Implement `AIProvider` interface:
```typescript
class OpenAIProvider implements AIProvider {
  async generateText(request: AIGenerationRequest): Promise<AIGenerationResponse> {
    // Call OpenAI API
  }
  // ... other methods
}
```

2. Register provider in `AIService`:
```typescript
const provider = new OpenAIProvider(process.env.OPENAI_API_KEY);
const aiService = new AIService(provider);
```

### Adding New Content Types

1. Add type to `ContentBlock` union:
```typescript
export type ContentBlock = Paragraph | MathFormula | Table | Image;
```

2. Add interface for new type:
```typescript
export interface Image {
  id: string;
  src: string;
  alt: string;
  width: number;
  height: number;
}
```

3. Add method to `DocumentManager`:
```typescript
addImage(pageId: string, image: Image): Image {
  // Implementation
}
```

4. Add rendering logic to `CanvasRenderer`:
```typescript
private async renderImage(
  ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
  image: Image,
  x: number,
  y: number
): Promise<number> {
  // Implementation
}
```

5. Add UI components for the new type.

## 🚀 Performance Optimization

### Rendering Optimizations

1. **Offscreen Canvas:**
   - Renders in background without blocking UI
   - Configurable with `useOffscreenCanvas` option

2. **Batch Processing:**
   - Processes content in batches
   - Configurable batch size (`batchSize` option)
   - Yields to UI between batches

3. **Caching:**
   - Character-level caching
   - Page-level caching
   - Configurable with `enableCaching` option

4. **Efficient Transforms:**
   - Minimizes `save()`/`restore()` calls
   - Batches transforms where possible
   - Uses fast render methods

### State Management Optimizations

1. **Selective Subscriptions:**
   - Components subscribe only to needed state
   - Uses Zustand selectors for fine-grained updates

2. **Debouncing:**
   - Render updates are debounced
   - Prevents excessive re-renders

3. **Memoization:**
   - React `useMemo` for expensive computations
   - `useCallback` for event handlers

## 🧪 Testing

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm test:watch

# Run coverage
npm test:coverage
```

### Writing Tests

```typescript
import { describe, it, expect } from 'vitest';
import { HandwritingEngine } from '@/core/handwriting/HandwritingEngine';

describe('HandwritingEngine', () => {
  it('should process text with transformations', () => {
    const engine = new HandwritingEngine(defaultConfig);
    const result = engine.processText('Hello');
    
    expect(result).toHaveLength(5);
    expect(result[0].char).toBe('H');
  });
});
```

## 🐛 Debugging

### Debug Mode

Enable debug mode in `.env`:
```env
VITE_DEBUG=true
```

### Logging

The app uses console logging for debugging:
- `console.log()` - General info
- `console.warn()` - Warnings
- `console.error()` - Errors

### Performance Profiling

Use browser DevTools:
1. Open Performance tab
2. Start recording
3. Interact with app
4. Stop recording
5. Analyze performance

## 📝 Coding Standards

### TypeScript

- Use strict mode
- Define types for all functions
- Use interfaces for objects
- Avoid `any` type
- Use type guards for type narrowing

### React

- Use functional components
- Use hooks for state/effects
- Avoid class components
- Use TypeScript for props
- Follow naming conventions

### CSS

- Use CSS variables for theming
- Follow BEM naming convention
- Use flexbox/grid for layout
- Keep styles specific
- Avoid deep nesting

### Git Conventional Commits

```
<type>(<scope>): <subject>

<body>

<footer>
```

**Types:**
- `feat` - New feature
- `fix` - Bug fix
- `docs` - Documentation
- `style` - Code style (formatting)
- `refactor` - Code refactoring
- `test` - Adding tests
- `chore` - Build process or auxiliary tool changes

**Examples:**
```
feat(ai): add GPT-4 provider
fix(export): resolve PDF multi-page issue
docs(readme): update installation instructions
```

## 📚 Additional Resources

- [React Documentation](https://react.dev/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Zustand Docs](https://github.com/pmndrs/zustand)
- [Canvas API](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API)
- [KaTeX Docs](https://katex.org/docs/)
- [Vite Guide](https://vitejs.dev/guide/)

## 🤝 Contributing Guidelines

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Ensure code style compliance
6. Commit with conventional commits
7. Push to your fork
8. Create a pull request

### Pull Request Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
- [ ] Unit tests added/updated
- [ ] Integration tests added/updated
- [ ] Manual testing completed

## Checklist
- [ ] Code follows project style guidelines
- [ ] Self-review of code completed
- [ ] Comments added for complex logic
- [ ] Documentation updated
- [ ] No new warnings generated
```

---

**Happy Coding! 🚀**

# Advanced Handwritten Text Generator

A SaaS-ready web application for generating handwritten text with AI support, similar to handtextai.com but with broader functionality.

## Features

### Core Functionality
- **Handwritten Text Generation** with customizable "humanity" settings
- **AI-Powered Content Generation** (letters, essays, notes, solutions, explanations)
- **Mathematical Formula Support** with LaTeX syntax
- **Word-like Editor** with paragraphs, tables, and page formatting
- **Multi-language Support** (Latin, Cyrillic, Unicode)
- **High-Performance Rendering** with offscreen canvas
- **Export Options** (PNG, PDF, SVG)

### Architecture Highlights
- **Layered Architecture** - AI, UI, and rendering are completely separated
- **Modular Design** - Each component is independently replaceable
- **High Performance** - Offscreen rendering, batching, caching
- **Type-Safe** - Full TypeScript implementation
- **State Management** - Zustand for efficient state management
- **SaaS-Ready** - Designed for scalability and extension

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Project Structure

```
/src
  /components          # React components
    /editor           # Document editor
    /controls         # Toolbar and panels
    /ai-panel         # AI assistant
    /export           # Export modal
  /core               # Core business logic
    /document         # Document manager
    /handwriting      # Handwriting engine
    /ai               # AI service
    /math             # Math engine
    /export           # Export service
  /renderers          # Rendering engines
    /canvas           # Canvas renderer
  /stores             # Zustand stores
  /types              # TypeScript types
  /utils              # Utilities
```

## Usage

### Creating a Document

```typescript
import { useAppStore } from '@/stores/appStore';

function MyComponent() {
  const { createDocument, addParagraph } = useAppStore();
  
  const handleCreate = () => {
    createDocument('My Document');
    addParagraph(pageId, 'Hello, world!');
  };
}
```

### Generating with AI

```typescript
const { generateWithAI, addParagraph } = useAppStore();

const generateEssay = async () => {
  const text = await generateWithAI({
    type: 'essay',
    topic: 'Artificial Intelligence',
    tone: 'formal',
    length: 'long'
  });
  
  addParagraph(pageId, text);
};
```

### Exporting

```typescript
import { ExportService } from '@/core/export/ExportService';

const exportService = new ExportService(renderer);
const blob = await exportService.exportDocument(document, {
  format: 'pdf',
  dpi: 192,
  quality: 1.0
});
```

## Handwriting Configuration

Adjust the "humanity" of generated text with these parameters:

- **Perfection Level** (0-100): Overall neatness
- **Character Variability**: How much each character varies
- **Micro Errors**: Random small mistakes
- **Height Variation**: Character height differences
- **Spacing Irregularity**: Inconsistent spacing
- **Baseline Waviness**: Wavy lines
- **Slant Variability**: Inconsistent letter slant

## AI Integration

The application uses a mock AI provider for development. To integrate with real AI services:

```typescript
import { AIService, AIProvider } from '@/core/ai/AIService';

class OpenAIProvider implements AIProvider {
  async generateText(request: AIGenerationRequest) {
    // Call OpenAI API
  }
  
  // ... implement other methods
}

const aiService = new AIService(new OpenAIProvider());
```

## Performance

### Optimizations
- **Offscreen Canvas Rendering**: Non-blocking UI
- **Batching**: Process content in batches
- **Caching**: Cache rendered content
- **Lazy Loading**: Load content on demand

### Metrics
- Initial render: < 100ms
- Page render: < 200ms
- Export (A4 PDF): < 2s

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Development

### Adding New Features

1. **Types**: Add types in `src/types/index.ts`
2. **Core Logic**: Add in appropriate `src/core/` module
3. **UI Components**: Add in `src/components/`
4. **Store**: Update `src/stores/appStore.ts`
5. **Export**: Add export logic in `src/core/export/`

### Code Style

```bash
npm run lint
```

## License

MIT

## Credits

Built with:
- React 18
- TypeScript
- Zustand
- KaTeX
- jsPDF
- Canvas API
- OffscreenCanvas API

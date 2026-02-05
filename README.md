# ✍️ Handwritten Text Generator

> Advanced AI-powered handwritten text generator SaaS-ready application
> 
> Generate handwritten-style documents with AI, full customization, and export to PNG/PDF/SVG.

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)

## 🚀 Features

### Core Features
- **🎨 Handwriting Generation** - Generate realistic handwritten text with customizable "humanity" settings
- **🤖 AI-Powered Content** - Generate letters, essays, notes, and more with AI assistance
- **➗ Math & Formulas** - Support for LaTeX formulas rendered in handwritten style
- **📊 Tables** - Word-like tables with handwritten text inside
- **📄 Multi-page Documents** - Create multi-page documents with page navigation
- **📤 Export Options** - Export to PNG (high DPI), PDF (multi-page), or SVG (vector)

### Handwriting Customization
- **Perfection Level** - 0-100% scale from very human to perfect machine
- **Character Variability** - How much each character can vary
- **Micro Errors** - Random small mistakes (crossed t's, etc.)
- **Height Variation** - Random character height differences
- **Spacing Irregularity** - Non-uniform character spacing
- **Baseline Waviness** - Wavy text lines
- **Slant Variability** - Random letter rotation

### Editor Features
- **📝 Word-like Editor** - Add paragraphs, formulas, tables
- **🔍 Zoom Controls** - Zoom in/out with keyboard shortcuts
- **📄 Page Navigation** - Easy navigation between pages
- **📊 Real-time Stats** - Word count, character count, paragraph count
- **🖨️ Print Support** - Print documents directly from browser

### UI/UX
- **🌓 Light/Dark Theme** - Toggle between themes
- **⚡ Fast Rendering** - Offscreen canvas with batching
- **📱 Responsive Design** - Works on desktop and mobile
- **🎯 Intuitive Controls** - Clean, modern interface

## 🛠️ Tech Stack

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **Zustand** - State management
- **Canvas API** - High-performance rendering
- **KaTeX** - Math formula rendering
- **jsPDF** - PDF generation
- **Tailwind-ready** - Architecture supports CSS customization

## 📦 Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/handwritten-text-generator.git
cd handwritten-text-generator

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## 🎯 Quick Start

1. **Open the app** at `http://localhost:5173/`
2. **Add content** using the toolbar on the left:
   - Click "+ Add Paragraph" for text
   - Click "+ Add Formula" for math equations
   - Click "+ Add Table" for tables
3. **Customize handwriting** using the "Handwriting Style" panel
4. **Generate AI content** using the AI panel on the right
5. **Export** your document by clicking "Export" button

## 🎨 Customization

### Handwriting Settings

Adjust the following parameters in the "Handwriting Style" panel:

| Setting | Description | Range |
|----------|-------------|--------|
| Perfection Level | Overall neatness (0% = messy, 100% = perfect) | 0-100 |
| Character Variability | How much each character differs | 0-100 |
| Micro Errors | Random small mistakes | 0-100 |
| Height Variation | Character height differences | 0-100 |
| Spacing Irregularity | Random character spacing | 0-100 |
| Baseline Waviness | Wavy line effect | 0-100 |
| Slant Variability | Random letter rotation | 0-100 |
| Font Size | Base font size | 10-32px |

### AI Generation

Use the AI panel to generate content:

- **Letter** - Formal/casual letters
- **Essay** - Structured essays
- **Notes** - Study notes format
- **Summary** - Document summaries
- **Solution** - Step-by-step solutions
- **Explanation** - Detailed explanations

**Tone Options:**
- Formal - Professional and formal language
- Neutral - Balanced tone
- Casual - Conversational language

**Length Options:**
- Short - ~200 words
- Medium - ~500 words
- Long - ~1000 words

## 📤 Export Formats

### PNG
- High DPI support (72-300 DPI)
- Single or multi-page (vertically stacked)
- Lossless quality option

### PDF
- Multi-page document
- A4 format
- Printable quality
- Text selectable (not image-based)

### SVG
- Vector format
- Fully scalable
- Layered structure
- Editable in vector editors

## 🏗️ Architecture

```
src/
├── components/       # React UI components
│   ├── ai-panel/      # AI generation panel
│   ├── controls/       # Toolbar and settings
│   ├── editor/        # Main editor canvas
│   └── export/        # Export modal
├── core/            # Core business logic
│   ├── ai/           # AI service
│   ├── document/      # Document manager
│   ├── export/        # Export service
│   ├── handwriting/   # Handwriting engine
│   └── math/         # Math formula engine
├── renderers/      # Canvas renderers
│   └── canvas/       # Canvas renderer
├── stores/          # Zustand state management
│   └── appStore.ts   # Main app store
└── types/           # TypeScript type definitions
```

### Key Architectural Principles

1. **Separation of Concerns** - AI, UI, and rendering are completely separate
2. **Performance First** - Offscreen canvas, batching, caching
3. **Extensibility** - Easy to add new features and exporters
4. **Type Safety** - Full TypeScript coverage
5. **State Management** - Centralized Zustand store

## 🔧 Development

### Project Structure

The project follows a modular architecture:

- **Components** - Reusable React components
- **Core** - Business logic (AI, rendering, export)
- **Stores** - State management with Zustand
- **Types** - Shared TypeScript types

### Adding New Features

1. **New Component** - Add to `src/components/`
2. **New Logic** - Add to `src/core/`
3. **New Export Format** - Add to `src/core/export/ExportService.ts`
4. **New AI Provider** - Implement `AIProvider` interface

### Code Style

- Use functional components with hooks
- Follow React best practices
- Write TypeScript types for all functions
- Use meaningful variable names
- Add comments for complex logic

## 📝 Roadmap

### v1.1.0
- [ ] Real-time collaborative editing
- [ ] More handwriting fonts
- [ ] Custom font upload
- [ ] Template library

### v1.2.0
- [ ] Google Docs integration
- [ ] Microsoft Word integration
- [ ] Cloud save
- [ ] Version history

### v2.0.0
- [ ] Mobile app (React Native)
- [ ] Desktop app (Electron)
- [ ] Offline mode
- [ ] Advanced AI (GPT-4, Claude, etc.)

## 🤝 Contributing

Contributions are welcome! Please follow these guidelines:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

### Coding Standards

- Follow existing code style
- Write meaningful commit messages
- Add comments for complex logic
- Test your changes thoroughly

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- **KaTeX** - Math formula rendering
- **jsPDF** - PDF generation
- **Vite** - Build tool
- **React** - UI framework

## 📞 Support

For questions, issues, or feature requests:
- Open an issue on GitHub
- Email: support@example.com
- Discord: [Join our server]

## 🌟 Star Us

If you find this project helpful, please give it a star on GitHub!

---

Made with ❤️ by the Handwritten Text Generator team

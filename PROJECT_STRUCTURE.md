# Project Structure

```
hair-app-v2/
│
├── 📄 index.html                  # HTML entry point
├── 📦 package.json                # Dependencies and scripts
├── ⚙️  vite.config.js             # Vite build configuration
├── 🎨 tailwind.config.js          # Tailwind CSS configuration
├── 🔧 postcss.config.js           # PostCSS configuration
├── 📋 .eslintrc.cjs               # ESLint configuration
├── 🚫 .gitignore                  # Git ignore rules
│
├── 📖 README.md                   # Full documentation
├── 🚀 QUICKSTART.md               # Quick start guide
├── 📝 IMPLEMENTATION_NOTES.md     # Technical details
├── 🎭 MASK_EXPORT.md              # Binary mask export guide
├── 👁️ VISUAL_GUIDE.md             # Visual examples of annotation vs mask
├── 🔧 OPACITY_FIX.md              # Opacity buildup solution explanation
├── 📋 CHANGELOG.md                # Version history and changes
└── 📁 PROJECT_STRUCTURE.md        # This file
│
└── src/
    ├── 🎯 main.jsx                # React entry point
    ├── 💅 index.css               # Global styles (Tailwind imports)
    ├── 🏠 App.jsx                 # Main app component (UI + controls)
    │
    └── components/
        └── 🖼️  DrawingCanvas.jsx   # Canvas drawing logic
```

## File Descriptions

### Configuration Files

- **package.json**: Project metadata, dependencies (React, Vite, Tailwind), npm scripts
- **vite.config.js**: Vite development server and build settings
- **tailwind.config.js**: Tailwind CSS configuration (content paths, theme)
- **postcss.config.js**: PostCSS plugins (Tailwind + Autoprefixer)
- **.eslintrc.cjs**: Linting rules for React code
- **.gitignore**: Excludes node_modules, dist, and editor files

### Source Files

- **index.html**: Root HTML template with React mounting point
- **main.jsx**: React initialization and App component mount
- **index.css**: Global styles with Tailwind directives
- **App.jsx**: Main application component containing:
  - State management (image, brush settings)
  - UI controls (upload, sliders, buttons)
  - Layout and styling
  
- **DrawingCanvas.jsx**: Canvas drawing component with:
  - Dual canvas system (image + drawing)
  - Pointer event handlers
  - Stroke management and rendering
  - Export functionality

### Documentation

- **README.md**: Comprehensive guide with features, usage, API docs
- **QUICKSTART.md**: Fast-track guide to get started in 2 minutes
- **IMPLEMENTATION_NOTES.md**: Technical architecture and requirements checklist
- **MASK_EXPORT.md**: Complete guide to binary mask export feature with Python examples
- **VISUAL_GUIDE.md**: Visual examples showing annotation view vs exported mask
- **OPACITY_FIX.md**: Explanation of the opacity buildup fix using lighten composite mode
- **CHANGELOG.md**: Version history and all changes made to the project
- **PROJECT_STRUCTURE.md**: This file - project organization overview

## Data Flow

```
User Action (Upload/Draw/Control)
        ↓
    App.jsx (State Update)
        ↓
    DrawingCanvas.jsx (Props)
        ↓
    Canvas Rendering (requestAnimationFrame)
        ↓
    Visual Output (Browser)
```

## Build Output

When you run `npm run build`, Vite creates:

```
dist/
├── index.html          # Optimized HTML
├── assets/
│   ├── index-[hash].js  # Bundled + minified JavaScript
│   └── index-[hash].css # Bundled + minified CSS
```

## Key Design Decisions

1. **Two Canvas Approach**: Separates static image from dynamic drawing layer
2. **Pointer Events**: Unified API for mouse + touch input
3. **requestAnimationFrame**: Ensures smooth 60 FPS drawing
4. **Stroke Objects**: Immutable stroke data for predictable rendering
5. **forwardRef + useImperativeHandle**: Parent component controls child methods
6. **Tailwind Utility Classes**: Rapid UI development with consistent design

## Component Props

### DrawingCanvas

```javascript
{
  image: HTMLImageElement,      // Uploaded image object
  brushSize: Number,            // Brush width in pixels
  brushColor: String,           // Hex color code
  brushOpacity: Number          // 0.1 to 1.0
}
```

### Exposed Methods (via ref)

```javascript
canvasRef.current.undo()      // Remove last stroke
canvasRef.current.clear()     // Remove all strokes
canvasRef.current.download()  // Export merged image
```

## State Management

```javascript
// App.jsx - Global State
├── image (Image object or null)
├── brushSize (5-100)
├── brushColor (hex string)
└── brushOpacity (0.1-1.0)

// DrawingCanvas.jsx - Local State
├── isDrawing (boolean)
├── strokes (array of stroke objects)
├── currentStroke (object or null)
└── dimensions ({ width, height })
```

---

🎨 **Ready to start drawing!** Run `npm install && npm run dev`


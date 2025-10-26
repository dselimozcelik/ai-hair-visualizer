# Scalp Annotation Tool

A modern, responsive web application for annotating scalp/face photos with real-time brush drawing. Built with React, Vite, and Tailwind CSS.

**Perfect for creating ML training datasets** - exports binary segmentation masks (white = painted areas, black = unpainted areas).

## Features

- 📤 **Image Upload**: Support for JPEG and PNG formats
- 🎨 **Real-time Drawing**: Smooth, responsive brush tool with no perceptible delay
- 🖌️ **Customizable Brush**: Adjustable size, color, and opacity
- 🔒 **No Opacity Buildup**: Drawing over the same area multiple times doesn't increase opacity - colors stay consistent
- ↩️ **Undo/Clear**: Remove last stroke or clear all annotations
- 🎭 **Binary Mask Export**: Download segmentation mask (white = painted areas, black = unpainted areas)
- 📱 **Touch Support**: Works seamlessly on desktop and mobile devices
- 🖥️ **High-DPI**: Handles high-resolution images with proper devicePixelRatio scaling
- ⚡ **Performance**: Uses requestAnimationFrame for efficient rendering

## Quick Start

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

The app will start at `http://localhost:5173` (or another available port).

### Build for Production

```bash
npm run build
```

The optimized build will be in the `dist` folder.

### Preview Production Build

```bash
npm run preview
```

## How to Use

1. **Upload an Image**: Click "Upload Image" and select a JPEG or PNG file
2. **Adjust Brush Settings**: 
   - Use the slider to change brush size (5-100px)
   - Click the color picker to change brush color
   - Adjust opacity slider (10-100%)
3. **Draw**: Click and drag (or touch and drag on mobile) to draw on the image
4. **Undo**: Click "Undo" to remove the last stroke
5. **Clear**: Click "Clear" to remove all strokes
6. **Download Mask**: Click "Download Mask" to save a binary mask image
   - White pixels = areas you painted
   - Black pixels = unpainted areas
   - Perfect for machine learning segmentation tasks

## Stroke Data Structure

Each brush stroke is stored as an object with the following structure:

```javascript
{
  id: Number,              // Unique identifier for the stroke
  color: String,           // RGBA color string, e.g., "rgba(0, 200, 0, 0.35)"
  width: Number,           // Brush size in pixels
  opacity: Number,         // Stroke opacity (typically 1, as opacity is baked into color)
  points: Array,           // Array of {x, y} coordinate objects
  compositeOperation: String  // Canvas composite operation (default: "lighten")
}
```

### Example Stroke

```javascript
{
  id: 0,
  color: "rgba(0, 200, 0, 0.35)",
  width: 20,
  opacity: 1,
  points: [
    { x: 150, y: 200 },
    { x: 152, y: 202 },
    { x: 155, y: 205 },
    // ... more points
  ],
  compositeOperation: "lighten"
}
```

### Stroke Storage

- **In-Memory**: Strokes are stored in React state during the session
- **Points Collection**: Points are captured during drawing and batched using `requestAnimationFrame` for optimal performance
- **Rendering**: All strokes are redrawn when changes occur (undo, clear) or when the canvas updates

## Changing Default Settings

To modify default brush settings, edit the initial state values in `src/App.jsx`:

```javascript
const [brushSize, setBrushSize] = useState(20);        // Default: 20px
const [brushColor, setBrushColor] = useState('#00c800'); // Default: Green
const [brushOpacity, setBrushOpacity] = useState(0.35);  // Default: 35%
```

### Common Color Presets

```javascript
// Green (default)
setBrushColor('#00c800')

// Red
setBrushColor('#ff0000')

// Blue
setBrushColor('#0000ff')

// Yellow
setBrushColor('#ffff00')

// Orange
setBrushColor('#ff8800')
```

## Technical Implementation

### Canvas Architecture

The app uses two stacked canvases:
1. **Image Canvas**: Static layer showing the uploaded image
2. **Drawing Canvas**: Transparent overlay for brush strokes

Both canvases are perfectly aligned using absolute positioning and maintain the same dimensions accounting for devicePixelRatio.

### Drawing Algorithm

1. **Point Capture**: Pointer events (mouse/touch) capture x,y coordinates
2. **Batching**: Points are buffered and processed via `requestAnimationFrame`
3. **Smoothing**: Quadratic Bézier curves connect points for smooth rendering
4. **Rendering**: Canvas API draws strokes with `lineCap="round"` and `lineJoin="round"`
5. **Opacity Control**: Uses `globalCompositeOperation = 'lighten'` to prevent opacity buildup when drawing over the same area

### Performance Optimizations

- Uses `requestAnimationFrame` to batch drawing updates
- Implements devicePixelRatio scaling for crisp high-DPI rendering
- Efficient stroke storage with minimal re-renders
- Pointer events API for unified mouse/touch handling
- `lighten` composite operation prevents opacity accumulation without performance cost

### Export Functionality (Binary Mask)

The download feature creates a binary segmentation mask:
1. Creates a temporary canvas at full resolution
2. Fills background with black (unpainted areas)
3. Draws all strokes in white (painted areas)
4. Exports as PNG mask image
5. Triggers browser download with timestamped filename (`mask-[timestamp].png`)

This mask can be used for:
- Machine learning training data
- Image segmentation tasks
- Region-of-interest analysis
- Medical image annotation

## Browser Compatibility

- Chrome/Edge: Full support
- Firefox: Full support
- Safari: Full support (desktop and iOS)
- Mobile browsers: Touch events fully supported

## Project Structure

```
hair-app-v2/
├── src/
│   ├── components/
│   │   └── DrawingCanvas.jsx   # Canvas component with drawing logic
│   ├── App.jsx                 # Main app with UI controls
│   ├── main.jsx                # React entry point
│   └── index.css               # Tailwind CSS imports
├── index.html                  # HTML template
├── package.json                # Dependencies
├── vite.config.js              # Vite configuration
├── tailwind.config.js          # Tailwind configuration
└── postcss.config.js           # PostCSS configuration
```

## Dependencies

- **React 18**: UI library
- **Vite**: Build tool and dev server
- **Tailwind CSS**: Utility-first CSS framework
- **PostCSS**: CSS processing
- **Autoprefixer**: CSS vendor prefixing

## License

MIT

## Support

For issues or questions, please open an issue on the project repository.


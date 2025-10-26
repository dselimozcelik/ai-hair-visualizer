# Quick Start Guide

## Installation & Running

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

Open your browser to the URL shown (typically `http://localhost:5173`)

## First Steps

1. Click **"Upload Image"** and select a photo (JPEG or PNG)
2. Adjust the **brush size** and **color** using the controls
3. Click and drag on the image to paint the areas you want to mark
4. Use **"Undo"** to remove the last stroke
5. Click **"Download Mask"** to save a binary mask
   - White = painted areas
   - Black = unpainted areas

## Quick Settings

### Change Default Brush Color

Edit `src/App.jsx` line 8:
```javascript
const [brushColor, setBrushColor] = useState('#00c800'); // Change this hex value
```

### Change Default Brush Size

Edit `src/App.jsx` line 7:
```javascript
const [brushSize, setBrushSize] = useState(20); // Change this number
```

### Change Default Opacity

Edit `src/App.jsx` line 9:
```javascript
const [brushOpacity, setBrushOpacity] = useState(0.35); // Change (0.1 to 1.0)
```

## Production Build

```bash
npm run build
npm run preview
```

That's it! 🎨


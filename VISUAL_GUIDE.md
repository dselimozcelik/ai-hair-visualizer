# Visual Guide: Annotation to Mask Export

This guide shows you exactly what happens when you annotate an image and export the mask.

## The Complete Workflow

### Step 1: Upload Your Image
```
┌─────────────────────────────────┐
│                                 │
│    [Upload your scalp photo]    │
│                                 │
│    JPEG or PNG format           │
│    Any resolution supported     │
│                                 │
└─────────────────────────────────┘
```

### Step 2: Adjust Brush Settings
```
Brush Size:  [====●====] 20px
Color:       [🟢] Green (#00c800)
Opacity:     [===●=====] 35%
```

### Step 3: Draw on the Image

**What You See While Drawing:**
```
┌─────────────────────────────────┐
│  Original Photo (visible)       │
│                                 │
│    ░░░░░    ← Semi-transparent │
│   ░░░░░░       green strokes   │
│    ░░░         (35% opacity)   │
│                                 │
│  You can see both the photo     │
│  AND your annotations!          │
└─────────────────────────────────┘
```

The semi-transparent overlay lets you:
- ✅ See the underlying image clearly
- ✅ See exactly what you've painted
- ✅ Make precise annotations
- ✅ Draw over same area without darkening (lighten mode)

### Step 4: Click "Download Mask"

**What Gets Exported:**
```
┌─────────────────────────────────┐
│  BLACK BACKGROUND               │
│                                 │
│    █████     ← WHITE strokes   │
│   ███████       (100% opaque)  │
│    ███                          │
│                                 │
│  Original image is NOT included │
│  Only your painted areas!       │
└─────────────────────────────────┘

Filename: mask-1698765432000.png
```

## Side-by-Side Comparison

### Example: Marking Bald Areas on Scalp

```
┌──────────────────────────┐  ┌──────────────────────────┐
│  ANNOTATION VIEW         │  │  EXPORTED MASK           │
│  (What you see)          │  │  (What you download)     │
├──────────────────────────┤  ├──────────────────────────┤
│                          │  │                          │
│  [Scalp photo visible]   │  │  ████████████████████    │
│        ░░░░              │  │  ████████████████████    │
│       ░░░░░░             │  │  ████████████████████    │
│      ░░░░░░░             │  │                          │
│       ░░░░               │  │        ████              │
│        ░░                │  │       ██████             │
│                          │  │      ████████            │
│  Semi-transparent GREEN  │  │       ████               │
│  on top of photo         │  │        ██                │
│                          │  │                          │
│                          │  │  Pure WHITE on BLACK     │
└──────────────────────────┘  └──────────────────────────┘
```

## Pixel-Level Detail

### Annotation View (Canvas Display)
```
Background: Original photo pixels (varies)
Strokes:    rgba(0, 200, 0, 0.35) ← 35% green
Result:     Blended composite - you see both
```

### Exported Mask (Download)
```
Background: rgb(0, 0, 0)       ← Pure black
Strokes:    rgb(255, 255, 255) ← Pure white
Result:     Binary mask - perfect for ML
```

## Color Comparison Chart

| Area | Annotation View | Exported Mask | Pixel Value |
|------|----------------|---------------|-------------|
| Unpainted | Original image shows through | Black | RGB(0,0,0) |
| Painted | Semi-transparent green overlay | White | RGB(255,255,255) |
| Overlap | Same green (lighten mode) | Same white | RGB(255,255,255) |

## Use Case Example: Hair Loss Detection

### Your Workflow
```
1. UPLOAD
   ┌──────────────┐
   │ Scalp photo  │
   │ [Full hair   │
   │  with some   │
   │  bald spots] │
   └──────────────┘

2. ANNOTATE (with semi-transparent brush)
   ┌──────────────┐
   │ Scalp photo  │
   │ [Full hair   │
   │  with ░░░░   │  ← Mark bald spots
   │  bald ░░░░]  │
   └──────────────┘

3. DOWNLOAD MASK
   ┌──────────────┐
   │              │
   │              │
   │      ████    │  ← Only marked areas
   │      ████    │     in white
   │              │
   └──────────────┘

4. USE IN ML
   Input:  scalp.jpg (original photo)
   Mask:   mask-123.png (white = bald)
   Train:  Semantic segmentation model
```

## Understanding the Mask Values

### In Image Viewer
- Open mask in any image viewer
- You'll see: White shapes on black background
- No gray pixels (completely binary)

### In Photoshop/GIMP
```
Channels:
  Red:   0 or 255 (no in-between)
  Green: 0 or 255
  Blue:  0 or 255
  
Histogram:
  Only two peaks:
  ▐ at 0 (black)
  ▐ at 255 (white)
```

### In Python
```python
import numpy as np
import cv2

mask = cv2.imread('mask-123.png', cv2.IMREAD_GRAYSCALE)
print(np.unique(mask))
# Output: [0 255]  ← Only two values!

# Calculate coverage
white_pixels = np.sum(mask == 255)
total_pixels = mask.size
percentage = (white_pixels / total_pixels) * 100
print(f"Painted area: {percentage:.1f}%")
```

## Common Questions

### Q: Why is my annotation green but the mask is white?
**A:** The color is just for visibility while annotating. When you export, all strokes become white regardless of the color you chose. This creates a clean binary mask.

### Q: Can I see the original image in the mask?
**A:** No, the mask only contains your annotations (white) on a black background. The mask is separate from the image - you keep both files and pair them for ML training.

### Q: What if I want black painted areas and white background?
**A:** You can invert the mask in Python:
```python
import cv2
mask = cv2.imread('mask-123.png', 0)
inverted = cv2.bitwise_not(mask)
cv2.imwrite('inverted.png', inverted)
```

### Q: Why are there no gray pixels?
**A:** We use 100% opacity when exporting, even if you drew with 35% opacity during annotation. This ensures a perfect binary mask for ML.

### Q: Can I overlay the mask on the original image?
**A:** Yes! In Python:
```python
import cv2
img = cv2.imread('original.jpg')
mask = cv2.imread('mask-123.png', 0)

# Create green overlay where mask is white
img[mask == 255] = [0, 255, 0]  # Green in BGR
cv2.imwrite('overlay.jpg', img)
```

## Mask Quality Indicators

### ✅ Good Mask
```
- Clean white strokes
- Pure black background
- Smooth edges (rounded)
- No gray pixels
- Consistent width
```

### ⚠️ Issues (and how to fix)

**Gaps in painted areas:**
- Use larger brush size
- Draw more carefully
- Use Undo and redraw

**Uneven edges:**
- This is normal and OK
- Reflects your natural drawing
- Models can handle this

**Too much painted:**
- Use Undo to remove last strokes
- Or use Clear and start over

## File Management

### Recommended Naming
```
Dataset/
├── images/
│   ├── scalp_001.jpg
│   ├── scalp_002.jpg
│   └── scalp_003.jpg
└── masks/
    ├── scalp_001_mask.png  ← Rename from mask-[timestamp]
    ├── scalp_002_mask.png
    └── scalp_003_mask.png
```

### Batch Processing
1. Annotate image 1 → Download → Rename to `001_mask.png`
2. Annotate image 2 → Download → Rename to `002_mask.png`
3. Repeat for all images
4. Pair each image with its mask for training

## Summary

| Aspect | What You See | What You Get |
|--------|-------------|-------------|
| **Purpose** | Easy annotation | ML training data |
| **Background** | Original photo | Pure black |
| **Drawings** | Colored & semi-transparent | White & opaque |
| **Format** | Live canvas overlay | PNG file |
| **Values** | RGBA with alpha blending | Binary RGB (0 or 255) |
| **File** | Not saved (overlay only) | `mask-[timestamp].png` |

---

**The app gives you the best of both worlds:**
- 👁️ **See clearly** while annotating (semi-transparent overlay)
- 🎯 **Export cleanly** for machine learning (binary mask)

Perfect for creating training datasets for segmentation models! 🎭



# Binary Mask Export Feature

## Overview

The app exports **binary segmentation masks** where:
- ✅ **White pixels (255, 255, 255)** = Areas you painted/annotated
- ⬛ **Black pixels (0, 0, 0)** = Unpainted/background areas

This is ideal for machine learning, image segmentation, and medical image annotation tasks.

## How It Works

### During Drawing
- You see semi-transparent colored strokes (e.g., green at 35% opacity)
- This makes it easy to see both the underlying image and your annotations
- You can adjust brush size, color, and opacity for comfortable annotation

### On Export
When you click **"Download Mask"**, the app:

1. **Creates a new canvas** at the same resolution as your image
2. **Fills it with black** (RGB: 0, 0, 0) as the background
3. **Draws all your strokes in pure white** (RGB: 255, 255, 255) at 100% opacity
4. **Maintains the same stroke width** and smoothing as you drew
5. **Downloads as PNG** with filename `mask-[timestamp].png`

### Visual Example

```
Original Image:           Your Annotation:         Exported Mask:
┌──────────────┐         ┌──────────────┐         ┌──────────────┐
│              │         │   ░░░        │         │   ███        │
│   [Scalp]    │   →     │  ░░░░░       │   →     │  █████       │
│              │         │   ░░         │         │   ██         │
│              │         │              │         │              │
└──────────────┘         └──────────────┘         └──────────────┘
  (Photo)              (Semi-transparent        (Binary: White on
                           green)                    black)
```

## Use Cases

### 1. Machine Learning Training Data
```
Input Image: scalp_photo_001.jpg
Mask Image:  mask_001.png (painted areas = bald regions)

→ Train semantic segmentation models
→ Use for U-Net, Mask R-CNN, etc.
```

### 2. Medical Image Segmentation
- Annotate regions of interest (lesions, hair loss, etc.)
- Export precise pixel-level masks
- Integrate into medical imaging pipelines

### 3. Dataset Creation
- Annotate multiple images quickly
- Consistent naming: `mask-[timestamp].png`
- Pair with original images for supervised learning

### 4. Image Analysis
- Calculate percentage of painted area
- Measure region sizes
- Track changes over time (before/after treatments)

## Technical Details

### Resolution & Quality
- **Full Resolution**: Mask exported at same dimensions as uploaded image
- **High-DPI Support**: Accounts for `devicePixelRatio` for crisp output
- **No Compression Artifacts**: PNG format preserves binary values exactly

### Pixel Values
```javascript
// Unpainted areas
R: 0, G: 0, B: 0, A: 255  // Opaque black

// Painted areas (strokes)
R: 255, G: 255, B: 255, A: 255  // Opaque white
```

### Stroke Rendering in Mask
All the same drawing properties are preserved:
- **Brush size**: Same width you drew with
- **Smoothing**: Quadratic Bézier curves maintained
- **Round caps/joins**: `lineCap="round"`, `lineJoin="round"`
- **Lighten mode**: Prevents any gray pixels from overlap

## Using the Mask in Python

### Load and Process
```python
import cv2
import numpy as np

# Load mask
mask = cv2.imread('mask-1234567890.png', cv2.IMREAD_GRAYSCALE)

# Binary threshold (in case of any gray pixels)
_, binary_mask = cv2.threshold(mask, 127, 255, cv2.THRESH_BINARY)

# Calculate painted area percentage
painted_pixels = np.sum(binary_mask == 255)
total_pixels = binary_mask.size
percentage = (painted_pixels / total_pixels) * 100

print(f"Painted area: {percentage:.2f}%")
```

### Overlay on Original Image
```python
import cv2

# Load original and mask
image = cv2.imread('scalp_photo.jpg')
mask = cv2.imread('mask-1234567890.png', cv2.IMREAD_GRAYSCALE)

# Create colored overlay
overlay = image.copy()
overlay[mask == 255] = [0, 255, 0]  # Green where mask is white

# Blend
result = cv2.addWeighted(image, 0.7, overlay, 0.3, 0)
cv2.imwrite('result.jpg', result)
```

### Use in Machine Learning
```python
from tensorflow.keras.preprocessing.image import load_img, img_to_array

# Load for training
image = img_to_array(load_img('scalp_photo.jpg')) / 255.0
mask = img_to_array(load_img('mask-1234567890.png', 
                              color_mode='grayscale')) / 255.0

# mask values now: 0.0 (unpainted) or 1.0 (painted)
```

## Comparison: Annotation vs. Mask

| Aspect | Live Annotation View | Exported Mask |
|--------|---------------------|---------------|
| **Background** | Original image | Pure black |
| **Strokes** | Semi-transparent color | Pure white |
| **Opacity** | Customizable (10-100%) | 100% (opaque) |
| **Purpose** | Visual annotation | ML training data |
| **File** | Not saved (overlay) | PNG download |
| **Pixel values** | Variable RGB + alpha | Binary (0 or 255) |

## Tips for Best Results

### 1. **Brush Size**
- Use larger brush (50-80px) for broad areas
- Use smaller brush (10-20px) for precise edges
- The mask will preserve your exact brush width

### 2. **Coverage**
- Paint completely over target areas
- No need to be precise with color - it all becomes white in the mask
- Drawing over same area is fine (lighten mode prevents darkening)

### 3. **Quality Check**
Before downloading:
- Zoom in to check edge coverage
- Use Undo to fix mistakes
- Clear and restart if needed

### 4. **Workflow**
```
1. Upload image
2. Select appropriate brush size
3. Paint all target regions (color doesn't matter)
4. Use Undo for corrections
5. Download Mask
6. Rename file to match image: scalp_001.jpg → mask_001.png
7. Verify mask in image viewer or Python
```

## Advanced: Inverting the Mask

If you need the opposite (painted = black, unpainted = white):

```python
import cv2
mask = cv2.imread('mask-1234567890.png', cv2.IMREAD_GRAYSCALE)
inverted = cv2.bitwise_not(mask)
cv2.imwrite('inverted_mask.png', inverted)
```

Or in JavaScript:
```javascript
// Modify the download function
ctx.fillStyle = 'white';  // Start with white
ctx.fillRect(0, 0, dimensions.width, dimensions.height);

// Draw strokes in black
ctx.strokeStyle = 'black';
```

## File Naming Convention

Default: `mask-[Unix timestamp].png`

Example: `mask-1698765432000.png`

To customize, edit line 283 in `DrawingCanvas.jsx`:
```javascript
a.download = `mask-${Date.now()}.png`;
// Change to:
a.download = `my-custom-name-${Date.now()}.png`;
```

## Verification

After downloading, you can verify the mask quality:

### In Browser
- Open the downloaded PNG
- Should see white strokes on black background
- Zoom in to check smoothness

### In Python
```python
import cv2
mask = cv2.imread('mask-1234567890.png')
print(f"Shape: {mask.shape}")  # (height, width, 3)
print(f"Unique values: {np.unique(mask)}")  # Should be [0, 255]
```

### In GIMP/Photoshop
- Open mask file
- Check channels - should be pure B&W
- Use color picker - should only find RGB(0,0,0) and RGB(255,255,255)

---

**The mask export feature transforms your annotations into precise, ML-ready binary masks!** 🎭

Perfect for building training datasets for hair loss detection, scalp segmentation, and medical imaging AI models.



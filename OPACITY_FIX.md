# Opacity Buildup Prevention

## The Problem

When using semi-transparent brush strokes on an HTML canvas, drawing over the same area multiple times causes **opacity buildup** - the overlapping areas become progressively darker/more opaque with each pass.

### Example of the Problem (without fix)
```
First stroke:   rgba(0, 200, 0, 0.35)  ← 35% opacity green
Draw over same area again...
Result:         Darker green (opacity compounds to ~58%)
Draw again...
Result:         Even darker (~73% opacity)
```

This creates inconsistent coloring where overlaps are darker than single strokes.

## The Solution: `lighten` Composite Operation

We use the Canvas API's `globalCompositeOperation = 'lighten'` mode for all strokes.

### How `lighten` Works

The `lighten` operation compares **each pixel** of the source (new stroke) and destination (existing canvas) and **keeps whichever is lighter (brighter)**.

```javascript
// For each RGB channel independently:
result = Math.max(source_value, destination_value)
```

### Visual Example

```
Background:     rgba(0, 200, 0, 0.35)  ← Semi-transparent green
Draw over with: rgba(0, 200, 0, 0.35)  ← Same color/opacity
Result:         rgba(0, 200, 0, 0.35)  ← Stays the same! ✓
```

Since both pixels have the same brightness, the lighten operation doesn't change anything - **no opacity buildup**.

## Implementation

The fix is applied in three places in `DrawingCanvas.jsx`:

### 1. New Strokes (Line 166)
```javascript
const newStroke = {
  id: strokeIdCounter.current++,
  color: hexToRgba(brushColor, brushOpacity),
  width: brushSize,
  opacity: 1,
  points: [pos],
  compositeOperation: 'lighten'  // ← Key fix
};
```

### 2. Redrawing Strokes (Line 87)
```javascript
ctx.globalCompositeOperation = stroke.compositeOperation || 'lighten';
```

### 3. Export/Download (Line 251)
```javascript
ctx.globalCompositeOperation = stroke.compositeOperation || 'lighten';
```

## Why This Works

When you draw with semi-transparent green (e.g., `rgba(0,200,0,0.35)`):

1. **First stroke**: Draws on transparent canvas → shows green at 35% opacity
2. **Draw over same area**: Lighten compares pixels:
   - Source: rgba(0,200,0,0.35)
   - Destination: rgba(0,200,0,0.35)
   - Result: Max of both = rgba(0,200,0,0.35) ← **No change!**

The pixels have the same lightness, so the lighten operation keeps the existing pixel unchanged.

## Benefits

✅ **Consistent Coloring**: Same opacity everywhere, regardless of overlaps  
✅ **Natural Drawing**: Can draw over same area without worry  
✅ **No Performance Cost**: Native canvas operation, very fast  
✅ **Simple Implementation**: Just one property change  

## Alternative Approaches (Not Used)

### 1. ❌ Pixel Tracking
Track which pixels have been drawn and skip them - too complex and slow.

### 2. ❌ Off-screen Rendering Each Stroke
Render each stroke to a separate canvas then merge - memory intensive.

### 3. ❌ Opacity Detection
Detect overlaps and adjust opacity - requires complex geometry calculations.

### 4. ⚠️ `destination-over`
Draws new strokes **behind** existing ones - works but feels unnatural (newer strokes don't show on top).

## Testing the Fix

### Before Fix (source-over)
1. Draw a stroke
2. Draw over the same area
3. Result: Darker overlap ❌

### After Fix (lighten)
1. Draw a stroke
2. Draw over the same area
3. Result: Consistent color ✓

## Other Composite Operations

For reference, Canvas supports many composite operations:

- `source-over` (default): New content drawn over existing (causes buildup)
- `lighten`: Keeps lighter pixels (our solution)
- `darken`: Keeps darker pixels
- `multiply`: Multiplies colors (creates darkening effect)
- `screen`: Inverted multiply (creates lightening effect)
- `destination-over`: Draws behind existing content

We chose `lighten` because it prevents buildup while maintaining the natural feel of drawing on top.

## Color Considerations

The `lighten` mode works best with lighter colors (greens, yellows, lighter blues). For very dark colors (black, dark blue), you might want to use `source-over` since dark strokes are inherently darker than the background anyway.

To customize per color, you could modify the stroke creation:

```javascript
const newStroke = {
  // ... other properties
  compositeOperation: isLightColor(brushColor) ? 'lighten' : 'source-over'
};
```

But for scalp/hair annotation use cases, semi-transparent green (the default) works perfectly with `lighten`.

---

**Result**: Users can freely draw over the same area multiple times without worrying about darker overlaps! 🎨



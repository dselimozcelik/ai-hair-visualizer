# Changelog

## [1.2.0] - 2025-10-23

### Changed
- **Binary Mask Export**: Download button now exports a segmentation mask instead of annotated image
  - Painted areas appear as white (RGB: 255,255,255)
  - Unpainted areas appear as black (RGB: 0,0,0)
  - Perfect for machine learning training data and image segmentation
  - File naming changed from `annotated-image-*.png` to `mask-*.png`

### Added
- `MASK_EXPORT.md` - Comprehensive guide to using the binary mask export feature
- Updated documentation in README and QUICKSTART to reflect mask export functionality

## [1.1.0] - 2025-10-23

### Fixed
- **Opacity Buildup Prevention**: Drawing over the same area multiple times no longer increases opacity or makes colors darker
  - Changed `globalCompositeOperation` from `'source-over'` to `'lighten'`
  - Applied to all three rendering contexts: live drawing, redraw, and export
  - Ensures consistent color/opacity regardless of stroke overlaps

### Changed
- Updated stroke default `compositeOperation` from `'source-over'` to `'lighten'`
- Updated documentation to reflect opacity management approach

### Added
- `OPACITY_FIX.md` - Detailed explanation of the opacity buildup problem and solution
- Documentation about the `lighten` composite operation in README and IMPLEMENTATION_NOTES

## [1.0.0] - 2025-10-23

### Initial Release
- Real-time brush drawing with smooth strokes
- Image upload (JPEG/PNG) with responsive display
- Customizable brush (size, color, opacity)
- Undo and clear functionality
- Download annotated image as PNG
- Touch and mouse support
- High-DPI rendering
- Tailwind CSS UI

---

## Technical Changes Summary

### Modified Files
1. `src/components/DrawingCanvas.jsx`
   - Line 87: `ctx.globalCompositeOperation = stroke.compositeOperation || 'lighten';`
   - Line 166: `compositeOperation: 'lighten'`
   - Line 251: `ctx.globalCompositeOperation = stroke.compositeOperation || 'lighten';`

2. `README.md`
   - Added feature: "No Opacity Buildup"
   - Updated Drawing Algorithm section
   - Updated Performance Optimizations section
   - Changed default compositeOperation examples to `'lighten'`

3. `IMPLEMENTATION_NOTES.md`
   - Added "Opacity Management" section
   - Updated Drawing Flow documentation
   - Changed compositeOperation default to `'lighten'`

### New Files
- `OPACITY_FIX.md` - Comprehensive guide to understanding the opacity fix
- `CHANGELOG.md` - This file

### Impact
- ✅ Users can now draw freely over the same area without darkening
- ✅ More consistent and predictable coloring
- ✅ No performance impact (native canvas operation)
- ✅ Better user experience for annotation tasks


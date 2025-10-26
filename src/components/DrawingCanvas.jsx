import React, { useRef, useEffect, useState, forwardRef, useImperativeHandle } from 'react';

const DrawingCanvas = forwardRef(({ image, brushSize, brushColor, brushOpacity }, ref) => {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const imageCanvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [strokes, setStrokes] = useState([]);
  const [currentStroke, setCurrentStroke] = useState(null);
  const strokeIdCounter = useRef(0);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const animationFrameRef = useRef(null);
  const pendingPointsRef = useRef([]);

  // Convert hex color to rgba
  const hexToRgba = (hex, opacity) => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${opacity})`;
  };

  // Initialize canvases when image changes
  useEffect(() => {
    if (!image || !containerRef.current) return;

    const container = containerRef.current;
    const containerWidth = container.clientWidth;
    const aspectRatio = image.height / image.width;
    
    // Calculate dimensions to fit container while maintaining aspect ratio
    let displayWidth = Math.min(containerWidth, image.width);
    let displayHeight = displayWidth * aspectRatio;
    
    // Ensure it fits vertically as well
    const maxHeight = window.innerHeight * 0.7;
    if (displayHeight > maxHeight) {
      displayHeight = maxHeight;
      displayWidth = displayHeight / aspectRatio;
    }

    setDimensions({ width: displayWidth, height: displayHeight });

    // Draw image on image canvas
    const imageCanvas = imageCanvasRef.current;
    if (imageCanvas) {
      const ctx = imageCanvas.getContext('2d');
      const dpr = window.devicePixelRatio || 1;
      
      imageCanvas.width = displayWidth * dpr;
      imageCanvas.height = displayHeight * dpr;
      imageCanvas.style.width = `${displayWidth}px`;
      imageCanvas.style.height = `${displayHeight}px`;
      
      ctx.scale(dpr, dpr);
      ctx.drawImage(image, 0, 0, displayWidth, displayHeight);
    }

    // Setup drawing canvas
    const drawingCanvas = canvasRef.current;
    if (drawingCanvas) {
      const dpr = window.devicePixelRatio || 1;
      
      drawingCanvas.width = displayWidth * dpr;
      drawingCanvas.height = displayHeight * dpr;
      drawingCanvas.style.width = `${displayWidth}px`;
      drawingCanvas.style.height = `${displayHeight}px`;
      
      const ctx = drawingCanvas.getContext('2d');
      ctx.scale(dpr, dpr);
      
      // Redraw all existing strokes
      redrawStrokes(ctx, strokes);
    }
  }, [image]);

  // Redraw strokes on canvas
  const redrawStrokes = (ctx, strokesList) => {
    if (!ctx) return;
    
    const dpr = window.devicePixelRatio || 1;
    ctx.clearRect(0, 0, ctx.canvas.width / dpr, ctx.canvas.height / dpr);
    
    strokesList.forEach(stroke => {
      if (stroke.points.length < 2) return;
      
      ctx.globalCompositeOperation = stroke.compositeOperation || 'lighten';
      ctx.strokeStyle = stroke.color;
      ctx.lineWidth = stroke.width;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.globalAlpha = stroke.opacity;
      
      ctx.beginPath();
      ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
      
      // Draw smooth curves through points
      for (let i = 1; i < stroke.points.length; i++) {
        const p0 = stroke.points[i - 1];
        const p1 = stroke.points[i];
        
        // Simple smoothing with quadratic curves
        if (i === stroke.points.length - 1) {
          ctx.lineTo(p1.x, p1.y);
        } else {
          const midX = (p0.x + p1.x) / 2;
          const midY = (p0.y + p1.y) / 2;
          ctx.quadraticCurveTo(p0.x, p0.y, midX, midY);
        }
      }
      
      ctx.stroke();
      ctx.globalAlpha = 1;
    });
  };

  // Render animation frame
  const renderFrame = () => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;

    if (pendingPointsRef.current.length > 0 && currentStroke) {
      const updatedStroke = {
        ...currentStroke,
        points: [...currentStroke.points, ...pendingPointsRef.current]
      };
      
      setCurrentStroke(updatedStroke);
      
      // Redraw all strokes including the updated current one
      redrawStrokes(ctx, [...strokes, updatedStroke]);
      
      pendingPointsRef.current = [];
    }

    animationFrameRef.current = null;
  };

  // Get pointer position relative to canvas
  const getPointerPos = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;

    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;

    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  };

  // Start drawing
  const startDrawing = (e) => {
    e.preventDefault();
    const pos = getPointerPos(e);
    if (!pos) return;

    const newStroke = {
      id: strokeIdCounter.current++,
      color: hexToRgba(brushColor, brushOpacity),
      width: brushSize,
      opacity: 1, // Already applied to color
      points: [pos],
      compositeOperation: 'lighten'
    };

    setCurrentStroke(newStroke);
    setIsDrawing(true);
  };

  // Continue drawing
  const draw = (e) => {
    if (!isDrawing || !currentStroke) return;
    e.preventDefault();
    
    const pos = getPointerPos(e);
    if (!pos) return;

    // Add point to pending buffer
    pendingPointsRef.current.push(pos);

    // Schedule render if not already scheduled
    if (!animationFrameRef.current) {
      animationFrameRef.current = requestAnimationFrame(renderFrame);
    }
  };

  // End drawing
  const stopDrawing = (e) => {
    if (!isDrawing) return;
    e.preventDefault();

    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }

    // Flush any pending points
    if (pendingPointsRef.current.length > 0 && currentStroke) {
      const finalStroke = {
        ...currentStroke,
        points: [...currentStroke.points, ...pendingPointsRef.current]
      };
      setCurrentStroke(finalStroke);
      setStrokes(prev => [...prev, finalStroke]);
      pendingPointsRef.current = [];
    } else if (currentStroke) {
      setStrokes(prev => [...prev, currentStroke]);
    }

    setCurrentStroke(null);
    setIsDrawing(false);
  };

  // Redraw when strokes change
  useEffect(() => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx || !dimensions.width) return;

    redrawStrokes(ctx, strokes);
  }, [strokes, dimensions]);

  // Expose methods via ref
  useImperativeHandle(ref, () => ({
    undo: () => {
      setStrokes(prev => prev.slice(0, -1));
    },
    clear: () => {
      setStrokes([]);
      setCurrentStroke(null);
    },
    download: () => {
      // Create a temporary canvas for mask export
      const exportCanvas = document.createElement('canvas');
      const ctx = exportCanvas.getContext('2d');
      const dpr = window.devicePixelRatio || 1;

      exportCanvas.width = dimensions.width * dpr;
      exportCanvas.height = dimensions.height * dpr;
      ctx.scale(dpr, dpr);

      // Fill with black background (unpainted areas)
      ctx.fillStyle = 'black';
      ctx.fillRect(0, 0, dimensions.width, dimensions.height);

      // Draw all strokes in white (painted areas)
      strokes.forEach(stroke => {
        if (stroke.points.length < 2) return;

        ctx.globalCompositeOperation = 'lighten';
        ctx.strokeStyle = 'white';  // Paint in white for mask
        ctx.lineWidth = stroke.width;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.globalAlpha = 1;  // Full opacity for mask

        ctx.beginPath();
        ctx.moveTo(stroke.points[0].x, stroke.points[0].y);

        for (let i = 1; i < stroke.points.length; i++) {
          const p0 = stroke.points[i - 1];
          const p1 = stroke.points[i];

          if (i === stroke.points.length - 1) {
            ctx.lineTo(p1.x, p1.y);
          } else {
            const midX = (p0.x + p1.x) / 2;
            const midY = (p0.y + p1.y) / 2;
            ctx.quadraticCurveTo(p0.x, p0.y, midX, midY);
          }
        }

        ctx.stroke();
      });

      // Download mask image
      exportCanvas.toBlob((blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `mask-${Date.now()}.png`;
        a.click();
        URL.revokeObjectURL(url);
      }, 'image/png');
    }
  }));

  return (
    <div ref={containerRef} className="flex justify-center items-center">
      <div className="relative" style={{ width: dimensions.width, height: dimensions.height }}>
        {/* Image canvas (background) */}
        <canvas
          ref={imageCanvasRef}
          className="absolute top-0 left-0"
          style={{ touchAction: 'none' }}
        />
        
        {/* Drawing canvas (overlay) */}
        <canvas
          ref={canvasRef}
          className="absolute top-0 left-0 cursor-crosshair"
          style={{ touchAction: 'none' }}
          onPointerDown={startDrawing}
          onPointerMove={draw}
          onPointerUp={stopDrawing}
          onPointerLeave={stopDrawing}
          onPointerCancel={stopDrawing}
        />
      </div>
    </div>
  );
});

DrawingCanvas.displayName = 'DrawingCanvas';

export default DrawingCanvas;


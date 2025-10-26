import React, { useState, useRef } from 'react';
import DrawingCanvas from './components/DrawingCanvas';

function App() {
  const [image, setImage] = useState(null);
  const [brushSize, setBrushSize] = useState(20);
  const [brushColor, setBrushColor] = useState('#00c800');
  const [brushOpacity, setBrushOpacity] = useState(0.35);
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file && (file.type === 'image/jpeg' || file.type === 'image/png')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          setImage(img);
        };
        img.src = event.target.result;
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUndo = () => {
    if (canvasRef.current) {
      canvasRef.current.undo();
    }
  };

  const handleClear = () => {
    if (canvasRef.current) {
      canvasRef.current.clear();
    }
  };

  const handleDownload = () => {
    if (canvasRef.current) {
      canvasRef.current.download();
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 relative overflow-hidden flex flex-col">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse"></div>
        <div className="absolute top-40 right-10 w-72 h-72 bg-blue-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse" style={{ animationDelay: '2s' }}></div>
        <div className="absolute -bottom-8 left-1/2 w-72 h-72 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse" style={{ animationDelay: '4s' }}></div>
      </div>

      <div className="container mx-auto px-4 py-4 relative z-10 flex flex-col h-full overflow-hidden">
        {/* Header */}
        <div className="text-center mb-4 animate-fade-in flex-shrink-0">
          <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
            Scalp Annotation Studio
          </h1>
          <p className="text-sm text-gray-600 max-w-2xl mx-auto">
            Professional-grade annotation tool with advanced brush controls and real-time preview
          </p>
        </div>

        {/* Controls Panel */}
        <div className="glass-card rounded-3xl shadow-2xl p-4 mb-4 animate-slide-up flex-shrink-0">
          <div className="flex flex-wrap gap-3 items-center justify-center">
            {/* Upload Button */}
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                onClick={handleUploadClick}
                className="btn-primary group"
              >
                <span className="flex items-center gap-2">
                  <svg className="w-5 h-5 transition-transform group-hover:scale-110" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                  </svg>
                  Upload Image
                </span>
              </button>
            </div>

            {/* Brush Size */}
            <div className="control-group">
              <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                <svg className="w-4 h-4 text-sky-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                </svg>
                Brush
              </label>
              <input
                type="range"
                min="5"
                max="100"
                value={brushSize}
                onChange={(e) => setBrushSize(Number(e.target.value))}
                className="slider-custom w-32"
              />
              <span className="text-sm font-bold text-gray-700 min-w-[45px] text-right bg-gradient-to-r from-sky-500 to-purple-500 bg-clip-text text-transparent">
                {brushSize}px
              </span>
            </div>

            {/* Color Picker */}
            <div className="control-group">
              <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                <svg className="w-4 h-4 text-sky-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
                </svg>
                Color
              </label>
              <div className="relative">
                <input
                  type="color"
                  value={brushColor}
                  onChange={(e) => setBrushColor(e.target.value)}
                  className="w-14 h-10 rounded-lg cursor-pointer border-2 border-white shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-110"
                />
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-gradient-to-br from-sky-500 to-purple-500 rounded-full shadow-lg"></div>
              </div>
            </div>

            {/* Opacity */}
            <div className="control-group">
              <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                <svg className="w-4 h-4 text-sky-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
                Opacity
              </label>
              <input
                type="range"
                min="0.1"
                max="1"
                step="0.05"
                value={brushOpacity}
                onChange={(e) => setBrushOpacity(Number(e.target.value))}
                className="slider-custom w-32"
              />
              <span className="text-sm font-bold text-gray-700 min-w-[45px] text-right bg-gradient-to-r from-sky-500 to-purple-500 bg-clip-text text-transparent">
                {Math.round(brushOpacity * 100)}%
              </span>
            </div>

            {/* Divider */}
            <div className="w-px h-12 bg-gradient-to-b from-transparent via-gray-300 to-transparent"></div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <button
                onClick={handleUndo}
                disabled={!image}
                className="btn-secondary disabled:opacity-40 disabled:cursor-not-allowed disabled:transform-none disabled:hover:scale-100 group"
                title="Undo last stroke"
              >
                <span className="flex items-center gap-2">
                  <svg className="w-4 h-4 transition-transform group-hover:-rotate-45" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
                  </svg>
                  Undo
                </span>
              </button>
              <button
                onClick={handleClear}
                disabled={!image}
                className="btn-danger disabled:opacity-40 disabled:cursor-not-allowed disabled:transform-none disabled:hover:scale-100 group"
                title="Clear all strokes"
              >
                <span className="flex items-center gap-2">
                  <svg className="w-4 h-4 transition-transform group-hover:rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                  Clear
                </span>
              </button>
              <button
                onClick={handleDownload}
                disabled={!image}
                className="btn-success disabled:opacity-40 disabled:cursor-not-allowed disabled:transform-none disabled:hover:scale-100 group"
                title="Download mask image"
              >
                <span className="flex items-center gap-2">
                  <svg className="w-4 h-4 transition-transform group-hover:translate-y-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  Download
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Canvas Area */}
        <div className="glass-card rounded-3xl shadow-2xl p-4 animate-scale-in flex-1 min-h-0 flex flex-col">
          {image ? (
            <div className="relative h-full overflow-hidden">
              <div className="absolute top-2 right-2 z-10 px-3 py-1 bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-xs font-medium rounded-full shadow-lg">
                🎨 Active Canvas
              </div>
              <DrawingCanvas
                ref={canvasRef}
                image={image}
                brushSize={brushSize}
                brushColor={brushColor}
                brushOpacity={brushOpacity}
              />
            </div>
          ) : (
            <div className="flex items-center justify-center h-full border-2 border-dashed border-gray-300/50 rounded-2xl bg-gradient-to-br from-white/30 to-gray-50/30">
              <div className="text-center animate-pulse">
                <div className="inline-flex items-center justify-center w-20 h-20 mb-4 rounded-full bg-gradient-to-br from-sky-500 to-purple-500 shadow-2xl">
                  <svg
                    className="w-10 h-10 text-white"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-gray-700 mb-2">Ready to Start</h3>
                <p className="text-sm text-gray-600 mb-1">Upload an image to begin annotating</p>
                <p className="text-xs text-gray-500">Supports JPEG & PNG formats</p>
                <div className="mt-4 flex items-center justify-center gap-2 text-xs text-gray-400">
                  <span className="inline-block w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                  <span>System Ready</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;


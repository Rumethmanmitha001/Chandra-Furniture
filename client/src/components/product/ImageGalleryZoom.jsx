import React, { useState } from 'react';

export default function ImageGalleryZoom({ images = [], productName }) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [zoomStyle, setZoomStyle] = useState({ display: 'none' });

  const activeImage = images[selectedIndex] || 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1000&q=80';

  const handleMouseMove = (e) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;

    setZoomStyle({
      display: 'block',
      backgroundPosition: `${x}% ${y}%`,
      backgroundImage: `url(${activeImage})`,
    });
  };

  const handleMouseLeave = () => {
    setZoomStyle({ display: 'none' });
  };

  return (
    <div className="flex flex-col-reverse md:flex-row gap-4 items-start">
      {/* Thumbnails list */}
      {images.length > 1 && (
        <div className="flex md:flex-col gap-3 overflow-x-auto md:overflow-y-auto w-full md:w-20 max-h-96 pb-2 md:pb-0">
          {images.map((img, idx) => (
            <button
              key={idx}
              onClick={() => setSelectedIndex(idx)}
              className={`flex-shrink-0 w-16 h-16 md:w-20 md:h-20 rounded-xl overflow-hidden border-2 transition-all duration-200 ${
                selectedIndex === idx
                  ? 'border-wood-600 shadow-md scale-95'
                  : 'border-wood-200/60 opacity-70 hover:opacity-100'
              }`}
            >
              <img
                src={img}
                alt={`${productName} thumbnail ${idx + 1}`}
                className="w-full h-full object-cover object-center"
              />
            </button>
          ))}
        </div>
      )}

      {/* Main Large Image with Interactive Zoom Window */}
      <div className="relative flex-1 w-full aspect-[4/3] rounded-3xl overflow-hidden bg-cream-100 border border-wood-200 shadow-soft cursor-crosshair">
        <img
          src={activeImage}
          alt={productName}
          className="w-full h-full object-cover object-center"
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
        />

        {/* Floating Zoom Magnifier Lens */}
        <div
          style={zoomStyle}
          className="absolute inset-0 pointer-events-none transition-opacity duration-150 bg-no-repeat bg-[length:250%]"
        />

        {/* Hover Hint Overlay */}
        <div className="absolute bottom-3 right-3 px-3 py-1 rounded-full bg-charcoal-900/60 backdrop-blur-sm text-[10px] text-white tracking-wider uppercase pointer-events-none font-medium">
          Hover to Zoom Timber Detail
        </div>
      </div>
    </div>
  );
}

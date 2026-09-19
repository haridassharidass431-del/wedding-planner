import React, { useState } from 'react';
import { Maximize2, X, ChevronLeft, ChevronRight } from 'lucide-react';

interface VendorGalleryProps {
  images: string[];
  vendorName: string;
}

export const VendorGallery: React.FC<VendorGalleryProps> = ({ images, vendorName }) => {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const displayImages = images && images.length > 0 
    ? images 
    : ['https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=80'];

  const handleNext = () => {
    setSelectedIdx((prev) => (prev + 1) % displayImages.length);
  };

  const handlePrev = () => {
    setSelectedIdx((prev) => (prev - 1 + displayImages.length) % displayImages.length);
  };

  return (
    <div className="space-y-3">
      {/* Main Image */}
      <div className="relative aspect-[16/9] md:aspect-[21/9] rounded-3xl overflow-hidden bg-slate-100 shadow-md group">
        <img
          src={displayImages[selectedIdx]}
          alt={`${vendorName} photo ${selectedIdx + 1}`}
          className="w-full h-full object-cover transition-transform duration-300"
        />

        {/* View Fullscreen Button */}
        <button
          onClick={() => setLightboxOpen(true)}
          className="absolute bottom-4 right-4 px-3.5 py-2 bg-plum-950/80 hover:bg-plum-950 text-white rounded-xl backdrop-blur-md text-xs font-semibold flex items-center gap-1.5 shadow-md transition-all active:scale-95"
        >
          <Maximize2 className="w-3.5 h-3.5" />
          <span>View Photos ({displayImages.length})</span>
        </button>

        {/* Prev / Next Arrows */}
        {displayImages.length > 1 && (
          <>
            <button
              onClick={handlePrev}
              className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/80 hover:bg-white text-slate-800 shadow-md opacity-0 group-hover:opacity-100 transition-opacity"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={handleNext}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/80 hover:bg-white text-slate-800 shadow-md opacity-0 group-hover:opacity-100 transition-opacity"
              aria-label="Next image"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}
      </div>

      {/* Thumbnails row */}
      {displayImages.length > 1 && (
        <div className="flex gap-2.5 overflow-x-auto pb-1">
          {displayImages.map((img, idx) => (
            <button
              key={idx}
              onClick={() => setSelectedIdx(idx)}
              className={`relative flex-shrink-0 w-24 h-16 rounded-xl overflow-hidden border-2 transition-all ${
                selectedIdx === idx ? 'border-plum-600 ring-2 ring-plum-600/30' : 'border-transparent opacity-70 hover:opacity-100'
              }`}
            >
              <img src={img} alt="Thumbnail" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}

      {/* Lightbox Modal */}
      {lightboxOpen && (
        <div className="fixed inset-0 z-50 bg-black/95 flex flex-col items-center justify-center p-4">
          <button
            onClick={() => setLightboxOpen(false)}
            className="absolute top-6 right-6 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white"
          >
            <X className="w-6 h-6" />
          </button>

          <div className="relative max-w-4xl max-h-[80vh] flex items-center justify-center">
            <img
              src={displayImages[selectedIdx]}
              alt={vendorName}
              className="max-w-full max-h-[80vh] object-contain rounded-2xl"
            />
          </div>

          <div className="mt-4 flex items-center gap-4 text-white text-sm">
            <button onClick={handlePrev} className="p-2 rounded-full bg-white/10 hover:bg-white/20">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <span>{selectedIdx + 1} / {displayImages.length}</span>
            <button onClick={handleNext} className="p-2 rounded-full bg-white/10 hover:bg-white/20">
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

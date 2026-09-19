import React, { useState, useEffect } from 'react';
import { Sparkles, ArrowRight } from 'lucide-react';

interface SplashScreenProps {
  onComplete: () => void;
  durationMs?: number;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({
  onComplete,
  durationMs = 1500,
}) => {
  const [fadingOut, setFadingOut] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setFadingOut(true);
      setTimeout(onComplete, 350);
    }, durationMs);

    return () => clearTimeout(timer);
  }, [durationMs, onComplete]);

  const handleSkip = () => {
    setFadingOut(true);
    setTimeout(onComplete, 200);
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-b from-[#26023d] via-[#3b0764] to-[#1a012a] text-white transition-opacity duration-300 ${
        fadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Decorative background glow circles */}
      <div className="absolute w-96 h-96 bg-plum-500/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute w-64 h-64 bg-gold-500/15 rounded-full blur-2xl pointer-events-none -top-10 -right-10" />

      <div className="relative z-10 flex flex-col items-center text-center px-6 max-w-sm">
        {/* Official Brand Logo Box */}
        <div className="w-28 h-28 p-1.5 bg-white/95 rounded-3xl shadow-2xl shadow-plum-950/60 border border-white/20 mb-6 transform hover:scale-105 transition-transform">
          <img
            src="/haventra-logo.jpg"
            alt="Haventra Official Logo"
            className="w-full h-full object-cover rounded-2xl"
          />
        </div>

        {/* Brand Name */}
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-widest text-white mb-1.5 drop-shadow-sm">
          HAVENTRA
        </h1>

        {/* Subtitle */}
        <div className="flex items-center gap-2 text-gold-300 font-medium tracking-wider uppercase text-xs mb-3">
          <Sparkles className="w-3.5 h-3.5 text-gold-400" />
          <span>Wedding Planner</span>
          <Sparkles className="w-3.5 h-3.5 text-gold-400" />
        </div>

        <p className="text-plum-200/80 text-sm font-light tracking-wide mb-8">
          Plan Your Wedding, All in One Place
        </p>

        {/* Loading Spinner / Progress */}
        <div className="flex items-center gap-2 mb-6">
          <div className="w-2 h-2 rounded-full bg-gold-400 animate-bounce" style={{ animationDelay: '0ms' }} />
          <div className="w-2 h-2 rounded-full bg-gold-400 animate-bounce" style={{ animationDelay: '150ms' }} />
          <div className="w-2 h-2 rounded-full bg-gold-400 animate-bounce" style={{ animationDelay: '300ms' }} />
        </div>

        {/* Skip button for immediate entry */}
        <button
          onClick={handleSkip}
          className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs text-white/90 backdrop-blur-sm border border-white/15 transition-all active:scale-95"
        >
          <span>Enter Haventra</span>
          <ArrowRight className="w-3 h-3" />
        </button>
      </div>

      {/* Footer Tamil Nadu note */}
      <div className="absolute bottom-6 text-[11px] text-plum-300/60 font-medium tracking-wider">
        Tamil Nadu Wedding Technology Platform • MVP Preview
      </div>
    </div>
  );
};

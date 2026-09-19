import React from 'react';
import { Link } from 'react-router-dom';
import { Home, ArrowLeft } from 'lucide-react';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="max-w-md mx-auto py-24 px-4 text-center">
      <div className="w-20 h-20 rounded-full bg-plum-100 text-plum-900 flex items-center justify-center font-display font-extrabold text-3xl mx-auto mb-4">
        404
      </div>
      <h1 className="font-display font-bold text-2xl text-slate-900 mb-2">
        Page Not Found
      </h1>
      <p className="text-sm text-slate-500 mb-6">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link
        to="/"
        className="inline-flex items-center gap-2 px-5 py-2.5 bg-plum-900 text-white rounded-xl text-xs font-bold shadow hover:bg-plum-950 transition-colors"
      >
        <Home className="w-4 h-4" />
        <span>Return to Haventra Home</span>
      </Link>
    </div>
  );
};

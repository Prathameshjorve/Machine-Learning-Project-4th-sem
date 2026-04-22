import React from 'react';

function LoadingSpinner() {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative w-20 h-20">
        {/* Outer rotating ring */}
        <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-cyan-400 border-r-cyan-400 animate-spin"></div>

        {/* Middle rotating ring - counter spin */}
        <div className="absolute inset-2 rounded-full border-2 border-transparent border-b-blue-400 border-l-blue-400 animate-spin-reverse"></div>

        {/* Inner pulsing circle */}
        <div className="absolute inset-4 rounded-full bg-gradient-to-r from-cyan-500/30 to-blue-500/30 animate-pulse"></div>

        {/* Center dot */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-2 h-2 rounded-full bg-gradient-to-r from-cyan-400 to-blue-400"></div>
        </div>
      </div>

      <div className="text-center">
        <p className="text-white font-semibold">Analyzing Image</p>
        <p className="text-slate-400 text-sm mt-1">Please wait while our AI examines the panel...</p>
      </div>

      {/* Animated dots */}
      <div className="flex gap-1">
        <div className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce" style={{ animationDelay: '0s' }}></div>
        <div className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce" style={{ animationDelay: '0.2s' }}></div>
        <div className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce" style={{ animationDelay: '0.4s' }}></div>
      </div>
    </div>
  );
}

export default LoadingSpinner;

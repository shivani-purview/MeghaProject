import React from 'react'

const LoadingSpinner = ({ label = 'Loading...' }) => {
  return (
    <div className="w-full flex flex-col items-center justify-center py-10">
      <div className="relative">
        {/* Outer ring */}
        <div className="w-12 h-12 rounded-full border-4 border-gray-200" />
        {/* Animated arc */}
        <div
          className="absolute inset-0 w-12 h-12 rounded-full border-4 border-transparent border-t-purple-500 border-r-cyan-500 animate-spin"
          style={{ animationDuration: '900ms' }}
        />
        {/* Glow */}
        <div className="absolute -inset-1 blur-sm rounded-full bg-gradient-to-br from-purple-300/30 to-cyan-300/30" />
      </div>
      <p className="mt-4 text-sm font-medium text-gray-600">{label}</p>
    </div>
  );
};

export default LoadingSpinner
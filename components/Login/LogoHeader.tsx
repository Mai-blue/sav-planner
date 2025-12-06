import React from 'react';

interface LogoHeaderProps {
  isDark?: boolean;
  layout?: 'vertical' | 'horizontal';
  size?: 'normal' | 'large';
}

export const LogoHeader: React.FC<LogoHeaderProps> = ({ 
  isDark = false, 
  layout = 'vertical',
  size = 'normal'
}) => {
  const isHorizontal = layout === 'horizontal';
  const isLarge = size === 'large';
  
  // Size classes based on props
  const logoSize = isLarge ? 80 : 64;
  const textSize = isLarge ? 'text-5xl lg:text-6xl' : 'text-3xl';
  // const subTextSize = isLarge ? 'text-lg lg:text-xl' : 'text-sm';
  const gapSize = isHorizontal ? 'gap-6' : 'gap-4';

  return (
    <div className={`flex ${isHorizontal ? 'flex-row text-left' : 'flex-col text-center'} items-center ${gapSize} relative z-20 transition-all duration-300`}>
      {/* 
        New Geometric Tech Logo 
        Concept: Isometric Data Cube / Structural Integrity
      */}
      <div className={`relative flex-shrink-0 flex items-center justify-center group cursor-default`} style={{ width: logoSize, height: logoSize }}>
        {/* Background Glow */}
        <div className={`absolute inset-0 blur-xl rounded-full opacity-40 ${isDark ? 'bg-blue-600' : 'bg-blue-400'}`}></div>
        
        <svg 
          width="100%" 
          height="100%" 
          viewBox="0 0 72 72" 
          fill="none" 
          xmlns="http://www.w3.org/2000/svg"
          className="relative z-10 drop-shadow-lg transform transition-transform duration-700 group-hover:rotate-180"
        >
          {/* Outer Hexagon Frame - The Structure */}
          <path 
            d="M36 4L64 20V52L36 68L8 52V20L36 4Z" 
            stroke={isDark ? "#3B82F6" : "#0056FF"} 
            strokeWidth="2" 
            fill={isDark ? "rgba(15, 23, 42, 0.8)" : "rgba(255, 255, 255, 0.9)"}
            className="transition-all duration-300"
          />
          
          {/* Inner Isometric Cubes - Data Blocks */}
          <path 
            d="M36 14L56 25L36 36L16 25L36 14Z" 
            fill={isDark ? "#2563EB" : "#0056FF"} 
            className="opacity-80"
          />
          <path 
            d="M36 36L56 25V48L36 58V36Z" 
            fill={isDark ? "#1D4ED8" : "#0047D4"} 
            className="opacity-90"
          />
          <path 
            d="M36 36L16 25V48L36 58V36Z" 
            fill={isDark ? "#60A5FA" : "#2277FF"} 
          />
          
          {/* Central Core */}
          <circle cx="36" cy="36" r="4" fill="white" className="logo-core" />
        </svg>
      </div>

      <div className={`flex flex-col ${isHorizontal ? 'items-start' : 'items-center'}`}>
        {/* Main Title - Tech Typography - Updated to use font-tech (Outfit) */}
        <h1 className={`${textSize} tracking-tight leading-none mb-1 font-tech`}>
            <span className={`font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                SAV
            </span>
            <span className={`font-medium ${isDark ? 'text-blue-400' : 'text-[#0056FF]'}`}>
                .Planner
            </span>
        </h1>
      </div>
    </div>
  );
};
import { CSSProperties } from 'react';

export const COLORS = {
  royalBlue: '#0056FF',
  azureBlue: '#2277FF',
  softLavender: '#E3E7FC',
  white: '#FFFFFF',
  black: '#000000',
  navy: '#0B1E45',
  textGray: '#4B5563', 
  error: '#EF4444',
  
  // Professional Dark Palette
  darkBg: '#0f172a', // Slate 900
  darkSurface: '#1e293b', // Slate 800
  darkInput: '#020617', // Slate 950 (Inset look)
  
  neonBlue: '#3b82f6', 
  textLight: '#f1f5f9', 
  textDim: '#94a3b8', 
  borderDark: '#334155',
};

export const GRADIENTS = {
  futurewave: `linear-gradient(to right, ${COLORS.royalBlue}, ${COLORS.softLavender})`,
  
  // High-End Button Gradients
  midnightSurge: `linear-gradient(135deg, #1e3a8a 0%, #172554 100%)`, // Deep professional blue
  neonSurge: `linear-gradient(135deg, #2563EB 0%, #1d4ed8 100%)`, // Vivid blue for dark mode
};

export const EFFECTS = {
  glass: {
    backdropFilter: 'blur(10px)',
    WebkitBackdropFilter: 'blur(10px)',
  } as CSSProperties,
};
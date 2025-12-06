import React from 'react';
import { InputFieldProps } from '../../types';

interface ExtendedInputFieldProps extends InputFieldProps {
  isDark?: boolean;
}

export const InputField: React.FC<ExtendedInputFieldProps> = ({ 
  label, 
  error, 
  icon, 
  rightElement, 
  className = '', 
  isDark = false,
  ...props 
}) => {
  return (
    <div className={`w-full flex flex-col gap-2 ${className}`}>
      <label className={`text-xs font-bold uppercase tracking-wide block ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
        {label}
      </label>
      
      <div className="relative group">
        {icon && (
          <div className={`absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors z-10 ${
            isDark 
              ? 'text-slate-500 group-focus-within:text-blue-400' 
              : 'text-slate-400 group-focus-within:text-[#0056FF]'
          }`}>
            {icon}
          </div>
        )}
        
        <input
          className={`
            w-full text-sm rounded-lg border block py-3.5 px-4 transition-all duration-300 outline-none font-medium
            ${icon ? 'pl-11' : ''}
            ${isDark 
              ? 'bg-[#020617] border-[#1e293b] text-white placeholder:text-slate-600 focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/50 shadow-inner' 
              : 'bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-[#0056FF]/10 focus:border-[#0056FF] shadow-sm'
            }
            ${error 
              ? isDark ? 'border-red-500/50 focus:border-red-500' : 'border-red-500 focus:border-red-500' 
              : ''
            }
          `}
          {...props}
        />

        {rightElement && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2 z-10">
            {rightElement}
          </div>
        )}
      </div>

      {error && (
        <span className="text-xs text-red-500 mt-1 font-medium animate-pulse flex items-center gap-1">
          <span>●</span> {error}
        </span>
      )}
    </div>
  );
};
import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  isDark: boolean;
  title: string;
  value: string | number;
  subValue?: string;
  icon: LucideIcon;
  colorClass: string; // Tailwind text color class
  bgClass?: string; // Optional custom bg
}

export const StatCard: React.FC<StatCardProps> = ({ 
  isDark, 
  title, 
  value, 
  subValue, 
  icon: Icon, 
  colorClass,
  bgClass
}) => {
  return (
    <div 
      className={`
        relative overflow-hidden rounded-[24px] p-6 sm:p-7 transition-all duration-300 group min-h-[160px] flex flex-col justify-between
        ${isDark 
          ? 'bg-[#0E152B] border border-slate-800/60 hover:border-blue-500/30' 
          : 'bg-white shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] border border-slate-100 hover:shadow-lg'
        }
        ${bgClass || ''}
      `}
    >
      {/* Header with Icon */}
      <div className="flex justify-between items-start mb-2 relative z-10">
          <div className={`
            w-12 h-12 rounded-2xl flex items-center justify-center transition-transform duration-500 group-hover:scale-110
            ${bgClass 
                ? 'bg-white/20 border border-white/10 text-white' 
                : isDark 
                    ? 'bg-slate-800/50 border border-white/5' 
                    : 'bg-slate-50 border border-slate-100'
            }
          `}>
            <Icon className={`${bgClass ? 'text-white' : colorClass}`} size={24} strokeWidth={2} />
          </div>
      </div>

      {/* Main Value Content */}
      <div className="relative z-10">
         {/* Updated to use font-tech for the number */}
         <div className={`text-4xl xl:text-5xl font-bold font-tech tracking-tight mb-2 ${isDark || bgClass ? 'text-white' : 'text-slate-800'}`}>
          {value}
        </div>
        
        <p className={`text-sm font-bold tracking-wide uppercase mb-1 ${isDark || bgClass ? 'text-white/80' : 'text-slate-600'}`}>
          {title}
        </p>
        
        {subValue && (
          <div className={`text-xs font-medium flex items-center gap-1.5 ${isDark || bgClass ? 'text-white/60' : 'text-slate-400'}`}>
             <div className={`w-1 h-1 rounded-full ${isDark || bgClass ? 'bg-white/60' : 'bg-slate-400'}`}></div>
             {subValue}
          </div>
        )}
      </div>
      
      {/* Subtle Background Decoration (Glow/Shape) */}
      {!bgClass && (
        <>
            <div className={`absolute -right-8 -top-8 opacity-[0.03] ${colorClass} bg-current rounded-full w-32 h-32 pointer-events-none transition-transform duration-700 group-hover:scale-150`}></div>
            <div className={`absolute -right-10 -bottom-10 opacity-[0.05] ${colorClass} blur-2xl bg-current rounded-full w-40 h-40 pointer-events-none`}></div>
        </>
      )}
    </div>
  );
};
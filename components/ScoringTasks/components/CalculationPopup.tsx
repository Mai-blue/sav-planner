
import React from 'react';
import { Loader2, Cpu } from 'lucide-react';

interface CalculationPopupProps {
  isDark: boolean;
  step: string;
}

export const CalculationPopup: React.FC<CalculationPopupProps> = ({ isDark, step }) => {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      {/* Backdrop with Blur */}
      <div className="absolute inset-0 bg-[#020617]/80 backdrop-blur-sm transition-opacity duration-500"></div>
      
      {/* Main Card */}
      <div className={`relative w-full max-w-sm rounded-2xl p-8 flex flex-col items-center justify-center gap-6 shadow-2xl border transition-all transform scale-100
        ${isDark 
          ? 'bg-[#0E152B] border-blue-500/30 shadow-[0_0_50px_-12px_rgba(59,130,246,0.3)]' 
          : 'bg-white border-blue-100 shadow-[0_0_40px_-10px_rgba(0,86,255,0.2)]'
        }
      `}>
        
        {/* Animated Tech Visual */}
        <div className="relative w-24 h-24 flex items-center justify-center">
           {/* Outer Ring */}
           <div className={`absolute inset-0 rounded-full border-2 border-dashed animate-[spin_10s_linear_infinite] opacity-30 ${isDark ? 'border-blue-400' : 'border-blue-600'}`}></div>
           <div className={`absolute inset-2 rounded-full border-2 border-dotted animate-[spin_8s_linear_infinite_reverse] opacity-40 ${isDark ? 'border-indigo-400' : 'border-indigo-600'}`}></div>
           
           {/* Pulsing Core */}
           <div className={`relative z-10 w-12 h-12 rounded-xl flex items-center justify-center shadow-[0_0_20px_currentColor] animate-pulse ${isDark ? 'bg-blue-600 text-white' : 'bg-[#0056FF] text-white'}`}>
              <Cpu size={24} />
           </div>

           {/* Orbiting Dot */}
           <div className="absolute inset-0 animate-[spin_3s_linear_infinite]">
              <div className={`w-3 h-3 rounded-full absolute -top-1.5 left-1/2 -translate-x-1/2 shadow-[0_0_10px_currentColor] ${isDark ? 'bg-cyan-400' : 'bg-cyan-500'}`}></div>
           </div>
        </div>

        {/* Text Status */}
        <div className="text-center space-y-2">
           <h3 className={`text-lg font-bold font-tech uppercase tracking-widest ${isDark ? 'text-white' : 'text-slate-800'}`}>
             System Processing
           </h3>
           <div className="flex items-center justify-center gap-2">
              <Loader2 size={14} className={`animate-spin ${isDark ? 'text-blue-400' : 'text-blue-600'}`} />
              <span className={`text-sm font-mono ${isDark ? 'text-blue-300' : 'text-blue-600'}`}>
                {step}
              </span>
           </div>
        </div>

        {/* Progress Bar (Visual Only) */}
        <div className="w-full h-1 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
           <div className={`h-full w-1/3 rounded-full animate-[loading_1.5s_ease-in-out_infinite] ${isDark ? 'bg-blue-500' : 'bg-[#0056FF]'}`}></div>
        </div>

      </div>
      
      <style>{`
        @keyframes loading {
          0% { transform: translateX(-100%); width: 20%; }
          50% { width: 50%; }
          100% { transform: translateX(200%); width: 20%; }
        }
      `}</style>
    </div>
  );
};

import React from 'react';
import { Bell, ChevronRight, User, ChevronDown, Sun, Moon } from 'lucide-react';

interface HeaderProps {
  isDark: boolean;
  toggleTheme: () => void;
  title: string;
  breadcrumb: string;
}

export const Header: React.FC<HeaderProps> = ({ isDark, toggleTheme, title, breadcrumb }) => {
  return (
    <header 
      className={`
        h-20 px-8 flex items-center justify-between sticky top-0 z-30 transition-colors duration-300
        ${isDark 
          ? 'bg-[#0f172a]/90 backdrop-blur-md border-b border-blue-900/30' 
          : 'bg-white/80 backdrop-blur-md shadow-sm border-b border-slate-100'
        }
      `}
    >
      {/* Left: Title & Breadcrumb */}
      <div className="flex flex-col justify-center">
        {/* Updated Title Font */}
        <h1 className={`text-2xl font-bold font-tech tracking-tight ${isDark ? 'text-white' : 'text-slate-800'}`}>
          {title}
        </h1>
        <div className="flex items-center gap-2 text-xs mt-1">
          <span className={`font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{breadcrumb}</span>
        </div>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-6">
        
        {/* Theme Toggle Button */}
        <button
          onClick={toggleTheme}
          className={`
            p-2 rounded-lg transition-all duration-200
            ${isDark 
              ? 'text-slate-400 hover:text-yellow-400 hover:bg-slate-800' 
              : 'text-slate-400 hover:text-[#0056FF] hover:bg-slate-50'
            }
          `}
          title={isDark ? "Chuyển sang chế độ Sáng" : "Chuyển sang chế độ Tối"}
        >
          {isDark ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        {/* Language Badge (Static VI) */}
        <div className={`
            hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg border select-none
            ${isDark 
                ? 'bg-slate-800/50 border-slate-700 text-slate-300' 
                : 'bg-slate-50 border-slate-200 text-slate-600'
            }
        `}>
            <div className="w-4 h-4 rounded-full bg-red-600 flex items-center justify-center shadow-sm">
                 <span className="text-[8px] text-white font-black leading-none pt-[1px] font-tech">★</span>
            </div>
            <span className="text-xs font-bold font-tech tracking-wide">VN</span>
        </div>

        {/* Separator */}
        <div className={`w-px h-6 ${isDark ? 'bg-slate-700' : 'bg-slate-200'}`}></div>

        {/* Notification */}
        <button className={`
            relative p-2.5 rounded-xl transition-all duration-200 group
            ${isDark ? 'text-slate-400 hover:bg-slate-800 hover:text-white' : 'text-slate-500 hover:bg-slate-100 hover:text-[#0056FF]'}
        `}>
            <Bell size={20} strokeWidth={2} />
            <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-red-500 ring-2 ring-white dark:ring-[#0f172a]"></span>
        </button>

        {/* Profile */}
        <div className={`
            flex items-center gap-3 pl-1 pr-2 py-1 rounded-full cursor-pointer transition-all
            ${isDark 
                ? 'hover:bg-slate-800' 
                : 'hover:bg-slate-50'
            }
        `}>
            <div className={`
                w-10 h-10 rounded-full flex items-center justify-center border-2 shadow-sm
                ${isDark ? 'bg-blue-900 border-blue-500 text-blue-200' : 'bg-white border-slate-200 text-[#0056FF]'}
            `}>
                <User size={20} />
            </div>
            <div className="hidden md:flex flex-col text-right mr-1">
                <span className={`text-sm font-bold leading-none ${isDark ? 'text-white' : 'text-slate-800'}`}>Admin User</span>
                <span className={`text-[10px] uppercase font-semibold mt-1 tracking-wider ${isDark ? 'text-blue-400' : 'text-slate-500'}`}>Quản trị viên</span>
            </div>
            <ChevronDown size={14} className={`hidden md:block opacity-50 ${isDark ? 'text-slate-400' : 'text-slate-600'}`} />
        </div>

        {/* System Badge */}
        <div className="hidden xl:flex flex-col items-end ml-2 border-l pl-6 border-slate-200 dark:border-slate-700">
             <div className="text-[10px] font-black tracking-widest text-slate-400 mb-1 font-tech">KTNN SYSTEM</div>
             <div className="flex items-center gap-1.5">
                <div className={`h-2 w-2 rounded-full animate-pulse ${isDark ? 'bg-emerald-500 shadow-[0_0_8px_#10b981]' : 'bg-emerald-500'}`}></div>
                <span className={`text-xs font-bold ${isDark ? 'text-emerald-500' : 'text-emerald-600'}`}>Online</span>
             </div>
        </div>

      </div>
    </header>
  );
};
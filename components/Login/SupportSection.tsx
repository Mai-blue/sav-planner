import React from 'react';
import { Phone, Mail, HelpCircle } from 'lucide-react';

interface SupportSectionProps {
  isDark?: boolean;
}

export const SupportSection: React.FC<SupportSectionProps> = ({ isDark = false }) => {
  return (
    <div className="flex flex-col items-center gap-4 w-full">
      <div className={`text-xs font-semibold uppercase tracking-wider mb-1 ${isDark ? 'text-slate-500' : 'text-gray-400'}`}>
        Trung tâm hỗ trợ
      </div>
      
      <div className="flex flex-wrap justify-center items-center gap-x-8 gap-y-3">
        <div className={`flex items-center gap-2 text-sm group cursor-default transition-colors ${isDark ? 'text-slate-400 hover:text-blue-400' : 'text-gray-600 hover:text-[#0056FF]'}`}>
          <Phone size={16} className={isDark ? 'text-blue-500' : 'text-[#0056FF]'} />
          <span className="font-medium">1900 1234</span>
        </div>
        
        <div className={`hidden sm:block w-px h-4 ${isDark ? 'bg-slate-700' : 'bg-gray-300'}`}></div>

        <div className={`flex items-center gap-2 text-sm group cursor-default transition-colors ${isDark ? 'text-slate-400 hover:text-blue-400' : 'text-gray-600 hover:text-[#0056FF]'}`}>
          <Mail size={16} className={isDark ? 'text-blue-500' : 'text-[#0056FF]'} />
          <span className="font-medium">support@savplanner.vn</span>
        </div>
      </div>
      
      <div className={`mt-2 text-xs ${isDark ? 'text-slate-600' : 'text-gray-400'} flex items-center gap-1`}>
        <HelpCircle size={12} />
        <span>Phiên bản v2.4.0 (Gov-Build)</span>
      </div>
    </div>
  );
};
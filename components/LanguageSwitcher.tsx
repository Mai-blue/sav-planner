import React from 'react';
import { Globe } from 'lucide-react';

export const LanguageSwitcher: React.FC = () => {
  const [lang, setLang] = React.useState<'VI' | 'EN'>('VI');

  return (
    <button 
      onClick={() => setLang(prev => prev === 'VI' ? 'EN' : 'VI')}
      className="flex items-center gap-2 px-3 py-1.5 rounded-full hover:bg-white/50 transition-colors text-sm font-medium text-[#0056FF]"
    >
      <Globe size={16} />
      <span className={lang === 'VI' ? 'font-bold' : 'font-normal opacity-70'}>VI</span>
      <span className="opacity-40">|</span>
      <span className={lang === 'EN' ? 'font-bold' : 'font-normal opacity-70'}>EN</span>
    </button>
  );
};
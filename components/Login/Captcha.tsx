import React, { useState, useEffect } from 'react';
import { RefreshCw } from 'lucide-react';
import { COLORS } from '../../constants';

interface CaptchaProps {
  onValidate: (isValid: boolean) => void;
  triggerReset?: boolean;
  isDark?: boolean;
}

export const Captcha: React.FC<CaptchaProps> = ({ onValidate, triggerReset, isDark = false }) => {
  const [code, setCode] = useState('');
  const [inputValue, setInputValue] = useState('');
  const [isRotating, setIsRotating] = useState(false);

  const generateCode = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let result = '';
    for (let i = 0; i < 5; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setCode(result);
  };

  useEffect(() => {
    generateCode();
  }, [triggerReset]);

  useEffect(() => {
    onValidate(inputValue.toUpperCase() === code);
  }, [inputValue, code, onValidate]);

  const handleRefresh = () => {
    setIsRotating(true);
    generateCode();
    setInputValue('');
    setTimeout(() => setIsRotating(false), 500);
  };

  return (
    <div className="flex gap-3 items-end">
      <div className="flex-1">
        <label className={`text-sm font-semibold block mb-1.5 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
          Mã xác thực
        </label>
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Nhập mã"
          className={`
            w-full text-sm rounded-lg border block p-3 outline-none transition-all uppercase placeholder:normal-case font-medium
            ${isDark
              ? 'bg-[#1E293B] border-slate-700 text-white placeholder:text-slate-500 focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500'
              : 'bg-slate-50 border-slate-300 text-slate-900 placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-[#0056FF]/20 focus:border-[#0056FF]'
            }
          `}
        />
      </div>
      
      <div className="flex items-center gap-2">
        <div 
          className={`h-[46px] w-32 select-none rounded-lg flex items-center justify-center relative overflow-hidden ${isDark ? 'border border-slate-700' : 'border border-slate-200 shadow-sm'}`}
          style={{ backgroundColor: isDark ? '#0F172A' : '#F1F5F9' }}
        >
           {/* Noise effect overlay */}
          <div className="absolute inset-0 opacity-20" 
               style={{ backgroundImage: `radial-gradient(${isDark ? '#60A5FA' : '#0056FF'} 1px, transparent 1px)`, backgroundSize: '4px 4px' }}>
          </div>
          
          <span 
            className="text-xl font-bold tracking-widest z-10"
            style={{ 
              color: isDark ? '#60A5FA' : COLORS.black,
              fontFamily: 'monospace',
              letterSpacing: '0.25em',
              textShadow: isDark ? '0 0 10px rgba(96, 165, 250, 0.5)' : '1px 1px 0px rgba(255,255,255,1)'
            }}
          >
            {code}
          </span>
          
          {/* Random lines for complexity */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-30">
            <path d="M0 20 Q 50 40 100 20" stroke={isDark ? "#3B82F6" : "black"} fill="none" />
            <path d="M0 30 Q 50 10 100 30" stroke={isDark ? "#3B82F6" : "black"} fill="none" />
          </svg>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          className={`p-3 rounded-full transition-colors ${isRotating ? 'animate-spin' : ''} ${
            isDark 
              ? 'text-blue-400 hover:bg-slate-800' 
              : 'text-[#0056FF] bg-slate-100 hover:bg-blue-50'
          }`}
          title="Đổi mã khác"
        >
          <RefreshCw size={20} />
        </button>
      </div>
    </div>
  );
};
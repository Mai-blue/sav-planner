import React from 'react';
import { Check } from 'lucide-react';

interface CheckboxProps {
  id: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  isDark?: boolean;
}

export const Checkbox: React.FC<CheckboxProps> = ({ id, checked, onChange, label, isDark = false }) => {
  return (
    <div className="flex items-center group">
      <div className="relative flex items-center">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className={`
            peer h-5 w-5 cursor-pointer appearance-none rounded border transition-all 
            ${isDark 
              ? 'border-slate-600 bg-slate-800 checked:border-blue-500 checked:bg-blue-600 hover:border-blue-400' 
              : 'border-slate-300 bg-slate-50 checked:border-[#0056FF] checked:bg-[#0056FF] hover:border-[#0056FF] shadow-sm'
            }
          `}
        />
        <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-white opacity-0 transition-opacity peer-checked:opacity-100">
          <Check size={14} strokeWidth={3} />
        </div>
      </div>
      <label 
        htmlFor={id} 
        className={`ml-2 text-sm font-medium cursor-pointer select-none transition-colors ${
          isDark ? 'text-slate-400 group-hover:text-slate-300' : 'text-slate-600 group-hover:text-slate-800'
        }`}
      >
        {label}
      </label>
    </div>
  );
};
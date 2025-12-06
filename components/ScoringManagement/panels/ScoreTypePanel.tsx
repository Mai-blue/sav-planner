import React, { useState } from 'react';
import { Plus, Edit2, Trash2, Loader2, Layers, Filter } from 'lucide-react';
import { ScoreType } from '../../../types';

interface ScoreTypePanelProps {
  isDark: boolean;
  types: ScoreType[];
  selectedType: ScoreType | null;
  isLoading: boolean;
  onSelect: (type: ScoreType) => void;
  onAdd: () => void;
  onEdit: (type: ScoreType) => void;
  onDelete: (type: ScoreType) => void;
}

export const ScoreTypePanel: React.FC<ScoreTypePanelProps> = ({
  isDark,
  types,
  selectedType,
  isLoading,
  onSelect,
  onAdd,
  onEdit,
  onDelete
}) => {
  const [searchTerm, setSearchTerm] = useState('');

  // Simple local filter for the list
  const filteredTypes = types.filter(t => 
    (t.name_type || '').toLowerCase().includes(searchTerm.toLowerCase()) || 
    (t.code_type || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className={`w-1/4 flex flex-col rounded-xl border overflow-hidden ${isDark ? 'bg-[#0E152B] border-slate-800' : 'bg-white border-slate-200'}`}>
      
      {/* Header with Add Button */}
      <div className={`p-3 border-b flex justify-between items-center ${isDark ? 'bg-slate-900/50 border-slate-800' : 'bg-slate-50 border-slate-100'}`}>
        <h3 className={`font-bold text-sm uppercase ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>1. Loại chấm điểm</h3>
        <button onClick={onAdd} className={`p-1.5 rounded hover:bg-blue-500/20 text-blue-500`}><Plus size={16}/></button>
      </div>

      {/* NEW: Filter / Dropdown Area */}
      <div className={`p-2 border-b ${isDark ? 'border-slate-800' : 'border-slate-100'}`}>
         <div className="relative">
            <select 
                className={`w-full p-2 text-xs rounded border outline-none appearance-none font-medium ${isDark ? 'bg-[#020617] border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-800'}`}
                value={selectedType?.id || ''}
                onChange={(e) => {
                    const selected = types.find(t => t.id === e.target.value);
                    if (selected) onSelect(selected);
                }}
            >
                <option value="">-- Chọn loại chấm điểm --</option>
                {types.map(t => (
                    <option key={t.id} value={t.id}>{t.code_type} - {t.name_type}</option>
                ))}
            </select>
            <Filter size={12} className="absolute right-2 top-1/2 -translate-y-1/2 opacity-50 pointer-events-none"/>
         </div>
      </div>

      {/* List Content */}
      <div className="flex-1 overflow-y-auto p-2 space-y-2 custom-scrollbar">
        {isLoading ? (
          <Loader2 className="animate-spin mx-auto mt-4" />
        ) : filteredTypes.length === 0 ? (
            <div className="p-4 text-center opacity-50 text-xs">Không tìm thấy dữ liệu</div>
        ) : (
          filteredTypes.map((type) => (
            <div 
              key={type.id}
              onClick={() => onSelect(type)}
              className={`p-3 rounded-lg cursor-pointer border transition-all group relative
                ${selectedType?.id === type.id 
                  ? (isDark ? 'bg-blue-900/30 border-blue-500 shadow-md shadow-blue-900/20' : 'bg-blue-50 border-[#0056FF] shadow-sm')
                  : (isDark ? 'bg-slate-800/50 border-transparent hover:border-slate-600' : 'bg-white border-slate-100 hover:border-slate-300')
                }
              `}
            >
              <div className="flex justify-between items-start">
                <span className={`font-mono text-xs font-bold ${selectedType?.id === type.id ? (isDark ? 'text-blue-300' : 'text-[#0056FF]') : (isDark ? 'text-blue-400' : 'text-blue-600')}`}>
                    {type.code_type}
                </span>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={(e) => { e.stopPropagation(); onEdit(type); }} className="p-1 hover:text-blue-500"><Edit2 size={12}/></button>
                  <button onClick={(e) => { e.stopPropagation(); onDelete(type); }} className="p-1 hover:text-red-500"><Trash2 size={12}/></button>
                </div>
              </div>
              <div className={`font-semibold text-sm mt-1 truncate ${isDark ? 'text-white' : 'text-slate-800'}`}>{type.name_type}</div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
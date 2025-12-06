
import React, { useState } from 'react';
import { 
  Search, AlertCircle, RotateCcw, Save, Loader2, Target
} from 'lucide-react';
import { IndicatorMapping, ScoreGroup } from '../../../types';

interface MappingPanelProps {
  isDark: boolean;
  mappings: IndicatorMapping[];
  isLoading: boolean;
  isSaving: boolean;
  hasUnsavedChanges: boolean;
  selectedGroup: ScoreGroup | null;
  onToggleMapping: (id: string) => void;
  onUpdateMapping: (id: string, field: string, value: any) => void;
  onSave: () => void;
  onCancel: () => void;
  onToggleAll: (ids: string[], targetState: boolean) => void;
}

export const MappingPanel: React.FC<MappingPanelProps> = ({
  isDark,
  mappings,
  isLoading,
  isSaving,
  hasUnsavedChanges,
  selectedGroup,
  onToggleMapping,
  onUpdateMapping,
  onSave,
  onCancel,
  onToggleAll
}) => {
  const [searchIndicator, setSearchIndicator] = useState('');

  // Filter Logic handled locally to support "Select All Visible"
  const filteredMappings = mappings.filter(m => 
    (m.name_indicator || '').toLowerCase().includes(searchIndicator.toLowerCase()) || 
    (m.code_indicator || '').toLowerCase().includes(searchIndicator.toLowerCase())
  );

  // Check if all visible items are selected
  const isAllSelected = filteredMappings.length > 0 && filteredMappings.every(m => m.is_mapped);

  const handleToggleAll = () => {
      const targetState = !isAllSelected;
      const ids = filteredMappings.map(m => m.id_indicator!);
      onToggleAll(ids, targetState);
  };

  return (
    <div className={`w-1/2 flex flex-col rounded-xl border overflow-hidden ${isDark ? 'bg-[#0E152B] border-slate-800' : 'bg-white border-slate-200'}`}>
      <div className={`p-3 border-b flex justify-between items-center ${isDark ? 'bg-slate-900/50 border-slate-800' : 'bg-slate-50 border-slate-100'}`}>
        <h3 className={`font-bold text-sm uppercase ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>3. Mapping Chỉ tiêu</h3>
        
        <div className="flex items-center gap-3">
          {hasUnsavedChanges && (
            <span className="text-xs text-amber-500 font-bold flex items-center gap-1 animate-pulse">
              <AlertCircle size={12}/> Chưa lưu
            </span>
          )}
          <div className="relative w-48">
            <Search size={14} className="absolute left-2 top-1/2 -translate-y-1/2 opacity-50"/>
            <input 
              type="text" 
              placeholder="Lọc chỉ tiêu..." 
              value={searchIndicator} 
              onChange={e => setSearchIndicator(e.target.value)}
              className={`w-full pl-7 py-1.5 text-xs rounded border outline-none ${isDark ? 'bg-[#020617] border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'}`}
            />
          </div>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-0 custom-scrollbar relative">
        {!selectedGroup ? (
          <div className="p-12 text-center opacity-50 text-xs flex flex-col items-center gap-2">
            <Target size={32} />
            Vui lòng chọn Nhóm để cấu hình
          </div>
        ) : isLoading ? <Loader2 className="animate-spin mx-auto mt-4"/> : (
          <table className="w-full text-left border-collapse">
            <thead className={`text-xs font-bold uppercase sticky top-0 z-10 ${isDark ? 'bg-slate-900 text-slate-400' : 'bg-slate-50 text-slate-600'}`}>
              <tr>
                <th className="p-3 w-10 text-center">
                  <input 
                    type="checkbox" 
                    checked={isAllSelected}
                    onChange={handleToggleAll}
                    className="rounded accent-blue-600 cursor-pointer w-4 h-4"
                    title="Chọn/Bỏ chọn tất cả"
                  />
                </th>
                <th className="p-3">Mã</th>
                <th className="p-3">Tên chỉ tiêu</th>
                <th className="p-3 w-20 text-center">Trọng số</th>
                <th className="p-3 w-16 text-center">Dấu</th>
                <th className="p-3 w-16 text-center">TT</th>
              </tr>
            </thead>
            <tbody className={`text-sm ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
              {filteredMappings.map((item) => (
                <tr key={item.id_indicator} className={`border-b last:border-0 ${isDark ? 'border-slate-800 hover:bg-slate-800/30' : 'border-slate-100 hover:bg-slate-50'}`}>
                  <td className="p-3 text-center">
                    <input type="checkbox" checked={item.is_mapped} onChange={() => onToggleMapping(item.id_indicator!)} className="rounded accent-blue-600 cursor-pointer w-4 h-4"/>
                  </td>
                  <td className={`p-3 font-mono text-xs ${item.is_mapped ? 'opacity-100 font-bold' : 'opacity-50'}`}>{item.code_indicator}</td>
                  <td className={`p-3 font-medium ${!item.is_mapped && 'opacity-50'}`}>{item.name_indicator}</td>
                  <td className="p-3">{item.is_mapped && (<input type="number" value={item.mapped_weight} onChange={e => onUpdateMapping(item.id_indicator!, 'weight', parseFloat(e.target.value))} className={`w-full px-1 py-1 text-center rounded border outline-none text-xs ${isDark ? 'bg-transparent border-slate-700 focus:border-blue-500' : 'bg-white border-slate-300 focus:border-blue-600'}`}/>)}</td>
                  <td className="p-3">{item.is_mapped && (<select value={item.mapped_sign} onChange={e => onUpdateMapping(item.id_indicator!, 'sign', parseInt(e.target.value))} className={`w-full px-0 py-1 text-center rounded border outline-none text-xs ${isDark ? 'bg-transparent border-slate-700' : 'bg-white border-slate-300'}`}><option value={1}>+</option><option value={-1}>-</option></select>)}</td>
                  <td className="p-3">{item.is_mapped && (<input type="number" value={item.mapped_order} onChange={e => onUpdateMapping(item.id_indicator!, 'display_order', parseInt(e.target.value))} className={`w-full px-1 py-1 text-center rounded border outline-none text-xs ${isDark ? 'bg-transparent border-slate-700' : 'bg-white border-slate-300'}`}/>)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {selectedGroup && (
        <div className={`p-4 border-t flex justify-end gap-2 items-center ${isDark ? 'bg-slate-900/50 border-slate-800' : 'bg-slate-50 border-slate-100'}`}>
          <button onClick={onCancel} disabled={!hasUnsavedChanges || isSaving} className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold disabled:opacity-50 ${isDark ? 'bg-slate-800 text-slate-300 hover:bg-slate-700' : 'bg-slate-200 text-slate-600 hover:bg-slate-300'}`}><RotateCcw size={14} /> Hủy</button>
          <button onClick={onSave} disabled={!hasUnsavedChanges || isSaving} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold text-white shadow-md disabled:opacity-50 ${isDark ? 'bg-blue-600 hover:bg-blue-500' : 'bg-[#0056FF] hover:bg-blue-600'}`}>{isSaving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />} Lưu mapping</button>
        </div>
      )}
    </div>
  );
};

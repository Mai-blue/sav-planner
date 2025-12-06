
import React from 'react';
import { Plus, Edit2, Trash2, Loader2 } from 'lucide-react';
import { ScoreGroup } from '../../../types';

interface ScoreGroupPanelProps {
  isDark: boolean;
  groups: ScoreGroup[];
  selectedGroup: ScoreGroup | null;
  isLoading: boolean;
  isParentSelected: boolean;
  onSelect: (group: ScoreGroup) => void;
  onAdd: () => void;
  onEdit: (group: ScoreGroup) => void;
  onDelete: (group: ScoreGroup) => void;
}

export const ScoreGroupPanel: React.FC<ScoreGroupPanelProps> = ({
  isDark,
  groups,
  selectedGroup,
  isLoading,
  isParentSelected,
  onSelect,
  onAdd,
  onEdit,
  onDelete
}) => {
  return (
    <div className={`w-1/4 flex flex-col rounded-xl border overflow-hidden ${isDark ? 'bg-[#0E152B] border-slate-800' : 'bg-white border-slate-200'}`}>
      <div className={`p-3 border-b flex justify-between items-center ${isDark ? 'bg-slate-900/50 border-slate-800' : 'bg-slate-50 border-slate-100'}`}>
        <h3 className={`font-bold text-sm uppercase ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>2. Nhóm chỉ tiêu</h3>
        <button onClick={onAdd} disabled={!isParentSelected} className={`p-1.5 rounded hover:bg-blue-500/20 text-blue-500 disabled:opacity-50`}><Plus size={16}/></button>
      </div>
      <div className="flex-1 overflow-y-auto p-2 space-y-2 custom-scrollbar">
        {!isParentSelected ? (
          <div className="p-8 text-center opacity-50 text-xs">Chọn Loại chấm điểm để xem</div>
        ) : isLoading ? (
          <Loader2 className="animate-spin mx-auto mt-4" />
        ) : groups.length === 0 ? (
          <div className="p-4 text-center opacity-50 text-xs">Chưa có nhóm nào</div>
        ) : (
          groups.map((group) => (
            <div 
              key={group.id}
              onClick={() => onSelect(group)}
              className={`p-3 rounded-lg cursor-pointer border transition-all group relative
                ${selectedGroup?.id === group.id 
                  ? (isDark ? 'bg-blue-900/30 border-blue-500' : 'bg-blue-50 border-[#0056FF]')
                  : (isDark ? 'bg-slate-800/50 border-transparent hover:border-slate-600' : 'bg-white border-slate-100 hover:border-slate-300')
                }
              `}
            >
              <div className="flex justify-between items-start">
                <span className={`font-mono text-xs font-bold ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>{group.code_group}</span>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={(e) => { e.stopPropagation(); onEdit(group); }} className="p-1 hover:text-blue-500"><Edit2 size={12}/></button>
                  <button onClick={(e) => { e.stopPropagation(); onDelete(group); }} className="p-1 hover:text-red-500"><Trash2 size={12}/></button>
                </div>
              </div>
              <div className="flex justify-between items-center mt-1">
                  <div className={`font-semibold text-sm truncate flex-1 ${isDark ? 'text-white' : 'text-slate-800'}`}>{group.name_group}</div>
                  {/* Indicator Count Badge */}
                  <span className={`ml-2 text-[10px] px-1.5 py-0.5 rounded font-bold min-w-[20px] text-center ${isDark ? 'bg-slate-700 text-slate-300' : 'bg-slate-200 text-slate-600'}`} title="Số lượng chỉ tiêu">
                      {group.score_group_indicator?.[0]?.count || 0}
                  </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

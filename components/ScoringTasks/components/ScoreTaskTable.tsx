

import React from 'react';
import { Loader2, Play, Eye } from 'lucide-react';
import { ScoreTask } from '../../../types';

interface ScoreTaskTableProps {
  isDark: boolean;
  loading: boolean;
  tasks: ScoreTask[];
  onViewDetail: (task: ScoreTask) => void;
  onCalculate: (task: ScoreTask) => void;
}

export const ScoreTaskTable: React.FC<ScoreTaskTableProps> = ({
  isDark,
  loading,
  tasks,
  onViewDetail,
  onCalculate
}) => {

  const getStatusBadge = (status: string) => {
      const config: any = {
          MOI: { color: 'text-blue-500', bg: 'bg-blue-100', darkBg: 'bg-blue-900/30', label: 'Mới' },
          DA_TINH: { color: 'text-white', bg: 'bg-gradient-to-r from-purple-600 to-indigo-600 shadow-lg shadow-purple-500/30', darkBg: 'bg-gradient-to-r from-purple-600 to-indigo-700 shadow-purple-900/40', label: 'Đã tính' },
          DA_TRINH: { color: 'text-amber-500', bg: 'bg-amber-100', darkBg: 'bg-amber-900/30', label: 'Đã trình' },
          DA_DUYET: { color: 'text-emerald-500', bg: 'bg-emerald-100', darkBg: 'bg-emerald-900/30', label: 'Đã duyệt' },
      };
      
      const s = config[status] || { color: 'text-slate-500', bg: 'bg-slate-100', darkBg: 'bg-slate-800', label: status };
      
      return (
          <span className={`px-3 py-1.5 rounded-lg text-xs font-bold ${s.color} ${isDark ? s.darkBg : s.bg}`}>
              {s.label}
          </span>
      );
  };

  return (
    <div className={`rounded-2xl border overflow-hidden shadow-sm flex-1 flex flex-col ${isDark ? 'bg-[#0E152B] border-slate-800' : 'bg-white border-slate-200'}`}>
        <div className="overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse min-w-[1000px]">
                <thead>
                    <tr className={`text-xs font-bold uppercase tracking-wider ${isDark ? 'bg-slate-900/50 text-slate-400' : 'bg-slate-50 text-slate-600'}`}>
                        <th className="p-4 w-16 text-center">STT</th>
                        <th className="p-4">Mã nhiệm vụ</th>
                        <th className="p-4">Loại chấm điểm</th>
                        <th className="p-4 text-center">Năm</th>
                        <th className="p-4 text-center">Kỳ</th>
                        <th className="p-4 text-center">Trạng thái</th>
                        <th className="p-4">Ngày tạo</th>
                        <th className="p-4 text-center">Thao tác</th>
                    </tr>
                </thead>
                <tbody className={`text-sm ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                    {loading ? (
                        <tr><td colSpan={8} className="p-8 text-center"><Loader2 className="animate-spin mx-auto"/></td></tr>
                    ) : tasks.length === 0 ? (
                        <tr><td colSpan={8} className="p-8 text-center opacity-60">Chưa có nhiệm vụ nào.</td></tr>
                    ) : (
                        tasks.map((task, idx) => (
                            <tr key={task.id} className={`border-b last:border-0 group ${isDark ? 'border-slate-800 hover:bg-slate-800/30' : 'border-slate-100 hover:bg-slate-50'}`}>
                                <td className="p-4 text-center opacity-70">{idx + 1}</td>
                                <td className={`p-4 font-mono font-bold ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>{task.code}</td>
                                <td className="p-4 font-medium">{task.score_type_name}</td>
                                <td className="p-4 text-center">{task.year}</td>
                                <td className="p-4 text-center">{task.period}</td>
                                <td className="p-4 text-center">{getStatusBadge(task.status as any)}</td>
                                <td className="p-4 opacity-70 text-xs">{task.created_at}</td>
                                <td className="p-4 text-center">
                                    <div className="flex items-center justify-center gap-2">
                                        {/* STATUS: MOI -> Action: Tính điểm */}
                                        {task.status === 'MOI' && (
                                            <button 
                                                onClick={() => onCalculate(task)} 
                                                className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-bold text-white transition-all shadow-sm bg-blue-600 hover:bg-blue-500`}
                                                title="Thực hiện tính điểm"
                                            >
                                                <Play size={14} fill="currentColor" /> Tính điểm
                                            </button>
                                        )}

                                        {/* STATUS: DA_TINH / DA_TRINH / DA_DUYET -> Action: Xem chi tiết */}
                                        {(task.status === 'DA_TINH' || task.status === 'DA_TRINH' || task.status === 'DA_DUYET') && (
                                            <button 
                                                onClick={() => onViewDetail(task)} 
                                                className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-bold transition-all shadow-sm text-white bg-indigo-600 hover:bg-indigo-500`}
                                            >
                                                <Eye size={14} /> Xem chi tiết
                                            </button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
    </div>
  );
};
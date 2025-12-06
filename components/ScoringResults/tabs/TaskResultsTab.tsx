
import React, { useState, useEffect } from 'react';
import { Search, RefreshCw, AlertCircle, Eye, Loader2 } from 'lucide-react';
import { createClient } from '@supabase/supabase-js';
import { ScoreTask, ScoreType } from '../../../types';

// SUPABASE CONFIG
const supabaseUrl = 'https://ecuynwromntcitdnxpor.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVjdXlud3JvbW50Y2l0ZG54cG9yIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NDkwNTU3OSwiZXhwIjoyMDgwNDgxNTc5fQ.idg1mEJd-kZ7NXp9ZrO47mXAOxhXyW4nWdmOy7QPWiw';
const supabase = createClient(supabaseUrl, supabaseKey, { auth: { persistSession: false } });

interface TaskResultsTabProps {
  isDark: boolean;
  onTaskSelect: (task: ScoreTask) => void;
}

export const TaskResultsTab: React.FC<TaskResultsTabProps> = ({ isDark, onTaskSelect }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tasks, setTasks] = useState<ScoreTask[]>([]);
  const [scoreTypes, setScoreTypes] = useState<ScoreType[]>([]);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [filterYear, setFilterYear] = useState<number | ''>('');
  const [filterScoreTypeId, setFilterScoreTypeId] = useState('');

  const getErrorMessage = (error: any) => error?.message || "An unexpected error occurred.";

  const fetchCompletedTasks = async () => {
    setLoading(true);
    setError(null);
    try {
      let typeMap = new Map();
      let typesToUse = scoreTypes;

      if (typesToUse.length === 0) {
        const { data: typeData, error: typeError } = await supabase.from('score_type').select('*');
        if (typeError) throw typeError;
        typesToUse = typeData || [];
        setScoreTypes(typesToUse);
      }
      typeMap = new Map(typesToUse.map(t => [t.id, t.name_type]));

      let query = supabase.from('score_task').select(`*`).eq('status', 'Đã tính');
      if (searchTerm) query = query.ilike('code_task', `%${searchTerm}%`);
      if (filterYear) query = query.eq('year', filterYear);
      if (filterScoreTypeId) query = query.eq('id_score_type', filterScoreTypeId);
      
      const { data, error: queryError } = await query.order('created_at', { ascending: false });
      if (queryError) throw queryError;

      const mappedTasks: ScoreTask[] = (data || []).map((t: any) => ({
        ...t,
        code: t.code_task,
        score_type_name: typeMap.get(t.id_score_type) || 'N/A',
        created_at: new Date(t.created_at).toLocaleDateString('vi-VN'),
        status: 'DA_TINH',
      }));
      setTasks(mappedTasks);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };
  
  useEffect(() => {
    fetchCompletedTasks();
  }, []);

  return (
    <div className="flex flex-col h-full gap-4 animate-fade-in">
      <div className={`p-4 rounded-xl border flex flex-wrap gap-4 items-center ${isDark ? 'bg-[#0f172a] border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
        <div className="relative flex-1 min-w-[200px]"><Search size={16} className={`absolute left-3 top-1/2 -translate-y-1/2 ${isDark ? 'text-slate-500' : 'text-slate-400'}`} /><input type="text" placeholder="Tìm theo mã..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className={`w-full pl-9 py-2.5 rounded-lg border text-sm outline-none ${isDark ? 'bg-[#020617] border-slate-700' : 'bg-white'}`} /></div>
        <input type="number" placeholder="Năm..." value={filterYear} onChange={e => setFilterYear(e.target.value ? parseInt(e.target.value) : '')} className={`w-28 py-2.5 px-3 rounded-lg border text-sm outline-none ${isDark ? 'bg-[#020617] border-slate-700' : 'bg-white'}`} />
        <select value={filterScoreTypeId} onChange={e => setFilterScoreTypeId(e.target.value)} className={`py-2.5 px-3 rounded-lg border text-sm outline-none flex-1 min-w-[150px] ${isDark ? 'bg-[#020617] border-slate-700' : 'bg-white'}`}><option value="">Tất cả loại</option>{scoreTypes.map(t => <option key={t.id} value={t.id}>{t.name_type}</option>)}</select>
        <button onClick={fetchCompletedTasks} className={`px-4 py-2.5 rounded-lg font-semibold text-sm border ${isDark ? 'border-slate-700 text-slate-300 hover:bg-slate-800' : 'border-slate-300 hover:bg-slate-100'}`}><RefreshCw size={16} className={loading ? "animate-spin" : ""} /></button>
      </div>
      
      {error && <div className={`p-4 rounded-xl border ${isDark ? 'bg-red-900/20 text-red-400' : 'bg-red-50 text-red-600'}`}><AlertCircle size={20}/><span>{error}</span></div>}

      <div className={`rounded-2xl border overflow-hidden flex-1 ${isDark ? 'bg-[#0E152B] border-slate-800' : 'bg-white'}`}>
        <div className="overflow-auto h-full">
          <table className="w-full text-left border-collapse min-w-[900px]">
            <thead><tr className={`text-xs font-bold uppercase ${isDark ? 'bg-slate-900/50 text-slate-400' : 'bg-slate-50'}`}><th className="p-4 w-16 text-center">STT</th><th className="p-4">Mã nhiệm vụ</th><th className="p-4">Loại</th><th className="p-4 text-center">Năm</th><th className="p-4 text-center">Kỳ</th><th className="p-4">Ngày tạo</th><th className="p-4 text-center">Hành động</th></tr></thead>
            <tbody className={`text-sm ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
              {loading ? (<tr><td colSpan={7} className="p-8 text-center"><Loader2 className="animate-spin mx-auto"/></td></tr>) : 
               tasks.length === 0 ? (<tr><td colSpan={7} className="p-8 text-center opacity-60">Không có kết quả.</td></tr>) : 
               (tasks.map((task, idx) => (
                  <tr key={task.id} className={`border-b last:border-0 cursor-pointer ${isDark ? 'border-slate-800 hover:bg-blue-900/10' : 'hover:bg-blue-50/50'}`} onClick={() => onTaskSelect(task)}>
                      <td className="p-4 text-center opacity-70">{idx + 1}</td>
                      <td className={`p-4 font-mono font-bold ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>{task.code}</td>
                      <td className="p-4 font-medium">{task.score_type_name}</td><td className="p-4 text-center">{task.year}</td><td className="p-4 text-center">{task.period}</td>
                      <td className="p-4 opacity-70 text-xs">{task.created_at}</td>
                      <td className="p-4 text-center"><button className={`flex items-center mx-auto gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border ${isDark ? 'bg-blue-500/10 border-blue-500/50 text-blue-400 hover:bg-blue-500 hover:text-white' : 'bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white'}`}><Eye size={14} /> Xem kết quả</button></td>
                  </tr>
               )))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
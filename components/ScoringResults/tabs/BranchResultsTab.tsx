
import React, { useState, useEffect } from 'react';
import { ScoreTask } from '../../../types';
import { Search, GitBranch, AlertTriangle, Loader2, Eye } from 'lucide-react';
import { createClient } from '@supabase/supabase-js';

// SUPABASE CONFIG
const supabaseUrl = 'https://ecuynwromntcitdnxpor.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVjdXlud3JvbW50Y2l0ZG54cG9yIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NDkwNTU3OSwiZXhwIjoyMDgwNDgxNTc5fQ.idg1mEJd-kZ7NXp9ZrO47mXAOxhXyW4nWdmOy7QPWiw';
const supabase = createClient(supabaseUrl, supabaseKey, { auth: { persistSession: false } });

interface BranchResult {
    id: string;
    id_branch: string;
    total_score: number;
    audit_flag: boolean;
    branch: { name_branch: string } | null;
    score_rating: { description: string } | null;
}

interface BranchResultsTabProps {
  isDark: boolean;
  selectedTask: ScoreTask | null;
  onBranchSelect: (branchResult: { id_branch: string; name_branch: string; total_score: number; rank_description: string; }) => void;
}

export const BranchResultsTab: React.FC<BranchResultsTabProps> = ({ isDark, selectedTask, onBranchSelect }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [warningFilter, setWarningFilter] = useState<'all' | 'true' | 'false'>('all');
  const [results, setResults] = useState<BranchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (selectedTask) {
        const fetchBranchResults = async () => {
            setLoading(true);
            setError(null);
            try {
                const { data, error: queryError } = await supabase
                    .from('score_result_summary')
                    .select(`id, id_branch, total_score, audit_flag, branch:id_branch ( name_branch ), score_rating:rating ( description )`)
                    .eq('task_id', selectedTask.id)
                    .order('total_score', { ascending: false });

                if (queryError) throw queryError;
                
                const mappedData = (data || []).map((item: any) => ({
                    ...item,
                    branch: Array.isArray(item.branch) ? item.branch[0] : item.branch,
                    score_rating: Array.isArray(item.score_rating) ? item.score_rating[0] : item.score_rating,
                }));
                setResults(mappedData as BranchResult[]);

            } catch (err: any) {
                setError(err.message || 'Failed to fetch branch results.');
            } finally {
                setLoading(false);
            }
        };
        fetchBranchResults();
    }
  }, [selectedTask]);

  if (!selectedTask) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center opacity-50 animate-fade-in">
        <GitBranch size={48} className="mb-4" />
        <h3 className="font-bold">Chưa chọn nhiệm vụ</h3>
        <p className="text-sm">Vui lòng chọn một nhiệm vụ từ tab "Kết quả nhiệm vụ" để xem chi tiết.</p>
      </div>
    );
  }

  const filteredResults = results
    .filter(r => (r.branch?.name_branch || '').toLowerCase().includes(searchTerm.toLowerCase()))
    .filter(r => {
        if (warningFilter === 'all') return true;
        return warningFilter === 'true' ? r.audit_flag === true : r.audit_flag === false;
    });

  const getRankColor = (rank: string) => {
      const lowerRank = rank.toLowerCase();
      if (lowerRank.includes('tốt')) return 'text-emerald-500 bg-emerald-100 dark:bg-emerald-900/30';
      if (lowerRank.includes('khá')) return 'text-blue-500 bg-blue-100 dark:bg-blue-900/30';
      if (lowerRank.includes('trung bình')) return 'text-amber-500 bg-amber-100 dark:bg-amber-900/30';
      return 'text-slate-500 bg-slate-100 dark:bg-slate-800';
  };

  return (
    <div className="flex flex-col h-full gap-4 animate-fade-in">
      <div className={`p-4 rounded-xl border flex flex-col md:flex-row justify-between items-center gap-4 ${isDark ? 'bg-[#0f172a] border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
        <h3 className={`font-bold ${isDark ? 'text-white' : 'text-slate-800'}`}>Kết quả chi nhánh cho: <span className="font-mono text-blue-500">{selectedTask.code}</span></h3>
        <div className="flex items-center gap-3">
            <select
                value={warningFilter}
                onChange={e => setWarningFilter(e.target.value as any)}
                className={`w-40 py-2.5 px-3 rounded-lg border text-sm outline-none ${isDark ? 'bg-[#020617] border-slate-700' : 'bg-white'}`}
            >
                <option value="all">Tất cả cảnh báo</option>
                <option value="true">Có cảnh báo</option>
                <option value="false">Không cảnh báo</option>
            </select>
            <div className="relative w-64">
                <Search size={14} className={`absolute left-3 top-1/2 -translate-y-1/2 ${isDark ? 'text-slate-500' : 'text-slate-400'}`} />
                <input type="text" placeholder="Tìm chi nhánh..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className={`w-full pl-9 py-2 rounded-lg border text-sm outline-none ${isDark ? 'bg-[#020617] border-slate-700' : 'bg-white'}`} />
            </div>
        </div>
      </div>

      {error && <div className={`p-4 rounded-xl border text-red-500 ${isDark ? 'bg-red-900/20' : 'bg-red-50'}`}>{error}</div>}

      <div className={`rounded-2xl border overflow-hidden flex-1 ${isDark ? 'bg-[#0E152B] border-slate-800' : 'bg-white'}`}>
        <div className="overflow-auto h-full">
            <table className="w-full text-left border-collapse">
                <thead>
                    <tr className={`text-xs font-bold uppercase ${isDark ? 'bg-slate-900/50 text-slate-400' : 'bg-slate-50'}`}>
                        <th className="p-4 w-16 text-center">STT</th>
                        <th className="p-4">Chi nhánh</th>
                        <th className="p-4 text-center">Tổng điểm</th>
                        <th className="p-4">Xếp hạng</th>
                        <th className="p-4 text-center">Cảnh báo</th>
                        <th className="p-4 text-center">Hành động</th>
                    </tr>
                </thead>
                <tbody className={`text-sm ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                    {loading ? (<tr><td colSpan={6} className="p-8 text-center"><Loader2 className="animate-spin mx-auto"/></td></tr>) :
                     filteredResults.map((r, idx) => (
                        <tr key={r.id} className={`border-b last:border-0 ${isDark ? 'border-slate-800' : 'hover:bg-blue-50/50'}`}>
                            <td className="p-4 text-center opacity-70">{idx + 1}</td>
                            <td className="p-4 font-semibold">{r.branch?.name_branch || 'N/A'}</td>
                            <td className={`p-4 text-center font-bold font-tech text-lg ${isDark ? 'text-white' : 'text-slate-900'}`}>{r.total_score.toFixed(2)}</td>
                            <td className="p-4"><span className={`px-3 py-1.5 rounded-lg text-xs font-bold ${getRankColor(r.score_rating?.description || '')}`}>{r.score_rating?.description || 'N/A'}</span></td>
                            <td className="p-4 text-center">
                                {r.audit_flag && <span title="Cần xem xét"><AlertTriangle size={16} className="mx-auto text-amber-500" /></span>}
                            </td>
                            <td className="p-4 text-center">
                                <button 
                                    onClick={() => onBranchSelect({ id_branch: r.id_branch, name_branch: r.branch?.name_branch ?? 'N/A', total_score: r.total_score, rank_description: r.score_rating?.description ?? 'N/A' })}
                                    className={`flex items-center mx-auto gap-1.5 px-3 py-1.5 rounded text-xs font-bold border ${isDark ? 'bg-blue-500/10 border-blue-500/50 text-blue-400 hover:bg-blue-500 hover:text-white' : 'bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white'}`}
                                >
                                    <Eye size={14} /> Xem chi tiết
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
      </div>
    </div>
  );
};

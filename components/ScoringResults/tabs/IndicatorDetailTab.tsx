
import React, { useState, useEffect } from 'react';
import { ScoreTask } from '../../../types';
import { BarChartHorizontal, Loader2, AlertCircle } from 'lucide-react';
import { createClient } from '@supabase/supabase-js';

// SUPABASE CONFIG
const supabaseUrl = 'https://ecuynwromntcitdnxpor.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVjdXlud3JvbW50Y2l0ZG54cG9yIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NDkwNTU3OSwiZXhwIjoyMDgwNDgxNTc5fQ.idg1mEJd-kZ7NXp9ZrO47mXAOxhXyW4nWdmOy7QPWiw';
const supabase = createClient(supabaseUrl, supabaseKey, { auth: { persistSession: false } });

interface IndicatorDetailTabProps {
  isDark: boolean;
  selectedTask: ScoreTask | null;
  selectedBranch: { id_branch: string; name_branch: string; total_score: number; rank_description: string; } | null;
}

interface IndicatorDetailRow {
    id_indicator: string;
    name_indicator: string;
    raw_value: string | number;
    indicator_score: number; // FIX: Was mapped_value
    weighted_score: number;
    answer_text: string; // "Mức độ" from indicator_answer
}

const getErrorMessage = (error: any) => error?.message || "An unexpected error occurred.";

export const IndicatorDetailTab: React.FC<IndicatorDetailTabProps> = ({ isDark, selectedTask, selectedBranch }) => {
  const [details, setDetails] = useState<IndicatorDetailRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (selectedTask && selectedBranch) {
        const fetchDetails = async () => {
            setLoading(true);
            setError(null);
            setDetails([]);
            try {
                // Step 1: Fetch score details for the task and branch from 'score_result_detail'
                const { data: detailData, error: detailError } = await supabase
                    .from('score_result_detail')
                    .select('id_indicator, raw_value, indicator_score, weighted_score') // FIX: Changed mapped_value to indicator_score
                    .eq('task_id', selectedTask.id)
                    .eq('id_branch', selectedBranch.id_branch);
                if (detailError) throw detailError;
                if (!detailData || detailData.length === 0) {
                    setLoading(false);
                    return;
                }

                const indicatorIds = [...new Set(detailData.map(d => d.id_indicator))];

                // Step 2: Fetch indicator names from 'indicator' table
                const { data: indicatorNameData, error: indicatorNameError } = await supabase
                    .from('indicator')
                    .select('id_indicator, name_indicator')
                    .in('id_indicator', indicatorIds);
                if (indicatorNameError) throw indicatorNameError;
                const indicatorNameMap = new Map((indicatorNameData || []).map(i => [i.id_indicator, i.name_indicator]));

                // Step 3: Fetch indicator answers from 'indicator_answer' to map score to text
                const { data: answerData, error: answerError } = await supabase
                    .from('indicator_answer')
                    .select('indicator_id, score, answer_text')
                    .in('indicator_id', indicatorIds);
                if (answerError) throw answerError;
                
                // Create a nested map for efficient lookup: Map<indicator_id, Map<score, answer_text>>
                const answerMap = new Map<string, Map<number, string>>();
                (answerData || []).forEach(ans => {
                    if (!answerMap.has(ans.indicator_id)) {
                        answerMap.set(ans.indicator_id, new Map());
                    }
                    if (ans.score !== null) {
                        answerMap.get(ans.indicator_id)!.set(ans.score, ans.answer_text);
                    }
                });

                // Step 4: Combine all data on the client-side
                const combinedData: IndicatorDetailRow[] = detailData.map(detail => {
                    const indicatorId = detail.id_indicator;
                    const indicatorScore = detail.indicator_score; // FIX: Changed from detail.mapped_value
                    
                    let answerText = '-'; // Default value for "Mức độ"
                    if (answerMap.has(indicatorId) && indicatorScore !== null) {
                        const specificAnswerMap = answerMap.get(indicatorId)!;
                        if (specificAnswerMap.has(indicatorScore)) {
                            answerText = specificAnswerMap.get(indicatorScore)!;
                        }
                    }

                    return {
                        id_indicator: indicatorId,
                        name_indicator: indicatorNameMap.get(indicatorId) || 'Chỉ tiêu không xác định',
                        raw_value: detail.raw_value,
                        indicator_score: indicatorScore,
                        weighted_score: detail.weighted_score,
                        answer_text: answerText
                    };
                });

                setDetails(combinedData);

            } catch(err) {
                setError(getErrorMessage(err));
            } finally {
                setLoading(false);
            }
        };
        fetchDetails();
    }
  }, [selectedTask, selectedBranch]);

  if (!selectedBranch) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center opacity-50 animate-fade-in">
        <BarChartHorizontal size={48} className="mb-4" />
        <h3 className="font-bold">Chưa chọn chi nhánh</h3>
        <p className="text-sm">Vui lòng chọn một chi nhánh từ tab "Kết quả chi nhánh" để xem chi tiết.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full gap-4 animate-fade-in">
      <div className={`p-4 rounded-xl border ${isDark ? 'bg-[#0f172a] border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
        <h3 className={`font-bold ${isDark ? 'text-white' : 'text-slate-800'}`}>
          Chi tiết chỉ số cho: <span className="text-blue-500">{selectedBranch.name_branch}</span>
        </h3>
        <p className={`text-sm mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
          Tổng điểm: <span className="font-bold">{selectedBranch.total_score.toFixed(2)}</span> - Xếp hạng: <span className="font-bold">{selectedBranch.rank_description}</span>
        </p>
      </div>

      {error && <div className={`p-4 rounded-xl border text-red-500 ${isDark ? 'bg-red-900/20' : 'bg-red-50'}`}><AlertCircle size={16}/> {error}</div>}

      <div className={`rounded-2xl border overflow-hidden flex-1 ${isDark ? 'bg-[#0E152B] border-slate-800' : 'bg-white'}`}>
        <div className="overflow-auto h-full">
            {loading ? <div className="flex items-center justify-center h-full"><Loader2 className="animate-spin"/></div> : 
             details.length === 0 ? <div className="p-8 text-center opacity-60">Không có dữ liệu chi tiết.</div> : (
                <table className="w-full text-left border-collapse">
                    <thead className={`text-xs font-bold uppercase sticky top-0 z-10 ${isDark ? 'bg-slate-900/50 text-slate-400' : 'bg-slate-50'}`}>
                        <tr>
                            <th className="p-4 w-16 text-center">STT</th>
                            <th className="p-4">Tên chỉ tiêu</th>
                            <th className="p-4 text-center w-32">Giá trị</th>
                            <th className="p-4 text-center w-32">Điểm chấm</th>
                            <th className="p-4 text-center w-32">Trọng số</th>
                            <th className="p-4 w-48">Mức độ</th>
                        </tr>
                    </thead>
                    <tbody className={`text-sm ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                        {details.map((item, idx) => (
                           <tr key={item.id_indicator || idx} className={`border-b last:border-0 ${isDark ? 'border-slate-800' : 'border-slate-100'}`}>
                               <td className="p-4 text-center opacity-70">{idx + 1}</td>
                               <td className="p-4 font-medium">{item.name_indicator}</td>
                               <td className="p-4 text-center font-mono">{item.raw_value}</td>
                               <td className="p-4 text-center font-mono">{item.indicator_score?.toFixed(2)}</td>
                               <td className={`p-4 text-center font-mono font-bold ${isDark ? 'text-blue-300' : 'text-blue-700'}`}>
                                   {item.weighted_score?.toFixed(2)}
                               </td>
                               <td className="p-4 opacity-80">{item.answer_text}</td>
                           </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
      </div>
    </div>
  );
};

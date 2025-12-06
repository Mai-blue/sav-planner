
import React, { useState, useEffect } from 'react';
import { X, Save, Loader2, Info, MessageSquare } from 'lucide-react';
import { Indicator, IndicatorGroup, IndicatorAnswer } from '../../types';
import { GeneralInfoTab } from './tabs/GeneralInfoTab';
import { AnswerTableTab } from './tabs/AnswerTableTab';
import { createClient } from '@supabase/supabase-js';

// Supabase Init (Or pass client down)
const supabaseUrl = 'https://ecuynwromntcitdnxpor.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVjdXlud3JvbW50Y2l0ZG54cG9yIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NDkwNTU3OSwiZXhwIjoyMDgwNDgxNTc5fQ.idg1mEJd-kZ7NXp9ZrO47mXAOxhXyW4nWdmOy7QPWiw';
const supabase = createClient(supabaseUrl, supabaseKey, { auth: { persistSession: false } });

interface IndicatorModalProps {
  isDark: boolean;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  currentIndicator: Indicator | null;
  groups: IndicatorGroup[];
}

export const IndicatorModal: React.FC<IndicatorModalProps> = ({ 
  isDark, isOpen, onClose, onSuccess, currentIndicator, groups 
}) => {
  const [activeTab, setActiveTab] = useState<'general' | 'answer'>('general');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState<Indicator>({
    name_indicator: '', code_indicator: '', describe: '', id_group_indicator: '',
    type_indicator: '', status_indicator: 'Hoạt động', aggregation_time: '', order_num: 0, data_expression: ''
  });

  // Answer State
  const [answers, setAnswers] = useState<IndicatorAnswer[]>([]);
  const [deletedAnswerIds, setDeletedAnswerIds] = useState<string[]>([]);

  // INIT DATA
  useEffect(() => {
    if (isOpen) {
      setError(null);
      setDeletedAnswerIds([]);
      setActiveTab('general');

      if (currentIndicator) {
        // Edit Mode
        setFormData({
          name_indicator: currentIndicator.name_indicator,
          code_indicator: currentIndicator.code_indicator || '',
          describe: currentIndicator.describe || '',
          id_group_indicator: currentIndicator.id_group_indicator,
          type_indicator: currentIndicator.type_indicator,
          status_indicator: currentIndicator.status_indicator || 'Hoạt động',
          aggregation_time: currentIndicator.aggregation_time || '',
          order_num: currentIndicator.order_num || 0,
          data_expression: currentIndicator.data_expression || ''
        });
        if (currentIndicator.id_indicator) {
            fetchAnswers(currentIndicator.id_indicator);
        }
      } else {
        // Add Mode
        setFormData({
          name_indicator: '', code_indicator: '', describe: '',
          id_group_indicator: groups.length > 0 ? groups[0].id_group_indicator! : '',
          type_indicator: '', status_indicator: 'Hoạt động', aggregation_time: '', order_num: 0, data_expression: ''
        });
        setAnswers([]);
      }
    }
  }, [isOpen, currentIndicator]);

  const fetchAnswers = async (indicatorId: string) => {
      const { data, error } = await supabase.from('indicator_answer')
        .select('*')
        .eq('indicator_id', indicatorId)
        .order('display_order', { ascending: true });
      
      if (!error && data) setAnswers(data);
      else setAnswers([]);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setError(null);

    try {
      let savedId = currentIndicator?.id_indicator;
      
      // 1. SAVE MASTER (Indicator)
      const payload = { ...formData };

      if (savedId) {
        const { error } = await supabase.from('indicator').update(payload).eq('id_indicator', savedId);
        if (error) throw error;
      } else {
        const { data, error } = await supabase.from('indicator').insert([payload]).select('id_indicator').single();
        if (error) throw error;
        savedId = data.id_indicator;
      }

      // 2. SAVE DETAILS (Answers)
      if (savedId) {
          // Delete removed
          if (deletedAnswerIds.length > 0) {
              await supabase.from('indicator_answer').delete().in('id_indicator_answer', deletedAnswerIds);
          }

          // Upsert current
          if (answers.length > 0) {
              const answersToSave = answers.map(ans => ({
                  indicator_id: savedId, // Ensure Foreign Key
                  id_indicator_answer: ans.id_indicator_answer?.startsWith('temp_') ? undefined : ans.id_indicator_answer,
                  answer_text: ans.answer_text,
                  display_order: ans.display_order,
                  score: ans.score,
                  max_value: ans.max_value,
                  min_value: ans.min_value,
                  condition_expr: ans.condition_expr
              }));
              
              const { error: ansError } = await supabase.from('indicator_answer').upsert(answersToSave);
              if (ansError) throw ansError;
          }
      }

      onSuccess();
      onClose();
    } catch (err: any) {
        setError(err.message || "Có lỗi xảy ra khi lưu");
    } finally {
        setIsSaving(false);
    }
  };

  const handleDeleteAnswer = (index: number) => {
      const ans = answers[index];
      if (ans.id_indicator_answer && !ans.id_indicator_answer.startsWith('temp_')) {
          setDeletedAnswerIds(prev => [...prev, ans.id_indicator_answer!]);
      }
      setAnswers(answers.filter((_, i) => i !== index));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>
      <div className={`relative w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden flex flex-col h-[85vh] ${isDark ? 'bg-[#0f172a] border border-slate-700' : 'bg-white'}`}>
         
         {/* Header */}
         <div className={`p-5 flex justify-between items-center flex-shrink-0 ${isDark ? 'bg-slate-900/50' : 'bg-slate-50'}`}>
             <div>
                <h3 className={`text-lg font-bold font-tech ${isDark ? 'text-white' : 'text-slate-800'}`}>
                    {currentIndicator ? 'Cập nhật chỉ tiêu' : 'Thêm mới chỉ tiêu'}
                </h3>
                <p className={`text-xs mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    {currentIndicator ? `Mã: ${currentIndicator.code_indicator}` : 'Thiết lập thông tin chỉ tiêu đánh giá'}
                </p>
             </div>
             <button onClick={onClose} className={`p-2 rounded-full transition-colors ${isDark ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-200 text-slate-500'}`}>
                <X size={20} />
             </button>
         </div>

         {/* Navigation */}
         <div className={`flex border-b px-5 flex-shrink-0 ${isDark ? 'border-slate-800' : 'border-slate-100'}`}>
             <button onClick={() => setActiveTab('general')} className={`flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition-colors ${activeTab === 'general' ? (isDark ? 'border-blue-500 text-blue-400' : 'border-[#0056FF] text-[#0056FF]') : 'border-transparent opacity-60'}`}><Info size={16} /> Thông tin chung</button>
             <button onClick={() => setActiveTab('answer')} className={`flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition-colors ${activeTab === 'answer' ? (isDark ? 'border-blue-500 text-blue-400' : 'border-[#0056FF] text-[#0056FF]') : 'border-transparent opacity-60'}`}><MessageSquare size={16} /> Câu trả lời</button>
         </div>

         {/* Body */}
         <div className="p-6 overflow-y-auto custom-scrollbar flex-1">
            <form id="indicatorForm" onSubmit={handleSave} className="flex flex-col gap-5 h-full">
                <div className={activeTab === 'general' ? 'block' : 'hidden'}>
                    <GeneralInfoTab 
                        isDark={isDark} 
                        formData={formData} 
                        setFormData={setFormData} 
                        groups={groups} 
                    />
                </div>
                <div className={activeTab === 'answer' ? 'block h-full' : 'hidden h-full'}>
                    <AnswerTableTab 
                        isDark={isDark} 
                        answers={answers} 
                        setAnswers={setAnswers} 
                        onDelete={handleDeleteAnswer} 
                    />
                </div>
            </form>
         </div>

         {/* Footer */}
         <div className={`p-5 border-t flex justify-between items-center flex-shrink-0 ${isDark ? 'border-slate-800 bg-slate-900/50' : 'border-slate-100 bg-slate-50'}`}>
             {error && <span className="text-red-500 text-xs">{error}</span>}
             {!error && <div className="text-xs opacity-50 italic">Điền đầy đủ thông tin bắt buộc (*)</div>}
             
             <div className="flex gap-3 ml-auto">
                <button type="button" onClick={onClose} className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors ${isDark ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-200 text-slate-600'}`}>Hủy bỏ</button>
                <button type="submit" form="indicatorForm" disabled={isSaving} className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-bold text-white shadow-lg bg-[#0056FF] hover:bg-blue-600`}>{isSaving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />} <span>Lưu thay đổi</span></button>
             </div>
         </div>
      </div>
    </div>
  );
};

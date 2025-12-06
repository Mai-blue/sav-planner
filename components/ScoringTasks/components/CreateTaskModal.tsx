

import React from 'react';
import { X, AlertTriangle, Database, ArrowRight, Loader2 } from 'lucide-react';
import { ScoreType } from '../../../types';

interface CreateFormState {
  scoreTypeId: string;
  year: number;
  period: string;
}

interface CreateTaskModalProps {
  isDark: boolean;
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  isCreating: boolean;
  scoreTypes: ScoreType[];
  createForm: CreateFormState;
  setCreateForm: (form: CreateFormState) => void;
  dataValidationError: boolean;
  onNavigateToData: () => void;
  setDataValidationError: (val: boolean) => void;
}

export const CreateTaskModal: React.FC<CreateTaskModalProps> = ({
  isDark,
  isOpen,
  onClose,
  onSave,
  isCreating,
  scoreTypes,
  createForm,
  setCreateForm,
  dataValidationError,
  onNavigateToData,
  setDataValidationError
}) => {
  if (!isOpen) return null;

  const handleNavigate = () => {
    onClose();
    onNavigateToData();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>
        <div className={`relative w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden flex flex-col ${isDark ? 'bg-[#0f172a] border border-slate-700' : 'bg-white'}`}>
            <div className={`p-5 border-b flex justify-between items-center ${isDark ? 'border-slate-800 bg-slate-900/50' : 'border-slate-100 bg-slate-50'}`}>
                <h3 className={`text-lg font-bold font-tech ${isDark ? 'text-white' : 'text-slate-800'}`}>Tạo nhiệm vụ mới</h3>
                <button onClick={onClose}><X size={20} className={isDark ? 'text-slate-400' : 'text-slate-500'}/></button>
            </div>
            
            <div className="p-6 flex flex-col gap-6">
                {dataValidationError && (
                    <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 flex flex-col gap-3">
                        <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-bold">
                            <AlertTriangle size={20} />
                            <span>Chưa có dữ liệu phù hợp!</span>
                        </div>
                        <p className="text-sm text-amber-700 dark:text-amber-300">
                            Hệ thống không tìm thấy dữ liệu chấm điểm (score_raw) cho năm đã chọn. Vui lòng tải lên file Excel trước.
                        </p>
                        <button
                          onClick={handleNavigate}
                          className="flex items-center justify-center gap-2 mt-2 w-full px-4 py-2 rounded-lg text-sm font-bold border bg-white/50 dark:bg-black/20 border-amber-300 dark:border-amber-600 text-amber-700 dark:text-amber-300 hover:bg-white dark:hover:bg-black/30"
                        >
                            <Database size={16} />
                            Chuyển đến trang Upload
                            <ArrowRight size={16} />
                        </button>
                    </div>
                )}

                <div>
                    <label className={`text-xs font-bold uppercase mb-1.5 block ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Loại chấm điểm <span className="text-red-500">*</span></label>
                    <select 
                        className={`w-full p-3 rounded-lg border outline-none ${isDark ? 'bg-[#020617] border-slate-700 text-white' : 'bg-white border-slate-300'}`}
                        value={createForm.scoreTypeId}
                        onChange={e => {
                            setCreateForm({...createForm, scoreTypeId: e.target.value});
                            setDataValidationError(false);
                        }}
                    >
                        <option value="">-- Chọn loại chấm điểm --</option>
                        {scoreTypes.map(t => <option key={t.id} value={t.id}>{t.code_type} - {t.name_type}</option>)}
                    </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className={`text-xs font-bold uppercase mb-1.5 block ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Năm <span className="text-red-500">*</span></label>
                        <select 
                            className={`w-full p-3 rounded-lg border outline-none ${isDark ? 'bg-[#020617] border-slate-700 text-white' : 'bg-white border-slate-300'}`}
                            value={createForm.year}
                            onChange={e => {
                                setCreateForm({...createForm, year: parseInt(e.target.value)});
                                setDataValidationError(false);
                            }}
                        >
                            {[2020, 2021, 2022, 2023, 2024, 2025, 2026].map(y => (
                                <option key={y} value={y}>{y}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className={`text-xs font-bold uppercase mb-1.5 block ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Kỳ</label>
                        <input 
                            type="text" 
                            value="Năm (Y)"
                            disabled
                            className={`w-full p-3 rounded-lg border outline-none opacity-60 cursor-not-allowed ${isDark ? 'bg-[#020617] border-slate-700 text-white' : 'bg-slate-100 border-slate-300'}`}
                        />
                    </div>
                </div>
            </div>

            <div className={`p-5 border-t flex justify-end gap-3 ${isDark ? 'border-slate-800 bg-slate-900/50' : 'border-slate-100 bg-slate-50'}`}>
                <button onClick={onClose} className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors ${isDark ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-200 text-slate-600'}`}>Hủy</button>
                <button 
                    onClick={onSave} 
                    disabled={isCreating}
                    className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-bold text-white shadow-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-70`}
                >
                    {isCreating && <Loader2 size={16} className="animate-spin" />}
                    Lưu nhiệm vụ
                </button>
            </div>
        </div>
    </div>
  );
};
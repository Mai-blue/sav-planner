

import React, { useRef, useState, useEffect } from 'react';
import { Search, Filter, RefreshCw, Settings, Download, Upload, Loader2, Target } from 'lucide-react';
import { Bank, Branch, Indicator } from '../../../types';

interface DetailFiltersProps {
  isDark: boolean;
  selectedYear: number | '';
  setSelectedYear: (val: number | '') => void;
  selectedBank: string;
  setSelectedBank: (val: string) => void;
  selectedBranch: string;
  setSelectedBranch: (val: string) => void;
  selectedIndicator: string;
  setSelectedIndicator: (val: string) => void;
  banks: Bank[];
  branches: Branch[];
  indicators: Indicator[];
  onRefresh: () => void;
  allColumns: {id: string, label: string}[];
  visibleColumns: string[];
  setVisibleColumns: (cols: string[]) => void;
  onDownload: () => void;
  onUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  uploading: boolean;
  autoTriggerUpload?: boolean;
  onAutoTriggerHandled?: () => void;
}

export const DetailFilters: React.FC<DetailFiltersProps> = ({
  isDark,
  selectedYear, setSelectedYear,
  selectedBank, setSelectedBank,
  selectedBranch, setSelectedBranch,
  selectedIndicator, setSelectedIndicator,
  banks, branches, indicators,
  onRefresh,
  allColumns, visibleColumns, setVisibleColumns,
  onDownload, onUpload, uploading,
  autoTriggerUpload = false,
  onAutoTriggerHandled = () => {}
}) => {
  const [showColMenu, setShowColMenu] = useState(false);
  const colMenuRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
        if (colMenuRef.current && !colMenuRef.current.contains(event.target as Node)) {
            setShowColMenu(false);
        }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Handle auto trigger upload
  useEffect(() => {
      if (autoTriggerUpload && fileInputRef.current) {
          // Add a small delay to ensure UI is ready
          setTimeout(() => {
              fileInputRef.current?.click();
              onAutoTriggerHandled();
          }, 300);
      }
  }, [autoTriggerUpload]);

  const filteredBranchOptions = selectedBank 
      ? branches.filter(b => b.id_bank === selectedBank) 
      : branches;

  return (
    <div className="flex flex-col gap-4 flex-shrink-0">
        {/* Top Action Bar */}
        <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4">
            <div>
                <h2 className={`text-2xl font-bold font-tech ${isDark ? 'text-white' : 'text-slate-800'}`}>Bảng dữ liệu tải lên</h2>
            </div>
            <div className="flex gap-3">
                <input type="file" ref={fileInputRef} onChange={onUpload} className="hidden" accept=".xlsx, .xls"/>
                <button onClick={onDownload} className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-bold border ${isDark ? 'border-slate-700 text-slate-300 hover:bg-slate-800' : 'border-slate-300 text-slate-700 hover:bg-slate-50'}`}>
                    <Download size={18}/> <span className="hidden sm:inline">Mẫu Excel</span>
                </button>
                <button onClick={() => fileInputRef.current?.click()} disabled={uploading} className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-bold text-white shadow-lg ${isDark ? 'bg-blue-600 hover:bg-blue-500' : 'bg-[#0056FF] hover:bg-blue-600'}`}>
                    {uploading ? <Loader2 size={18} className="animate-spin"/> : <Upload size={18}/>} 
                    {uploading ? 'Đang xử lý...' : 'Upload'}
                </button>
            </div>
        </div>

        {/* Filters Bar */}
        <div className={`p-4 rounded-xl border flex flex-wrap gap-4 items-center ${isDark ? 'bg-[#0f172a] border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
            {/* Year */}
            <div className="flex items-center gap-2">
                <span className={`text-sm font-bold ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Năm:</span>
                <input type="number" placeholder="Tất cả" value={selectedYear} onChange={e => setSelectedYear(e.target.value ? parseInt(e.target.value) : '')} className={`w-20 p-2 rounded-lg border text-sm outline-none font-semibold ${isDark ? 'bg-[#020617] border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'}`}/>
            </div>

            {/* Bank */}
            <div className="flex items-center gap-2">
                <span className={`text-sm font-bold ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Ngân hàng:</span>
                <select value={selectedBank} onChange={e => { setSelectedBank(e.target.value); setSelectedBranch(''); }} className={`w-40 xl:w-48 p-2 rounded-lg border text-sm outline-none appearance-none font-semibold ${isDark ? 'bg-[#020617] border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'}`}>
                    <option value="">Tất cả</option>
                    {banks.map(b => <option key={b.id_bank} value={b.id_bank}>{b.short_name_bank}</option>)}
                </select>
            </div>

            {/* Branch */}
            <div className="flex items-center gap-2">
                <span className={`text-sm font-bold ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Chi nhánh:</span>
                <select value={selectedBranch} onChange={e => setSelectedBranch(e.target.value)} className={`w-40 xl:w-48 p-2 rounded-lg border text-sm outline-none appearance-none font-semibold ${isDark ? 'bg-[#020617] border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'}`}>
                    <option value="">Tất cả</option>
                    {filteredBranchOptions.map(b => <option key={b.id_branch} value={b.id_branch}>{b.name_branch}</option>)}
                </select>
            </div>

            {/* Indicator */}
            <div className="flex items-center gap-2">
                <span className={`text-sm font-bold ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Mã chỉ tiêu:</span>
                <div className="relative">
                    <select 
                        value={selectedIndicator} 
                        onChange={e => setSelectedIndicator(e.target.value)} 
                        className={`w-40 xl:w-48 p-2 pl-8 rounded-lg border text-sm outline-none appearance-none font-mono font-semibold ${isDark ? 'bg-[#020617] border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'}`}
                    >
                        <option value="">Tất cả</option>
                        {indicators.map(i => <option key={i.id_indicator} value={i.id_indicator!}>{i.code_indicator}</option>)}
                    </select>
                    <Target size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 opacity-50 pointer-events-none"/>
                </div>
            </div>

            <button onClick={onRefresh} className={`p-2 rounded-lg transition-colors border ${isDark ? 'border-slate-700 hover:bg-slate-800 text-slate-300' : 'border-slate-300 hover:bg-slate-100 text-slate-600'}`} title="Làm mới"><RefreshCw size={16}/></button>

            {/* Column Visibility Menu */}
            <div className="ml-auto relative" ref={colMenuRef}>
                <button onClick={() => setShowColMenu(!showColMenu)} className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm font-bold transition-colors ${isDark ? 'border-slate-700 hover:bg-slate-800 text-slate-300' : 'border-slate-300 hover:bg-white text-slate-600'}`}>
                    <Settings size={16}/> <span className="hidden sm:inline">Cấu hình cột</span>
                </button>
                {showColMenu && (
                    <div className={`absolute right-0 top-full mt-2 w-64 max-h-80 overflow-y-auto rounded-xl shadow-xl border p-3 z-50 ${isDark ? 'bg-[#0f172a] border-slate-700' : 'bg-white border-slate-200'}`}>
                        <div className="flex justify-between mb-2 sticky top-0 bg-inherit z-10 pb-2 border-b border-dashed border-slate-200 dark:border-slate-700">
                            <button onClick={() => setVisibleColumns(allColumns.map(c => c.id))} className="text-xs text-blue-500 font-bold hover:underline">Hiện tất cả</button>
                            <button onClick={() => setVisibleColumns([])} className="text-xs text-red-500 font-bold hover:underline">Ẩn tất cả</button>
                        </div>
                        <div className="flex flex-col gap-1">
                            {allColumns.map(col => (
                                <label key={col.id} className={`flex items-center gap-2 text-xs p-1 rounded hover:bg-black/5 cursor-pointer ${isDark ? 'text-slate-300 hover:bg-white/10' : 'text-slate-700'}`}>
                                    <input 
                                        type="checkbox" 
                                        checked={visibleColumns.includes(col.id)} 
                                        onChange={(e) => {
                                            if(e.target.checked) setVisibleColumns([...visibleColumns, col.id]);
                                            else setVisibleColumns(visibleColumns.filter(c => c !== col.id));
                                        }} 
                                        className="rounded accent-blue-600"
                                    />
                                    {col.label}
                                </label>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    </div>
  );
};
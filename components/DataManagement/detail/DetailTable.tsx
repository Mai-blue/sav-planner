
import React from 'react';
import { Loader2, Database } from 'lucide-react';

interface DetailTableProps {
  isDark: boolean;
  loading: boolean;
  data: any[];
  visibleColumns: string[];
  startIndex: number;
}

export const DetailTable: React.FC<DetailTableProps> = ({
  isDark,
  loading,
  data,
  visibleColumns,
  startIndex
}) => {
  const isVisible = (col: string) => visibleColumns.includes(col);

  return (
    <div className={`rounded-2xl border shadow-sm flex-1 flex flex-col relative min-h-0 overflow-hidden ${isDark ? 'bg-[#0E152B] border-slate-800' : 'bg-white border-slate-200'}`}>
        <div className="absolute inset-0 overflow-auto custom-scrollbar">
            {loading ? (
                <div className="flex flex-col items-center justify-center h-full min-h-[300px]"><Loader2 size={32} className="animate-spin text-blue-500 mb-2"/><p className="opacity-60">Đang tải dữ liệu...</p></div>
            ) : data.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full min-h-[300px] opacity-60"><Database size={48} className="mb-2"/><p>Không có dữ liệu hiển thị.</p></div>
            ) : (
                <table className="w-full text-left border-collapse text-sm whitespace-nowrap">
                    <thead className={`sticky top-0 z-30 border-b ${isDark ? 'bg-[#0E152B] border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                        <tr className={`text-xs font-bold uppercase tracking-wider ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                            <th className={`px-6 py-4 w-12 text-center sticky left-0 z-40 ${isDark ? 'bg-[#0E152B]' : 'bg-slate-50'}`}>#</th>
                            
                            {isVisible('branch_name') && <th className="px-6 py-4 min-w-[300px]">Tên chi nhánh</th>}
                            {isVisible('year') && <th className="px-6 py-4 w-24 text-center">Năm</th>}
                            {isVisible('period') && <th className="px-6 py-4 w-24 text-center">Kỳ</th>}
                            {isVisible('indicator_code') && <th className="px-6 py-4 w-40">Mã chỉ tiêu</th>}
                            {isVisible('raw_value') && <th className="px-6 py-4 w-40 text-right">Giá trị</th>}
                            {isVisible('source') && <th className="px-6 py-4 w-40 text-center">Nguồn</th>}
                            {isVisible('uploaded_at') && <th className="px-6 py-4 w-48 text-right">Ngày tạo</th>}
                        </tr>
                    </thead>
                    <tbody className={isDark ? 'text-slate-300' : 'text-slate-700'}>
                        {data.map((row, idx) => (
                            <tr key={row.id || idx} className={`border-b last:border-0 hover:bg-blue-50/50 dark:hover:bg-blue-900/10 transition-colors ${isDark ? 'border-slate-800' : 'border-slate-100'}`}>
                                <td className={`px-6 py-4 text-center sticky left-0 z-20 ${isDark ? 'bg-[#0E152B]' : 'bg-white'} group-hover:bg-inherit opacity-60`}>{startIndex + idx + 1}</td>
                                
                                {isVisible('branch_name') && <td className="px-6 py-4 font-semibold">{row.branch_name}</td>}
                                {isVisible('year') && <td className="px-6 py-4 text-center tabular-nums">{row.year}</td>}
                                {isVisible('period') && <td className="px-6 py-4 text-center tabular-nums">{row.period}</td>}
                                {isVisible('indicator_code') && <td className={`px-6 py-4 font-mono font-bold ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>{row.indicator_code}</td>}
                                {isVisible('raw_value') && <td className="px-6 py-4 text-right font-mono font-medium tabular-nums">{row.raw_value}</td>}
                                {isVisible('source') && <td className="px-6 py-4 text-center"><span className={`px-2 py-1 rounded text-xs font-bold ${isDark ? 'bg-slate-800 text-slate-400' : 'bg-slate-100 text-slate-500'}`}>{row.source}</span></td>}
                                {isVisible('uploaded_at') && <td className="px-6 py-4 text-right text-xs opacity-60 font-mono">{row.uploaded_at}</td>}
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    </div>
  );
};

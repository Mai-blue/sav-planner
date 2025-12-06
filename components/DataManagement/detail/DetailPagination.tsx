
import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface DetailPaginationProps {
  isDark: boolean;
  currentPage: number;
  itemsPerPage: number;
  totalItems: number;
  onPageChange: (page: number) => void;
  onItemsPerPageChange: (items: number) => void;
}

export const DetailPagination: React.FC<DetailPaginationProps> = ({
  isDark,
  currentPage,
  itemsPerPage,
  totalItems,
  onPageChange,
  onItemsPerPageChange
}) => {
  const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
  const startRecord = (currentPage - 1) * itemsPerPage + 1;
  const endRecord = Math.min(currentPage * itemsPerPage, totalItems);

  return (
    <div className={`p-4 rounded-xl border flex flex-col sm:flex-row justify-between items-center gap-4 text-xs font-medium flex-shrink-0 ${isDark ? 'bg-[#0E152B] border-slate-800 text-slate-400' : 'bg-white border-slate-200 text-slate-500'}`}>
        <div className="flex items-center gap-2">
           <span>Hiển thị</span>
           <select 
             value={itemsPerPage} 
             onChange={(e) => onItemsPerPageChange(Number(e.target.value))} 
             className={`rounded border p-1 outline-none ${isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-300'}`}
           >
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
              <option value={200}>200</option>
              <option value={500}>500</option>
              <option value={1000}>1000</option>
           </select>
           <span>/ trang. Hiển thị <b>{totalItems > 0 ? `${startRecord}-${endRecord}` : '0'}</b> trên tổng <b>{totalItems}</b> dòng.</span>
        </div>
        
        <div className="flex items-center gap-2">
           <button 
             onClick={() => onPageChange(Math.max(1, currentPage - 1))} 
             disabled={currentPage === 1} 
             className={`p-1.5 rounded border disabled:opacity-50 transition-colors ${isDark ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-200 hover:bg-slate-50'}`}
           >
             <ChevronLeft size={16}/>
           </button>
           
           <span>Trang {currentPage} / {totalPages}</span>
           
           <button 
             onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))} 
             disabled={currentPage === totalPages} 
             className={`p-1.5 rounded border disabled:opacity-50 transition-colors ${isDark ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-200 hover:bg-slate-50'}`}
           >
             <ChevronRight size={16}/>
           </button>
        </div>
    </div>
  );
};

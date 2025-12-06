

import React, { useState, useRef, useEffect } from 'react';
import { 
  PlusCircle, 
  CheckCircle, 
  Filter, 
  Search, 
  Download, 
  Settings, 
  MoreHorizontal, 
  ChevronLeft, 
  ChevronRight,
  Send,
  XCircle,
  AlertCircle,
  X,
  Check
} from 'lucide-react';
import { Task, TaskStatus } from '../../types';

interface TaskListPageProps {
  isDark: boolean;
}

// --- MOCK DATA BASED ON USER SAMPLE ---
const MOCK_TASKS: Task[] = [
  { id: '1', code: 'SCR.251106.00005', unit: 'Ngân hàng TMCP Đầu tư và Phát triển Việt Nam', date: '06-11-2025 00:00:00', performer: 'admin', status: 'in_progress' },
  { id: '2', code: 'SCR.251204.00001', unit: 'Ngân hàng TMCP Đầu tư và Phát triển Việt Nam', date: '04-12-2025 00:00:00', performer: 'thudt', status: 'approved' },
  { id: '3', code: 'SCR.251106.00007', unit: 'Ngân hàng TMCP Đầu tư và Phát triển Việt Nam', date: '06-11-2025 00:00:00', performer: 'admin', status: 'pending' },
  { id: '4', code: 'SCR.251106.00010', unit: 'Ngân hàng TMCP Quân đội', date: '06-11-2025 00:00:00', performer: 'thudt', status: 'approved' },
  { id: '5', code: 'SCR.251106.00008', unit: 'Ngân hàng TMCP Quân đội', date: '06-11-2025 00:00:00', performer: 'thudt', status: 'sta_006' },
  { id: '6', code: 'SCR.251106.00006', unit: 'Ngân hàng TMCP Đầu tư và Phát triển Việt Nam', date: '06-11-2025 00:00:00', performer: 'tuyenbv', status: 'approved' },
  { id: '7', code: 'SCR.251021.00015', unit: 'Ngân hàng TMCP Ngoại thương Việt Nam', date: '21-10-2025 00:00:00', performer: 'admin', status: 'in_progress' },
  { id: '8', code: 'SCR.251015.00014', unit: 'Ngân hàng Nông nghiệp và Phát triển Nông thôn', date: '15-10-2025 00:00:00', performer: 'hiepdc', status: 'pending' },
  { id: '9', code: 'SCR.250930.00012', unit: 'Ngân hàng TMCP Kỹ thương Việt Nam', date: '30-09-2025 00:00:00', performer: 'thudt', status: 'approved' },
  { id: '10', code: 'SCR.250928.00011', unit: 'Ngân hàng TMCP Sài Gòn Thương Tín', date: '28-09-2025 00:00:00', performer: 'tuyenbv', status: 'approved' },
  { id: '11', code: 'SCR.250815.00009', unit: 'Ngân hàng TMCP Á Châu', date: '15-08-2025 00:00:00', performer: 'admin', status: 'sta_006' },
  { id: '12', code: 'SCR.250801.00004', unit: 'Ngân hàng TMCP Hàng hải Việt Nam', date: '01-08-2025 00:00:00', performer: 'hiepdc', status: 'in_progress' },
];

export const TaskListPage: React.FC<TaskListPageProps> = ({ isDark }) => {
  // State
  const [isFilterOpen, setIsFilterOpen] = useState(true); // Default open
  const [selectedRows, setSelectedRows] = useState<string[]>([]);
  
  // Column Configuration State
  const [showColMenu, setShowColMenu] = useState(false);
  const colMenuRef = useRef<HTMLDivElement>(null);
  const [visibleCols, setVisibleCols] = useState({
    code: true,
    unit: true,
    date: true,
    performer: true,
    status: true,
    actions: true
  });

  // Modal State
  const [modal, setModal] = useState<{isOpen: boolean, type: 'approve' | 'cancel' | null, taskCode: string | null}>({
    isOpen: false,
    type: null,
    taskCode: null
  });

  // Click outside to close col menu
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (colMenuRef.current && !colMenuRef.current.contains(event.target as Node)) {
        setShowColMenu(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Handlers
  const toggleRowSelection = (id: string) => {
    if (selectedRows.includes(id)) setSelectedRows(selectedRows.filter(rowId => rowId !== id));
    else setSelectedRows([...selectedRows, id]);
  };

  const toggleSelectAll = () => {
    if (selectedRows.length === MOCK_TASKS.length) setSelectedRows([]);
    else setSelectedRows(MOCK_TASKS.map(t => t.id));
  };

  const openModal = (type: 'approve' | 'cancel', taskCode: string) => {
    setModal({ isOpen: true, type, taskCode });
  };

  const closeModal = () => {
    setModal({ isOpen: false, type: null, taskCode: null });
  };

  // --- HELPER COMPONENTS ---

  const StatusBadge = ({ status }: { status: TaskStatus }) => {
    const config: Record<string, { color: string, bg: string, label: string }> = {
      in_progress: { color: 'text-blue-500', bg: isDark ? 'bg-blue-950/30' : 'bg-blue-50', label: 'Đang thực hiện' },
      pending: { color: 'text-amber-500', bg: isDark ? 'bg-amber-950/30' : 'bg-amber-50', label: 'Chờ phê duyệt' },
      approved: { color: 'text-emerald-500', bg: isDark ? 'bg-emerald-950/30' : 'bg-emerald-50', label: 'Đã phê duyệt' },
      sta_006: { color: 'text-purple-500', bg: isDark ? 'bg-purple-950/30' : 'bg-purple-50', label: 'STA.006' },
    };
    const style = config[status] || config['in_progress'];
    
    return (
      <span className={`px-3 py-1.5 rounded-md text-xs font-bold inline-flex items-center gap-1.5 border ${style.color} ${style.bg} ${isDark ? 'border-transparent' : 'border-current/10'}`}>
         {style.label}
      </span>
    );
  };

  const FilterInput = ({ label, type = "text", placeholder, icon, colSpan = "col-span-1" }: any) => (
    <div className={`flex flex-col gap-1.5 ${colSpan}`}>
       <label className={`text-xs font-bold uppercase tracking-wide ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{label}</label>
       <div className="relative">
          <input 
            type={type} 
            placeholder={placeholder}
            className={`w-full text-sm rounded-lg px-3 py-2.5 border outline-none transition-all
              ${isDark 
                ? 'bg-[#020617] border-slate-700 text-white placeholder:text-slate-600 focus:border-blue-500 focus:ring-1 focus:ring-blue-500' 
                : 'bg-white border-slate-300 text-slate-800 placeholder:text-slate-400 focus:border-[#0056FF] focus:ring-1 focus:ring-[#0056FF]'
              }
              ${icon ? 'pl-9' : ''}
            `}
          />
          {icon && (
            <div className={`absolute left-3 top-1/2 -translate-y-1/2 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
               {icon}
            </div>
          )}
       </div>
    </div>
  );

  return (
    <div className="p-6 md:p-8 flex flex-col h-full gap-6 relative">
      
      {/* 1. HEADER & TOOLBAR (No Tabs) */}
      <div className="flex flex-col gap-6 animate-fade-in">
        
        <div className="flex justify-between items-center">
            <h2 className={`text-2xl font-bold font-tech ${isDark ? 'text-white' : 'text-slate-800'}`}>Danh sách nhiệm vụ</h2>
            
            {/* Toolbar Buttons */}
            <div className="flex items-center gap-3">
               <button 
                 onClick={() => setIsFilterOpen(!isFilterOpen)}
                 className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all border
                   ${isDark 
                     ? isFilterOpen ? 'bg-blue-900/20 border-blue-500/50 text-blue-400' : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                     : isFilterOpen ? 'bg-blue-50 border-blue-200 text-[#0056FF]' : 'bg-white border-slate-300 text-slate-600 hover:bg-slate-50'
                   }
                 `}
               >
                 <Filter size={18} />
                 Bộ lọc
               </button>

               <button 
                 disabled={selectedRows.length === 0}
                 onClick={() => openModal('approve', selectedRows.length > 1 ? `${selectedRows.length} nhiệm vụ` : 'nhiệm vụ đã chọn')}
                 className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all border disabled:opacity-50 disabled:cursor-not-allowed
                   ${isDark 
                     ? 'bg-emerald-900/20 border-emerald-500/30 text-emerald-400 hover:bg-emerald-900/40' 
                     : 'bg-emerald-50 border-emerald-200 text-emerald-600 hover:bg-emerald-100'
                   }
                 `}
               >
                 <CheckCircle size={18} />
                 Phê duyệt
               </button>

               <button className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-bold uppercase tracking-wide text-white shadow-lg transition-all hover:-translate-y-0.5
                 ${isDark 
                    ? 'bg-gradient-to-r from-blue-600 to-blue-500 shadow-blue-900/30' 
                    : 'bg-[#0056FF] hover:bg-blue-600 shadow-blue-200'
                 }
               `}>
                 <PlusCircle size={18} />
                 Thêm mới
               </button>
            </div>
        </div>

        {/* 2. FILTER PANEL (UPDATED LAYOUT) */}
        <div className={`grid transition-all duration-300 ease-in-out overflow-hidden ${isFilterOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
           <div className={`min-h-0 p-6 rounded-2xl border mb-1 ${isDark ? 'bg-[#0f172a] border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
              
              <div className="grid grid-cols-12 gap-6 mb-6">
                  {/* Row 1: Unit (2 parts) - Code (1 part) */}
                  <FilterInput colSpan="col-span-12 md:col-span-8" label="Đơn vị chấm điểm" placeholder="Chọn đơn vị..." icon={<Search size={14}/>} />
                  <FilterInput colSpan="col-span-12 md:col-span-4" label="Mã chấm điểm" placeholder="Nhập mã..." />

                  {/* Row 2: Dates and Status (Equal 3 parts) */}
                  <div className="col-span-12 md:col-span-4 flex flex-col gap-1.5">
                      <label className={`text-xs font-bold uppercase tracking-wide ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Từ ngày</label>
                      <input type="date" className={`w-full text-sm rounded-lg px-3 py-2.5 border outline-none ${isDark ? 'bg-[#020617] border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-800'}`} />
                  </div>
                  <div className="col-span-12 md:col-span-4 flex flex-col gap-1.5">
                      <label className={`text-xs font-bold uppercase tracking-wide ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Đến ngày</label>
                      <input type="date" className={`w-full text-sm rounded-lg px-3 py-2.5 border outline-none ${isDark ? 'bg-[#020617] border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-800'}`} />
                  </div>
                  <div className="col-span-12 md:col-span-4 flex flex-col gap-1.5">
                      <label className={`text-xs font-bold uppercase tracking-wide ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Trạng thái</label>
                      <select className={`w-full text-sm rounded-lg px-3 py-2.5 border outline-none ${isDark ? 'bg-[#020617] border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-800'}`}>
                          <option value="">Tất cả</option>
                          <option value="in_progress">Đang thực hiện</option>
                          <option value="pending">Chờ phê duyệt</option>
                          <option value="approved">Đã phê duyệt</option>
                          <option value="sta_006">STA.006</option>
                      </select>
                  </div>
              </div>
              
              <div className="flex justify-end gap-3 pt-4 border-t border-dashed border-slate-200 dark:border-slate-800">
                  <button className={`px-4 py-2 rounded-lg text-sm font-semibold hover:underline ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Xóa bộ lọc</button>
                  <button className={`px-6 py-2 rounded-lg text-sm font-bold text-white ${isDark ? 'bg-blue-600' : 'bg-[#0056FF]'}`}>Tìm kiếm</button>
              </div>
           </div>
        </div>

        {/* 3. TABLE WRAPPER */}
        <div className={`flex flex-col rounded-2xl border overflow-hidden shadow-sm flex-1 ${isDark ? 'bg-[#0E152B] border-slate-800' : 'bg-white border-slate-200'}`}>
           
           {/* Table Actions Header */}
           <div className={`p-4 flex flex-col sm:flex-row justify-end items-center gap-4 border-b ${isDark ? 'border-slate-800' : 'border-slate-100'}`}>
              <div className="flex items-center gap-2 relative" ref={colMenuRef}>
                 <button 
                    onClick={() => setShowColMenu(!showColMenu)}
                    className={`p-2 rounded-lg border transition-colors ${isDark ? 'border-slate-700 text-slate-400 hover:text-white hover:bg-slate-800' : 'border-slate-200 text-slate-500 hover:text-[#0056FF] hover:bg-slate-50'}`} 
                    title="Cấu hình cột"
                 >
                    <Settings size={18} />
                 </button>
                 
                 {/* Column Config Dropdown */}
                 {showColMenu && (
                     <div className={`absolute right-0 top-full mt-2 w-56 rounded-xl border shadow-xl p-3 z-20 ${isDark ? 'bg-[#0f172a] border-slate-700' : 'bg-white border-slate-200'}`}>
                        <h4 className={`text-xs font-bold uppercase mb-2 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Hiển thị cột</h4>
                        <div className="flex flex-col gap-2">
                           {[
                               {id: 'code', label: 'Mã chấm điểm'},
                               {id: 'unit', label: 'Đơn vị chấm điểm'},
                               {id: 'date', label: 'Ngày chấm điểm'},
                               {id: 'performer', label: 'Người thực hiện'},
                               {id: 'status', label: 'Trạng thái'},
                               {id: 'actions', label: 'Hành động chuyển tiếp'}
                           ].map(col => (
                               <label key={col.id} className={`flex items-center gap-2 text-sm cursor-pointer ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                                  <input 
                                    type="checkbox" 
                                    checked={visibleCols[col.id as keyof typeof visibleCols]}
                                    onChange={() => setVisibleCols({...visibleCols, [col.id]: !visibleCols[col.id as keyof typeof visibleCols]})}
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

           {/* Table */}
           <div className="overflow-x-auto flex-1">
              <table className="w-full text-left border-collapse">
                 <thead>
                    <tr className={`text-xs font-bold uppercase tracking-wider ${isDark ? 'bg-slate-900/50 text-slate-400' : 'bg-slate-50 text-slate-600'}`}>
                       {/* Selection Checkbox Header */}
                       <th className="p-4 w-12 text-center sticky left-0 bg-inherit z-20">
                          <input 
                            type="checkbox" 
                            checked={selectedRows.length === MOCK_TASKS.length && MOCK_TASKS.length > 0}
                            onChange={toggleSelectAll}
                            className="rounded accent-blue-600 w-4 h-4 cursor-pointer"
                          />
                       </th>
                       <th className="p-4 w-12 text-center sticky left-12 bg-inherit z-10">STT</th>
                       {visibleCols.code && <th className="p-4 min-w-[150px]">Mã chấm điểm</th>}
                       {visibleCols.unit && <th className="p-4 min-w-[250px]">Đơn vị chấm điểm</th>}
                       {visibleCols.date && <th className="p-4 min-w-[150px]">Ngày chấm điểm</th>}
                       {visibleCols.performer && <th className="p-4">Người thực hiện</th>}
                       {visibleCols.status && <th className="p-4 text-center">Trạng thái</th>}
                       {visibleCols.actions && <th className="p-4 text-center min-w-[180px]">Hành động chuyển tiếp</th>}
                    </tr>
                 </thead>
                 <tbody className={`text-sm font-medium ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                    {MOCK_TASKS.map((task, index) => (
                       <tr 
                         key={task.id} 
                         className={`transition-colors border-b last:border-0
                           ${isDark 
                             ? 'border-transparent hover:bg-blue-900/10' // DARK MODE: Removed border
                             : 'border-slate-100 hover:bg-blue-50/50'    // LIGHT MODE: Kept border
                           }
                           ${selectedRows.includes(task.id) ? (isDark ? 'bg-blue-900/20' : 'bg-blue-50') : ''}
                         `}
                       >
                          {/* Selection Checkbox */}
                          <td className="p-4 text-center sticky left-0 bg-inherit z-20">
                             <input 
                                type="checkbox" 
                                checked={selectedRows.includes(task.id)}
                                onChange={() => toggleRowSelection(task.id)}
                                className="rounded accent-blue-600 w-4 h-4 cursor-pointer"
                             />
                          </td>
                          <td className="p-4 text-center sticky left-12 bg-inherit opacity-70">{index + 1}</td>
                          
                          {visibleCols.code && (
                              <td className={`p-4 font-mono font-semibold ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>
                                  {task.code}
                              </td>
                          )}
                          
                          {visibleCols.unit && (
                              <td className="p-4 font-semibold">{task.unit}</td>
                          )}
                          
                          {visibleCols.date && (
                              <td className="p-4 text-xs font-mono opacity-80 whitespace-nowrap">{task.date}</td>
                          )}
                          
                          {visibleCols.performer && (
                              <td className="p-4">
                                  <div className="flex items-center gap-2">
                                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] uppercase font-bold ${isDark ? 'bg-slate-700' : 'bg-slate-200'}`}>
                                          {task.performer.charAt(0)}
                                      </div>
                                      {task.performer}
                                  </div>
                              </td>
                          )}
                          
                          {visibleCols.status && (
                              <td className="p-4 text-center">
                                 <StatusBadge status={task.status} />
                              </td>
                          )}
                          
                          {visibleCols.actions && (
                              <td className="p-4 text-center">
                                 {task.status !== 'approved' && (
                                     <div className="flex items-center justify-center gap-2">
                                         <button 
                                            onClick={() => openModal('approve', task.code)}
                                            className={`p-2 rounded-lg transition-all ${isDark ? 'bg-blue-500/20 text-blue-400 hover:bg-blue-500 hover:text-white' : 'bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white'}`}
                                            title="Trình phê duyệt"
                                         >
                                             <Send size={16} />
                                         </button>
                                         <button 
                                            onClick={() => openModal('cancel', task.code)}
                                            className={`p-2 rounded-lg transition-all ${isDark ? 'bg-red-500/20 text-red-400 hover:bg-red-500 hover:text-white' : 'bg-red-50 text-red-600 hover:bg-red-600 hover:text-white'}`}
                                            title="Hủy"
                                         >
                                             <XCircle size={16} />
                                         </button>
                                     </div>
                                 )}
                              </td>
                          )}
                       </tr>
                    ))}
                 </tbody>
              </table>
           </div>

           {/* Table Footer */}
           <div className={`p-4 border-t flex flex-col sm:flex-row justify-between items-center gap-4 text-xs font-medium ${isDark ? 'border-slate-800 text-slate-400' : 'border-slate-100 text-slate-500'}`}>
              <div className="flex items-center gap-2">
                 <span>Hiển thị</span>
                 <select className={`rounded border p-1 outline-none ${isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-300'}`}>
                    <option>10</option>
                    <option>20</option>
                 </select>
                 <span>/ trang</span>
              </div>
              
              <div className="flex items-center gap-4">
                 <span>1-12 của 12 bản ghi</span>
                 <div className="flex items-center gap-1">
                    <button className={`p-1 rounded border disabled:opacity-50 ${isDark ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-200 hover:bg-slate-50'}`} disabled>
                       <ChevronLeft size={16} />
                    </button>
                    <button className={`p-1 rounded border disabled:opacity-50 ${isDark ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-200 hover:bg-slate-50'}`} disabled>
                       <ChevronRight size={16} />
                    </button>
                 </div>
              </div>
           </div>

        </div>
      </div>

      {/* CONFIRMATION MODAL */}
      {modal.isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              {/* Backdrop */}
              <div className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" onClick={closeModal}></div>
              
              {/* Content */}
              <div className={`relative w-full max-w-md rounded-2xl shadow-2xl transform transition-all scale-100 p-6 flex flex-col gap-4 border ${isDark ? 'bg-[#0f172a] border-slate-700' : 'bg-white border-white'}`}>
                  <div className={`flex items-center gap-3 ${modal.type === 'approve' ? 'text-blue-500' : 'text-red-500'}`}>
                      {modal.type === 'approve' ? <AlertCircle size={32} /> : <XCircle size={32} />}
                      <h3 className={`text-lg font-bold font-tech ${isDark ? 'text-white' : 'text-slate-800'}`}>
                          Xác nhận hành động
                      </h3>
                  </div>
                  
                  <p className={`text-sm ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                      Bạn có chắc chắn muốn <span className="font-bold">{modal.type === 'approve' ? 'trình phê duyệt' : 'hủy'}</span> nhiệm vụ <span className="font-mono font-bold">{modal.taskCode}</span> không?
                  </p>
                  
                  <div className="flex justify-end gap-3 mt-2">
                      <button 
                        onClick={closeModal}
                        className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${isDark ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-100 text-slate-600'}`}
                      >
                          Quay lại
                      </button>
                      <button 
                        onClick={() => {
                            alert("Đã thực hiện thành công!");
                            closeModal();
                        }}
                        className={`px-4 py-2 rounded-lg text-sm font-bold text-white shadow-lg flex items-center gap-2
                            ${modal.type === 'approve' 
                                ? (isDark ? 'bg-blue-600 hover:bg-blue-500' : 'bg-[#0056FF] hover:bg-blue-600')
                                : 'bg-red-500 hover:bg-red-600'
                            }
                        `}
                      >
                          {modal.type === 'approve' ? <Check size={16} /> : <X size={16} />}
                          Xác nhận
                      </button>
                  </div>
              </div>
          </div>
      )}

    </div>
  );
};

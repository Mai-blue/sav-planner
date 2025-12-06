
import React, { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { Indicator, IndicatorGroup } from '../../types';
import { Search, Target, Layers, RefreshCw, Plus, Edit2, Trash2, Loader2, Filter, AlertCircle } from 'lucide-react';
import { IndicatorModal } from './IndicatorModal';

const supabaseUrl = 'https://ecuynwromntcitdnxpor.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVjdXlud3JvbW50Y2l0ZG54cG9yIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NDkwNTU3OSwiZXhwIjoyMDgwNDgxNTc5fQ.idg1mEJd-kZ7NXp9ZrO47mXAOxhXyW4nWdmOy7QPWiw';
const supabase = createClient(supabaseUrl, supabaseKey, { auth: { persistSession: false } });

interface IndicatorListPageProps { isDark: boolean; }

export const IndicatorListPage: React.FC<IndicatorListPageProps> = ({ isDark }) => {
  // --- STATE ---
  const [indicators, setIndicators] = useState<Indicator[]>([]);
  const [groups, setGroups] = useState<IndicatorGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGroupFilter, setSelectedGroupFilter] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentIndicator, setCurrentIndicator] = useState<Indicator | null>(null);
  
  // Delete Alert
  const [isDeleteAlertOpen, setIsDeleteAlertOpen] = useState(false);
  const [indicatorToDelete, setIndicatorToDelete] = useState<Indicator | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // --- FETCHING ---
  const fetchData = async () => {
    setLoading(true); setError(null);
    try {
      const { data: indData, error: indError } = await supabase.from('indicator')
        .select(`*, group_indicator (name_code_group_group_indicator)`).order('code_indicator', { ascending: true });
      if (indError) throw indError;

      const { data: grpData, error: grpError } = await supabase.from('group_indicator')
        .select('id_group_indicator, name_code_group_group_indicator, code_group_indicator').order('name_code_group_group_indicator', { ascending: true });
      if (grpError) throw grpError;

      setIndicators((indData || []) as unknown as Indicator[]);
      setGroups((grpData || []) as unknown as IndicatorGroup[]);
    } catch (err: any) { setError(err.message); } 
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  // --- ACTIONS ---
  const openAddModal = () => { setCurrentIndicator(null); setIsModalOpen(true); };
  const openEditModal = (item: Indicator) => { setCurrentIndicator(item); setIsModalOpen(true); };
  const closeModal = () => { setIsModalOpen(false); };
  
  const handleSuccess = () => {
      fetchData();
  };

  const openDeleteAlert = (item: Indicator) => { setIndicatorToDelete(item); setIsDeleteAlertOpen(true); };
  const closeDeleteAlert = () => { setIsDeleteAlertOpen(false); setIndicatorToDelete(null); };

  const handleDelete = async () => {
    if (!indicatorToDelete?.id_indicator) return;
    setIsDeleting(true);
    try {
      await supabase.from('indicator_answer').delete().eq('indicator_id', indicatorToDelete.id_indicator);
      const { error } = await supabase.from('indicator').delete().eq('id_indicator', indicatorToDelete.id_indicator);
      if (error) throw error;
      await fetchData(); closeDeleteAlert();
    } catch (err: any) { setError(err.message); } 
    finally { setIsDeleting(false); }
  };

  const filteredIndicators = indicators.filter(item => {
    const s = searchTerm.toLowerCase();
    const matchesSearch = (item.name_indicator || '').toLowerCase().includes(s) || (item.code_indicator || '').toLowerCase().includes(s);
    const matchesGroup = selectedGroupFilter ? item.id_group_indicator === selectedGroupFilter : true;
    return matchesSearch && matchesGroup;
  });

  return (
    <div className="p-6 md:p-8 flex flex-col h-full gap-6 animate-fade-in relative">
      {/* HEADER */}
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4">
        <div>
           <h2 className={`text-2xl font-bold font-tech ${isDark ? 'text-white' : 'text-slate-800'}`}>Quản lý chỉ tiêu</h2>
           <p className={`text-sm mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Danh sách chi tiết các chỉ tiêu đánh giá.</p>
        </div>
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full xl:w-auto">
            <div className="relative w-full sm:w-48">
                <select value={selectedGroupFilter} onChange={(e) => setSelectedGroupFilter(e.target.value)}
                    className={`w-full py-2.5 px-3 rounded-lg border text-sm outline-none appearance-none ${isDark ? 'bg-[#0f172a] border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-800'}`}>
                    <option value="">Tất cả nhóm</option>
                    {groups.map(g => (<option key={g.id_group_indicator} value={g.id_group_indicator}>{g.name_code_group_group_indicator}</option>))}
                </select>
                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none opacity-50"><Filter size={14} /></div>
            </div>
            <div className="relative flex-1 sm:w-64 w-full">
                <Search size={16} className={`absolute left-3 top-1/2 -translate-y-1/2 ${isDark ? 'text-slate-500' : 'text-slate-400'}`} />
                <input type="text" placeholder="Tìm kiếm..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                  className={`w-full pl-9 py-2.5 rounded-lg border text-sm outline-none ${isDark ? 'bg-[#0f172a] border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-800'}`} />
            </div>
            <div className="flex gap-2 w-full sm:w-auto">
                <button onClick={fetchData} className={`p-2.5 rounded-lg border ${isDark ? 'border-slate-700 hover:bg-slate-800 text-slate-300' : 'border-slate-300 hover:bg-slate-50 text-slate-600'}`}><RefreshCw size={18} className={loading ? 'animate-spin' : ''} /></button>
                <button onClick={openAddModal} className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg font-bold text-sm text-white bg-[#0056FF] hover:bg-blue-600 shadow-lg`}><Plus size={18} /> <span>Thêm mới</span></button>
            </div>
        </div>
      </div>

      {error && (<div className={`p-4 rounded-xl border flex items-center gap-3 ${isDark ? 'bg-red-900/20 border-red-500/50 text-red-400' : 'bg-red-50 border-red-200 text-red-600'}`}><AlertCircle size={20} /><span className="break-all">{error}</span></div>)}

      <div className={`rounded-2xl border overflow-hidden shadow-sm flex-1 flex flex-col ${isDark ? 'bg-[#0E152B] border-slate-800' : 'bg-white border-slate-200'}`}>
        <div className="overflow-x-auto flex-1">
          <table className="w-full text-left border-collapse min-w-[1000px]">
            <thead>
              <tr className={`text-xs font-bold uppercase tracking-wider ${isDark ? 'bg-slate-900/50 text-slate-400' : 'bg-slate-50 text-slate-600'}`}>
                <th className="p-4 text-center w-16 sticky left-0 z-10 bg-inherit">STT</th>
                <th className="p-4 w-32 font-mono">Mã chỉ tiêu</th>
                <th className="p-4 min-w-[200px]">Tên chỉ tiêu</th>
                <th className="p-4 min-w-[200px]">Nhóm chỉ tiêu</th>
                <th className="p-4 w-32 text-center">Trạng thái</th>
                <th className="p-4 min-w-[250px]">Mô tả</th>
                <th className="p-4 text-center w-28 sticky right-0 z-10 bg-inherit">Hành động</th>
              </tr>
            </thead>
            <tbody className={`text-sm ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
              {loading ? (<tr><td colSpan={7} className="p-8 text-center"><Loader2 className="animate-spin mx-auto"/></td></tr>) : 
               filteredIndicators.length === 0 ? (<tr><td colSpan={7} className="p-12 text-center opacity-70">Không tìm thấy dữ liệu</td></tr>) : (
                filteredIndicators.map((item, index) => (
                  <tr key={item.id_indicator || index} className={`border-b last:border-0 ${isDark ? 'border-transparent hover:bg-blue-900/10' : 'border-slate-100 hover:bg-blue-50/50'}`}>
                    <td className="p-4 text-center opacity-70 sticky left-0 bg-inherit z-10">{index + 1}</td>
                    <td className={`p-4 font-mono font-medium align-top ${isDark ? 'text-blue-300' : 'text-blue-700'}`}>{item.code_indicator}</td>
                    <td className="p-4 font-bold align-top"><div className="flex gap-2"><Target size={16} className={`mt-0.5 ${isDark ? 'text-blue-400' : 'text-blue-600'}`} /><span>{item.name_indicator}</span></div></td>
                    <td className="p-4 font-semibold align-top"><div className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-md text-xs border ${isDark ? 'bg-slate-800 border-slate-700 text-slate-300' : 'bg-slate-100 border-slate-200 text-slate-600'}`}><Layers size={12} />{item.group_indicator?.name_code_group_group_indicator}</div></td>
                    <td className="p-4 align-top text-center"><span className={`px-2 py-0.5 rounded text-xs font-bold ${item.status_indicator === 'Hoạt động' ? (isDark ? 'text-emerald-400 bg-emerald-900/20' : 'text-emerald-600 bg-emerald-100') : (isDark ? 'text-slate-400 bg-slate-800' : 'text-slate-500 bg-slate-100')}`}>{item.status_indicator}</span></td>
                    <td className="p-4 opacity-70 align-top max-w-xs truncate">{item.describe}</td>
                    <td className="p-4 text-center align-top sticky right-0 z-10 bg-inherit"><div className="flex justify-center gap-1">
                        <button onClick={() => openEditModal(item)} className={`p-2 rounded-lg ${isDark ? 'hover:bg-blue-500 text-blue-400 hover:text-white' : 'hover:bg-blue-600 text-blue-600 hover:text-white'}`}><Edit2 size={14} /></button>
                        <button onClick={() => openDeleteAlert(item)} className={`p-2 rounded-lg ${isDark ? 'hover:bg-red-500 text-red-400 hover:text-white' : 'hover:bg-red-600 text-red-600 hover:text-white'}`}><Trash2 size={14} /></button>
                    </div></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <IndicatorModal 
        isDark={isDark}
        isOpen={isModalOpen}
        onClose={closeModal}
        onSuccess={handleSuccess}
        currentIndicator={currentIndicator}
        groups={groups}
      />

      {isDeleteAlertOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={closeDeleteAlert}></div>
              <div className={`relative w-full max-w-xs rounded-xl shadow-2xl p-5 border ${isDark ? 'bg-[#0f172a] border-slate-700' : 'bg-white'}`}>
                  <h3 className="text-lg font-bold text-red-500 mb-2">Xác nhận xóa?</h3>
                  <p className="text-sm opacity-80 mb-4">Xóa chỉ tiêu "{indicatorToDelete?.name_indicator}"?</p>
                  <div className="flex justify-end gap-2">
                      <button onClick={closeDeleteAlert} className={`px-3 py-1.5 rounded text-xs font-bold ${isDark ? 'bg-slate-800' : 'bg-slate-200'}`}>Hủy</button>
                      <button onClick={handleDelete} className="px-3 py-1.5 rounded text-xs font-bold bg-red-500 text-white flex items-center gap-2">
                          {isDeleting && <Loader2 size={12} className="animate-spin" />} Xóa
                      </button>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};


import React, { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { ScoreGroup, ScoreType } from '../../types';
import { 
  Search, 
  Users, 
  RefreshCw, 
  AlertCircle, 
  Plus, 
  Edit2, 
  Trash2, 
  X, 
  Save, 
  Loader2,
  Filter,
  Layers,
  FileText
} from 'lucide-react';

// SUPABASE CONFIGURATION
const supabaseUrl = 'https://ecuynwromntcitdnxpor.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVjdXlud3JvbW50Y2l0ZG54cG9yIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NDkwNTU3OSwiZXhwIjoyMDgwNDgxNTc5fQ.idg1mEJd-kZ7NXp9ZrO47mXAOxhXyW4nWdmOy7QPWiw';
const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: { persistSession: false }
});

interface ScoreGroupPageProps {
  isDark: boolean;
}

export const ScoreGroupPage: React.FC<ScoreGroupPageProps> = ({ isDark }) => {
  // DATA STATE
  const [groups, setGroups] = useState<ScoreGroup[]>([]);
  const [scoreTypes, setScoreTypes] = useState<ScoreType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // FILTER STATE
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTypeFilter, setSelectedTypeFilter] = useState('');

  // MODAL STATE
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteAlertOpen, setIsDeleteAlertOpen] = useState(false);
  const [currentGroup, setCurrentGroup] = useState<ScoreGroup | null>(null);
  const [groupToDelete, setGroupToDelete] = useState<ScoreGroup | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // FORM DATA
  const [formData, setFormData] = useState<ScoreGroup>({
    score_type_id: '',
    code_group: '',
    name_group: '',
    weight: 0,
    display_order: 0,
    description: ''
  });

  const getErrorMessage = (err: any) => {
    return err?.message || err?.error_description || (typeof err === 'object' ? JSON.stringify(err) : String(err));
  };

  // --- CRUD OPERATIONS ---

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      // 1. Fetch Groups with Type Name
      const { data: groupData, error: groupError } = await supabase
        .from('score_group')
        .select(`*, score_type(name_type)`)
        .order('score_type_id', { ascending: true })
        .order('display_order', { ascending: true });

      if (groupError) throw groupError;

      // 2. Fetch Types for Dropdown
      const { data: typeData, error: typeError } = await supabase
        .from('score_type')
        .select('*')
        .order('name_type', { ascending: true });

      if (typeError) throw typeError;

      setGroups((groupData || []) as unknown as ScoreGroup[]);
      setScoreTypes(typeData || []);
    } catch (err: any) {
      const msg = getErrorMessage(err);
      console.error('Error fetching data:', msg);
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setError(null);

    try {
      if (currentGroup && currentGroup.id) {
        // UPDATE
        const { error } = await supabase
          .from('score_group')
          .update(formData)
          .eq('id', currentGroup.id);

        if (error) throw error;
      } else {
        // CREATE
        const { error } = await supabase
          .from('score_group')
          .insert([formData]);

        if (error) throw error;
      }

      await fetchData();
      closeModal();
    } catch (err: any) {
      const msg = getErrorMessage(err);
      console.error('Error saving score group:', msg);
      setError(msg);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!groupToDelete?.id) return;
    setIsSaving(true);
    try {
      const { error } = await supabase
        .from('score_group')
        .delete()
        .eq('id', groupToDelete.id);

      if (error) throw error;
      
      await fetchData();
      closeDeleteAlert();
    } catch (err: any) {
      const msg = getErrorMessage(err);
      console.error('Error deleting score group:', msg);
      setError(msg);
    } finally {
      setIsSaving(false);
    }
  };

  // --- UI HANDLERS ---

  const openAddModal = () => {
    setCurrentGroup(null);
    setFormData({
      score_type_id: scoreTypes.length > 0 ? scoreTypes[0].id! : '',
      code_group: '',
      name_group: '',
      weight: 0,
      display_order: 0,
      description: ''
    });
    setIsModalOpen(true);
  };

  const openEditModal = (group: ScoreGroup) => {
    setCurrentGroup(group);
    setFormData({
      score_type_id: group.score_type_id,
      code_group: group.code_group,
      name_group: group.name_group,
      weight: group.weight,
      display_order: group.display_order,
      description: group.description || ''
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setError(null);
  };

  const openDeleteAlert = (group: ScoreGroup) => {
    setGroupToDelete(group);
    setIsDeleteAlertOpen(true);
  };

  const closeDeleteAlert = () => {
    setIsDeleteAlertOpen(false);
    setGroupToDelete(null);
  };

  // Filter Logic
  const filteredGroups = groups.filter(g => {
    const matchesSearch = 
      (g.name_group || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (g.code_group || '').toLowerCase().includes(searchTerm.toLowerCase());
      
    const matchesType = selectedTypeFilter ? g.score_type_id === selectedTypeFilter : true;
    
    return matchesSearch && matchesType;
  });

  return (
    <div className="p-6 md:p-8 flex flex-col h-full gap-6 animate-fade-in relative">
      
      {/* HEADER */}
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4">
        <div>
           <h2 className={`text-2xl font-bold font-tech ${isDark ? 'text-white' : 'text-slate-800'}`}>
              Quản lý nhóm chấm điểm
           </h2>
           <p className={`text-sm mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Danh sách các nhóm chỉ tiêu thuộc các loại chấm điểm khác nhau.
           </p>
        </div>
        
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full xl:w-auto">
            {/* Type Filter */}
            <div className="relative w-full sm:w-48">
                <select 
                    value={selectedTypeFilter}
                    onChange={(e) => setSelectedTypeFilter(e.target.value)}
                    className={`w-full py-2.5 px-3 rounded-lg border text-sm outline-none appearance-none ${isDark ? 'bg-[#0f172a] border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-800'}`}
                >
                    <option value="">Tất cả loại</option>
                    {scoreTypes.map(t => (
                        <option key={t.id} value={t.id}>{t.name_type}</option>
                    ))}
                </select>
                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none opacity-50">
                    <Filter size={14} />
                </div>
            </div>

            {/* Keyword Search */}
            <div className="relative flex-1 sm:w-64 w-full">
                <Search size={16} className={`absolute left-3 top-1/2 -translate-y-1/2 ${isDark ? 'text-slate-500' : 'text-slate-400'}`} />
                <input 
                  type="text" 
                  placeholder="Tìm mã hoặc tên nhóm..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className={`w-full pl-9 py-2.5 rounded-lg border text-sm outline-none transition-all
                    ${isDark 
                      ? 'bg-[#0f172a] border-slate-700 text-white placeholder:text-slate-600 focus:border-blue-500' 
                      : 'bg-white border-slate-300 text-slate-800 placeholder:text-slate-400 focus:border-[#0056FF]'
                    }
                  `} 
                />
            </div>
            
            <div className="flex items-center gap-2 w-full sm:w-auto">
                <button 
                  onClick={fetchData}
                  className={`p-2.5 rounded-lg border transition-colors ${isDark ? 'border-slate-700 hover:bg-slate-800 text-slate-300' : 'border-slate-300 hover:bg-slate-50 text-slate-600'}`}
                  title="Làm mới"
                >
                    <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
                </button>
                
                <button 
                  onClick={openAddModal}
                  className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg font-bold text-sm text-white shadow-lg transition-transform hover:-translate-y-0.5
                    ${isDark ? 'bg-blue-600 hover:bg-blue-500' : 'bg-[#0056FF] hover:bg-blue-600'}
                  `}
                >
                    <Plus size={18} />
                    <span>Thêm mới</span>
                </button>
            </div>
        </div>
      </div>

      {/* ERROR MESSAGE */}
      {error && (
        <div className={`p-4 rounded-xl border flex items-center gap-3 animate-pulse ${isDark ? 'bg-red-900/20 border-red-500/50 text-red-400' : 'bg-red-50 border-red-200 text-red-600'}`}>
           <AlertCircle size={20} />
           <span className="break-all">{error}</span>
        </div>
      )}

      {/* TABLE */}
      <div className={`rounded-2xl border overflow-hidden shadow-sm flex-1 flex flex-col ${isDark ? 'bg-[#0E152B] border-slate-800' : 'bg-white border-slate-200'}`}>
        <div className="overflow-x-auto flex-1">
          <table className="w-full text-left border-collapse min-w-[900px]">
            <thead>
              <tr className={`text-xs font-bold uppercase tracking-wider ${isDark ? 'bg-slate-900/50 text-slate-400' : 'bg-slate-50 text-slate-600'}`}>
                <th className="p-4 text-center w-16 sticky left-0 z-10 bg-inherit">STT</th>
                <th className="p-4 w-32 font-mono">Mã nhóm</th>
                <th className="p-4 min-w-[200px]">Tên nhóm chỉ tiêu</th>
                <th className="p-4 min-w-[200px]">Thuộc loại chấm điểm</th>
                <th className="p-4 min-w-[250px]">Mô tả</th>
                <th className="p-4 text-center w-28 sticky right-0 z-10 bg-inherit shadow-[-5px_0_10px_-5px_rgba(0,0,0,0.1)]">Hành động</th>
              </tr>
            </thead>
            <tbody className={`text-sm ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className={`border-b last:border-0 ${isDark ? 'border-transparent' : 'border-slate-100'}`}>
                    <td className="p-4"><div className={`h-4 w-8 rounded animate-pulse mx-auto ${isDark ? 'bg-slate-800' : 'bg-slate-200'}`}></div></td>
                    <td className="p-4"><div className={`h-4 w-16 rounded animate-pulse ${isDark ? 'bg-slate-800' : 'bg-slate-200'}`}></div></td>
                    <td className="p-4"><div className={`h-4 w-48 rounded animate-pulse ${isDark ? 'bg-slate-800' : 'bg-slate-200'}`}></div></td>
                    <td className="p-4"><div className={`h-4 w-48 rounded animate-pulse ${isDark ? 'bg-slate-800' : 'bg-slate-200'}`}></div></td>
                    <td className="p-4"><div className={`h-4 w-64 rounded animate-pulse ${isDark ? 'bg-slate-800' : 'bg-slate-200'}`}></div></td>
                    <td className="p-4"><div className={`h-4 w-16 rounded animate-pulse mx-auto ${isDark ? 'bg-slate-800' : 'bg-slate-200'}`}></div></td>
                  </tr>
                ))
              ) : filteredGroups.length === 0 ? (
                <tr>
                   <td colSpan={6} className="p-12 text-center flex flex-col items-center justify-center opacity-70">
                      <div className="mb-2 text-4xl">📂</div>
                      <div className="font-semibold">Không tìm thấy dữ liệu</div>
                   </td>
                </tr>
              ) : (
                filteredGroups.map((group, index) => (
                  <tr 
                    key={group.id || index}
                    className={`
                      border-b last:border-0 transition-colors group
                      ${isDark 
                        ? 'border-transparent hover:bg-blue-900/10' 
                        : 'border-slate-100 hover:bg-blue-50/50'
                      }
                    `}
                  >
                    <td className="p-4 text-center opacity-70 sticky left-0 bg-inherit z-10">{index + 1}</td>
                    
                    <td className={`p-4 font-bold font-mono align-top ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>
                      {group.code_group}
                    </td>
                    
                    <td className="p-4 font-semibold align-top">
                        <div className="flex items-center gap-3">
                             <div className={`p-2 rounded-lg ${isDark ? 'bg-slate-800 text-slate-400' : 'bg-slate-100 text-slate-500'}`}>
                                <Users size={16} />
                             </div>
                             <span>{group.name_group}</span>
                        </div>
                    </td>

                    <td className="p-4 align-top">
                         <div className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-md text-xs border ${isDark ? 'bg-slate-800 border-slate-700 text-slate-300' : 'bg-slate-100 border-slate-200 text-slate-600'}`}>
                             <Layers size={12} />
                             {group.score_type?.name_type || '---'}
                         </div>
                    </td>
                    
                    <td className="p-4 align-top opacity-70 max-w-xs truncate" title={group.description}>
                         {group.description}
                    </td>
                    
                    <td className="p-4 text-center align-top sticky right-0 z-10 bg-inherit">
                      <div className="flex items-center justify-center gap-1">
                        <button 
                          onClick={() => openEditModal(group)}
                          className={`p-2 rounded-lg transition-colors ${isDark ? 'bg-blue-500/20 text-blue-400 hover:bg-blue-500 hover:text-white' : 'bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white'}`}
                          title="Sửa thông tin"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button 
                          onClick={() => openDeleteAlert(group)}
                          className={`p-2 rounded-lg transition-colors ${isDark ? 'bg-red-500/20 text-red-400 hover:bg-red-500 hover:text-white' : 'bg-red-50 text-red-600 hover:bg-red-600 hover:text-white'}`}
                          title="Xóa nhóm"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        <div className={`p-4 border-t text-xs flex justify-between items-center ${isDark ? 'border-slate-800 text-slate-500' : 'border-slate-100 text-slate-400'}`}>
            <span>Hiển thị {filteredGroups.length} bản ghi</span>
            <span></span>
        </div>
      </div>

      {/* CREATE / EDIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" onClick={closeModal}></div>
          <div className={`relative w-full max-w-md rounded-2xl shadow-2xl overflow-hidden flex flex-col ${isDark ? 'bg-[#0f172a] border border-slate-700' : 'bg-white'}`}>
             
             <div className={`p-5 border-b flex justify-between items-center ${isDark ? 'border-slate-800 bg-slate-900/50' : 'border-slate-100 bg-slate-50'}`}>
                 <h3 className={`text-lg font-bold font-tech ${isDark ? 'text-white' : 'text-slate-800'}`}>
                    {currentGroup ? 'Cập nhật nhóm chấm điểm' : 'Thêm mới nhóm chấm điểm'}
                 </h3>
                 <button onClick={closeModal} className={`p-2 rounded-full transition-colors ${isDark ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-200 text-slate-500'}`}>
                    <X size={20} />
                 </button>
             </div>

             <div className="p-6">
                <form id="groupForm" onSubmit={handleSave} className="flex flex-col gap-5">
                    
                    <div>
                         <label className={`text-xs font-bold uppercase tracking-wide mb-1.5 block ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Thuộc Loại chấm điểm <span className="text-red-500">*</span></label>
                         <select 
                            required
                            value={formData.score_type_id}
                            onChange={e => setFormData({...formData, score_type_id: e.target.value})}
                            className={`w-full text-sm rounded-lg px-3 py-2.5 border outline-none appearance-none ${isDark ? 'bg-[#020617] border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'}`}
                         >
                             <option value="" disabled>-- Chọn loại --</option>
                             {scoreTypes.map(t => (
                                 <option key={t.id} value={t.id}>{t.name_type}</option>
                             ))}
                         </select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                             <label className={`text-xs font-bold uppercase tracking-wide mb-1.5 block ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Mã nhóm <span className="text-red-500">*</span></label>
                             <input 
                                type="text" 
                                required
                                placeholder="VD: G01..."
                                value={formData.code_group}
                                onChange={e => setFormData({...formData, code_group: e.target.value})}
                                className={`w-full text-sm rounded-lg px-3 py-2.5 border outline-none ${isDark ? 'bg-[#020617] border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'}`}
                             />
                        </div>
                        <div>
                             <label className={`text-xs font-bold uppercase tracking-wide mb-1.5 block ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Thứ tự</label>
                             <input 
                                type="number" 
                                value={formData.display_order}
                                onChange={e => setFormData({...formData, display_order: parseInt(e.target.value)})}
                                className={`w-full text-sm rounded-lg px-3 py-2.5 border outline-none ${isDark ? 'bg-[#020617] border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'}`}
                             />
                        </div>
                    </div>

                    <div>
                         <label className={`text-xs font-bold uppercase tracking-wide mb-1.5 block ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Tên nhóm <span className="text-red-500">*</span></label>
                         <input 
                           type="text" 
                           required
                           placeholder="VD: Chỉ tiêu tài chính..."
                           value={formData.name_group}
                           onChange={e => setFormData({...formData, name_group: e.target.value})}
                           className={`w-full text-sm rounded-lg px-3 py-2.5 border outline-none ${isDark ? 'bg-[#020617] border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'}`}
                         />
                    </div>

                    <div>
                         <label className={`text-xs font-bold uppercase tracking-wide mb-1.5 block ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Trọng số (%)</label>
                         <input 
                           type="number" 
                           required
                           value={formData.weight}
                           onChange={e => setFormData({...formData, weight: parseFloat(e.target.value)})}
                           className={`w-full text-sm rounded-lg px-3 py-2.5 border outline-none ${isDark ? 'bg-[#020617] border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'}`}
                         />
                    </div>

                    <div>
                        <label className={`text-xs font-bold uppercase tracking-wide mb-1.5 block ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Mô tả</label>
                        <div className="relative">
                             <FileText size={16} className={`absolute left-3 top-3 ${isDark ? 'text-slate-500' : 'text-slate-400'}`} />
                             <textarea 
                               rows={2}
                               placeholder="Mô tả chi tiết..."
                               value={formData.description}
                               onChange={e => setFormData({...formData, description: e.target.value})}
                               className={`w-full text-sm rounded-lg pl-9 pr-3 py-2.5 border outline-none ${isDark ? 'bg-[#020617] border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'}`}
                             />
                        </div>
                    </div>

                </form>
             </div>

             <div className={`p-5 border-t flex justify-end gap-3 ${isDark ? 'border-slate-800 bg-slate-900/50' : 'border-slate-100 bg-slate-50'}`}>
                 <button 
                   type="button"
                   onClick={closeModal}
                   className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors ${isDark ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-200 text-slate-600'}`}
                 >
                    Hủy bỏ
                 </button>
                 <button 
                   type="submit"
                   form="groupForm"
                   disabled={isSaving}
                   className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-bold text-white shadow-lg transition-transform hover:-translate-y-0.5 disabled:opacity-70 disabled:transform-none
                      ${isDark ? 'bg-blue-600 hover:bg-blue-500' : 'bg-[#0056FF] hover:bg-blue-600'}
                   `}
                 >
                    {isSaving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                    <span>{currentGroup ? 'Lưu thay đổi' : 'Thêm mới'}</span>
                 </button>
             </div>
          </div>
        </div>
      )}

      {/* DELETE ALERT */}
      {isDeleteAlertOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <div className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" onClick={closeDeleteAlert}></div>
              <div className={`relative w-full max-w-md rounded-2xl shadow-2xl p-6 flex flex-col gap-4 border ${isDark ? 'bg-[#0f172a] border-slate-700' : 'bg-white border-white'}`}>
                  <div className="flex items-center gap-3 text-red-500">
                      <AlertCircle size={32} />
                      <h3 className={`text-lg font-bold font-tech ${isDark ? 'text-white' : 'text-slate-800'}`}>
                          Xác nhận xóa
                      </h3>
                  </div>
                  
                  <p className={`text-sm ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                      Bạn có chắc chắn muốn xóa nhóm chỉ tiêu <span className="font-bold">{groupToDelete?.name_group}</span> không?
                  </p>
                  
                  <div className="flex justify-end gap-3 mt-2">
                      <button 
                        onClick={closeDeleteAlert}
                        className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${isDark ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-100 text-slate-600'}`}
                      >
                          Quay lại
                      </button>
                      <button 
                        onClick={handleDelete}
                        disabled={isSaving}
                        className="px-4 py-2 rounded-lg text-sm font-bold text-white shadow-lg bg-red-500 hover:bg-red-600 flex items-center gap-2"
                      >
                          {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
                          Xóa vĩnh viễn
                      </button>
                  </div>
              </div>
          </div>
      )}

    </div>
  );
};

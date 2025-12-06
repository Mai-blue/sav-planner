
import React, { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { ScoreRating, ScoreType } from '../../types';
import { 
  Search, 
  RefreshCw, 
  AlertCircle, 
  Plus, 
  Edit2, 
  Trash2, 
  X, 
  Save, 
  Loader2,
  Tag,
  Hash,
  ArrowRightLeft
} from 'lucide-react';

// SUPABASE CONFIGURATION
const supabaseUrl = 'https://ecuynwromntcitdnxpor.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVjdXlud3JvbW50Y2l0ZG54cG9yIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NDkwNTU3OSwiZXhwIjoyMDgwNDgxNTc5fQ.idg1mEJd-kZ7NXp9ZrO47mXAOxhXyW4nWdmOy7QPWiw';
const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: { persistSession: false }
});

interface ClassificationPageProps {
  isDark: boolean;
}

export const ClassificationPage: React.FC<ClassificationPageProps> = ({ isDark }) => {
  // DATA STATE
  const [ratings, setRatings] = useState<ScoreRating[]>([]);
  const [scoreTypes, setScoreTypes] = useState<ScoreType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  // MODAL STATE
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteAlertOpen, setIsDeleteAlertOpen] = useState(false);
  const [currentRating, setCurrentRating] = useState<ScoreRating | null>(null);
  const [ratingToDelete, setRatingToDelete] = useState<ScoreRating | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // FORM DATA
  const [formData, setFormData] = useState<ScoreRating>({
    score_type_id: '',
    code: '',
    name: '',
    lower_bound: 0,
    upper_bound: 100,
    sort_order: 1,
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
      // Fetch Ratings with ScoreType join
      const { data: ratingData, error: ratingError } = await supabase
        .from('score_rating')
        .select(`*, score_type(name_type, code_type)`)
        .order('score_type_id', { ascending: true })
        .order('lower_bound', { ascending: false });

      if (ratingError) throw ratingError;

      // Fetch ScoreTypes for dropdown
      const { data: typeData, error: typeError } = await supabase
        .from('score_type')
        .select('id, name_type, code_type')
        .order('name_type', { ascending: true });
        
      if (typeError) throw typeError;

      setRatings(ratingData || []);
      setScoreTypes(typeData || []);
    } catch (err: any) {
      const msg = getErrorMessage(err);
      console.error('Error fetching ratings:', msg);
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
      if (formData.lower_bound >= formData.upper_bound) {
          throw new Error("Điểm cận dưới phải nhỏ hơn điểm cận trên");
      }

      const payload = {
          score_type_id: formData.score_type_id,
          code: formData.code,
          name: formData.name,
          lower_bound: formData.lower_bound,
          upper_bound: formData.upper_bound,
          sort_order: formData.sort_order,
          description: formData.description
      };

      if (currentRating && currentRating.id) {
        // UPDATE
        const { error } = await supabase
          .from('score_rating')
          .update(payload)
          .eq('id', currentRating.id);

        if (error) throw error;
      } else {
        // CREATE
        const { error } = await supabase
          .from('score_rating')
          .insert([payload]);

        if (error) throw error;
      }

      await fetchData();
      closeModal();
    } catch (err: any) {
      const msg = getErrorMessage(err);
      console.error('Error saving rating:', msg);
      setError(msg);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!ratingToDelete?.id) return;
    setIsSaving(true);
    try {
      const { error } = await supabase
        .from('score_rating')
        .delete()
        .eq('id', ratingToDelete.id);

      if (error) throw error;
      
      await fetchData();
      closeDeleteAlert();
    } catch (err: any) {
      const msg = getErrorMessage(err);
      console.error('Error deleting rating:', msg);
      setError(msg);
    } finally {
      setIsSaving(false);
    }
  };

  // --- UI HANDLERS ---

  const openAddModal = () => {
    setCurrentRating(null);
    setFormData({
      score_type_id: scoreTypes.length > 0 ? scoreTypes[0].id! : '',
      code: '',
      name: '',
      lower_bound: 0,
      upper_bound: 100,
      sort_order: 1,
      description: ''
    });
    setIsModalOpen(true);
  };

  const openEditModal = (item: ScoreRating) => {
    setCurrentRating(item);
    setFormData({
      score_type_id: item.score_type_id,
      code: item.code,
      name: item.name,
      lower_bound: item.lower_bound,
      upper_bound: item.upper_bound,
      sort_order: item.sort_order || 1,
      description: item.description || ''
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setError(null);
  };

  const openDeleteAlert = (item: ScoreRating) => {
    setRatingToDelete(item);
    setIsDeleteAlertOpen(true);
  };

  const closeDeleteAlert = () => {
    setIsDeleteAlertOpen(false);
    setRatingToDelete(null);
  };

  // Filter Logic
  const filteredRatings = ratings.filter(r => 
    (r.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (r.code || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (r.score_type?.name_type || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6 md:p-8 flex flex-col h-full gap-6 animate-fade-in relative">
      
      {/* HEADER */}
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4">
        <div>
           <h2 className={`text-2xl font-bold font-tech ${isDark ? 'text-white' : 'text-slate-800'}`}>
              Phân loại kết quả
           </h2>
           <p className={`text-sm mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Thiết lập các mức xếp hạng và khoảng điểm cho từng loại chấm điểm.
           </p>
        </div>
        
        <div className="flex items-center gap-3 w-full xl:w-auto">
            <div className="relative flex-1 xl:w-64">
                <Search size={16} className={`absolute left-3 top-1/2 -translate-y-1/2 ${isDark ? 'text-slate-500' : 'text-slate-400'}`} />
                <input 
                  type="text" 
                  placeholder="Tìm xếp hạng..."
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

            <button 
              onClick={fetchData}
              className={`p-2.5 rounded-lg border transition-colors ${isDark ? 'border-slate-700 hover:bg-slate-800 text-slate-300' : 'border-slate-300 hover:bg-slate-50 text-slate-600'}`}
              title="Làm mới"
            >
                <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
            </button>
            
            <button 
              onClick={openAddModal}
              className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg font-bold text-sm text-white shadow-lg transition-transform hover:-translate-y-0.5
                ${isDark ? 'bg-blue-600 hover:bg-blue-500' : 'bg-[#0056FF] hover:bg-blue-600'}
              `}
            >
                <Plus size={18} />
                <span>Thêm mới</span>
            </button>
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
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className={`text-xs font-bold uppercase tracking-wider ${isDark ? 'bg-slate-900/50 text-slate-400' : 'bg-slate-50 text-slate-600'}`}>
                <th className="p-4 text-center w-16 sticky left-0 z-10 bg-inherit">STT</th>
                <th className="p-4 min-w-[200px]">Loại chấm điểm</th>
                <th className="p-4 w-32 font-mono">Mã xếp hạng</th>
                <th className="p-4 min-w-[150px]">Tên xếp hạng</th>
                <th className="p-4 w-48 text-center">Khoảng điểm</th>
                <th className="p-4 min-w-[200px]">Mô tả</th>
                <th className="p-4 text-center w-28 sticky right-0 z-10 bg-inherit shadow-[-5px_0_10px_-5px_rgba(0,0,0,0.1)]">Hành động</th>
              </tr>
            </thead>
            <tbody className={`text-sm ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className={`border-b last:border-0 ${isDark ? 'border-transparent' : 'border-slate-100'}`}>
                    <td className="p-4"><div className={`h-4 w-8 rounded animate-pulse mx-auto ${isDark ? 'bg-slate-800' : 'bg-slate-200'}`}></div></td>
                    <td className="p-4"><div className={`h-4 w-32 rounded animate-pulse ${isDark ? 'bg-slate-800' : 'bg-slate-200'}`}></div></td>
                    <td className="p-4"><div className={`h-4 w-24 rounded animate-pulse ${isDark ? 'bg-slate-800' : 'bg-slate-200'}`}></div></td>
                    <td className="p-4"><div className={`h-4 w-32 rounded animate-pulse ${isDark ? 'bg-slate-800' : 'bg-slate-200'}`}></div></td>
                    <td className="p-4"><div className={`h-4 w-32 rounded animate-pulse mx-auto ${isDark ? 'bg-slate-800' : 'bg-slate-200'}`}></div></td>
                    <td className="p-4"><div className={`h-4 w-48 rounded animate-pulse ${isDark ? 'bg-slate-800' : 'bg-slate-200'}`}></div></td>
                    <td className="p-4"><div className={`h-4 w-16 rounded animate-pulse mx-auto ${isDark ? 'bg-slate-800' : 'bg-slate-200'}`}></div></td>
                  </tr>
                ))
              ) : filteredRatings.length === 0 ? (
                <tr>
                   <td colSpan={7} className="p-12 text-center flex flex-col items-center justify-center opacity-70">
                      <div className="mb-2 text-4xl">📭</div>
                      <div className="font-semibold">Chưa có dữ liệu xếp hạng</div>
                   </td>
                </tr>
              ) : (
                filteredRatings.map((item, index) => (
                  <tr 
                    key={item.id || index}
                    className={`
                      border-b last:border-0 transition-colors group
                      ${isDark 
                        ? 'border-transparent hover:bg-blue-900/10' 
                        : 'border-slate-100 hover:bg-blue-50/50'
                      }
                    `}
                  >
                    <td className="p-4 text-center opacity-70 sticky left-0 bg-inherit z-10">{index + 1}</td>
                    
                    <td className="p-4 font-semibold align-middle text-xs opacity-80">
                        {item.score_type?.name_type || <span className="opacity-50 italic">--</span>}
                    </td>

                    <td className={`p-4 font-bold font-mono align-middle ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>
                        {item.code}
                    </td>

                    <td className="p-4 font-semibold align-middle">
                        {item.name}
                    </td>

                    <td className="p-4 text-center align-middle">
                         <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
                             <span className="font-mono font-bold">{item.lower_bound}</span>
                             <ArrowRightLeft size={12} className="opacity-50" />
                             <span className="font-mono font-bold">{item.upper_bound}</span>
                         </div>
                    </td>
                    
                    <td className="p-4 align-middle opacity-80 max-w-xs truncate" title={item.description}>
                         {item.description}
                    </td>
                    
                    <td className="p-4 text-center align-middle sticky right-0 z-10 bg-inherit">
                      <div className="flex items-center justify-center gap-1">
                        <button 
                          onClick={() => openEditModal(item)}
                          className={`p-2 rounded-lg transition-colors ${isDark ? 'bg-blue-500/20 text-blue-400 hover:bg-blue-500 hover:text-white' : 'bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white'}`}
                          title="Sửa"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button 
                          onClick={() => openDeleteAlert(item)}
                          className={`p-2 rounded-lg transition-colors ${isDark ? 'bg-red-500/20 text-red-400 hover:bg-red-500 hover:text-white' : 'bg-red-50 text-red-600 hover:bg-red-600 hover:text-white'}`}
                          title="Xóa"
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
      </div>

      {/* CREATE / EDIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" onClick={closeModal}></div>
          <div className={`relative w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden flex flex-col ${isDark ? 'bg-[#0f172a] border border-slate-700' : 'bg-white'}`}>
             
             <div className={`p-5 border-b flex justify-between items-center ${isDark ? 'border-slate-800 bg-slate-900/50' : 'border-slate-100 bg-slate-50'}`}>
                 <h3 className={`text-lg font-bold font-tech ${isDark ? 'text-white' : 'text-slate-800'}`}>
                    {currentRating ? 'Cập nhật xếp hạng' : 'Thêm mới xếp hạng'}
                 </h3>
                 <button onClick={closeModal} className={`p-2 rounded-full transition-colors ${isDark ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-200 text-slate-500'}`}>
                    <X size={20} />
                 </button>
             </div>

             <div className="p-6">
                <form id="ratingForm" onSubmit={handleSave} className="flex flex-col gap-5">
                    
                    <div>
                         <label className={`text-xs font-bold uppercase tracking-wide mb-1.5 block ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Loại chấm điểm <span className="text-red-500">*</span></label>
                         <select 
                            required
                            value={formData.score_type_id}
                            onChange={e => setFormData({...formData, score_type_id: e.target.value})}
                            className={`w-full text-sm rounded-lg px-3 py-2.5 border outline-none ${isDark ? 'bg-[#020617] border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'}`}
                         >
                             <option value="" disabled>-- Chọn loại chấm điểm --</option>
                             {scoreTypes.map(t => (
                                 <option key={t.id} value={t.id}>{t.code_type} - {t.name_type}</option>
                             ))}
                         </select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                             <label className={`text-xs font-bold uppercase tracking-wide mb-1.5 block ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Mã xếp hạng <span className="text-red-500">*</span></label>
                             <div className="relative">
                                 <Tag size={16} className={`absolute left-3 top-1/2 -translate-y-1/2 ${isDark ? 'text-slate-500' : 'text-slate-400'}`} />
                                 <input 
                                    type="text" 
                                    required
                                    placeholder="VD: A, B, TOT..."
                                    value={formData.code}
                                    onChange={e => setFormData({...formData, code: e.target.value})}
                                    className={`w-full text-sm rounded-lg pl-9 pr-3 py-2.5 border outline-none ${isDark ? 'bg-[#020617] border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'}`}
                                 />
                             </div>
                        </div>
                        <div>
                             <label className={`text-xs font-bold uppercase tracking-wide mb-1.5 block ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Thứ tự</label>
                             <div className="relative">
                                 <Hash size={16} className={`absolute left-3 top-1/2 -translate-y-1/2 ${isDark ? 'text-slate-500' : 'text-slate-400'}`} />
                                 <input 
                                    type="number" 
                                    value={formData.sort_order}
                                    onChange={e => setFormData({...formData, sort_order: parseInt(e.target.value)})}
                                    className={`w-full text-sm rounded-lg pl-9 pr-3 py-2.5 border outline-none ${isDark ? 'bg-[#020617] border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'}`}
                                 />
                             </div>
                        </div>
                    </div>

                    <div>
                         <label className={`text-xs font-bold uppercase tracking-wide mb-1.5 block ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Tên xếp hạng <span className="text-red-500">*</span></label>
                         <input 
                            type="text" 
                            required
                            placeholder="VD: Rất tốt, Tốt..."
                            value={formData.name}
                            onChange={e => setFormData({...formData, name: e.target.value})}
                            className={`w-full text-sm rounded-lg px-3 py-2.5 border outline-none ${isDark ? 'bg-[#020617] border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'}`}
                         />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                             <label className={`text-xs font-bold uppercase tracking-wide mb-1.5 block ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Cận dưới (Min)</label>
                             <input 
                               type="number" 
                               required
                               min={0}
                               max={100}
                               value={formData.lower_bound}
                               onChange={e => setFormData({...formData, lower_bound: parseFloat(e.target.value)})}
                               className={`w-full text-sm rounded-lg px-3 py-2.5 border outline-none text-center font-bold ${isDark ? 'bg-[#020617] border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'}`}
                             />
                        </div>
                        <div>
                             <label className={`text-xs font-bold uppercase tracking-wide mb-1.5 block ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Cận trên (Max)</label>
                             <input 
                               type="number" 
                               required
                               min={0}
                               max={100}
                               value={formData.upper_bound}
                               onChange={e => setFormData({...formData, upper_bound: parseFloat(e.target.value)})}
                               className={`w-full text-sm rounded-lg px-3 py-2.5 border outline-none text-center font-bold ${isDark ? 'bg-[#020617] border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'}`}
                             />
                        </div>
                    </div>

                    <div>
                        <label className={`text-xs font-bold uppercase tracking-wide mb-1.5 block ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Mô tả</label>
                        <textarea 
                            rows={2}
                            placeholder="Mô tả chi tiết..."
                            value={formData.description}
                            onChange={e => setFormData({...formData, description: e.target.value})}
                            className={`w-full text-sm rounded-lg px-3 py-2.5 border outline-none ${isDark ? 'bg-[#020617] border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'}`}
                        />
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
                   form="ratingForm"
                   disabled={isSaving}
                   className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-bold text-white shadow-lg transition-transform hover:-translate-y-0.5 disabled:opacity-70 disabled:transform-none
                      ${isDark ? 'bg-blue-600 hover:bg-blue-500' : 'bg-[#0056FF] hover:bg-blue-600'}
                   `}
                 >
                    {isSaving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                    <span>{currentRating ? 'Lưu thay đổi' : 'Thêm mới'}</span>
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
                      Bạn có chắc chắn muốn xóa xếp hạng <span className="font-bold">{ratingToDelete?.code}</span> không?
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

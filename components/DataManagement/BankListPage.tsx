
import React, { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { Bank } from '../../types';
import { 
  Search, 
  Building2, 
  Phone, 
  User, 
  MapPin, 
  RefreshCw, 
  AlertCircle, 
  Plus, 
  Edit2, 
  Trash2, 
  X, 
  Save,
  Loader2
} from 'lucide-react';

// SUPABASE CONFIGURATION
const supabaseUrl = 'https://ecuynwromntcitdnxpor.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVjdXlud3JvbW50Y2l0ZG54cG9yIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NDkwNTU3OSwiZXhwIjoyMDgwNDgxNTc5fQ.idg1mEJd-kZ7NXp9ZrO47mXAOxhXyW4nWdmOy7QPWiw';
const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: { persistSession: false }
});

interface BankListPageProps {
  isDark: boolean;
}

export const BankListPage: React.FC<BankListPageProps> = ({ isDark }) => {
  // DATA STATE
  const [banks, setBanks] = useState<Bank[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  // MODAL STATE
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteAlertOpen, setIsDeleteAlertOpen] = useState(false);
  const [currentBank, setCurrentBank] = useState<Bank | null>(null); // If null, mode is ADD
  const [bankToDelete, setBankToDelete] = useState<Bank | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // FORM DATA
  const [formData, setFormData] = useState<Bank>({
    name_bank: '',
    short_name_bank: '',
    address_bank: '',
    chairman: '',
    phone_bank: ''
  });

  const getErrorMessage = (err: any) => {
    return err?.message || err?.error_description || (typeof err === 'object' ? JSON.stringify(err) : String(err));
  };

  // --- CRUD OPERATIONS ---

  // 1. READ
  const fetchBanks = async () => {
    setLoading(true);
    setError(null);
    try {
      // Fetching all required columns including id_bank for CRUD
      const { data, error } = await supabase
        .from('bank')
        .select('id_bank, name_bank, address_bank, chairman, phone_bank, short_name_bank')
        .order('name_bank', { ascending: true });

      if (error) throw error;
      setBanks(data || []);
    } catch (err: any) {
      const msg = getErrorMessage(err);
      console.error('Error fetching banks:', msg);
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBanks();
  }, []);

  // 2. CREATE & UPDATE
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setError(null);

    try {
      if (currentBank && currentBank.id_bank) {
        // UPDATE (Using id_bank)
        const { error } = await supabase
          .from('bank')
          .update({
            name_bank: formData.name_bank,
            short_name_bank: formData.short_name_bank,
            address_bank: formData.address_bank,
            chairman: formData.chairman,
            phone_bank: formData.phone_bank
          })
          .eq('id_bank', currentBank.id_bank);

        if (error) throw error;
      } else {
        // CREATE
        const { error } = await supabase
          .from('bank')
          .insert([{
            name_bank: formData.name_bank,
            short_name_bank: formData.short_name_bank,
            address_bank: formData.address_bank,
            chairman: formData.chairman,
            phone_bank: formData.phone_bank
          }]);

        if (error) throw error;
      }

      // Success
      await fetchBanks();
      closeModal();
    } catch (err: any) {
      const msg = getErrorMessage(err);
      console.error('Error saving bank:', msg);
      setError(msg);
    } finally {
      setIsSaving(false);
    }
  };

  // 3. DELETE
  const handleDelete = async () => {
    if (!bankToDelete?.id_bank) return;
    setIsSaving(true);
    try {
      const { error } = await supabase
        .from('bank')
        .delete()
        .eq('id_bank', bankToDelete.id_bank);

      if (error) throw error;
      
      await fetchBanks();
      closeDeleteAlert();
    } catch (err: any) {
      const msg = getErrorMessage(err);
      console.error('Error deleting bank:', msg);
      setError(msg);
    } finally {
      setIsSaving(false);
    }
  };

  // --- UI HANDLERS ---

  const openAddModal = () => {
    setCurrentBank(null);
    setFormData({
      name_bank: '',
      short_name_bank: '',
      address_bank: '',
      chairman: '',
      phone_bank: ''
    });
    setIsModalOpen(true);
  };

  const openEditModal = (bank: Bank) => {
    setCurrentBank(bank);
    setFormData({
      name_bank: bank.name_bank,
      short_name_bank: bank.short_name_bank,
      address_bank: bank.address_bank,
      chairman: bank.chairman,
      phone_bank: bank.phone_bank
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setError(null);
  };

  const openDeleteAlert = (bank: Bank) => {
    setBankToDelete(bank);
    setIsDeleteAlertOpen(true);
  };

  const closeDeleteAlert = () => {
    setIsDeleteAlertOpen(false);
    setBankToDelete(null);
  };

  // Filter logic
  const filteredBanks = banks.filter(bank => 
    (bank.name_bank || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (bank.short_name_bank || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6 md:p-8 flex flex-col h-full gap-6 animate-fade-in relative">
      
      {/* HEADER */}
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4">
        <div>
           <h2 className={`text-2xl font-bold font-tech ${isDark ? 'text-white' : 'text-slate-800'}`}>
              Danh sách ngân hàng
           </h2>
           <p className={`text-sm mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Quản lý thông tin các ngân hàng trong hệ thống.
           </p>
        </div>
        
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full xl:w-auto">
            <div className="relative flex-1 sm:w-64 w-full">
                <Search size={16} className={`absolute left-3 top-1/2 -translate-y-1/2 ${isDark ? 'text-slate-500' : 'text-slate-400'}`} />
                <input 
                  type="text" 
                  placeholder="Tìm kiếm..."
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
                  onClick={fetchBanks}
                  className={`p-2.5 rounded-lg border transition-colors ${isDark ? 'border-slate-700 hover:bg-slate-800 text-slate-300' : 'border-slate-300 hover:bg-slate-50 text-slate-600'}`}
                  title="Làm mới dữ liệu"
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
          <table className="w-full text-left border-collapse min-w-[1000px]">
            <thead>
              <tr className={`text-xs font-bold uppercase tracking-wider ${isDark ? 'bg-slate-900/50 text-slate-400' : 'bg-slate-50 text-slate-600'}`}>
                <th className="p-4 text-center w-16 sticky left-0 z-10 bg-inherit">STT</th>
                <th className="p-4 w-32">Tên viết tắt</th>
                <th className="p-4 min-w-[250px]">Tên ngân hàng</th>
                <th className="p-4 min-w-[180px]">Chủ tịch</th>
                <th className="p-4 w-36">Số điện thoại</th>
                <th className="p-4 min-w-[250px]">Địa chỉ</th>
                <th className="p-4 text-center w-28 sticky right-0 z-10 bg-inherit shadow-[-5px_0_10px_-5px_rgba(0,0,0,0.1)]">Hành động</th>
              </tr>
            </thead>
            <tbody className={`text-sm ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
              {loading ? (
                // LOADING SKELETON
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className={`border-b last:border-0 ${isDark ? 'border-transparent' : 'border-slate-100'}`}>
                    <td className="p-4"><div className={`h-4 w-8 rounded animate-pulse mx-auto ${isDark ? 'bg-slate-800' : 'bg-slate-200'}`}></div></td>
                    <td className="p-4"><div className={`h-4 w-16 rounded animate-pulse ${isDark ? 'bg-slate-800' : 'bg-slate-200'}`}></div></td>
                    <td className="p-4"><div className={`h-4 w-48 rounded animate-pulse ${isDark ? 'bg-slate-800' : 'bg-slate-200'}`}></div></td>
                    <td className="p-4"><div className={`h-4 w-24 rounded animate-pulse ${isDark ? 'bg-slate-800' : 'bg-slate-200'}`}></div></td>
                    <td className="p-4"><div className={`h-4 w-24 rounded animate-pulse ${isDark ? 'bg-slate-800' : 'bg-slate-200'}`}></div></td>
                    <td className="p-4"><div className={`h-4 w-32 rounded animate-pulse ${isDark ? 'bg-slate-800' : 'bg-slate-200'}`}></div></td>
                    <td className="p-4"><div className={`h-4 w-16 rounded animate-pulse mx-auto ${isDark ? 'bg-slate-800' : 'bg-slate-200'}`}></div></td>
                  </tr>
                ))
              ) : filteredBanks.length === 0 ? (
                <tr>
                   <td colSpan={7} className="p-12 text-center flex flex-col items-center justify-center opacity-70">
                      <div className="mb-2 text-4xl">📭</div>
                      <div className="font-semibold">Không tìm thấy dữ liệu</div>
                      <div className="text-xs mt-1">
                        {searchTerm ? 'Không có kết quả phù hợp với tìm kiếm.' : 'Database hiện đang trống.'}
                      </div>
                   </td>
                </tr>
              ) : (
                filteredBanks.map((bank, index) => (
                  <tr 
                    key={bank.id_bank || index}
                    className={`
                      border-b last:border-0 transition-colors group
                      ${isDark 
                        ? 'border-transparent hover:bg-blue-900/10' 
                        : 'border-slate-100 hover:bg-blue-50/50'
                      }
                    `}
                  >
                    <td className="p-4 text-center opacity-70 sticky left-0 bg-inherit z-10">{index + 1}</td>
                    
                    {/* COL 2: Short Name */}
                    <td className={`p-4 font-bold font-mono align-top ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>
                      {bank.short_name_bank}
                    </td>
                    
                    {/* COL 3: Full Name */}
                    <td className="p-4 font-semibold align-top whitespace-normal">
                      <div className="flex items-start gap-2">
                        <Building2 size={16} className="opacity-40 mt-1 flex-shrink-0" />
                        <span>{bank.name_bank}</span>
                      </div>
                    </td>
                    
                    {/* COL 4: Chairman */}
                    <td className="p-4 align-top">
                      <div className="flex items-center gap-2">
                         <User size={16} className="opacity-40" />
                         <span>{bank.chairman}</span>
                      </div>
                    </td>
                    
                    {/* COL 5: Phone */}
                    <td className="p-4 font-mono text-xs opacity-80 align-top">
                       <div className="flex items-center gap-2">
                          <Phone size={14} className="opacity-40" />
                          <span>{bank.phone_bank}</span>
                       </div>
                    </td>
                    
                    {/* COL 6: Address */}
                    <td className="p-4 opacity-80 max-w-xs align-top" title={bank.address_bank}>
                       <div className="flex items-start gap-2">
                          <MapPin size={14} className="opacity-40 mt-0.5 flex-shrink-0" />
                          <span className="truncate block w-full">{bank.address_bank}</span>
                       </div>
                    </td>
                    
                    {/* COL 7: Actions */}
                    <td className="p-4 text-center align-top sticky right-0 z-10 bg-inherit">
                      <div className="flex items-center justify-center gap-1">
                        <button 
                          onClick={() => openEditModal(bank)}
                          className={`p-2 rounded-lg transition-colors ${isDark ? 'bg-blue-500/20 text-blue-400 hover:bg-blue-500 hover:text-white' : 'bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white'}`}
                          title="Sửa thông tin"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button 
                          onClick={() => openDeleteAlert(bank)}
                          className={`p-2 rounded-lg transition-colors ${isDark ? 'bg-red-500/20 text-red-400 hover:bg-red-500 hover:text-white' : 'bg-red-50 text-red-600 hover:bg-red-600 hover:text-white'}`}
                          title="Xóa ngân hàng"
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
        
        {/* Simple Footer */}
        <div className={`p-4 border-t text-xs flex justify-between items-center ${isDark ? 'border-slate-800 text-slate-500' : 'border-slate-100 text-slate-400'}`}>
            <span>Hiển thị {filteredBanks.length} bản ghi</span>
            <span></span>
        </div>
      </div>

      {/* CREATE / EDIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" onClick={closeModal}></div>
          <div className={`relative w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] ${isDark ? 'bg-[#0f172a] border border-slate-700' : 'bg-white'}`}>
             
             {/* Modal Header */}
             <div className={`p-5 border-b flex justify-between items-center ${isDark ? 'border-slate-800 bg-slate-900/50' : 'border-slate-100 bg-slate-50'}`}>
                 <h3 className={`text-lg font-bold font-tech ${isDark ? 'text-white' : 'text-slate-800'}`}>
                    {currentBank ? 'Cập nhật ngân hàng' : 'Thêm mới ngân hàng'}
                 </h3>
                 <button onClick={closeModal} className={`p-2 rounded-full transition-colors ${isDark ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-200 text-slate-500'}`}>
                    <X size={20} />
                 </button>
             </div>

             {/* Modal Body */}
             <div className="p-6 overflow-y-auto custom-scrollbar">
                <form id="bankForm" onSubmit={handleSave} className="flex flex-col gap-5">
                    
                    <div className="grid grid-cols-2 gap-4">
                        <div className="col-span-2 sm:col-span-1">
                             <label className={`text-xs font-bold uppercase tracking-wide mb-1.5 block ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Mã/Tên viết tắt <span className="text-red-500">*</span></label>
                             <input 
                               type="text" 
                               required
                               placeholder="VD: VCB"
                               value={formData.short_name_bank}
                               onChange={e => setFormData({...formData, short_name_bank: e.target.value})}
                               className={`w-full text-sm rounded-lg px-3 py-2.5 border outline-none ${isDark ? 'bg-[#020617] border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'}`}
                             />
                        </div>
                        <div className="col-span-2 sm:col-span-1">
                             <label className={`text-xs font-bold uppercase tracking-wide mb-1.5 block ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Số điện thoại</label>
                             <input 
                               type="text" 
                               placeholder="024 3..."
                               value={formData.phone_bank}
                               onChange={e => setFormData({...formData, phone_bank: e.target.value})}
                               className={`w-full text-sm rounded-lg px-3 py-2.5 border outline-none ${isDark ? 'bg-[#020617] border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'}`}
                             />
                        </div>
                    </div>

                    <div>
                         <label className={`text-xs font-bold uppercase tracking-wide mb-1.5 block ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Tên ngân hàng đầy đủ <span className="text-red-500">*</span></label>
                         <input 
                           type="text" 
                           required
                           placeholder="VD: Ngân hàng TMCP Ngoại thương Việt Nam"
                           value={formData.name_bank}
                           onChange={e => setFormData({...formData, name_bank: e.target.value})}
                           className={`w-full text-sm rounded-lg px-3 py-2.5 border outline-none ${isDark ? 'bg-[#020617] border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'}`}
                         />
                    </div>

                    <div>
                         <label className={`text-xs font-bold uppercase tracking-wide mb-1.5 block ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Chủ tịch HĐQT</label>
                         <input 
                           type="text" 
                           placeholder="Họ và tên..."
                           value={formData.chairman}
                           onChange={e => setFormData({...formData, chairman: e.target.value})}
                           className={`w-full text-sm rounded-lg px-3 py-2.5 border outline-none ${isDark ? 'bg-[#020617] border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'}`}
                         />
                    </div>

                    <div>
                         <label className={`text-xs font-bold uppercase tracking-wide mb-1.5 block ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Địa chỉ trụ sở</label>
                         <textarea 
                           rows={3}
                           placeholder="Địa chỉ..."
                           value={formData.address_bank}
                           onChange={e => setFormData({...formData, address_bank: e.target.value})}
                           className={`w-full text-sm rounded-lg px-3 py-2.5 border outline-none ${isDark ? 'bg-[#020617] border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'}`}
                         />
                    </div>

                </form>
             </div>

             {/* Modal Footer */}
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
                   form="bankForm"
                   disabled={isSaving}
                   className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-bold text-white shadow-lg transition-transform hover:-translate-y-0.5 disabled:opacity-70 disabled:transform-none
                      ${isDark ? 'bg-blue-600 hover:bg-blue-500' : 'bg-[#0056FF] hover:bg-blue-600'}
                   `}
                 >
                    {isSaving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                    <span>{currentBank ? 'Lưu thay đổi' : 'Thêm mới'}</span>
                 </button>
             </div>
          </div>
        </div>
      )}

      {/* DELETE ALERT DIALOG */}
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
                      Bạn có chắc chắn muốn xóa ngân hàng <span className="font-bold">{bankToDelete?.name_bank}</span> không? Hành động này không thể hoàn tác.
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

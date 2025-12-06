
import React, { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { Branch, Bank } from '../../types';
import { 
  Search, 
  GitBranch, 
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
  Loader2,
  Building2,
  Filter
} from 'lucide-react';

// SUPABASE CONFIGURATION
const supabaseUrl = 'https://ecuynwromntcitdnxpor.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVjdXlud3JvbW50Y2l0ZG54cG9yIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NDkwNTU3OSwiZXhwIjoyMDgwNDgxNTc5fQ.idg1mEJd-kZ7NXp9ZrO47mXAOxhXyW4nWdmOy7QPWiw';
const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: { persistSession: false }
});

interface BranchListPageProps {
  isDark: boolean;
}

export const BranchListPage: React.FC<BranchListPageProps> = ({ isDark }) => {
  // DATA STATE
  const [branches, setBranches] = useState<Branch[]>([]);
  const [banks, setBanks] = useState<Bank[]>([]); // For dropdown
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // FILTER STATE
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBankFilter, setSelectedBankFilter] = useState('');

  // MODAL STATE
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteAlertOpen, setIsDeleteAlertOpen] = useState(false);
  const [currentBranch, setCurrentBranch] = useState<Branch | null>(null);
  const [branchToDelete, setBranchToDelete] = useState<Branch | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // FORM DATA
  const [formData, setFormData] = useState<Branch>({
    name_branch: '',
    id_bank: '',
    address_branch: '',
    manager: '',
    phone_branch: ''
  });

  const getErrorMessage = (err: any) => {
    return err?.message || err?.error_description || (typeof err === 'object' ? JSON.stringify(err) : String(err));
  };

  // --- CRUD OPERATIONS ---

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      // 1. Fetch Branches with joined Bank Name
      const { data: branchData, error: branchError } = await supabase
        .from('branch')
        .select(`
          id_branch, 
          name_branch, 
          id_bank, 
          address_branch, 
          manager, 
          phone_branch,
          bank (name_bank)
        `)
        .order('name_branch', { ascending: true });

      if (branchError) throw branchError;

      // 2. Fetch Banks for Dropdown
      const { data: bankData, error: bankError } = await supabase
        .from('bank')
        .select('id_bank, name_bank')
        .order('name_bank', { ascending: true });
        
      if (bankError) throw bankError;

      // Type assertion needed because Supabase types might infer arrays for joined relations
      // or partial objects for partial selects.
      setBranches((branchData || []) as unknown as Branch[]);
      setBanks((bankData || []) as unknown as Bank[]);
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
      if (currentBranch && currentBranch.id_branch) {
        // UPDATE
        const { error } = await supabase
          .from('branch')
          .update({
            name_branch: formData.name_branch,
            id_bank: formData.id_bank,
            address_branch: formData.address_branch,
            manager: formData.manager,
            phone_branch: formData.phone_branch
          })
          .eq('id_branch', currentBranch.id_branch);

        if (error) throw error;
      } else {
        // CREATE
        const { error } = await supabase
          .from('branch')
          .insert([{
            name_branch: formData.name_branch,
            id_bank: formData.id_bank,
            address_branch: formData.address_branch,
            manager: formData.manager,
            phone_branch: formData.phone_branch
          }]);

        if (error) throw error;
      }

      await fetchData();
      closeModal();
    } catch (err: any) {
      const msg = getErrorMessage(err);
      console.error('Error saving branch:', msg);
      setError(msg);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!branchToDelete?.id_branch) return;
    setIsSaving(true);
    try {
      const { error } = await supabase
        .from('branch')
        .delete()
        .eq('id_branch', branchToDelete.id_branch);

      if (error) throw error;
      
      await fetchData();
      closeDeleteAlert();
    } catch (err: any) {
      const msg = getErrorMessage(err);
      console.error('Error deleting branch:', msg);
      setError(msg);
    } finally {
      setIsSaving(false);
    }
  };

  // --- UI HANDLERS ---

  const openAddModal = () => {
    setCurrentBranch(null);
    setFormData({
      name_branch: '',
      id_bank: banks.length > 0 ? banks[0].id_bank! : '',
      address_branch: '',
      manager: '',
      phone_branch: ''
    });
    setIsModalOpen(true);
  };

  const openEditModal = (branch: Branch) => {
    setCurrentBranch(branch);
    setFormData({
      name_branch: branch.name_branch,
      id_bank: branch.id_bank,
      address_branch: branch.address_branch,
      manager: branch.manager,
      phone_branch: branch.phone_branch
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setError(null);
  };

  const openDeleteAlert = (branch: Branch) => {
    setBranchToDelete(branch);
    setIsDeleteAlertOpen(true);
  };

  const closeDeleteAlert = () => {
    setIsDeleteAlertOpen(false);
    setBranchToDelete(null);
  };

  // Filter Logic
  const filteredBranches = branches.filter(branch => {
    const matchesSearch = 
      (branch.name_branch || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (branch.address_branch || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (branch.bank?.name_bank || '').toLowerCase().includes(searchTerm.toLowerCase());
      
    const matchesBank = selectedBankFilter ? branch.id_bank === selectedBankFilter : true;
    
    return matchesSearch && matchesBank;
  });

  return (
    <div className="p-6 md:p-8 flex flex-col h-full gap-6 animate-fade-in relative">
      
      {/* HEADER */}
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4">
        <div>
           <h2 className={`text-2xl font-bold font-tech ${isDark ? 'text-white' : 'text-slate-800'}`}>
              Danh sách chi nhánh
           </h2>
           <p className={`text-sm mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Quản lý mạng lưới chi nhánh ngân hàng.
           </p>
        </div>
        
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full xl:w-auto">
            {/* Bank Filter */}
            <div className="relative w-full sm:w-48">
                <select 
                    value={selectedBankFilter}
                    onChange={(e) => setSelectedBankFilter(e.target.value)}
                    className={`w-full py-2.5 px-3 rounded-lg border text-sm outline-none appearance-none ${isDark ? 'bg-[#0f172a] border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-800'}`}
                >
                    <option value="">Tất cả hội sở</option>
                    {banks.map(bank => (
                        <option key={bank.id_bank} value={bank.id_bank}>{bank.name_bank}</option>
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
                  placeholder="Tìm chi nhánh, địa chỉ..."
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
          <table className="w-full text-left border-collapse min-w-[1000px]">
            <thead>
              <tr className={`text-xs font-bold uppercase tracking-wider ${isDark ? 'bg-slate-900/50 text-slate-400' : 'bg-slate-50 text-slate-600'}`}>
                <th className="p-4 text-center w-16 sticky left-0 z-10 bg-inherit">STT</th>
                <th className="p-4 min-w-[200px]">Tên chi nhánh</th>
                <th className="p-4 min-w-[200px]">Hội sở</th>
                <th className="p-4 min-w-[250px]">Địa chỉ</th>
                <th className="p-4 min-w-[150px]">Giám đốc</th>
                <th className="p-4 w-36">Số điện thoại</th>
                <th className="p-4 text-center w-28 sticky right-0 z-10 bg-inherit shadow-[-5px_0_10px_-5px_rgba(0,0,0,0.1)]">Hành động</th>
              </tr>
            </thead>
            <tbody className={`text-sm ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className={`border-b last:border-0 ${isDark ? 'border-transparent' : 'border-slate-100'}`}>
                    <td className="p-4"><div className={`h-4 w-8 rounded animate-pulse mx-auto ${isDark ? 'bg-slate-800' : 'bg-slate-200'}`}></div></td>
                    <td className="p-4"><div className={`h-4 w-32 rounded animate-pulse ${isDark ? 'bg-slate-800' : 'bg-slate-200'}`}></div></td>
                    <td className="p-4"><div className={`h-4 w-32 rounded animate-pulse ${isDark ? 'bg-slate-800' : 'bg-slate-200'}`}></div></td>
                    <td className="p-4"><div className={`h-4 w-48 rounded animate-pulse ${isDark ? 'bg-slate-800' : 'bg-slate-200'}`}></div></td>
                    <td className="p-4"><div className={`h-4 w-24 rounded animate-pulse ${isDark ? 'bg-slate-800' : 'bg-slate-200'}`}></div></td>
                    <td className="p-4"><div className={`h-4 w-24 rounded animate-pulse ${isDark ? 'bg-slate-800' : 'bg-slate-200'}`}></div></td>
                    <td className="p-4"><div className={`h-4 w-16 rounded animate-pulse mx-auto ${isDark ? 'bg-slate-800' : 'bg-slate-200'}`}></div></td>
                  </tr>
                ))
              ) : filteredBranches.length === 0 ? (
                <tr>
                   <td colSpan={7} className="p-12 text-center flex flex-col items-center justify-center opacity-70">
                      <div className="mb-2 text-4xl">📭</div>
                      <div className="font-semibold">Không tìm thấy dữ liệu</div>
                   </td>
                </tr>
              ) : (
                filteredBranches.map((branch, index) => (
                  <tr 
                    key={branch.id_branch || index}
                    className={`
                      border-b last:border-0 transition-colors group
                      ${isDark 
                        ? 'border-transparent hover:bg-blue-900/10' 
                        : 'border-slate-100 hover:bg-blue-50/50'
                      }
                    `}
                  >
                    <td className="p-4 text-center opacity-70 sticky left-0 bg-inherit z-10">{index + 1}</td>
                    
                    <td className="p-4 font-bold align-top">
                        <div className="flex items-start gap-2">
                             <GitBranch size={16} className={`mt-0.5 flex-shrink-0 ${isDark ? 'text-blue-400' : 'text-blue-600'}`} />
                             <span>{branch.name_branch}</span>
                        </div>
                    </td>
                    
                    <td className="p-4 font-semibold align-top opacity-80">
                         {branch.bank?.name_bank || <span className="text-red-400 text-xs italic">Chưa liên kết</span>}
                    </td>

                    <td className="p-4 opacity-80 max-w-xs align-top" title={branch.address_branch}>
                       <div className="flex items-start gap-2">
                          <MapPin size={14} className="opacity-40 mt-0.5 flex-shrink-0" />
                          <span className="truncate block w-full">{branch.address_branch}</span>
                       </div>
                    </td>
                    
                    <td className="p-4 align-top">
                      <div className="flex items-center gap-2">
                         <User size={14} className="opacity-40" />
                         <span>{branch.manager}</span>
                      </div>
                    </td>
                    
                    <td className="p-4 font-mono text-xs opacity-80 align-top">
                       <div className="flex items-center gap-2">
                          <Phone size={14} className="opacity-40" />
                          <span>{branch.phone_branch}</span>
                       </div>
                    </td>
                    
                    <td className="p-4 text-center align-top sticky right-0 z-10 bg-inherit">
                      <div className="flex items-center justify-center gap-1">
                        <button 
                          onClick={() => openEditModal(branch)}
                          className={`p-2 rounded-lg transition-colors ${isDark ? 'bg-blue-500/20 text-blue-400 hover:bg-blue-500 hover:text-white' : 'bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white'}`}
                          title="Sửa thông tin"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button 
                          onClick={() => openDeleteAlert(branch)}
                          className={`p-2 rounded-lg transition-colors ${isDark ? 'bg-red-500/20 text-red-400 hover:bg-red-500 hover:text-white' : 'bg-red-50 text-red-600 hover:bg-red-600 hover:text-white'}`}
                          title="Xóa chi nhánh"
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
            <span>Hiển thị {filteredBranches.length} bản ghi</span>
            <span></span>
        </div>
      </div>

      {/* CREATE / EDIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" onClick={closeModal}></div>
          <div className={`relative w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] ${isDark ? 'bg-[#0f172a] border border-slate-700' : 'bg-white'}`}>
             
             <div className={`p-5 border-b flex justify-between items-center ${isDark ? 'border-slate-800 bg-slate-900/50' : 'border-slate-100 bg-slate-50'}`}>
                 <h3 className={`text-lg font-bold font-tech ${isDark ? 'text-white' : 'text-slate-800'}`}>
                    {currentBranch ? 'Cập nhật chi nhánh' : 'Thêm mới chi nhánh'}
                 </h3>
                 <button onClick={closeModal} className={`p-2 rounded-full transition-colors ${isDark ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-200 text-slate-500'}`}>
                    <X size={20} />
                 </button>
             </div>

             <div className="p-6 overflow-y-auto custom-scrollbar">
                <form id="branchForm" onSubmit={handleSave} className="flex flex-col gap-5">
                    
                    <div>
                         <label className={`text-xs font-bold uppercase tracking-wide mb-1.5 block ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Tên chi nhánh <span className="text-red-500">*</span></label>
                         <input 
                           type="text" 
                           required
                           placeholder="VD: Chi nhánh Hà Nội"
                           value={formData.name_branch}
                           onChange={e => setFormData({...formData, name_branch: e.target.value})}
                           className={`w-full text-sm rounded-lg px-3 py-2.5 border outline-none ${isDark ? 'bg-[#020617] border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'}`}
                         />
                    </div>

                    <div>
                         <label className={`text-xs font-bold uppercase tracking-wide mb-1.5 block ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Thuộc Hội Sở (Ngân hàng) <span className="text-red-500">*</span></label>
                         <div className="relative">
                            <select 
                                required
                                value={formData.id_bank}
                                onChange={e => setFormData({...formData, id_bank: e.target.value})}
                                className={`w-full text-sm rounded-lg px-3 py-2.5 border outline-none appearance-none ${isDark ? 'bg-[#020617] border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'}`}
                            >
                                <option value="" disabled>-- Chọn ngân hàng --</option>
                                {banks.map(bank => (
                                    <option key={bank.id_bank} value={bank.id_bank}>{bank.name_bank}</option>
                                ))}
                            </select>
                            <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none opacity-50">
                                <Building2 size={16} />
                            </div>
                         </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="col-span-2 sm:col-span-1">
                             <label className={`text-xs font-bold uppercase tracking-wide mb-1.5 block ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Giám đốc</label>
                             <input 
                               type="text" 
                               placeholder="Họ và tên..."
                               value={formData.manager}
                               onChange={e => setFormData({...formData, manager: e.target.value})}
                               className={`w-full text-sm rounded-lg px-3 py-2.5 border outline-none ${isDark ? 'bg-[#020617] border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'}`}
                             />
                        </div>
                        <div className="col-span-2 sm:col-span-1">
                             <label className={`text-xs font-bold uppercase tracking-wide mb-1.5 block ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Số điện thoại</label>
                             <input 
                               type="text" 
                               placeholder="024 3..."
                               value={formData.phone_branch}
                               onChange={e => setFormData({...formData, phone_branch: e.target.value})}
                               className={`w-full text-sm rounded-lg px-3 py-2.5 border outline-none ${isDark ? 'bg-[#020617] border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'}`}
                             />
                        </div>
                    </div>

                    <div>
                         <label className={`text-xs font-bold uppercase tracking-wide mb-1.5 block ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Địa chỉ chi nhánh</label>
                         <textarea 
                           rows={3}
                           placeholder="Địa chỉ..."
                           value={formData.address_branch}
                           onChange={e => setFormData({...formData, address_branch: e.target.value})}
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
                   form="branchForm"
                   disabled={isSaving}
                   className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-bold text-white shadow-lg transition-transform hover:-translate-y-0.5 disabled:opacity-70 disabled:transform-none
                      ${isDark ? 'bg-blue-600 hover:bg-blue-500' : 'bg-[#0056FF] hover:bg-blue-600'}
                   `}
                 >
                    {isSaving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                    <span>{currentBranch ? 'Lưu thay đổi' : 'Thêm mới'}</span>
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
                      Bạn có chắc chắn muốn xóa chi nhánh <span className="font-bold">{branchToDelete?.name_branch}</span> không?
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
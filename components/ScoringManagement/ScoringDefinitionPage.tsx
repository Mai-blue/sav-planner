
import React, { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { ScoreType, ScoreGroup, IndicatorMapping } from '../../types';
import { AlertCircle, FileText, ToggleLeft, ToggleRight } from 'lucide-react';
import { ScoreTypePanel } from './panels/ScoreTypePanel';
import { ScoreGroupPanel } from './panels/ScoreGroupPanel';
import { MappingPanel } from './panels/MappingPanel';

// SUPABASE CONFIGURATION
const supabaseUrl = 'https://ecuynwromntcitdnxpor.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVjdXlud3JvbW50Y2l0ZG54cG9yIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NDkwNTU3OSwiZXhwIjoyMDgwNDgxNTc5fQ.idg1mEJd-kZ7NXp9ZrO47mXAOxhXyW4nWdmOy7QPWiw';
const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: { persistSession: false }
});

interface ScoringDefinitionPageProps {
  isDark: boolean;
}

export const ScoringDefinitionPage: React.FC<ScoringDefinitionPageProps> = ({ isDark }) => {
  // --- STATE ---
  
  // Panel 1: Score Types
  const [scoreTypes, setScoreTypes] = useState<ScoreType[]>([]);
  const [selectedType, setSelectedType] = useState<ScoreType | null>(null);
  const [isTypeModalOpen, setIsTypeModalOpen] = useState(false);
  const [typeFormData, setTypeFormData] = useState<Partial<ScoreType>>({});

  // Panel 2: Score Groups
  const [scoreGroups, setScoreGroups] = useState<ScoreGroup[]>([]);
  const [selectedGroup, setSelectedGroup] = useState<ScoreGroup | null>(null);
  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);
  const [groupFormData, setGroupFormData] = useState<Partial<ScoreGroup>>({});
  
  // Panel 3: Indicator Mappings (BATCH EDITING STATE)
  const [mappings, setMappings] = useState<IndicatorMapping[]>([]); // Current UI state
  const [originalMappings, setOriginalMappings] = useState<IndicatorMapping[]>([]); // Copy for revert
  const [isMappingLoading, setIsMappingLoading] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Common UI State
  const [isLoadingTypes, setIsLoadingTypes] = useState(false);
  const [isLoadingGroups, setIsLoadingGroups] = useState(false);
  
  // Delete Alert
  const [isDeleteAlertOpen, setIsDeleteAlertOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{type: 'score_type' | 'score_group', id: string, name: string} | null>(null);

  // --- FETCH FUNCTIONS ---

  const fetchScoreTypes = async () => {
    setIsLoadingTypes(true);
    const { data, error } = await supabase
      .from('score_type')
      .select('*')
      .order('code_type', { ascending: true });
    
    if (!error && data) {
      setScoreTypes(data);
    }
    setIsLoadingTypes(false);
  };

  const fetchScoreGroups = async (typeId: string) => {
    setIsLoadingGroups(true);
    const { data, error } = await supabase
      .from('score_group')
      .select('*, score_group_indicator(count)') // Updated to fetch count
      .eq('score_type_id', typeId)
      .order('display_order', { ascending: true });
    
    if (!error && data) {
      setScoreGroups(data as unknown as ScoreGroup[]);
      setSelectedGroup(null);
      setMappings([]);
    } else {
        setScoreGroups([]);
        setSelectedGroup(null);
    }
    setIsLoadingGroups(false);
  };

  const fetchMappings = async (groupId: string) => {
    setIsMappingLoading(true);
    setHasUnsavedChanges(false); 
    
    const { data: indicators, error: indError } = await supabase
      .from('indicator')
      .select('id_indicator, code_indicator, name_indicator')
      .order('code_indicator', { ascending: true });

    const { data: existingMappings, error: mapError } = await supabase
      .from('score_group_indicator')
      .select('*')
      .eq('score_group_id', groupId);

    if (indError || mapError) {
        setIsMappingLoading(false);
        return;
    }

    const merged: IndicatorMapping[] = (indicators || []).map((ind: any) => {
        const found = (existingMappings || []).find((m: any) => m.indicator_id === ind.id_indicator);
        return {
            ...ind,
            is_mapped: !!found,
            mapping_id: found?.id,
            mapped_weight: found?.weight || 1,
            mapped_order: found?.display_order || 1,
            mapped_sign: found?.sign || 1
        };
    });

    // SORTING: Selected items first, then by Code
    const sorted = merged.sort((a, b) => {
        // Priority 1: Mapped status (Mapped first)
        if (a.is_mapped && !b.is_mapped) return -1;
        if (!a.is_mapped && b.is_mapped) return 1;
        
        // Priority 2: Code (Ascending)
        return a.code_indicator.localeCompare(b.code_indicator);
    });

    setMappings(sorted);
    setOriginalMappings(JSON.parse(JSON.stringify(sorted)));
    setIsMappingLoading(false);
  };

  // --- EFFECT HOOKS ---
  useEffect(() => {
    fetchScoreTypes();
  }, []);

  useEffect(() => {
    if (selectedType && selectedType.id) {
        fetchScoreGroups(selectedType.id);
    } else {
        setScoreGroups([]);
        setSelectedGroup(null);
    }
  }, [selectedType]);

  useEffect(() => {
    if (selectedGroup && selectedGroup.id) {
        fetchMappings(selectedGroup.id);
    } else {
        setMappings([]);
    }
  }, [selectedGroup]);


  // --- CRUD HANDLERS (TYPES & GROUPS) ---

  const handleOpenTypeModal = (type?: ScoreType) => {
      setTypeFormData(type || { code_type: '', name_type: '', description: '', is_active: true });
      setIsTypeModalOpen(true);
  };

  const handleSaveType = async (e: React.FormEvent) => {
      e.preventDefault();
      setIsSaving(true);
      try {
          if (typeFormData.id) {
              await supabase.from('score_type').update(typeFormData).eq('id', typeFormData.id);
          } else {
              await supabase.from('score_type').insert([typeFormData]);
          }
          await fetchScoreTypes();
          setIsTypeModalOpen(false);
      } catch (error) {
          console.error(error);
      } finally {
          setIsSaving(false);
      }
  };

  const handleOpenGroupModal = (group?: ScoreGroup) => {
      setGroupFormData(group || { 
          code_group: '', 
          name_group: '', 
          weight: 0, 
          display_order: scoreGroups.length + 1,
          score_type_id: selectedType?.id 
      });
      setIsGroupModalOpen(true);
  };

  const handleSaveGroup = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!selectedType?.id) return;
      
      setIsSaving(true);
      try {
          const payload = { ...groupFormData, score_type_id: selectedType.id };
          if (groupFormData.id) {
              await supabase.from('score_group').update(payload).eq('id', groupFormData.id);
          } else {
              await supabase.from('score_group').insert([payload]);
          }
          await fetchScoreGroups(selectedType.id);
          setIsGroupModalOpen(false);
      } catch (error) {
          console.error(error);
      } finally {
          setIsSaving(false);
      }
  };

  const handleDeleteClick = (target: {type: 'score_type' | 'score_group', id: string, name: string}) => {
      setDeleteTarget(target);
      setIsDeleteAlertOpen(true);
  };

  const handleConfirmDelete = async () => {
      if (!deleteTarget) return;
      setIsSaving(true);
      try {
          await supabase.from(deleteTarget.type).delete().eq('id', deleteTarget.id);
          
          if (deleteTarget.type === 'score_type') {
              if (selectedType?.id === deleteTarget.id) setSelectedType(null);
              await fetchScoreTypes();
          } else {
              if (selectedGroup?.id === deleteTarget.id) setSelectedGroup(null);
              if (selectedType?.id) await fetchScoreGroups(selectedType.id);
          }
          setIsDeleteAlertOpen(false);
      } catch (error) {
          console.error(error);
          alert("Không thể xóa. Có thể dữ liệu đang được sử dụng.");
      } finally {
          setIsSaving(false);
      }
  };


  // --- BATCH EDIT HANDLERS (MAPPINGS) ---
  
  const handleToggleMapping = (indId: string) => {
     setMappings(prev => prev.map(item => item.id_indicator === indId ? { ...item, is_mapped: !item.is_mapped } : item));
     setHasUnsavedChanges(true);
  };

  const handleUpdateMapping = (indId: string, field: string, value: any) => {
      setMappings(prev => prev.map(item => item.id_indicator === indId ? { ...item, [`mapped_${field}`]: value } : item));
      setHasUnsavedChanges(true);
  };

  // NEW: Handle toggling multiple mappings at once
  const handleToggleAllMappings = (ids: string[], targetState: boolean) => {
      setMappings(prev => prev.map(m => ids.includes(m.id_indicator!) ? { ...m, is_mapped: targetState } : m));
      setHasUnsavedChanges(true);
  };

  const handleCancelChanges = () => {
      if (confirm("Hủy bỏ thay đổi?")) {
          setMappings(JSON.parse(JSON.stringify(originalMappings)));
          setHasUnsavedChanges(false);
      }
  };

  const handleSaveChanges = async () => {
      if (!selectedGroup?.id) return;
      setIsSaving(true);

      try {
          const toDeleteIds: string[] = [];
          const toUpsertItems: any[] = [];

          mappings.forEach(current => {
              const original = originalMappings.find(o => o.id_indicator === current.id_indicator);
              if (!original) return;

              if (original.is_mapped && !current.is_mapped && current.mapping_id) {
                  toDeleteIds.push(current.mapping_id);
              }

              if (current.is_mapped) {
                  toUpsertItems.push({
                      id: current.mapping_id,
                      score_group_id: selectedGroup.id,
                      indicator_id: current.id_indicator,
                      weight: current.mapped_weight,
                      display_order: current.mapped_order,
                      sign: current.mapped_sign
                  });
              }
          });
          
          if (toDeleteIds.length > 0) await supabase.from('score_group_indicator').delete().in('id', toDeleteIds);
          if (toUpsertItems.length > 0) await supabase.from('score_group_indicator').upsert(toUpsertItems);

          await fetchMappings(selectedGroup.id);
          // Update group count as well
          if(selectedType?.id) await fetchScoreGroups(selectedType.id);
          alert("Cập nhật mapping thành công!");

      } catch (error: any) {
          alert("Lỗi: " + error.message);
      } finally {
          setIsSaving(false);
      }
  };


  // --- RENDER ---
  return (
    <div className="flex flex-col h-full animate-fade-in p-6 relative">
       <div className="flex justify-between items-center mb-4">
           <div>
               <h2 className={`text-xl font-bold font-tech ${isDark ? 'text-white' : 'text-slate-800'}`}>Quản lý công thức</h2>
               <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Thiết lập cấu trúc chấm điểm</p>
           </div>
       </div>

       <div className="flex-1 flex gap-4 overflow-hidden h-full">
           <ScoreTypePanel 
             isDark={isDark} 
             types={scoreTypes} 
             selectedType={selectedType}
             isLoading={isLoadingTypes}
             onSelect={setSelectedType}
             onAdd={() => handleOpenTypeModal()}
             onEdit={handleOpenTypeModal}
             onDelete={(t) => handleDeleteClick({type: 'score_type', id: t.id!, name: t.name_type})}
           />

           <ScoreGroupPanel 
             isDark={isDark}
             groups={scoreGroups}
             selectedGroup={selectedGroup}
             isLoading={isLoadingGroups}
             isParentSelected={!!selectedType}
             onSelect={(g) => {
                 if (hasUnsavedChanges && !confirm("Chuyển nhóm sẽ mất thay đổi chưa lưu?")) return;
                 setSelectedGroup(g);
             }}
             onAdd={() => handleOpenGroupModal()}
             onEdit={handleOpenGroupModal}
             onDelete={(g) => handleDeleteClick({type: 'score_group', id: g.id!, name: g.name_group})}
           />

           <MappingPanel 
             isDark={isDark}
             mappings={mappings}
             isLoading={isMappingLoading}
             isSaving={isSaving}
             hasUnsavedChanges={hasUnsavedChanges}
             selectedGroup={selectedGroup}
             onToggleMapping={handleToggleMapping}
             onUpdateMapping={handleUpdateMapping}
             onSave={handleSaveChanges}
             onCancel={handleCancelChanges}
             onToggleAll={handleToggleAllMappings}
           />
       </div>

      {/* --- MODALS (Kept in parent for shared state access) --- */}

      {isTypeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsTypeModalOpen(false)}></div>
          <div className={`relative w-full max-w-sm rounded-xl shadow-2xl overflow-hidden flex flex-col ${isDark ? 'bg-[#0f172a] border border-slate-700' : 'bg-white'}`}>
             <div className={`p-4 border-b ${isDark ? 'border-slate-800 bg-slate-900/50' : 'border-slate-100 bg-slate-50'}`}>
                 <h3 className={`font-bold ${isDark ? 'text-white' : 'text-slate-800'}`}>{typeFormData.id ? 'Sửa loại chấm điểm' : 'Thêm loại chấm điểm'}</h3>
             </div>
             <form onSubmit={handleSaveType} className="p-5 flex flex-col gap-4">
                 <div>
                    <label className="text-xs font-bold uppercase mb-1 block opacity-70">Mã loại</label>
                    <input type="text" required value={typeFormData.code_type || ''} onChange={e => setTypeFormData({...typeFormData, code_type: e.target.value})} className={`w-full p-2 text-sm rounded border outline-none ${isDark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-300'}`} />
                 </div>
                 <div>
                    <label className="text-xs font-bold uppercase mb-1 block opacity-70">Tên loại</label>
                    <input type="text" required value={typeFormData.name_type || ''} onChange={e => setTypeFormData({...typeFormData, name_type: e.target.value})} className={`w-full p-2 text-sm rounded border outline-none ${isDark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-300'}`} />
                 </div>
                 <div>
                    <label className="text-xs font-bold uppercase mb-1 block opacity-70">Mô tả</label>
                    <textarea rows={2} value={typeFormData.description || ''} onChange={e => setTypeFormData({...typeFormData, description: e.target.value})} className={`w-full p-2 text-sm rounded border outline-none ${isDark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-300'}`} />
                 </div>
                 <div className="flex items-center justify-between">
                    <label className={`text-xs font-bold uppercase tracking-wide ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Kích hoạt</label>
                    <button 
                        type="button"
                        onClick={() => setTypeFormData({...typeFormData, is_active: !typeFormData.is_active})}
                        className={`transition-colors ${typeFormData.is_active ? 'text-blue-500' : 'text-slate-400'}`}
                    >
                        {typeFormData.is_active ? <ToggleRight size={32} /> : <ToggleLeft size={32} />}
                    </button>
                </div>
                 <div className="flex justify-end gap-2 mt-2">
                     <button type="button" onClick={() => setIsTypeModalOpen(false)} className={`px-4 py-2 rounded text-xs font-bold ${isDark ? 'bg-slate-800 text-slate-300' : 'bg-slate-200 text-slate-600'}`}>Hủy</button>
                     <button type="submit" disabled={isSaving} className={`px-4 py-2 rounded text-xs font-bold text-white ${isDark ? 'bg-blue-600' : 'bg-[#0056FF]'}`}>Lưu</button>
                 </div>
             </form>
          </div>
        </div>
      )}

      {isGroupModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsGroupModalOpen(false)}></div>
          <div className={`relative w-full max-w-sm rounded-xl shadow-2xl overflow-hidden flex flex-col ${isDark ? 'bg-[#0f172a] border border-slate-700' : 'bg-white'}`}>
             <div className={`p-4 border-b ${isDark ? 'border-slate-800 bg-slate-900/50' : 'border-slate-100 bg-slate-50'}`}>
                 <h3 className={`font-bold ${isDark ? 'text-white' : 'text-slate-800'}`}>{groupFormData.id ? 'Sửa nhóm chỉ tiêu' : 'Thêm nhóm chỉ tiêu'}</h3>
             </div>
             <form onSubmit={handleSaveGroup} className="p-5 flex flex-col gap-4">
                 <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="text-xs font-bold uppercase mb-1 block opacity-70">Mã nhóm</label>
                        <input type="text" required value={groupFormData.code_group || ''} onChange={e => setGroupFormData({...groupFormData, code_group: e.target.value})} className={`w-full p-2 text-sm rounded border outline-none ${isDark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-300'}`} />
                    </div>
                    <div>
                        <label className="text-xs font-bold uppercase mb-1 block opacity-70">Thứ tự</label>
                        <input type="number" value={groupFormData.display_order || 0} onChange={e => setGroupFormData({...groupFormData, display_order: parseInt(e.target.value)})} className={`w-full p-2 text-sm rounded border outline-none ${isDark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-300'}`} />
                    </div>
                 </div>
                 <div>
                    <label className="text-xs font-bold uppercase mb-1 block opacity-70">Tên nhóm</label>
                    <input type="text" required value={groupFormData.name_group || ''} onChange={e => setGroupFormData({...groupFormData, name_group: e.target.value})} className={`w-full p-2 text-sm rounded border outline-none ${isDark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-300'}`} />
                 </div>
                 <div>
                    <label className="text-xs font-bold uppercase mb-1 block opacity-70">Trọng số (%)</label>
                    <input type="number" required value={groupFormData.weight || 0} onChange={e => setGroupFormData({...groupFormData, weight: parseFloat(e.target.value)})} className={`w-full p-2 text-sm rounded border outline-none ${isDark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-300'}`} />
                 </div>
                 <div className="flex justify-end gap-2 mt-2">
                     <button type="button" onClick={() => setIsGroupModalOpen(false)} className={`px-4 py-2 rounded text-xs font-bold ${isDark ? 'bg-slate-800 text-slate-300' : 'bg-slate-200 text-slate-600'}`}>Hủy</button>
                     <button type="submit" disabled={isSaving} className={`px-4 py-2 rounded text-xs font-bold text-white ${isDark ? 'bg-blue-600' : 'bg-[#0056FF]'}`}>Lưu</button>
                 </div>
             </form>
          </div>
        </div>
      )}

      {isDeleteAlertOpen && deleteTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsDeleteAlertOpen(false)}></div>
              <div className={`relative w-full max-w-xs rounded-xl shadow-2xl p-5 border ${isDark ? 'bg-[#0f172a] border-slate-700' : 'bg-white'}`}>
                  <div className="flex items-center gap-3 text-red-500">
                      <AlertCircle size={32} />
                      <h3 className={`text-lg font-bold font-tech ${isDark ? 'text-white' : 'text-slate-800'}`}>
                          Xác nhận xóa
                      </h3>
                  </div>
                  <p className="text-sm opacity-80 mb-4">Bạn có chắc muốn xóa "{deleteTarget.name}" không? Hành động này không thể hoàn tác.</p>
                  <div className="flex justify-end gap-2">
                      <button onClick={() => setIsDeleteAlertOpen(false)} className={`px-3 py-1.5 rounded text-xs font-bold ${isDark ? 'bg-slate-800' : 'bg-slate-200'}`}>Hủy</button>
                      <button onClick={handleConfirmDelete} className="px-3 py-1.5 rounded text-xs font-bold bg-red-500 text-white">Xóa</button>
                  </div>
              </div>
          </div>
      )}

    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { Plus, Filter, Search, RefreshCw, AlertCircle, CheckCircle } from 'lucide-react';
import { ScoreTask, ScoreType, ScoreTaskStatus } from '../../types';
import { createClient } from '@supabase/supabase-js';
import { CalculationPopup } from './components/CalculationPopup';
import { CreateTaskModal } from './components/CreateTaskModal';
import { ScoreTaskTable } from './components/ScoreTaskTable';

// --- CONFIGURATION - UPDATED TO SERVICE_ROLE KEY (demo) ---
const supabaseUrl = 'https://ecuynwromntcitdnxpor.supabase.co';
const supabaseKey =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVjdXlud3JvbW50Y2l0ZG54cG9yIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NDkwNTU3OSwiZXhwIjoyMDgwNDgxNTc5fQ.idg1mEJd-kZ7NXp9ZrO47mXAOxhXyW4nWdmOy7QPWiw';

const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: { persistSession: false },
});

interface ScoreTaskListPageProps {
  isDark: boolean;
  onViewDetail: (task: ScoreTask) => void;
  onNavigateToData: () => void;
}

export const ScoreTaskListPage: React.FC<ScoreTaskListPageProps> = ({
  isDark,
  onViewDetail,
  onNavigateToData,
}) => {
  // STATE
  const [tasks, setTasks] = useState<ScoreTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  // Create Modal State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [scoreTypes, setScoreTypes] = useState<ScoreType[]>([]);
  const [isCreating, setIsCreating] = useState(false);

  // Calculation State
  const [isCalculating, setIsCalculating] = useState(false);
  const [calculationStep, setCalculationStep] = useState<string>('');

  // Create Form State
  const [createForm, setCreateForm] = useState({
    scoreTypeId: '',
    year: new Date().getFullYear(),
    period: 'Y',
  });

  // Validation Error State
  const [dataValidationError, setDataValidationError] = useState<boolean>(false);

  // --- HELPER: ROBUST ERROR EXTRACTION ---
  const getErrorMessage = (error: any) => {
    if (!error) return 'Unknown error';
    if (typeof error === 'string') return error;
    if (error?.message) return error.message;
    if (error?.error_description) return error.error_description;

    try {
      return JSON.stringify(error, null, 2);
    } catch (e) {
      return 'Critical Error (Object)';
    }
  };

  // --- API CALLS ---

  const fetchTasks = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      // Status mapping to normalize data from DB
      const statusMap: { [key: string]: ScoreTaskStatus } = {
        'Mới': 'MOI',
        'Đã tính': 'DA_TINH',
        'Đã trình': 'DA_TRINH',
        'Đã duyệt': 'DA_DUYET',
      };

      // 1. Fetch Score Types manually first
      const { data: typeData, error: typeError } = await supabase
        .from('score_type')
        .select('id, name_type');

      if (typeError) {
        console.warn('Could not fetch score types', typeError);
      }
      const typeMap = new Map((typeData || []).map((t: any) => [t.id, t.name_type]));

      // 2. Fetch Tasks from score_task table
      const { data, error } = await supabase
        .from('score_task')
        .select(
          `
            id,
            code_task,
            id_score_type,
            year,
            period,
            status,
            created_at
          `,
        )
        .order('created_at', { ascending: false });

      if (error) throw error;

      // 3. Map Data and Normalize Status
      const mappedTasks: ScoreTask[] = (data || []).map((t: any) => ({
        id: t.id,
        code: t.code_task || 'N/A',
        score_type_id: t.id_score_type,
        score_type_name: typeMap.get(t.id_score_type) || 'Unknown Type',
        year: t.year,
        period: t.period,
        status: statusMap[t.status] || (t.status as ScoreTaskStatus), // Normalize status
        created_at: t.created_at ? new Date(t.created_at).toLocaleDateString('vi-VN') : '',
        created_by: 'System', // Default value
        branch_count: 0,
      }));

      setTasks(mappedTasks);
    } catch (err) {
      const msg = getErrorMessage(err);
      console.error('Error fetching tasks:', err);
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  const fetchScoreTypes = async () => {
    const { data } = await supabase
      .from('score_type')
      .select('id, code_type, name_type')
      .order('code_type');
    if (data) setScoreTypes(data);
  };

  useEffect(() => {
    fetchTasks();
    fetchScoreTypes();
  }, []);

  // --- HANDLERS ---

  const resetForm = () => {
    setCreateForm({ scoreTypeId: '', year: new Date().getFullYear(), period: 'Y' });
    setDataValidationError(false);
  };

  const handleOpenCreateModal = () => {
    resetForm();
    setIsCreateModalOpen(true);
  };

  // --- TASK CREATION LOGIC ---
  const handleSaveTask = async () => {
    if (!createForm.scoreTypeId || !createForm.year) {
      alert('Vui lòng chọn Loại chấm điểm và Năm.');
      return;
    }

    setIsCreating(true);
    setDataValidationError(false);

    try {
      // 1. Validate Config
      const { data: groups, error: groupError } = await supabase
        .from('score_group')
        .select('id')
        .eq('score_type_id', createForm.scoreTypeId);
      if (groupError) throw groupError;
      const groupIds = groups.map((g) => g.id);

      if (groupIds.length === 0) {
        alert('Loại chấm điểm này chưa có nhóm chỉ tiêu nào được cấu hình.');
        setIsCreating(false);
        return;
      }

      const { data: mappings, error: mapError } = await supabase
        .from('score_group_indicator')
        .select('indicator_id')
        .in('score_group_id', groupIds);
      if (mapError) throw mapError;
      const indicatorIds = mappings.map((m) => m.indicator_id);

      if (indicatorIds.length === 0) {
        alert('Loại chấm điểm này chưa có chỉ tiêu nào được mapping.');
        setIsCreating(false);
        return;
      }

      // 2. Validate Data Existence
      const checkList = indicatorIds.slice(0, 50);
      if (checkList.length > 0) {
        const { count, error: countError } = await supabase
          .from('score_raw')
          .select('id', { count: 'exact', head: true })
          .eq('year', createForm.year)
          .in('id_indicator', checkList);
        if (countError) throw countError;

        if (count === null || count === 0) {
          setDataValidationError(true);
          setIsCreating(false);
          return;
        }
      } else {
        alert('Không có chỉ tiêu nào để kiểm tra.');
        setIsCreating(false);
        return;
      }

      // 3. Generate Code & Insert
      const selectedType = scoreTypes.find((t) => t.id === createForm.scoreTypeId);
      const typeCode = selectedType?.code_type || 'UNK';
      const { count: taskCount } = await supabase
        .from('score_task')
        .select('id', { count: 'exact', head: true })
        .eq('id_score_type', createForm.scoreTypeId)
        .eq('year', createForm.year);

      const sequence = (taskCount || 0) + 1;
      const newTaskCode = `${typeCode}-${createForm.year}-${String(sequence).padStart(3, '0')}`;

      const { error: insertError } = await supabase.from('score_task').insert([
        {
          id_score_type: createForm.scoreTypeId,
          year: createForm.year,
          period: createForm.period,
          code_task: newTaskCode,
          status: 'Mới', // Use Vietnamese status for DB consistency
          created_at: new Date().toISOString(),
        },
      ]);

      if (insertError) throw insertError;

      await fetchTasks();
      setIsCreateModalOpen(false);
    } catch (err: any) {
      console.error('Task Creation Error:', err);
      alert('Lỗi tạo nhiệm vụ: ' + getErrorMessage(err));
    } finally {
      setIsCreating(false);
    }
  };

  // --- EDGE FUNCTION CALCULATION LOGIC ---
  const runScoringTask = async (taskId: string) => {
    console.log('[runScoringTask] invoke with taskId =', taskId);

    const { data, error } = await supabase.functions.invoke('runScoringTask', {
      body: { taskId },
    });

    if (error) {
      console.error('[runScoringTask] error =', error);
      throw new Error(error.message || 'Error invoking runScoringTask');
    }

    console.log('[runScoringTask] data =', data);
    return data;
  };

  const handleCalculate = async (task: ScoreTask) => {
    setIsCalculating(true);
    setCalculationStep('Khởi tạo kết nối...');
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      setCalculationStep('Đang gửi yêu cầu xử lý...');

      const result: any = await runScoringTask(task.id);

      if (result && result.success === false) {
        throw new Error(result.message || 'Edge Function returned a failure status.');
      }

      setCalculationStep('Hoàn tất!');

      setTimeout(() => {
        setIsCalculating(false);
        setSuccessMsg('Tính điểm thành công!');
        fetchTasks();
        setTimeout(() => setSuccessMsg(null), 4000);
      }, 1000);
    } catch (err: any) {
      console.error('Calculation Error:', err);
      setErrorMsg('Lỗi tính điểm: ' + getErrorMessage(err));
      setIsCalculating(false);
    }
  };

  const filteredTasks = tasks.filter(
    (t) =>
      (t.code || '').toLowerCase().includes(searchTerm.toLowerCase()) &&
      (filterStatus ? t.status === (filterStatus as any) : true),
  );

  return (
    <div className="p-6 md:p-8 flex flex-col h-full gap-6 animate-fade-in relative">
      {isCalculating && <CalculationPopup isDark={isDark} step={calculationStep} />}

      {successMsg && (
        <div
          className={`fixed top-20 right-8 z-[100] p-4 rounded-xl border flex items-center gap-3 animate-fade-in ${
            isDark
              ? 'bg-emerald-900/50 border-emerald-500/50 text-emerald-300'
              : 'bg-emerald-50 border-emerald-200 text-emerald-700'
          }`}
        >
          <CheckCircle size={20} />
          <span className="font-semibold text-sm">{successMsg}</span>
        </div>
      )}

      {/* HEADER & FILTER */}
      <div className="flex flex-col gap-6">
        <div className="flex justify-between items-center">
          <div>
            <h2
              className={`text-2xl font-bold font-tech ${
                isDark ? 'text-white' : 'text-slate-800'
              }`}
            >
              Danh sách nhiệm vụ chấm điểm
            </h2>
            <p
              className={`text-sm mt-1 ${
                isDark ? 'text-slate-400' : 'text-slate-500'
              }`}
            >
              Quản lý các đợt chấm điểm và tính toán kết quả
            </p>
          </div>
          <button
            onClick={handleOpenCreateModal}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg font-bold text-sm text-white shadow-lg transition-transform hover:-translate-y-0.5 ${
              isDark ? 'bg-blue-600 hover:bg-blue-500' : 'bg-[#0056FF] hover:bg-blue-600'
            }`}
          >
            <Plus size={18} /> Tạo nhiệm vụ mới
          </button>
        </div>

        <div
          className={`p-4 rounded-xl border flex flex-wrap gap-4 items-center ${
            isDark ? 'bg-[#0f172a] border-slate-800' : 'bg-slate-50 border-slate-200'
          }`}
        >
          <div className="relative flex-1 min-w-[200px]">
            <Search
              size={16}
              className={`absolute left-3 top-1/2 -translate-y-1/2 ${
                isDark ? 'text-slate-500' : 'text-slate-400'
              }`}
            />
            <input
              type="text"
              placeholder="Tìm theo mã nhiệm vụ..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={`w-full pl-9 py-2.5 rounded-lg border text-sm outline-none ${
                isDark ? 'bg-[#020617] border-slate-700 text-white' : 'bg-white border-slate-300'
              }`}
            />
          </div>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className={`py-2.5 px-3 rounded-lg border text-sm outline-none ${
              isDark ? 'bg-[#020617] border-slate-700 text-white' : 'bg-white border-slate-300'
            }`}
          >
            <option value="">Tất cả trạng thái</option>
            <option value="MOI">Mới</option>
            <option value="DA_TINH">Đã tính</option>
            <option value="DA_TRINH">Đã trình</option>
            <option value="DA_DUYET">Đã duyệt</option>
          </select>

          <button
            onClick={fetchTasks}
            className={`px-4 py-2.5 rounded-lg font-semibold text-sm border transition-colors ${
              isDark
                ? 'border-slate-700 text-slate-300 hover:bg-slate-800'
                : 'border-slate-300 text-slate-600 hover:bg-slate-100'
            }`}
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* ERROR DISPLAY */}
      {errorMsg && (
        <div
          className={`p-4 rounded-xl border flex items-center gap-3 animate-pulse ${
            isDark ? 'bg-red-900/20 border-red-500/50 text-red-400' : 'bg-red-50 border-red-200 text-red-600'
          }`}
        >
          <AlertCircle size={20} />
          <span className="font-mono text-sm break-all">{errorMsg}</span>
        </div>
      )}

      {/* TABLE COMPONENT */}
      <ScoreTaskTable
        isDark={isDark}
        loading={loading}
        tasks={filteredTasks}
        onViewDetail={onViewDetail}
        onCalculate={handleCalculate}
      />

      {/* CREATE MODAL COMPONENT */}
      <CreateTaskModal
        isDark={isDark}
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSave={handleSaveTask}
        isCreating={isCreating}
        scoreTypes={scoreTypes}
        createForm={createForm}
        setCreateForm={setCreateForm}
        dataValidationError={dataValidationError}
        onNavigateToData={onNavigateToData}
        setDataValidationError={setDataValidationError}
      />
    </div>
  );
};

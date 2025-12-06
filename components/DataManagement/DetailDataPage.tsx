import React, { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import * as XLSX from 'xlsx';
import { ScoreRaw, Branch, Bank, Indicator } from '../../types';
import { AlertCircle, CheckCircle, Database, CloudUpload, HardDrive, FileSpreadsheet, Loader2, Server } from 'lucide-react';
import { DetailFilters } from './detail/DetailFilters';
import { DetailTable } from './detail/DetailTable';
import { DetailPagination } from './detail/DetailPagination';

const supabaseUrl = 'https://ecuynwromntcitdnxpor.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVjdXlud3JvbW50Y2l0ZG54cG9yIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NDkwNTU3OSwiZXhwIjoyMDgwNDgxNTc5fQ.idg1mEJd-kZ7NXp9ZrO47mXAOxhXyW4nWdmOy7QPWiw';
const supabase = createClient(supabaseUrl, supabaseKey, { auth: { persistSession: false } });

// --- PROFESSIONAL TECH UPLOAD MODAL ---
const UploadProcessingModal = ({ 
    isOpen, 
    progress, 
    status, 
    isDark 
}: { 
    isOpen: boolean; 
    progress: number; 
    status: string; 
    isDark: boolean; 
}) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center">
            {/* Darkened Blur Backdrop */}
            <div className="absolute inset-0 bg-[#020617]/90 backdrop-blur-md transition-opacity duration-500"></div>

            {/* Main Holographic Container */}
            <div className={`
                relative w-full max-w-md p-1 rounded-3xl overflow-hidden shadow-2xl transform transition-all scale-100
                ${isDark ? 'shadow-[0_0_60px_-15px_rgba(37,99,235,0.5)]' : 'shadow-[0_0_60px_-15px_rgba(0,86,255,0.4)]'}
            `}>
                {/* Border Gradient Animation */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-blue-500 to-transparent opacity-50 animate-spin-slow"></div>
                <div className={`absolute inset-[1px] rounded-[22px] ${isDark ? 'bg-[#0b1121]' : 'bg-white'}`}></div>

                {/* Content */}
                <div className="relative z-10 p-8 flex flex-col items-center">
                    
                    {/* 1. VISUAL CORE */}
                    <div className="relative w-32 h-32 mb-8 flex items-center justify-center">
                        {/* Outer Rotating Ring */}
                        <div className={`absolute inset-0 border-2 border-dashed rounded-full animate-[spin_8s_linear_infinite] ${isDark ? 'border-blue-500/30' : 'border-blue-400/40'}`}></div>
                        
                        {/* Inner Rotating Ring (Reverse) */}
                        <div className={`absolute inset-3 border-2 border-dotted rounded-full animate-[spin_6s_linear_infinite_reverse] ${isDark ? 'border-cyan-500/30' : 'border-cyan-400/40'}`}></div>
                        
                        {/* Center Icon */}
                        <div className="relative z-10 animate-pulse">
                            <CloudUpload size={48} className={isDark ? 'text-blue-400' : 'text-[#0056FF]'} strokeWidth={1.5} />
                        </div>

                        {/* Scanning Line Effect */}
                        <div className="absolute inset-0 rounded-full overflow-hidden">
                            <div className="w-full h-1/2 bg-gradient-to-b from-transparent to-blue-500/20 absolute top-0 animate-scan"></div>
                        </div>
                        
                        {/* Particles */}
                        <div className="absolute -right-4 top-0 animate-bounce delay-75"><div className="w-1 h-1 bg-blue-400 rounded-full"></div></div>
                        <div className="absolute -left-2 bottom-4 animate-bounce delay-150"><div className="w-1.5 h-1.5 bg-cyan-400 rounded-full"></div></div>
                    </div>

                    {/* 2. TEXT STATUS */}
                    <h3 className={`text-xl font-bold font-tech tracking-wider mb-2 ${isDark ? 'text-white' : 'text-slate-800'}`}>
                        ĐANG XỬ LÝ DỮ LIỆU
                    </h3>
                    
                    <div className={`flex items-center gap-2 mb-6 font-mono text-sm ${isDark ? 'text-blue-300' : 'text-blue-600'}`}>
                        <Loader2 size={14} className="animate-spin" />
                        <span className="uppercase tracking-wide">{status}</span>
                    </div>

                    {/* 3. PROGRESS BAR (Segmented Style) */}
                    <div className="w-full h-3 flex gap-1 mb-2">
                        {Array.from({ length: 20 }).map((_, i) => (
                            <div 
                                key={i} 
                                className={`h-full flex-1 rounded-sm transition-all duration-300 ${
                                    (i / 20) * 100 < progress 
                                        ? (isDark ? 'bg-blue-500 shadow-[0_0_10px_#3b82f6]' : 'bg-[#0056FF]') 
                                        : (isDark ? 'bg-slate-800' : 'bg-slate-200')
                                }`}
                            ></div>
                        ))}
                    </div>
                    <div className="w-full flex justify-between text-xs font-mono opacity-60">
                        <span>0%</span>
                        <span className="font-bold">{Math.round(progress)}%</span>
                        <span>100%</span>
                    </div>

                    {/* 4. DETAILS GRID (Decorative) */}
                    <div className={`mt-8 grid grid-cols-3 gap-4 w-full pt-6 border-t ${isDark ? 'border-slate-800' : 'border-slate-100'}`}>
                        <div className="flex flex-col items-center gap-1">
                            <FileSpreadsheet size={16} className="text-emerald-500" />
                            <span className="text-[10px] uppercase opacity-50">Đọc file</span>
                        </div>
                        <div className="flex flex-col items-center gap-1">
                            <Server size={16} className={progress > 30 ? 'text-blue-500 animate-pulse' : 'opacity-30'} />
                            <span className="text-[10px] uppercase opacity-50">Xử lý</span>
                        </div>
                        <div className="flex flex-col items-center gap-1">
                            <HardDrive size={16} className={progress > 80 ? 'text-purple-500' : 'opacity-30'} />
                            <span className="text-[10px] uppercase opacity-50">Lưu trữ</span>
                        </div>
                    </div>

                </div>
            </div>

            <style>{`
                @keyframes scan {
                    0% { transform: translateY(-100%); opacity: 0; }
                    50% { opacity: 1; }
                    100% { transform: translateY(200%); opacity: 0; }
                }
                .animate-scan {
                    animation: scan 2s linear infinite;
                }
                .animate-spin-slow {
                    animation: spin 4s linear infinite;
                }
            `}</style>
        </div>
    );
};

interface DetailDataPageProps {
  isDark: boolean;
  autoTriggerUpload?: boolean;
  onAutoTriggerHandled?: () => void;
}

// Fixed columns for Raw Data View
const RAW_COLUMNS = [
    { id: 'branch_name', label: 'Tên chi nhánh' },
    { id: 'year', label: 'Năm' },
    { id: 'period', label: 'Kỳ' },
    { id: 'indicator_code', label: 'Mã chỉ tiêu' },
    { id: 'raw_value', label: 'Giá trị' },
    { id: 'source', label: 'Nguồn' },
    { id: 'uploaded_at', label: 'Ngày tạo' }
];

export const DetailDataPage: React.FC<DetailDataPageProps> = ({ 
    isDark, 
    autoTriggerUpload = false, 
    onAutoTriggerHandled = () => {} 
}) => {
  // DATA STATE
  const [rawData, setRawData] = useState<any[]>([]); 
  const [visibleColumns, setVisibleColumns] = useState<string[]>(RAW_COLUMNS.map(c => c.id)); 
  
  // METADATA STATE
  const [banks, setBanks] = useState<Bank[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [indicators, setIndicators] = useState<Indicator[]>([]);

  // UI STATE
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // UPLOAD STATE
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStatus, setUploadStatus] = useState('');

  // FILTERS
  const [selectedYear, setSelectedYear] = useState<number | ''>(''); 
  const [selectedBank, setSelectedBank] = useState('');
  const [selectedBranch, setSelectedBranch] = useState('');
  const [selectedIndicator, setSelectedIndicator] = useState('');

  // PAGINATION
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(20);

  // --- 1. INITIAL LOAD (Metadata) ---
  useEffect(() => {
      const fetchMetadata = async () => {
          const { data: bankData } = await supabase.from('bank').select('*').order('name_bank');
          if (bankData) setBanks(bankData);

          const { data: branchData } = await supabase.from('branch').select('*').order('name_branch');
          if (branchData) setBranches((branchData || []) as unknown as Branch[]);

          const { data: indicatorData } = await supabase.from('indicator').select('id_indicator, code_indicator, name_indicator').order('code_indicator');
          if (indicatorData) setIndicators((indicatorData || []) as unknown as Indicator[]);
      };
      fetchMetadata();
  }, []);

  // --- 2. FETCH DATA (RAW ONLY) ---
  const fetchDisplayData = async () => {
    // Wait for metadata to load if we are filtering by bank (which requires branch lookups)
    if (selectedBank && branches.length === 0) return;

    setLoading(true);
    setError(null);
    setSuccessMsg(null);
    try {
        let query = supabase.from('score_raw').select(`
            *,
            branch:id_branch (name_branch),
            indicator:id_indicator (code_indicator)
        `);

        if (selectedYear) {
            query = query.eq('year', selectedYear);
        }
        
        if (selectedIndicator) {
            query = query.eq('id_indicator', selectedIndicator);
        }
        
        if (selectedBranch) {
            query = query.eq('id_branch', selectedBranch);
        } else if (selectedBank) {
            const branchIds = branches
                .filter(b => b.id_bank === selectedBank)
                .map(b => b.id_branch!);
            
            if (branchIds.length > 0) {
                query = query.in('id_branch', branchIds);
            } else {
                setRawData([]);
                setLoading(false);
                return;
            }
        }

        // Limit for safety
        const { data: scores, error: scoreError } = await query.order('uploaded_at', { ascending: false }).limit(2000); 
        
        if (scoreError) throw scoreError;

        if (!scores || scores.length === 0) {
            setRawData([]);
            return;
        }

        // Flatten Data for Table
        const flatData = scores.map((item: any) => ({
            id: item.id,
            branch_name: item.branch?.name_branch || 'Unknown',
            year: item.year,
            period: item.period,
            indicator_code: item.indicator?.code_indicator || 'Unknown',
            raw_value: item.raw_value,
            source: item.source,
            uploaded_at: item.uploaded_at ? new Date(item.uploaded_at).toLocaleString('vi-VN') : ''
        }));

        setRawData(flatData);
        setCurrentPage(1); 

    } catch (err: any) {
        console.error("Error fetching display data:", err);
        setError("Không thể tải dữ liệu chi tiết. Vui lòng thử lại.");
    } finally {
        setLoading(false);
    }
  };

  useEffect(() => {
      fetchDisplayData();
  }, [selectedYear, selectedBank, selectedBranch, selectedIndicator, branches.length]);

  // --- ACTIONS ---

  const handleDownloadTemplate = async () => {
      try {
          const { data: indicators } = await supabase.from('indicator').select('code_indicator, order_num').order('order_num');
          const headers = ["year", "period", "id_branch", "branch_name", ...(indicators || []).map(i => i.code_indicator)];
          const wb = XLSX.utils.book_new();
          const ws = XLSX.utils.aoa_to_sheet([headers]);
          XLSX.utils.book_append_sheet(wb, ws, "DC100_Template");
          XLSX.writeFile(wb, `DC100_Template_${new Date().toISOString().slice(0,10)}.xlsx`);
      } catch (err: any) {
          setError("Lỗi tạo mẫu: " + err.message);
      }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      
      // RESET STATE
      setUploading(true); 
      setUploadProgress(0);
      setUploadStatus("Đang đọc file...");
      setError(null); 
      setSuccessMsg(null);

      const reader = new FileReader();
      reader.onload = async (evt) => {
          try {
              setUploadStatus("Đang phân tích cấu trúc Excel...");
              setUploadProgress(5);
              
              // Small delay to allow UI to render the initial state
              await new Promise(r => setTimeout(r, 500));

              const bstr = evt.target?.result;
              const wb = XLSX.read(bstr, { type: 'binary' });
              const ws = wb.Sheets[wb.SheetNames[0]];
              const jsonData = XLSX.utils.sheet_to_json(ws);
              
              if (jsonData.length === 0) throw new Error("File rỗng.");
              
              await processUploadData(jsonData);
          } catch (err: any) {
              setError(err.message || "Lỗi xử lý file.");
              setUploading(false);
          }
      };
      reader.readAsBinaryString(file);
      e.target.value = '';
  };

  const processUploadData = async (rows: any[]) => {
      try {
          setUploadStatus("Đang kiểm tra chỉ tiêu...");
          setUploadProgress(10);
          
          const { data: indicators } = await supabase.from('indicator').select('id_indicator, code_indicator');
          const indicatorMap = new Map<string, string>();
          indicators?.forEach(ind => indicatorMap.set(ind.code_indicator, ind.id_indicator!));

          const recordsToInsert: ScoreRaw[] = [];
          
          rows.forEach((row) => {
              const { year, period, id_branch } = row;
              Object.keys(row).forEach(key => {
                  if (indicatorMap.has(key)) {
                      recordsToInsert.push({
                          year: parseInt(year), period: String(period), id_branch,
                          id_indicator: indicatorMap.get(key)!,
                          raw_value: parseFloat(row[key]) || 0,
                          source: 'EXCEL_UPLOAD', uploaded_at: new Date().toISOString()
                      });
                  }
              });
          });

          if (recordsToInsert.length === 0) throw new Error("Không tìm thấy dữ liệu hợp lệ khớp với mã chỉ tiêu.");

          // Data Cleanup Phase
          setUploadStatus("Đang làm sạch dữ liệu cũ...");
          setUploadProgress(20);
          
          const years = [...new Set(recordsToInsert.map(r => r.year))];
          const periods = [...new Set(recordsToInsert.map(r => r.period))];
          
          for (const y of years) {
              for (const p of periods) {
                  await supabase.from('score_raw').delete().eq('year', y).eq('period', p);
              }
          }

          // Batch Upload Phase
          const totalRecords = recordsToInsert.length;
          const chunkSize = 500; // Smaller chunks for smoother progress
          let processed = 0;

          for (let i = 0; i < totalRecords; i += chunkSize) {
              const chunk = recordsToInsert.slice(i, i + chunkSize);
              
              // Calculate progress: map 20% -> 90% range to upload process
              const percent = 20 + Math.floor((processed / totalRecords) * 70);
              setUploadStatus(`Đang nhập dữ liệu đợt ${Math.floor(i/chunkSize) + 1}/${Math.ceil(totalRecords/chunkSize)}...`);
              setUploadProgress(percent);

              const { error } = await supabase.from('score_raw').insert(chunk);
              if (error) throw error;
              
              processed += chunk.length;
          }

          setUploadStatus("Đang hoàn tất...");
          setUploadProgress(100);
          await new Promise(r => setTimeout(r, 800)); // Show 100% briefly

          setSuccessMsg(`Upload thành công. Tổng cộng ${totalRecords} điểm dữ liệu đã được cập nhật.`);
          fetchDisplayData();
      } catch (err: any) {
          setError("Lỗi upload: " + err.message);
      } finally {
          setUploading(false);
      }
  };

  // --- PAGINATION CALC ---
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentRows = rawData.slice(indexOfFirstItem, indexOfLastItem);

  return (
    <div className="p-6 md:p-8 flex flex-col h-full gap-6 animate-fade-in relative overflow-hidden">
      
      {/* --- TECH UPLOAD POPUP --- */}
      <UploadProcessingModal 
        isOpen={uploading} 
        progress={uploadProgress} 
        status={uploadStatus} 
        isDark={isDark} 
      />

      <DetailFilters 
        isDark={isDark}
        selectedYear={selectedYear} setSelectedYear={setSelectedYear}
        selectedBank={selectedBank} setSelectedBank={setSelectedBank}
        selectedBranch={selectedBranch} setSelectedBranch={setSelectedBranch}
        selectedIndicator={selectedIndicator} setSelectedIndicator={setSelectedIndicator}
        banks={banks} branches={branches} indicators={indicators}
        onRefresh={fetchDisplayData}
        allColumns={RAW_COLUMNS}
        visibleColumns={visibleColumns}
        setVisibleColumns={setVisibleColumns}
        onDownload={handleDownloadTemplate}
        onUpload={handleFileUpload}
        uploading={uploading}
        autoTriggerUpload={autoTriggerUpload}
        onAutoTriggerHandled={onAutoTriggerHandled}
      />

      {error && <div className={`p-4 rounded-xl border flex items-center gap-3 flex-shrink-0 ${isDark ? 'bg-red-900/20 border-red-500/50 text-red-400' : 'bg-red-50 border-red-200 text-red-600'}`}><AlertCircle size={20}/><span>{error}</span></div>}
      {successMsg && <div className={`p-4 rounded-xl border flex items-center gap-3 flex-shrink-0 ${isDark ? 'bg-emerald-900/20 border-emerald-500/50 text-emerald-400' : 'bg-emerald-50 border-emerald-200 text-emerald-600'}`}><CheckCircle size={20}/><span>{successMsg}</span></div>}

      <DetailTable 
        isDark={isDark}
        loading={loading}
        data={currentRows}
        visibleColumns={visibleColumns}
        startIndex={indexOfFirstItem}
      />

      <DetailPagination 
        isDark={isDark}
        currentPage={currentPage}
        itemsPerPage={itemsPerPage}
        totalItems={rawData.length}
        onPageChange={setCurrentPage}
        onItemsPerPageChange={setItemsPerPage}
      />
    </div>
  );
};
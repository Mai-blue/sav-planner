import React, { useState } from 'react';
import { ScoreTask, ScoreTaskResult } from '../../types';
import {
  ArrowLeft,
  Calendar,
  User,
  CheckCircle,
  FileText,
  ChevronRight,
  Search,
  X,
  Target,
  Download,
  Send,
} from 'lucide-react';

interface ScoreTaskDetailPageProps {
  isDark: boolean;
  task: ScoreTask;
  onBack: () => void;
}

// --- MOCK RESULTS ---
const MOCK_RESULTS: ScoreTaskResult[] = [
  {
    branch_id: 'b1',
    branch_name: 'CN Hoàn Kiếm',
    total_score: 92.5,
    rank: 'A',
    groups: [
      { id: 'g1', name: 'Tài chính', score: 45, max_score: 50 },
      { id: 'g2', name: 'Tuân thủ', score: 47.5, max_score: 50 },
    ],
  },
  {
    branch_id: 'b2',
    branch_name: 'CN Sài Gòn',
    total_score: 88.0,
    rank: 'A',
    groups: [
      { id: 'g1', name: 'Tài chính', score: 40, max_score: 50 },
      { id: 'g2', name: 'Tuân thủ', score: 48, max_score: 50 },
    ],
  },
  {
    branch_id: 'b3',
    branch_name: 'CN Đà Nẵng',
    total_score: 84.5,
    rank: 'B',
    groups: [
      { id: 'g1', name: 'Tài chính', score: 38, max_score: 50 },
      { id: 'g2', name: 'Tuân thủ', score: 46.5, max_score: 50 },
    ],
  },
  {
    branch_id: 'b4',
    branch_name: 'CN Cần Thơ',
    total_score: 81.0,
    rank: 'B',
    groups: [
      { id: 'g1', name: 'Tài chính', score: 39, max_score: 50 },
      { id: 'g2', name: 'Tuân thủ', score: 42, max_score: 50 },
    ],
  },
  {
    branch_id: 'b5',
    branch_name: 'CN Hải Phòng',
    total_score: 78.2,
    rank: 'C',
    groups: [
      { id: 'g1', name: 'Tài chính', score: 35, max_score: 50 },
      { id: 'g2', name: 'Tuân thủ', score: 43.2, max_score: 50 },
    ],
  },
  {
    branch_id: 'b6',
    branch_name: 'CN Ba Đình',
    total_score: 95.0,
    rank: 'A',
    groups: [
      { id: 'g1', name: 'Tài chính', score: 48, max_score: 50 },
      { id: 'g2', name: 'Tuân thủ', score: 47, max_score: 50 },
    ],
  },
  {
    branch_id: 'b7',
    branch_name: 'CN Quận 1',
    total_score: 91.8,
    rank: 'A',
    groups: [
      { id: 'g1', name: 'Tài chính', score: 44, max_score: 50 },
      { id: 'g2', name: 'Tuân thủ', score: 47.8, max_score: 50 },
    ],
  },
  {
    branch_id: 'b8',
    branch_name: 'CN Thủ Đức',
    total_score: 75.5,
    rank: 'C',
    groups: [
      { id: 'g1', name: 'Tài chính', score: 33, max_score: 50 },
      { id: 'g2', name: 'Tuân thủ', score: 42.5, max_score: 50 },
    ],
  },
  {
    branch_id: 'b9',
    branch_name: 'CN Nha Trang',
    total_score: 86.3,
    rank: 'B',
    groups: [
      { id: 'g1', name: 'Tài chính', score: 41, max_score: 50 },
      { id: 'g2', name: 'Tuân thủ', score: 45.3, max_score: 50 },
    ],
  },
  {
    branch_id: 'b10',
    branch_name: 'CN Vũng Tàu',
    total_score: 80.5,
    rank: 'B',
    groups: [
      { id: 'g1', name: 'Tài chính', score: 36.5, max_score: 50 },
      { id: 'g2', name: 'Tuân thủ', score: 44, max_score: 50 },
    ],
  },
  {
    branch_id: 'b11',
    branch_name: 'CN Biên Hòa',
    total_score: 68.0,
    rank: 'D',
    groups: [
      { id: 'g1', name: 'Tài chính', score: 30, max_score: 50 },
      { id: 'g2', name: 'Tuân thủ', score: 38, max_score: 50 },
    ],
  },
  {
    branch_id: 'b12',
    branch_name: 'CN Huế',
    total_score: 79.0,
    rank: 'C',
    groups: [
      { id: 'g1', name: 'Tài chính', score: 37, max_score: 50 },
      { id: 'g2', name: 'Tuân thủ', score: 42, max_score: 50 },
    ],
  },
  {
    branch_id: 'b13',
    branch_name: 'CN Thanh Xuân',
    total_score: 89.1,
    rank: 'A',
    groups: [
      { id: 'g1', name: 'Tài chính', score: 42.1, max_score: 50 },
      { id: 'g2', name: 'Tuân thủ', score: 47, max_score: 50 },
    ],
  },
  {
    branch_id: 'b14',
    branch_name: 'CN Cầu Giấy',
    total_score: 90.0,
    rank: 'A',
    groups: [
      { id: 'g1', name: 'Tài chính', score: 43, max_score: 50 },
      { id: 'g2', name: 'Tuân thủ', score: 47, max_score: 50 },
    ],
  },
  {
    branch_id: 'b15',
    branch_name: 'CN Tân Bình',
    total_score: 62.5,
    rank: 'D',
    groups: [
      { id: 'g1', name: 'Tài chính', score: 28, max_score: 50 },
      { id: 'g2', name: 'Tuân thủ', score: 34.5, max_score: 50 },
    ],
  },
];

export const ScoreTaskDetailPage: React.FC<ScoreTaskDetailPageProps> = ({
  isDark,
  task,
  onBack,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedResult, setSelectedResult] = useState<ScoreTaskResult | null>(null);

  const filteredResults = MOCK_RESULTS.filter((r) =>
    r.branch_name.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const getRankColor = (rank: string) => {
    switch (rank) {
      case 'A':
        return 'text-emerald-500 bg-emerald-100 dark:bg-emerald-900/30';
      case 'B':
        return 'text-blue-500 bg-blue-100 dark:bg-blue-900/30';
      case 'C':
        return 'text-amber-500 bg-amber-100 dark:bg-amber-900/30';
      case 'D':
        return 'text-red-500 bg-red-100 dark:bg-red-900/30';
      default:
        return 'text-slate-500 bg-slate-100 dark:bg-slate-800';
    }
  };

  const getStatusBadge = (status: string) => {
    const config: any = {
      MOI: {
        color: 'text-blue-500',
        bg: 'bg-blue-100',
        darkBg: 'bg-blue-900/30',
        label: 'Mới',
      },
      DA_TINH: {
        color: 'text-white',
        bg: 'bg-gradient-to-r from-purple-600 to-indigo-600 shadow-lg',
        darkBg: 'bg-gradient-to-r from-purple-600 to-indigo-700',
        label: 'Đã tính',
      },
      DA_TRINH: {
        color: 'text-amber-500',
        bg: 'bg-amber-100',
        darkBg: 'bg-amber-900/30',
        label: 'Đã trình',
      },
      DA_DUYET: {
        color: 'text-emerald-500',
        bg: 'bg-emerald-100',
        darkBg: 'bg-emerald-900/30',
        label: 'Đã duyệt',
      },
    };
    const s =
      config[status] || {
        color: 'text-slate-500',
        bg: 'bg-slate-100',
        darkBg: 'bg-slate-800',
        label: status,
      };
    return (
      <span
        className={`px-3 py-1.5 rounded-lg text-xs font-bold ${s.color} ${
          isDark ? s.darkBg : s.bg
        }`}
      >
        {s.label}
      </span>
    );
  };

  return (
    <div className="p-6 md:p-8 flex flex-col h-full gap-6 animate-fade-in relative">
      {/* HEADER */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-2 text-sm opacity-60">
          <button onClick={onBack} className="hover:underline">
            Danh sách nhiệm vụ
          </button>
          <ChevronRight size={14} />
          <span>Chi tiết</span>
        </div>

        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-start gap-4">
            <button
              onClick={onBack}
              className={`p-2 rounded-full border transition-colors ${
                isDark
                  ? 'border-slate-700 hover:bg-slate-800 text-slate-300'
                  : 'border-slate-200 hover:bg-white text-slate-600'
              }`}
            >
              <ArrowLeft size={20} />
            </button>
            <div>
              <h2
                className={`text-2xl font-bold font-tech ${
                  isDark ? 'text-white' : 'text-slate-800'
                }`}
              >
                {task.code}
              </h2>
              <div
                className={`flex items-center gap-4 text-sm mt-1 ${
                  isDark ? 'text-slate-400' : 'text-slate-500'
                }`}
              >
                <span className="flex items-center gap-1">
                  <Calendar size={14} /> {task.period} / {task.year}
                </span>
                <span className="w-px h-3 bg-current opacity-30" />
                <span className="flex items-center gap-1">
                  <User size={14} /> {task.created_by}
                </span>
                <span className="w-px h-3 bg-current opacity-30" />
                {getStatusBadge(task.status as string)}
              </div>
            </div>
          </div>

          {/* ACTIONS */}
          <div className="flex items-center gap-3">
            {task.status === 'DA_TINH' && (
              <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 text-white font-bold hover:bg-emerald-500 shadow-lg">
                <Send size={16} /> Gửi duyệt
              </button>
            )}
            {task.status === 'DA_TRINH' && (
              <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white font-bold hover:bg-blue-500 shadow-lg">
                <CheckCircle size={16} /> Phê duyệt
              </button>
            )}
            <button
              className={`p-2.5 rounded-lg border ${
                isDark
                  ? 'border-slate-700 text-slate-400 hover:text-white'
                  : 'border-slate-300 text-slate-600 hover:text-slate-900'
              }`}
            >
              <Download size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* CONTENT */}
      <div
        className={`flex-1 rounded-2xl border overflow-hidden flex flex-col ${
          isDark ? 'bg-[#0E152B] border-slate-800' : 'bg-white border-slate-200'
        }`}
      >
        {/* Toolbar */}
        <div
          className={`p-4 border-b flex justify-between items-center ${
            isDark ? 'border-slate-800 bg-slate-900/50' : 'border-slate-100 bg-slate-50'
          }`}
        >
          <h3 className={`font-bold ${isDark ? 'text-white' : 'text-slate-800'}`}>
            Kết quả chấm điểm ({filteredResults.length})
          </h3>
          <div className="relative w-64">
            <Search
              size={14}
              className={`absolute left-3 top-1/2 -translate-y-1/2 ${
                isDark ? 'text-slate-500' : 'text-slate-400'
              }`}
            />
            <input
              type="text"
              placeholder="Tìm chi nhánh..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={`w-full pl-9 py-2 rounded-lg border text-sm outline-none ${
                isDark ? 'bg-[#020617] border-slate-700 text-white' : 'bg-white border-slate-300'
              }`}
            />
          </div>
        </div>

        {/* Table */}
        <div className="flex-1 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr
                className={`text-xs font-bold uppercase tracking-wider ${
                  isDark ? 'bg-slate-900/50 text-slate-400' : 'bg-slate-50 text-slate-600'
                }`}
              >
                <th className="p-4 w-16 text-center">#</th>
                <th className="p-4">Chi nhánh</th>
                <th className="p-4 text-center">Tổng điểm</th>
                <th className="p-4 text-center">Xếp hạng</th>
                <th className="p-4 text-center w-32">Chi tiết</th>
              </tr>
            </thead>
            <tbody className={`text-sm ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
              {filteredResults.map((r, idx) => (
                <tr
                  key={r.branch_id}
                  className={`border-b last:border-0 ${
                    isDark ? 'border-slate-800' : 'border-slate-100'
                  }`}
                >
                  <td className="p-4 text-center opacity-70">{idx + 1}</td>
                  <td className="p-4 font-semibold">{r.branch_name}</td>
                  <td
                    className={`p-4 text-center font-bold font-tech text-lg ${
                      isDark ? 'text-white' : 'text-slate-900'
                    }`}
                  >
                    {r.total_score.toFixed(1)}
                  </td>
                  <td className="p-4 text-center">
                    <span
                      className={`inline-block w-8 h-8 leading-8 rounded-full font-bold text-xs ${getRankColor(
                        r.rank,
                      )}`}
                    >
                      {r.rank}
                    </span>
                  </td>
                  <td className="p-4 text-center">
                    <button
                      onClick={() => setSelectedResult(r)}
                      className="p-2 rounded hover:bg-blue-100 dark:hover:bg-blue-900/30 text-blue-500"
                    >
                      <FileText size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* DETAIL POPUP */}
      {selectedResult && (
        <div className="fixed inset-0 z-50 flex items-stretch justify-end">
          {/* overlay */}
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setSelectedResult(null)}
          />
          {/* panel */}
          <div
            className={`relative w-full max-w-md h-full shadow-2xl flex flex-col animate-fade-in-right ${
              isDark ? 'bg-[#0f172a] border-l border-slate-700' : 'bg-white'
            }`}
          >
            <div
              className={`p-6 border-b flex justify-between items-start ${
                isDark ? 'border-slate-800' : 'border-slate-100'
              }`}
            >
              <div>
                <h3
                  className={`text-base font-semibold ${
                    isDark ? 'text-white' : 'text-slate-900'
                  }`}
                >
                  Chi tiết chỉ số
                </h3>
                <p
                  className={`text-xs mt-1 ${
                    isDark ? 'text-slate-400' : 'text-slate-500'
                  }`}
                >
                  {selectedResult.branch_name} – Tổng điểm:{' '}
                  <span className="font-bold">
                    {selectedResult.total_score.toFixed(1)} ({selectedResult.rank})
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedResult(null)}
                className={`p-1.5 rounded-full ${
                  isDark
                    ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                }`}
              >
                <X size={14} />
              </button>
            </div>

            <div className="flex-1 overflow-auto p-6 space-y-4">
              {/* Tổng quan nhóm chỉ tiêu (placeholder, sau này đổi sang query thật) */}
              <div
                className={`rounded-xl border p-4 flex items-center gap-3 ${
                  isDark ? 'border-slate-700 bg-slate-900/40' : 'border-slate-200 bg-slate-50'
                }`}
              >
                <Target
                  size={20}
                  className={isDark ? 'text-emerald-400' : 'text-emerald-600'}
                />
                <div>
                  <p
                    className={`text-xs uppercase tracking-wide font-semibold ${
                      isDark ? 'text-slate-400' : 'text-slate-500'
                    }`}
                  >
                    Tổng quan
                  </p>
                  <p
                    className={`text-sm ${
                      isDark ? 'text-slate-100' : 'text-slate-800'
                    }`}
                  >
                    Điểm số được tổng hợp theo từng nhóm chỉ tiêu. Bạn sẽ thay phần
                    này bằng dữ liệu bảng <code>score_result_detail</code> và{' '}
                    <code>indicator</code> sau.
                  </p>
                </div>
              </div>

              {/* Bảng nhóm chỉ tiêu (tạm dùng groups trong MOCK_RESULTS) */}
              <div
                className={`rounded-xl border overflow-hidden ${
                  isDark ? 'border-slate-700' : 'border-slate-200'
                }`}
              >
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr
                      className={`text-xs font-bold uppercase ${
                        isDark ? 'bg-slate-900 text-slate-300' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      <th className="p-3">Nhóm chỉ tiêu</th>
                      <th className="p-3 text-center">Điểm</th>
                      <th className="p-3 text-center">Tối đa</th>
                    </tr>
                  </thead>
                  <tbody className={isDark ? 'text-slate-200' : 'text-slate-700'}>
                    {selectedResult.groups.map((g) => (
                      <tr
                        key={g.id}
                        className={`border-t ${
                          isDark ? 'border-slate-800' : 'border-slate-200'
                        }`}
                      >
                        <td className="p-3">{g.name}</td>
                        <td className="p-3 text-center font-semibold">
                          {g.score.toFixed(1)}
                        </td>
                        <td className="p-3 text-center text-xs opacity-70">
                          / {g.max_score.toFixed(1)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* TODO: sau này thêm bảng chi tiết chỉ số (score_result_detail) tại đây */}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

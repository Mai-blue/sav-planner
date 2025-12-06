import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { IndicatorAnswer } from '../../../types';

interface AnswerTableTabProps {
  isDark: boolean;
  answers: IndicatorAnswer[];
  setAnswers: (answers: IndicatorAnswer[]) => void;
  onDelete: (index: number) => void;
}

export const AnswerTableTab: React.FC<AnswerTableTabProps> = ({
  isDark,
  answers,
  setAnswers,
  onDelete,
}) => {
  const handleAddAnswer = () => {
    const newAnswer: IndicatorAnswer = {
      id_indicator_answer: `temp_${Date.now()}`,
      answer_text: '',
      display_order: answers.length + 1,
      score: null,
      min_value: null,
      max_value: null,
      condition_expr: '',
    };
    setAnswers([...answers, newAnswer]);
  };

  const handleUpdateAnswer = (index: number, field: keyof IndicatorAnswer, value: any) => {
    const updated = [...answers];

    if (['score', 'max_value', 'min_value', 'display_order'].includes(field as string)) {
      updated[index] = {
        ...updated[index],
        [field]: value === '' ? null : parseFloat(value),
      };
    } else {
      updated[index] = { ...updated[index], [field]: value };
    }

    setAnswers(updated);
  };

  return (
    <div className="h-full flex flex-col animate-fade-in">
      <div className="flex justify-between items-center mb-4">
        <span className={`text-sm italic ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
          Định nghĩa các mức điểm hoặc giá trị cho chỉ tiêu (indicator_answer)
        </span>
        <button
          type="button"
          onClick={handleAddAnswer}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors
                ${
                  isDark
                    ? 'border-blue-500 text-blue-400 hover:bg-blue-900/30'
                    : 'border-blue-600 text-blue-600 hover:bg-blue-50'
                }
                `}
        >
          <Plus size={14} /> Thêm dòng
        </button>
      </div>

      <div
        className={`flex-1 border rounded-xl overflow-hidden overflow-x-auto ${
          isDark ? 'border-slate-700' : 'border-slate-200'
        }`}
      >
        <table className="w-full text-left border-collapse min-w-[800px]">
          <thead>
            <tr
              className={`text-xs font-bold uppercase ${
                isDark ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'
              }`}
            >
              <th className="p-3 w-48">Câu trả lời (answer_text)</th>
              <th className="p-3 w-20 text-center">Thứ tự</th>
              <th className="p-3 w-20 text-center">Điểm (score)</th>
              <th className="p-3 w-20 text-center">Cận trên</th>
              <th className="p-3 w-20 text-center">Cận dưới</th>
              <th className="p-3">Biểu thức</th>
              <th className="p-3 w-16 text-center">Xóa</th>
            </tr>
          </thead>
          <tbody>
            {answers.map((ans, idx) => (
              <tr
                key={ans.id_indicator_answer || idx}
                className={`border-b last:border-0 ${
                  isDark ? 'border-slate-700' : 'border-slate-100'
                }`}
              >
                <td className="p-2">
                  <input
                    type="text"
                    value={ans.answer_text}
                    onChange={(e) => handleUpdateAnswer(idx, 'answer_text', e.target.value)}
                    className={`w-full px-2 py-1 rounded text-sm bg-transparent outline-none border focus:border-blue-500 ${
                      isDark ? 'border-transparent text-white' : 'border-transparent text-slate-800'
                    }`}
                    placeholder="Nhập..."
                  />
                </td>
                <td className="p-2">
                  <input
                    type="number"
                    value={ans.display_order ?? ''}
                    onChange={(e) => handleUpdateAnswer(idx, 'display_order', e.target.value)}
                    className={`w-full px-2 py-1 rounded text-sm text-center bg-transparent outline-none border focus:border-blue-500 ${
                      isDark ? 'border-transparent text-white' : 'border-transparent text-slate-800'
                    }`}
                  />
                </td>
                <td className="p-2">
                  <input
                    type="number"
                    value={ans.score ?? ''}
                    onChange={(e) => handleUpdateAnswer(idx, 'score', e.target.value)}
                    className={`w-full px-2 py-1 rounded text-sm text-center bg-transparent outline-none border focus:border-blue-500 ${
                      isDark
                        ? 'border-transparent text-blue-400'
                        : 'border-transparent text-blue-600 font-semibold'
                    }`}
                  />
                </td>
                <td className="p-2">
                  <input
                    type="number"
                    value={ans.max_value ?? ''}
                    onChange={(e) => handleUpdateAnswer(idx, 'max_value', e.target.value)}
                    className={`w-full px-2 py-1 rounded text-sm text-center bg-transparent outline-none border focus:border-blue-500 ${
                      isDark ? 'border-transparent text-white' : 'border-transparent text-slate-800'
                    }`}
                  />
                </td>
                <td className="p-2">
                  <input
                    type="number"
                    value={ans.min_value ?? ''}
                    onChange={(e) => handleUpdateAnswer(idx, 'min_value', e.target.value)}
                    className={`w-full px-2 py-1 rounded text-sm text-center bg-transparent outline-none border focus:border-blue-500 ${
                      isDark ? 'border-transparent text-white' : 'border-transparent text-slate-800'
                    }`}
                  />
                </td>
                <td className="p-2">
                  <input
                    type="text"
                    value={ans.condition_expr || ''}
                    onChange={(e) => handleUpdateAnswer(idx, 'condition_expr', e.target.value)}
                    className={`w-full px-2 py-1 rounded text-sm font-mono bg-transparent outline-none border focus:border-blue-500 ${
                      isDark ? 'border-transparent text-slate-300' : 'border-transparent text-slate-600'
                    }`}
                    placeholder="x > 10..."
                  />
                </td>
                <td className="p-2 text-center">
                  <button
                    type="button"
                    onClick={() => onDelete(idx)}
                    className="p-1.5 rounded hover:bg-red-500/20 text-red-500 transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

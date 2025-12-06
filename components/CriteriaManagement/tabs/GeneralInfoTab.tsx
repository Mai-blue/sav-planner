
import React from 'react';
import { Clock, Code, FileText } from 'lucide-react';
import { Indicator, IndicatorGroup } from '../../../types';

interface GeneralInfoTabProps {
  isDark: boolean;
  formData: Indicator;
  setFormData: (data: Indicator) => void;
  groups: IndicatorGroup[];
}

export const GeneralInfoTab: React.FC<GeneralInfoTabProps> = ({ isDark, formData, setFormData, groups }) => {
  return (
    <div className="space-y-5 animate-fade-in">
        {/* Row 1 */}
        <div className="grid grid-cols-12 gap-4">
            <div className="col-span-12 md:col-span-6">
                <label className={`text-xs font-bold uppercase tracking-wide mb-1.5 block ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Tên chỉ tiêu <span className="text-red-500">*</span></label>
                <input 
                type="text" 
                required
                value={formData.name_indicator}
                onChange={e => setFormData({...formData,name_indicator: e.target.value})}
                className={`w-full text-sm rounded-lg px-3 py-2.5 border outline-none ${isDark ? 'bg-[#020617] border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'}`}
                />
            </div>
            
            <div className="col-span-12 md:col-span-3">
                <label className={`text-xs font-bold uppercase tracking-wide mb-1.5 block ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Mã chỉ tiêu <span className="text-red-500">*</span></label>
                <input 
                type="text" 
                required
                value={formData.code_indicator}
                onChange={e => setFormData({...formData, code_indicator: e.target.value})}
                className={`w-full text-sm rounded-lg px-3 py-2.5 border outline-none font-mono ${isDark ? 'bg-[#020617] border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'}`}
                />
            </div>

            <div className="col-span-12 md:col-span-3">
                <label className={`text-xs font-bold uppercase tracking-wide mb-1.5 block ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Trạng thái</label>
                <select 
                    value={formData.status_indicator}
                    onChange={e => setFormData({...formData, status_indicator: e.target.value})}
                    className={`w-full text-sm rounded-lg px-3 py-2.5 border outline-none ${isDark ? 'bg-[#020617] border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'}`}
                >
                    <option value="Hoạt động">Hoạt động</option>
                    <option value="Tạm ngưng">Tạm ngưng</option>
                </select>
            </div>
        </div>

        {/* Row 2 */}
        <div className="grid grid-cols-12 gap-4">
                <div className="col-span-12 md:col-span-6">
                <label className={`text-xs font-bold uppercase tracking-wide mb-1.5 block ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Thuộc Nhóm chỉ tiêu <span className="text-red-500">*</span></label>
                <select 
                    required
                    value={formData.id_group_indicator}
                    onChange={e => setFormData({...formData, id_group_indicator: e.target.value})}
                    className={`w-full text-sm rounded-lg px-3 py-2.5 border outline-none appearance-none ${isDark ? 'bg-[#020617] border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'}`}
                >
                    <option value="" disabled>-- Chọn nhóm chỉ tiêu --</option>
                    {groups.map(g => (
                        <option key={g.id_group_indicator} value={g.id_group_indicator}>{g.name_code_group_group_indicator}</option>
                    ))}
                </select>
            </div>
            
            <div className="col-span-12 md:col-span-3">
                <label className={`text-xs font-bold uppercase tracking-wide mb-1.5 block ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Loại chỉ tiêu</label>
                <input 
                type="text" 
                value={formData.type_indicator}
                onChange={e => setFormData({...formData, type_indicator: e.target.value})}
                className={`w-full text-sm rounded-lg px-3 py-2.5 border outline-none ${isDark ? 'bg-[#020617] border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'}`}
                />
            </div>

            <div className="col-span-6 md:col-span-3">
                <label className={`text-xs font-bold uppercase tracking-wide mb-1.5 block ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Thứ tự (Order)</label>
                <input 
                type="number" 
                value={formData.order_num}
                onChange={e => setFormData({...formData, order_num: parseInt(e.target.value) || 0})}
                className={`w-full text-sm rounded-lg px-3 py-2.5 border outline-none ${isDark ? 'bg-[#020617] border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'}`}
                />
            </div>
        </div>

            <div className="grid grid-cols-12 gap-4">
            <div className="col-span-12 md:col-span-6">
                <label className={`text-xs font-bold uppercase tracking-wide mb-1.5 block ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Thời điểm hoạt động</label>
                <div className="relative">
                    <Clock size={16} className={`absolute left-3 top-1/2 -translate-y-1/2 ${isDark ? 'text-slate-500' : 'text-slate-400'}`} />
                    <input 
                    type="text" 
                    placeholder="VD: Quý 3, Hàng tháng..."
                    value={formData.aggregation_time}
                    onChange={e => setFormData({...formData, aggregation_time: e.target.value})}
                    className={`w-full text-sm rounded-lg pl-9 pr-3 py-2.5 border outline-none ${isDark ? 'bg-[#020617] border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'}`}
                    />
                </div>
            </div>
            </div>

        <div>
            <label className={`text-xs font-bold uppercase tracking-wide mb-1.5 block ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Biểu thức lấy dữ liệu (Data Expression)</label>
            <div className="relative">
                <Code size={16} className={`absolute left-3 top-3 ${isDark ? 'text-slate-500' : 'text-slate-400'}`} />
                <textarea 
                rows={3}
                placeholder="SQL / Formula..."
                value={formData.data_expression}
                onChange={e => setFormData({...formData, data_expression: e.target.value})}
                className={`w-full text-sm font-mono rounded-lg pl-9 pr-3 py-2.5 border outline-none ${isDark ? 'bg-[#020617] border-slate-700 text-blue-300' : 'bg-slate-50 border-slate-300 text-blue-800'}`}
                />
            </div>
        </div>

        <div>
            <label className={`text-xs font-bold uppercase tracking-wide mb-1.5 block ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Mô tả chi tiết</label>
            <div className="relative">
                <FileText size={16} className={`absolute left-3 top-3 ${isDark ? 'text-slate-500' : 'text-slate-400'}`} />
                <textarea 
                rows={3}
                placeholder="Nhập mô tả cho chỉ tiêu này..."
                value={formData.describe}
                onChange={e => setFormData({...formData, describe: e.target.value})}
                className={`w-full text-sm rounded-lg pl-9 pr-3 py-2.5 border outline-none ${isDark ? 'bg-[#020617] border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'}`}
                />
            </div>
        </div>
    </div>
  );
};

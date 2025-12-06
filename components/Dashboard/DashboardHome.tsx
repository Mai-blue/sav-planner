import React from 'react';
import { StatCard } from './StatCard';
import { LineChart, BarChart, PieChart } from './Charts';
import { ClipboardList, Building2, BarChart3, Award, LifeBuoy } from 'lucide-react';

interface DashboardHomeProps {
  isDark: boolean;
}

export const DashboardHome: React.FC<DashboardHomeProps> = ({ isDark }) => {
  return (
    <div className="p-6 md:p-8 space-y-8 max-w-[1920px] mx-auto pb-24">
      
      {/* 
        1. WIDGETS SECTION 
        Yêu cầu:
        1. Thống kê danh sách các nhiệm vụ chấm điểm
        2. Thống kê số lượng ngân hàng & chi nhánh
        3. Thống kê số lượng chỉ tiêu đánh giá
        4. Thống kê số lượng phân loại kết quả chấm điểm
      */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 xl:gap-8">
        
        {/* Widget 1: Nhiệm vụ */}
        <StatCard 
            isDark={isDark}
            title="Nhiệm vụ chấm điểm"
            value="64"
            subValue="Đang thực hiện / 128 Tổng"
            icon={ClipboardList}
            colorClass={isDark ? 'text-blue-400' : 'text-[#0056FF]'}
        />

        {/* Widget 2: Ngân hàng & Chi nhánh - Custom Rendering for Split Value */}
        <StatCard 
            isDark={isDark}
            title="Đơn vị quản lý"
            value="248" 
            subValue="15 NH Hội Sở • 233 Chi Nhánh"
            icon={Building2}
            colorClass={isDark ? 'text-indigo-400' : 'text-[#0056FF]'}
        />

        {/* Widget 3: Chỉ tiêu đánh giá */}
        <StatCard 
            isDark={isDark}
            title="Chỉ tiêu đánh giá"
            value="1,240"
            subValue="Bộ chỉ tiêu Q4/2024"
            icon={BarChart3}
            colorClass={isDark ? 'text-emerald-400' : 'text-[#0056FF]'}
        />

        {/* Widget 4: Phân loại kết quả (Displaying High Level Summary) */}
        <StatCard 
            isDark={isDark}
            title="Xếp hạng sơ bộ"
            value="99%"
            subValue="Đã phân loại kết quả"
            icon={Award}
            colorClass={isDark ? 'text-amber-400' : 'text-white'}
            bgClass={isDark ? 'bg-gradient-to-br from-[#0E152B] to-slate-900 border border-slate-800' : 'bg-gradient-to-r from-[#0056FF] to-[#2277FF] text-white shadow-blue-200'}
        />
      </div>

      {/* 2. CHARTS SECTION - Responsive Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 xl:gap-8">
         {/* Main Chart (Line) - Spans 2 cols on large screens */}
         <div className="xl:col-span-2 min-h-[450px]">
            <LineChart isDark={isDark} title="Xu hướng điểm số toàn hệ thống" />
         </div>
         
         {/* Pie Chart */}
         <div className="min-h-[450px]">
            <PieChart isDark={isDark} title="Tỷ trọng xếp hạng" />
         </div>
      </div>
      
      {/* 3. SECONDARY SECTION */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 xl:gap-8">
         <div className="min-h-[350px]">
             <BarChart isDark={isDark} title="Nhiệm vụ theo đơn vị" />
         </div>
         
         {/* Recent Activity List */}
         <div className={`rounded-[24px] p-6 sm:p-8 flex flex-col ${isDark ? 'bg-[#0E152B] border border-slate-800/60' : 'bg-white shadow-sm border border-slate-100'}`}>
            <div className="flex justify-between items-center mb-6">
                <h3 className={`text-lg font-bold tracking-tight ${isDark ? 'text-white' : 'text-slate-800'}`}>Nhật ký hệ thống</h3>
                <button className={`text-xs font-semibold hover:underline ${isDark ? 'text-blue-400' : 'text-[#0056FF]'}`}>Xem tất cả</button>
            </div>
            
            <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
                <ul className="space-y-6">
                    <li className="flex gap-4 group">
                         <div className="flex flex-col items-center">
                            <div className={`w-2.5 h-2.5 rounded-full mt-1.5 ring-4 transition-all duration-300 ${isDark ? 'bg-emerald-500 ring-slate-800' : 'bg-emerald-500 ring-emerald-50'}`}></div>
                            <div className={`w-px h-full mt-2 ${isDark ? 'bg-slate-800' : 'bg-slate-100'}`}></div>
                         </div>
                         <div className="pb-2">
                             <p className={`text-sm ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                                 Admin <span className="font-bold">đã phê duyệt</span> nhiệm vụ chấm điểm <span className="font-mono text-blue-400">SCR.251204.00001</span>.
                             </p>
                             <span className="text-xs text-slate-400 mt-1 block">15:10 - Hôm nay</span>
                         </div>
                    </li>
                    <li className="flex gap-4 group">
                         <div className="flex flex-col items-center">
                            <div className={`w-2.5 h-2.5 rounded-full mt-1.5 ring-4 transition-all duration-300 ${isDark ? 'bg-emerald-500 ring-slate-800' : 'bg-emerald-500 ring-emerald-50'}`}></div>
                            <div className={`w-px h-full mt-2 ${isDark ? 'bg-slate-800' : 'bg-slate-100'}`}></div>
                         </div>
                         <div className="pb-2">
                             <p className={`text-sm ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                                 <span className="font-bold">Vietcombank - CN Hà Nội</span> đã hoàn thành nhập liệu chỉ tiêu tài chính Q3.
                             </p>
                             <span className="text-xs text-slate-400 mt-1 block">14:30 - Hôm nay</span>
                         </div>
                    </li>

                    <li className="flex gap-4 group">
                         <div className="flex flex-col items-center">
                            <div className={`w-2.5 h-2.5 rounded-full mt-1.5 ring-4 transition-all duration-300 ${isDark ? 'bg-blue-500 ring-slate-800' : 'bg-blue-600 ring-blue-50'}`}></div>
                            <div className={`w-px h-full mt-2 ${isDark ? 'bg-slate-800' : 'bg-slate-100'}`}></div>
                         </div>
                         <div className="pb-2">
                             <p className={`text-sm ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                                 Hệ thống tự động tính điểm sơ bộ cho nhóm <span className="font-bold">NHTM Nhà nước</span>.
                             </p>
                             <span className="text-xs text-slate-400 mt-1 block">10:15 - Hôm nay</span>
                         </div>
                    </li>

                    <li className="flex gap-4 group">
                         <div className="flex flex-col items-center">
                            <div className={`w-2.5 h-2.5 rounded-full mt-1.5 ring-4 transition-all duration-300 ${isDark ? 'bg-amber-500 ring-slate-800' : 'bg-amber-500 ring-amber-50'}`}></div>
                            <div className={`w-px h-full mt-2 ${isDark ? 'bg-slate-800' : 'bg-slate-100'}`}></div>
                         </div>
                         <div className="pb-2">
                             <p className={`text-sm ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                                 Cảnh báo: Chỉ số an toàn vốn của <span className="font-bold">BIDV - CN Đà Nẵng</span> cần xem xét lại.
                             </p>
                             <span className="text-xs text-slate-400 mt-1 block">09:00 - Hôm nay</span>
                         </div>
                    </li>

                     <li className="flex gap-4 group">
                         <div className="flex flex-col items-center">
                            <div className={`w-2.5 h-2.5 rounded-full mt-1.5 ring-4 transition-all duration-300 ${isDark ? 'bg-slate-500 ring-slate-800' : 'bg-slate-300 ring-slate-100'}`}></div>
                            <div className={`w-px h-full mt-2 ${isDark ? 'bg-slate-800' : 'bg-slate-100'}`}></div>
                         </div>
                         <div className="pb-2">
                             <p className={`text-sm ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                                 Người dùng <span className="font-bold">thudt</span> đã đăng nhập vào hệ thống.
                             </p>
                             <span className="text-xs text-slate-400 mt-1 block">08:45 - Hôm nay</span>
                         </div>
                    </li>
                </ul>
            </div>
         </div>
      </div>

    </div>
  );
};

export const FloatingSupportButton: React.FC<{ isDark: boolean }> = ({ isDark }) => {
  return (
    <button
      className={`
        fixed bottom-8 right-8 z-50 p-4 rounded-full shadow-lg transition-all hover:scale-110 group
        ${isDark 
          ? 'bg-blue-600 text-white shadow-blue-900/50 hover:bg-blue-500' 
          : 'bg-[#0056FF] text-white shadow-blue-200 hover:bg-blue-600'
        }
      `}
      title="Hỗ trợ trực tuyến"
    >
      <LifeBuoy size={24} />
      <span className="absolute right-full mr-3 top-1/2 -translate-y-1/2 px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none
        bg-white text-slate-800 shadow-sm
      ">
        Hỗ trợ
      </span>
    </button>
  );
};

import React from 'react';

// --- DEMO DATA GENERATORS ---
const MONTHS = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12'];

// Data for Line Chart (Score Trend) - UPDATED with a dip
const SCORE_DATA = [
  { month: 'T1', score: 68 },
  { month: 'T2', score: 71 },
  { month: 'T3', score: 75 },
  { month: 'T4', score: 72 },
  { month: 'T5', score: 68 }, // Mid-year dip
  { month: 'T6', score: 70 },
  { month: 'T7', score: 78 },
  { month: 'T8', score: 82 },
  { month: 'T9', score: 85 },
  { month: 'T10', score: 88 },
  { month: 'T11', score: 91 },
  { month: 'T12', score: 94 },
];

// Data for Bar Chart (Tasks per Unit) - UPDATED with more data
const TASK_DATA = [
  { unit: 'Hội sở', count: 58 },
  { unit: 'CN Hà Nội', count: 45 },
  { unit: 'CN TP.HCM', count: 51 },
  { unit: 'CN Đà Nẵng', count: 25 },
  { unit: 'CN Cần Thơ', count: 18 },
  { unit: 'CN Hải Phòng', count: 22 },
  { unit: 'CN Nha Trang', count: 15 },
];

// Data for Pie Chart - UPDATED to reflect new score distribution
const RATING_DATA = [
  { label: 'Tốt (A)', value: 48, color: '#0056FF' }, 
  { label: 'Khá (B)', value: 25, color: '#06B6D4' }, 
  { label: 'TB (C)', value: 17, color: '#6366F1' },  
  { label: 'Yếu (D)', value: 10, color: '#94A3B8' },
];

interface ChartProps {
  isDark: boolean;
  title: string;
}

// --- HELPER: SMOOTH CURVE GENERATOR ---
const getPath = (data: typeof SCORE_DATA, width: number, height: number) => {
  if (data.length === 0) return "";
  
  const maxScore = 100; // Y axis max
  const stepX = width / (data.length - 1);
  
  // Convert data points to coordinates
  const points = data.map((d, i) => {
    return {
      x: i * stepX,
      y: height - (d.score / maxScore) * height
    };
  });

  // Build Bezier Curve
  return points.reduce((path, point, i, a) => {
    if (i === 0) return `M ${point.x},${point.y}`;
    
    const prev = a[i - 1];
    const cpX1 = prev.x + (point.x - prev.x) / 2;
    const cpY1 = prev.y;
    const cpX2 = prev.x + (point.x - prev.x) / 2;
    const cpY2 = point.y;

    return `${path} C ${cpX1},${cpY1} ${cpX2},${cpY2} ${point.x},${point.y}`;
  }, "");
};

// 1. RESPONSIVE LINE CHART
export const LineChart: React.FC<ChartProps> = ({ isDark, title }) => {
  // We use a fixed internal coordinate system (viewBox) that stretches via CSS
  const viewBoxWidth = 1000;
  const viewBoxHeight = 300;
  const pathData = getPath(SCORE_DATA, viewBoxWidth, viewBoxHeight);
  
  // Create area fill path (close the loop)
  const areaPath = `${pathData} L ${viewBoxWidth},${viewBoxHeight} L 0,${viewBoxHeight} Z`;

  return (
    <div className={`rounded-[24px] p-6 sm:p-8 h-full flex flex-col w-full ${isDark ? 'bg-[#0E152B] border border-slate-800/60' : 'bg-white shadow-sm border border-slate-100'}`}>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div>
            <h3 className={`text-lg font-bold tracking-tight ${isDark ? 'text-white' : 'text-slate-800'}`}>{title}</h3>
            <p className={`text-xs mt-1 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Biến động điểm số trung bình toàn hệ thống (Năm 2024)</p>
        </div>
        <div className={`flex items-center gap-2 text-xs font-medium px-3 py-1.5 rounded-lg border ${isDark ? 'bg-slate-800 border-slate-700 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-600'}`}>
           <span className="w-2 h-2 rounded-full bg-blue-500"></span>
           Điểm số
        </div>
      </div>
      
      <div className="flex-1 w-full relative min-h-[250px]">
        {/* Y-Axis Labels */}
        <div className="absolute left-0 top-0 bottom-6 w-8 flex flex-col justify-between text-[10px] font-mono text-slate-400/60 py-1">
           <span>100</span>
           <span>75</span>
           <span>50</span>
           <span>25</span>
           <span>0</span>
        </div>

        {/* Chart Container */}
        <div className="absolute inset-0 left-8 bottom-6">
            {/* Grid Lines */}
            <div className="w-full h-full flex flex-col justify-between">
                {[...Array(5)].map((_, i) => (
                    <div key={i} className={`w-full h-px border-t border-dashed ${isDark ? 'border-slate-800' : 'border-slate-100'}`}></div>
                ))}
            </div>

            {/* SVG Graph */}
            <svg 
                className="absolute inset-0 w-full h-full overflow-visible" 
                viewBox={`0 0 ${viewBoxWidth} ${viewBoxHeight}`} 
                preserveAspectRatio="none"
            >
                <defs>
                    <linearGradient id="chartFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={isDark ? '#3b82f6' : '#0056FF'} stopOpacity="0.3" />
                        <stop offset="100%" stopColor={isDark ? '#3b82f6' : '#0056FF'} stopOpacity="0" />
                    </linearGradient>
                </defs>

                {/* Area Fill */}
                <path d={areaPath} fill="url(#chartFill)" />

                {/* Stroke Line */}
                <path 
                    d={pathData} 
                    fill="none" 
                    stroke={isDark ? '#60a5fa' : '#0056FF'} 
                    strokeWidth="3" 
                    vectorEffect="non-scaling-stroke"
                    strokeLinecap="round"
                    className="drop-shadow-sm"
                />

                {/* Interactive Points (Hover effects) */}
                {SCORE_DATA.map((d, i) => {
                    const x = i * (viewBoxWidth / (SCORE_DATA.length - 1));
                    const y = viewBoxHeight - (d.score / 100) * viewBoxHeight;
                    return (
                        <g key={i} className="group">
                             {/* Invisible hit area for easier hovering */}
                            <circle cx={x} cy={y} r="20" fill="transparent" className="cursor-pointer" />
                            
                            {/* Visible Dot */}
                            <circle 
                                cx={x} cy={y} r="4" 
                                className={`transition-all duration-300 group-hover:r-6 ${isDark ? 'fill-[#0E152B] stroke-blue-400' : 'fill-white stroke-[#0056FF]'}`} 
                                strokeWidth="3" 
                            />
                            
                            {/* Tooltip */}
                            <g className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
                                <rect x={x - 20} y={y - 40} width="40" height="25" rx="4" fill={isDark ? '#1e293b' : '#1e293b'} />
                                <text x={x} y={y - 23} textAnchor="middle" fill="white" fontSize="12" fontWeight="bold">{d.score}</text>
                            </g>
                        </g>
                    );
                })}
            </svg>
        </div>

        {/* X-Axis Labels */}
        <div className="absolute left-8 right-0 bottom-0 flex justify-between text-[10px] sm:text-xs font-medium text-slate-400 pt-2">
            {MONTHS.map((m, i) => (
                <span key={i} className="flex-1 text-center">{m}</span>
            ))}
        </div>
      </div>
    </div>
  );
};

// 2. HTML/CSS BAR CHART (Better for responsive columns)
export const BarChart: React.FC<ChartProps> = ({ isDark, title }) => {
  const maxVal = Math.max(...TASK_DATA.map(d => d.count));

  return (
    <div className={`rounded-[24px] p-6 sm:p-8 h-full flex flex-col w-full ${isDark ? 'bg-[#0E152B] border border-slate-800/60' : 'bg-white shadow-sm border border-slate-100'}`}>
      <h3 className={`text-lg font-bold mb-8 tracking-tight ${isDark ? 'text-white' : 'text-slate-800'}`}>{title}</h3>
      
      <div className="flex-1 flex items-end justify-between gap-2 sm:gap-4 min-h-[200px] w-full pb-6 border-b border-dashed border-slate-200 dark:border-slate-800 relative">
        {/* Grid lines background */}
         <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-50">
             {[...Array(4)].map((_,i) => <div key={i} className={`w-full h-px border-t border-dashed ${isDark ? 'border-slate-800' : 'border-slate-100'}`}></div>)}
         </div>

        {TASK_DATA.map((d, i) => {
            const heightPercent = (d.count / maxVal) * 100;
            return (
                <div key={i} className="flex-1 flex flex-col items-center group relative h-full justify-end z-10">
                    {/* Tooltip value */}
                    <div className={`
                        absolute -top-8 text-xs font-bold px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0
                        ${isDark ? 'bg-slate-700 text-white' : 'bg-slate-800 text-white'}
                    `}>
                        {d.count}
                    </div>

                    {/* Bar */}
                    <div 
                        className={`
                            w-full max-w-[30px] sm:max-w-[48px] rounded-t-lg transition-all duration-500 relative origin-bottom
                            ${isDark 
                                ? 'bg-slate-800 group-hover:bg-blue-600' 
                                : 'bg-slate-100 group-hover:bg-[#0056FF]'
                            }
                        `} 
                        style={{ height: `${heightPercent}%` }}
                    ></div>
                    
                    {/* Label */}
                    <span className="text-[10px] mt-3 font-semibold text-slate-400 group-hover:text-blue-500 transition-colors text-center truncate w-full px-1">
                        {d.unit}
                    </span>
                </div>
            )
        })}
      </div>
    </div>
  );
};

// 3. PIE CHART (SVG based)
export const PieChart: React.FC<ChartProps> = ({ isDark, title }) => {
    let cumulativePercent = 0;
    
    function getCoordinatesForPercent(percent: number) {
      const x = Math.cos(2 * Math.PI * percent);
      const y = Math.sin(2 * Math.PI * percent);
      return [x, y];
    }
    
    const slices = RATING_DATA.map(slice => {
      const start = cumulativePercent;
      cumulativePercent += slice.value / 100;
      const end = cumulativePercent;
      
      const [startX, startY] = getCoordinatesForPercent(start);
      const [endX, endY] = getCoordinatesForPercent(end);
      const largeArcFlag = slice.value / 100 > .5 ? 1 : 0;
      
      const pathData = [
        `M ${startX} ${startY}`, 
        `A 1 1 0 ${largeArcFlag} 1 ${endX} ${endY}`, 
        `L 0 0`, 
      ].join(' ');
      
      return { path: pathData, color: slice.color, ...slice };
    });

  return (
    <div className={`rounded-[24px] p-6 sm:p-8 h-full flex flex-col w-full ${isDark ? 'bg-[#0E152B] border border-slate-800/60' : 'bg-white shadow-sm border border-slate-100'}`}>
      <h3 className={`text-lg font-bold mb-2 tracking-tight ${isDark ? 'text-white' : 'text-slate-800'}`}>{title}</h3>
      <p className={`text-xs mb-6 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Phân bổ kết quả xếp hạng hiện tại</p>
      
      <div className="flex flex-col sm:flex-row items-center justify-center flex-1 gap-8">
        {/* Donut Chart */}
        <div className="w-40 h-40 relative flex-shrink-0">
             <svg viewBox="-1 -1 2 2" className="transform -rotate-90 w-full h-full">
                {slices.map((slice, i) => (
                    <path 
                        key={i} 
                        d={slice.path} 
                        fill={slice.color} 
                        stroke={isDark ? '#0E152B' : '#fff'} 
                        strokeWidth="0.05" 
                        className="hover:opacity-80 transition-opacity cursor-pointer hover:scale-105 origin-center" 
                    />
                ))}
             </svg>
             {/* Center Label */}
             <div className={`absolute inset-0 m-auto w-24 h-24 rounded-full flex flex-col items-center justify-center pointer-events-none shadow-sm ${isDark ? 'bg-[#0E152B]' : 'bg-white'}`}>
                <span className={`text-xs font-medium uppercase ${isDark ? 'text-slate-400' : 'text-slate-400'}`}>Tổng</span>
                <span className={`text-2xl font-black ${isDark ? 'text-white' : 'text-slate-800'}`}>248</span>
             </div>
        </div>
        
        {/* Legend */}
        <div className="flex flex-col gap-3 w-full sm:w-auto">
            {RATING_DATA.map((item, i) => (
                <div key={i} className="flex items-center justify-between sm:justify-start gap-4 w-full">
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                        <span className={`text-sm font-bold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>{item.label}</span>
                    </div>
                    <div className="flex items-center gap-2">
                         <span className="text-xs font-mono opacity-50">{item.value}%</span>
                    </div>
                </div>
            ))}
        </div>
      </div>
    </div>
  );
};

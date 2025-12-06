

import React, { useState } from 'react';
import { LoginForm } from './components/Login/LoginForm';
import { LogoHeader } from './components/Login/LogoHeader';
import { Moon, Sun, ShieldCheck, Target, BarChart2 } from 'lucide-react';
import { Sidebar } from './components/Dashboard/Sidebar';
import { Header } from './components/Dashboard/Header';
import { DashboardHome, FloatingSupportButton } from './components/Dashboard/DashboardHome';
import { TaskListPage } from './components/TaskList/TaskListPage';
import { ScoringResultsPage } from './components/ScoringResults/ScoringResultsPage';
import { BankListPage } from './components/DataManagement/BankListPage';
import { BranchListPage } from './components/DataManagement/BranchListPage';
import { DetailDataPage } from './components/DataManagement/DetailDataPage';
import { IndicatorTypeListPage } from './components/CriteriaManagement/IndicatorTypeListPage';
import { IndicatorListPage } from './components/CriteriaManagement/IndicatorListPage';
import { ScoringDefinitionPage } from './components/ScoringManagement/ScoringDefinitionPage';
import { ScoreTypePage } from './components/ScoringManagement/ScoreTypePage';
import { ScoreGroupPage } from './components/ScoringManagement/ScoreGroupPage';
import { ClassificationPage } from './components/ScoringManagement/ClassificationPage';
import { ScoreTaskListPage } from './components/ScoringTasks/ScoreTaskListPage';
import { ScoreTaskDetailPage } from './components/ScoringTasks/ScoreTaskDetailPage';
import { ScoreTask } from './types';

// --- TYPES ---
type Page = 'login' | 'dashboard';

function App() {
  const [isDark, setIsDark] = useState(false); // DEFAULT TO LIGHT MODE
  const [currentPage, setCurrentPage] = useState<Page>('login');
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  
  // New state to track the specific view inside the main layout
  const [currentView, setCurrentView] = useState('dashboard');
  const [activeTask, setActiveTask] = useState<ScoreTask | null>(null);
  
  // State for auto-triggering upload
  const [autoTriggerUpload, setAutoTriggerUpload] = useState(false);

  const toggleTheme = () => setIsDark(!isDark);
  const toggleSidebar = () => setSidebarOpen(!isSidebarOpen);

  // Function to handle navigation from Sidebar
  const handleNavigation = (viewId: string) => {
    setCurrentView(viewId);
    setActiveTask(null); // Reset task selection on menu change
  };

  const handleViewTaskDetail = (task: ScoreTask) => {
      setActiveTask(task);
      setCurrentView('score-task-detail');
  };

  const handleBackToTaskList = () => {
      setActiveTask(null);
      setCurrentView('score-tasks');
  };
  
  // New handler for streamlined data upload flow
  const handleNavigateToDataAndUpload = () => {
    setCurrentView('details');
    setAutoTriggerUpload(true);
  };
  
  const handleAutoTriggerHandled = () => {
    setAutoTriggerUpload(false);
  };

  // Helper to get header info based on view
  const getHeaderInfo = (viewId: string) => {
    switch (viewId) {
      case 'dashboard':
        return { title: 'Dashboard', breadcrumb: 'Tổng quan hệ thống' };
      case 'tasks': // Legacy
        return { title: 'Danh sách các nhiệm vụ (Cũ)', breadcrumb: 'Danh sách chấm điểm > Danh sách các nhiệm vụ' };
      case 'score-tasks':
        return { title: 'Danh sách nhiệm vụ', breadcrumb: 'Chấm điểm > Danh sách nhiệm vụ' };
      case 'score-task-detail':
        return { title: 'Chi tiết nhiệm vụ', breadcrumb: `Chấm điểm > Nhiệm vụ ${activeTask?.code || ''}` };
      case 'results':
        return { title: 'Kết quả chấm điểm', breadcrumb: 'Chấm điểm > Kết quả chấm điểm' };
      case 'types':
        return { title: 'Quản lý loại chấm điểm', breadcrumb: 'Quản lý chấm điểm > Loại chấm điểm' };
      case 'groups':
        return { title: 'Quản lý nhóm chấm điểm', breadcrumb: 'Quản lý chấm điểm > Nhóm chấm điểm' };
      case 'formulas':
        return { title: 'Quản lý công thức', breadcrumb: 'Quản lý chấm điểm > Công thức chấm điểm' };
      case 'classification':
        return { title: 'Phân loại kết quả', breadcrumb: 'Quản lý chấm điểm > Phân loại kết quả' };
      case 'criteria-types':
        return { title: 'Quản lý loại chỉ tiêu', breadcrumb: 'Quản lý chỉ tiêu > Loại chỉ tiêu' };
      case 'criteria':
        return { title: 'Quản lý chỉ tiêu', breadcrumb: 'Quản lý chỉ tiêu > Danh sách chỉ tiêu' };
      case 'banks':
        return { title: 'Danh sách ngân hàng', breadcrumb: 'Quản lý dữ liệu > Danh sách ngân hàng' };
      case 'branches':
        return { title: 'Danh sách chi nhánh', breadcrumb: 'Quản lý dữ liệu > Danh sách chi nhánh' };
      case 'details':
        return { title: 'Dữ liệu chi tiết', breadcrumb: 'Quản lý dữ liệu > Dữ liệu chi tiết' };
      default:
        return { title: 'Dashboard', breadcrumb: 'Tổng quan hệ thống' };
    }
  };

  const headerInfo = getHeaderInfo(currentView);

  // --- LOGIN PAGE RENDER ---
  if (currentPage === 'login') {
    return (
      <div className={`min-h-screen w-full flex transition-colors duration-700 ${isDark ? 'bg-[#0f172a]' : 'bg-white'}`}>
        
        {/* ================= LEFT SIDE: HERO (65%) ================= */}
        <div className={`hidden lg:flex lg:w-[65%] relative overflow-hidden items-center justify-center perspective-container ${isDark ? 'bg-black' : 'bg-slate-50'}`}>
          
          {/* 1. PROCEDURAL BACKGROUND LAYERS */}
          {isDark ? (
              // --- DARK MODE: QUANTUM GRID ---
              <>
                  <div className="absolute inset-0 bg-[#020617]"></div>
                  {/* Infinite Grid Floor */}
                  <div className="grid-floor"></div>
                  {/* Vignette */}
                  <div className="absolute inset-0 bg-radial-gradient from-transparent via-[#020617]/50 to-[#020617]"></div>
                  {/* Floating Particles */}
                  {Array.from({ length: 20 }).map((_, i) => (
                      <div 
                          key={i}
                          className="particle"
                          style={{
                              left: `${Math.random() * 100}%`,
                              width: `${Math.random() * 4 + 1}px`,
                              height: `${Math.random() * 4 + 1}px`,
                              animationDuration: `${Math.random() * 10 + 10}s`,
                              animationDelay: `-${Math.random() * 20}s`
                          }}
                      ></div>
                  ))}
                  {/* Top Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-b from-blue-900/10 via-transparent to-[#020617]"></div>
              </>
          ) : (
              // --- LIGHT MODE: ARCHITECTURAL GRID & MESH ---
              <>
                  <div className="absolute inset-0 mesh-bg"></div>
                  {/* Blueprint Grid Floor */}
                  <div className="grid-floor-light"></div>
                  {/* Floating 3D Data Cubes */}
                  {Array.from({ length: 15 }).map((_, i) => (
                      <div 
                          key={i}
                          className="data-cube"
                          style={{
                              left: `${Math.random() * 100}%`,
                              width: `${Math.random() * 40 + 20}px`,
                              height: `${Math.random() * 40 + 20}px`,
                              animationDuration: `${Math.random() * 15 + 10}s`,
                              animationDelay: `-${Math.random() * 25}s`
                          }}
                      ></div>
                  ))}
                  {/* Light Vignette */}
                  <div className="absolute inset-0 bg-radial-gradient from-transparent via-transparent to-white/40"></div>
              </>
          )}

          {/* 2. Content Container */}
          <div className="relative z-20 px-16 xl:px-24 py-16 w-full h-full flex flex-col justify-center">
              
              {/* Status Pill */}
              <div className="mb-12">
                  <div className={`inline-flex items-center gap-3 px-5 py-2.5 rounded-full border backdrop-blur-md transition-all duration-300 ${
                      isDark 
                          ? 'bg-[#0f172a]/80 border-blue-500/30 text-blue-400 shadow-[0_0_20px_rgba(59,130,246,0.2)]' 
                          : 'bg-white/70 border-blue-200/80 text-blue-700 shadow-sm shadow-blue-100'
                  }`}>
                      <span className="relative flex h-2.5 w-2.5">
                          <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isDark ? 'bg-blue-400' : 'bg-blue-600'}`}></span>
                          <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${isDark ? 'bg-blue-500' : 'bg-blue-600'}`}></span>
                      </span>
                      <span className="text-xs font-mono font-bold tracking-[0.2em] uppercase">
                          System Operational
                      </span>
                  </div>
              </div>

              {/* BRANDING: Logo & Text */}
              <div className="mb-8">
                  <LogoHeader isDark={isDark} layout="horizontal" size="large" />
              </div>

              {/* GRAND TITLE */}
              <div className={`relative pl-[104px] border-l-2 ${isDark ? 'border-blue-500/30' : 'border-blue-200'}`}>
                  <h2 className={`text-3xl xl:text-4xl font-light mb-2 leading-tight font-tech ${
                      isDark ? 'text-slate-300' : 'text-slate-500'
                  }`}>
                      Hệ thống chấm điểm và <br/>
                      <span className={`font-bold text-4xl xl:text-5xl tracking-tight ${isDark ? 'text-white' : 'text-slate-800'}`}>
                          Xếp hạng Ngân hàng
                      </span>
                  </h2>
              </div>

              {/* Stats / Features Row */}
              <div className="grid grid-cols-3 gap-8 mt-20 max-w-4xl pl-[104px]">
                  <div className={`group transition-all duration-300 ${isDark ? 'hover:text-blue-400' : 'hover:text-blue-600'}`}>
                      <div className="flex items-center gap-3 mb-2">
                          <ShieldCheck size={24} className={isDark ? 'text-blue-500' : 'text-blue-600'} />
                          <span className={`text-xs font-bold uppercase tracking-wider ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Bảo mật</span>
                      </div>
                      <div className={`h-1 w-full rounded-full mb-2 ${isDark ? 'bg-slate-800 group-hover:bg-blue-900' : 'bg-blue-100 group-hover:bg-blue-200'}`}>
                          <div className="h-full w-[80%] bg-blue-500 rounded-full"></div>
                      </div>
                      <p className={`text-[10px] uppercase tracking-widest ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>Zero-Trust Arch</p>
                  </div>

                  <div className={`group transition-all duration-300 ${isDark ? 'hover:text-blue-400' : 'hover:text-blue-600'}`}>
                      <div className="flex items-center gap-3 mb-2">
                          <BarChart2 size={24} className={isDark ? 'text-cyan-500' : 'text-blue-600'} />
                          <span className={`text-xs font-bold uppercase tracking-wider ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Hiệu suất</span>
                      </div>
                      <div className={`h-1 w-full rounded-full mb-2 ${isDark ? 'bg-slate-800 group-hover:bg-cyan-900' : 'bg-blue-100 group-hover:bg-blue-200'}`}>
                          <div className="h-full w-[95%] bg-cyan-500 rounded-full"></div>
                      </div>
                      <p className={`text-[10px] uppercase tracking-widest ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>99.9% Uptime</p>
                  </div>

                  <div className={`group transition-all duration-300 ${isDark ? 'hover:text-blue-400' : 'hover:text-blue-600'}`}>
                      <div className="flex items-center gap-3 mb-2">
                          <Target size={24} className={isDark ? 'text-purple-500' : 'text-blue-600'} />
                          <span className={`text-xs font-bold uppercase tracking-wider ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Chính xác</span>
                      </div>
                      <div className={`h-1 w-full rounded-full mb-2 ${isDark ? 'bg-slate-800 group-hover:bg-purple-900' : 'bg-blue-100 group-hover:bg-blue-200'}`}>
                          <div className="h-full w-[88%] bg-purple-500 rounded-full"></div>
                      </div>
                      <p className={`text-[10px] uppercase tracking-widest ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>AI Analysis</p>
                  </div>
              </div>

          </div>
        </div>

        {/* ================= RIGHT SIDE: FORM (35%) ================= */}
        <div className={`w-full lg:w-[35%] flex flex-col relative z-30 transition-colors duration-700 ${isDark ? 'bg-[#0f172a]' : 'bg-white'}`}>
          <div className={`hidden lg:block absolute left-0 top-0 bottom-0 w-px z-40 ${isDark ? 'bg-gradient-to-b from-transparent via-slate-800 to-transparent' : 'bg-gray-100 shadow-sm'}`}></div>

          {/* Header Controls */}
          <div className="w-full p-8 flex justify-between items-center">
              <div className="lg:hidden">
                  <span className={`font-mono font-bold text-lg ${isDark ? 'text-white' : 'text-blue-600'}`}>SAV.Planner</span>
              </div>
              <div className="flex items-center gap-4 ml-auto">
                  <button
                      onClick={toggleTheme}
                      className={`
                      p-2.5 rounded-full transition-all duration-300
                      ${isDark 
                          ? 'text-slate-400 hover:text-white bg-slate-800/50 hover:bg-slate-800' 
                          : 'text-slate-500 hover:text-blue-600 bg-slate-100 hover:bg-blue-50'
                      }
                      `}
                  >
                      {isDark ? <Sun size={18} /> : <Moon size={18} />}
                  </button>
              </div>
          </div>

          <div className="flex-1 flex flex-col justify-center px-8 md:px-16 py-8">
              <LoginForm isDark={isDark} onLoginSuccess={() => setCurrentPage('dashboard')} />
          </div>

        </div>
      </div>
    );
  }

  // --- DASHBOARD LAYOUT (Main Wrapper) ---
  const KNOWN_VIEWS = [
    'dashboard', 'tasks', 'score-tasks', 'score-task-detail', 
    'results', 'banks', 'branches', 'details', 
    'criteria-types', 'criteria', 'formulas', 'types', 'groups', 
    'classification'
  ];

  return (
    <div className={`h-screen w-full flex overflow-hidden ${isDark ? 'bg-[#0B1221]' : 'bg-[#F1F5F9]'}`}>
      <Sidebar 
        isDark={isDark} 
        isOpen={isSidebarOpen} 
        toggleSidebar={toggleSidebar} 
        onNavigate={handleNavigation}
      />
      
      <div 
        className={`flex-1 flex flex-col h-full transition-all duration-300 ${isSidebarOpen ? 'ml-80' : 'ml-20'}`}
      >
        <Header 
          isDark={isDark} 
          toggleTheme={toggleTheme} 
          title={headerInfo.title}
          breadcrumb={headerInfo.breadcrumb}
        />
        
        <main className="flex-1 overflow-y-auto">
           
           {/* ROUTER CONTENT */}
           {currentView === 'dashboard' && <DashboardHome isDark={isDark} />}
           {currentView === 'tasks' && <TaskListPage isDark={isDark} />}
           {currentView === 'score-tasks' && (
             <ScoreTaskListPage 
               isDark={isDark} 
               onViewDetail={handleViewTaskDetail} 
               onNavigateToData={handleNavigateToDataAndUpload}
             />
           )}
           {currentView === 'score-task-detail' && activeTask && <ScoreTaskDetailPage isDark={isDark} task={activeTask} onBack={handleBackToTaskList} />}
           {currentView === 'results' && <ScoringResultsPage isDark={isDark} />}
           {currentView === 'banks' && <BankListPage isDark={isDark} />}
           {currentView === 'branches' && <BranchListPage isDark={isDark} />}
           {currentView === 'details' && (
             <DetailDataPage 
                isDark={isDark} 
                autoTriggerUpload={autoTriggerUpload}
                onAutoTriggerHandled={handleAutoTriggerHandled}
             />
           )}
           {currentView === 'criteria-types' && <IndicatorTypeListPage isDark={isDark} />}
           {currentView === 'criteria' && <IndicatorListPage isDark={isDark} />}
           {currentView === 'formulas' && <ScoringDefinitionPage isDark={isDark} />}
           {currentView === 'types' && <ScoreTypePage isDark={isDark} />}
           {currentView === 'groups' && <ScoreGroupPage isDark={isDark} />}
           {currentView === 'classification' && <ClassificationPage isDark={isDark} />}
           
           {/* Fallback for other routes */}
           {!KNOWN_VIEWS.includes(currentView) && (
             <div className="flex items-center justify-center h-full text-slate-400">
               <p>Chức năng đang phát triển: {headerInfo.title}</p>
             </div>
           )}
           
        </main>
      </div>

      <FloatingSupportButton isDark={isDark} />
    </div>
  );
}

export default App;
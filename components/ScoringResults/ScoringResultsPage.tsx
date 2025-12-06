

import React, { useState } from 'react';
import { ScoreTask } from '../../types';
import { TaskResultsTab } from './tabs/TaskResultsTab';
import { BranchResultsTab } from './tabs/BranchResultsTab';
import { IndicatorDetailTab } from './tabs/IndicatorDetailTab';
import { ListChecks, GitBranch, BarChartHorizontal } from 'lucide-react';

interface ScoringResultsPageProps {
  isDark: boolean;
}

type ActiveTab = 'tasks' | 'branches' | 'indicators';

// Define a type for the selected branch to pass to the IndicatorDetailTab
type SelectedBranch = {
    id_branch: string;
    name_branch: string;
    total_score: number;
    rank_description: string;
};

export const ScoringResultsPage: React.FC<ScoringResultsPageProps> = ({ isDark }) => {
  // --- STATE ---
  const [activeTab, setActiveTab] = useState<ActiveTab>('tasks');
  const [selectedTask, setSelectedTask] = useState<ScoreTask | null>(null);
  const [selectedBranch, setSelectedBranch] = useState<SelectedBranch | null>(null);

  // --- HANDLERS ---
  const handleTaskSelect = (task: ScoreTask) => {
    setSelectedTask(task);
    setSelectedBranch(null); // Reset branch selection when a new task is chosen
    setActiveTab('branches');
  };

  const handleBranchSelect = (branch: SelectedBranch) => {
    setSelectedBranch(branch);
    setActiveTab('indicators');
  };

  const handleTabClick = (tab: ActiveTab) => {
      if (tab === 'branches' && !selectedTask) return;
      if (tab === 'indicators' && !selectedBranch) return;
      setActiveTab(tab);
  }

  // --- RENDER ---
  const TabButton = ({ id, label, icon, disabled }: { id: ActiveTab; label: string; icon: React.ReactNode; disabled?: boolean }) => (
    <button
      onClick={() => handleTabClick(id)}
      disabled={disabled}
      className={`flex items-center gap-2 px-4 py-3 text-sm font-bold border-b-2 transition-all duration-200 disabled:cursor-not-allowed
        ${activeTab === id
          ? (isDark ? 'border-blue-500 text-blue-400' : 'border-[#0056FF] text-[#0056FF]')
          : `border-transparent ${disabled ? 'text-slate-400/50 dark:text-slate-600' : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'}`
        }
      `}
    >
      {icon} {label}
    </button>
  );

  return (
    <div className="p-6 md:p-8 flex flex-col h-full gap-6">
        <div className="mb-2">
            <h2 className={`text-2xl font-bold font-tech ${isDark ? 'text-white' : 'text-slate-800'}`}>Kết quả chấm điểm</h2>
            <p className={`text-sm mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Phân tích kết quả từ tổng quan nhiệm vụ đến chi tiết chỉ số.</p>
        </div>

        {/* TAB NAVIGATION */}
        <div className={`border-b ${isDark ? 'border-slate-800' : 'border-slate-200'}`}>
            <div className="flex items-center gap-4">
                <TabButton id="tasks" label="Kết quả nhiệm vụ" icon={<ListChecks size={16}/>} />
                <TabButton id="branches" label="Kết quả chi nhánh" icon={<GitBranch size={16}/>} disabled={!selectedTask} />
                <TabButton id="indicators" label="Chi tiết chỉ số" icon={<BarChartHorizontal size={16}/>} disabled={!selectedBranch} />
            </div>
        </div>
       
       {/* TAB CONTENT */}
       <div className="flex-1 overflow-hidden">
            {activeTab === 'tasks' && (
                <TaskResultsTab isDark={isDark} onTaskSelect={handleTaskSelect} />
            )}
            {activeTab === 'branches' && (
                <BranchResultsTab isDark={isDark} selectedTask={selectedTask} onBranchSelect={handleBranchSelect} />
            )}
            {activeTab === 'indicators' && (
                <IndicatorDetailTab isDark={isDark} selectedTask={selectedTask} selectedBranch={selectedBranch} />
            )}
       </div>
    </div>
  );
};
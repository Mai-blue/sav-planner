

import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  ClipboardList, 
  Settings, 
  Target, 
  Database, 
  ChevronDown, 
  ChevronRight,
  Menu,
  FileText,
  BarChart,
  PieChart,
  Users,
  Calculator,
  Award,
  Layers,
  Building2,
  GitBranch,
  FileDigit,
  ListChecks
} from 'lucide-react';

interface SidebarProps {
  isDark: boolean;
  isOpen: boolean;
  toggleSidebar: () => void;
  onNavigate: (viewId: string) => void;
}

type MenuItem = {
  id: string;
  label: string;
  icon?: React.ReactNode;
  children?: MenuItem[];
};

const MENU_ITEMS: MenuItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: <LayoutDashboard size={20} />,
  },
  {
    id: 'scoring-list',
    label: 'Chấm điểm',
    icon: <ClipboardList size={20} />,
    children: [
      { id: 'score-tasks', label: 'Danh sách nhiệm vụ', icon: <ListChecks size={16} /> },
      { id: 'results', label: 'Kết quả chấm điểm', icon: <BarChart size={16} /> },
    ]
  },
  {
    id: 'scoring-mgmt',
    label: 'Quản lý chấm điểm',
    icon: <Settings size={20} />,
    children: [
      { id: 'types', label: 'Quản lý loại chấm điểm', icon: <Layers size={16} /> },
      { id: 'groups', label: 'Quản lý nhóm chấm điểm', icon: <Users size={16} /> },
      { id: 'formulas', label: 'Quản lý công thức', icon: <Calculator size={16} /> },
      { id: 'classification', label: 'Phân loại kết quả', icon: <Award size={16} /> },
    ]
  },
  {
    id: 'criteria-mgmt',
    label: 'Quản lý chỉ tiêu',
    icon: <Target size={20} />,
    children: [
      { id: 'criteria-types', label: 'Quản lý loại chỉ tiêu', icon: <Layers size={16} /> },
      { id: 'criteria', label: 'Quản lý chỉ tiêu', icon: <PieChart size={16} /> },
    ]
  },
  {
    id: 'data-mgmt',
    label: 'Quản lý dữ liệu',
    icon: <Database size={20} />,
    children: [
      { id: 'banks', label: 'Danh sách ngân hàng', icon: <Building2 size={16} /> },
      { id: 'branches', label: 'Danh sách chi nhánh', icon: <GitBranch size={16} /> },
      { id: 'details', label: 'Dữ liệu chi tiết', icon: <FileDigit size={16} /> },
    ]
  },
];

export const Sidebar: React.FC<SidebarProps> = ({ isDark, isOpen, toggleSidebar, onNavigate }) => {
  const [expandedItems, setExpandedItems] = useState<string[]>(['scoring-list']);
  const [activeItem, setActiveItem] = useState('dashboard');

  const toggleExpand = (id: string) => {
    setExpandedItems(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleItemClick = (item: MenuItem) => {
    if (item.children) {
      toggleExpand(item.id);
    } else {
      setActiveItem(item.id);
      onNavigate(item.id);
    }
  };

  const handleSubItemClick = (childId: string) => {
      setActiveItem(childId);
      onNavigate(childId);
  }

  return (
    <div 
      className={`
        fixed left-0 top-0 bottom-0 z-50 flex flex-col transition-all duration-300 ease-in-out
        ${isOpen ? 'w-80' : 'w-20'}
        ${isDark 
          ? 'bg-gradient-to-b from-[#0B1E45] to-[#0056FF] border-r border-blue-900/50 text-white' 
          : 'bg-[#0056FF] text-white'
        }
      `}
    >
      {/* Header / Logo Area */}
      <div className={`h-16 flex items-center ${isOpen ? 'justify-between px-4' : 'justify-center'} shrink-0`}>
        {isOpen && (
          <div className="flex items-center gap-2 overflow-hidden whitespace-nowrap">
             {/* Small Logo */}
             <div className="w-8 h-8 rounded bg-white/20 flex items-center justify-center backdrop-blur-sm shrink-0">
                <div className={`w-3 h-3 rounded-full ${isDark ? 'bg-blue-400' : 'bg-white'}`}></div>
             </div>
             <span className="font-mono font-bold text-lg tracking-tight truncate">SAV.Planner</span>
          </div>
        )}
        <button 
          onClick={toggleSidebar}
          className="p-2 rounded-lg hover:bg-white/10 transition-colors shrink-0"
        >
          <Menu size={20} />
        </button>
      </div>

      {/* Scrollable Menu Area */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden py-4 custom-scrollbar">
        <ul className="flex flex-col gap-1 px-3">
          {MENU_ITEMS.map((item) => {
            const isActive = activeItem === item.id;
            const isExpanded = expandedItems.includes(item.id);
            const hasChildren = item.children && item.children.length > 0;

            return (
              <li key={item.id}>
                <div 
                  onClick={() => handleItemClick(item)}
                  className={`
                    flex items-start gap-3 px-3 py-3 rounded-lg cursor-pointer transition-all duration-200 group select-none
                    ${isActive && !hasChildren
                      ? isDark 
                        ? 'bg-blue-600 shadow-[0_0_15px_rgba(37,99,235,0.5)] text-white' 
                        : 'bg-[#2277FF] text-white shadow-md'
                      : 'hover:bg-white/10 text-white/90 hover:text-white'
                    }
                  `}
                >
                  <div className={`shrink-0 pt-0.5 transition-colors ${isActive ? 'text-white' : 'group-hover:text-[#2277FF]'}`}>
                     {/* Icon wrapper to ensure uniform width when collapsed */}
                     {item.icon}
                  </div>
                  
                  {isOpen && (
                    <>
                      <span className="text-sm font-medium flex-1 whitespace-normal leading-snug">{item.label}</span>
                      {hasChildren && (
                        <div className="opacity-70 pt-0.5">
                          {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                        </div>
                      )}
                    </>
                  )}
                </div>

                {/* Submenu */}
                {isOpen && hasChildren && (
                  <div 
                    className={`
                      overflow-hidden transition-all duration-300 ease-in-out
                      ${isExpanded ? 'max-h-[500px] opacity-100 mt-1' : 'max-h-0 opacity-0'}
                    `}
                  >
                    <ul className="flex flex-col gap-1 pl-4 border-l border-white/10 ml-5">
                      {item.children!.map((child) => (
                        <li key={child.id}>
                          <div 
                            onClick={() => handleSubItemClick(child.id)}
                            className={`
                              flex items-start gap-3 px-3 py-2.5 rounded-md cursor-pointer text-sm transition-colors select-none
                              ${activeItem === child.id
                                ? isDark 
                                  ? 'text-blue-300 bg-blue-900/30 font-semibold' 
                                  : 'text-white bg-white/20 font-semibold'
                                : `text-white/70 hover:text-white ${isDark ? 'hover:bg-blue-900/20' : 'hover:bg-white/10'}`
                              }
                            `}
                          >
                            <div className="shrink-0 pt-0.5">{child.icon}</div>
                            <span className="whitespace-normal leading-snug">{child.label}</span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      {/* Footer Area of Sidebar */}
      {isOpen && (
         <div className="p-4 text-xs text-white/40 text-center border-t border-white/10 shrink-0">
            v2.4.0 Gov-Build
         </div>
      )}
    </div>
  );
};
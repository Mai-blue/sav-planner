
import React, { InputHTMLAttributes } from 'react';

export interface InputFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  icon?: React.ReactNode;
  rightElement?: React.ReactNode;
}

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'outline' | 'ghost';
  isLoading?: boolean;
}

// --- TASK LIST MODULE (LEGACY) ---
export type TaskStatus = 'in_progress' | 'approved' | 'pending' | 'sta_006' | 'closed';

export interface Task {
  id: string;
  code: string; 
  unit: string; 
  date: string; 
  performer: string; 
  status: TaskStatus; 
  actionStatus?: 'approved' | 'pending'; 
}

// --- NEW SCORING TASK MODULE (FULL FLOW) ---
// Updated to include Vietnamese codes from DB
export type ScoreTaskStatus = 'MOI' | 'DA_TINH' | 'DA_TRINH' | 'DA_DUYET' | 'DRAFT' | 'UPLOADED' | 'CALCULATED' | 'SUBMITTED' | 'APPROVED';

export interface ScoreTask {
  id: string;
  code: string; 
  score_type_id: string;
  score_type_name: string;
  year: number;
  period: string; 
  status: ScoreTaskStatus;
  created_at: string;
  created_by: string;
  branch_count: number; 
}

// --- SCORING RESULTS (REAL DB TABLES) ---

// 1. task_branch_score
export interface TaskBranchScore {
  id: string; // uuid
  task_id: string;
  branch_id: string;
  total_score: number;
  rating_code: string; // A, B, C...
  created_at?: string;
  
  // Join relation
  branch?: {
    name_branch: string;
  };
}

// 2. task_branch_indicator_score
export interface TaskBranchIndicatorScore {
  id: string; // uuid
  task_id: string;
  branch_id: string;
  indicator_id: string;
  raw_value: string | number; 
  calculated_score: number;   
  weight: number;             
  final_score: number;        
  note?: string;
  
  // Join relation
  indicator?: {
    code_indicator: string;
    name_indicator: string;
  };
}

export interface ScoreTaskResult {
  branch_id: string;
  branch_name: string;
  total_score: number;
  rank: string;
  groups: {
      id: string;
      name: string;
      score: number;
      max_score: number;
  }[];
}

export interface ScoringTask {
  id: string;
  code: string;
  scoringType: string; 
  unit: string;
  scoringDate: string;
  createdBy: string;
  status: string; // Changed to required string for badge logic
}

// --- DATA MANAGEMENT MODULE ---
export interface Bank {
  id_bank?: string; 
  name_bank: string;
  address_bank: string;
  chairman: string;
  phone_bank: string;
  short_name_bank: string;
}

export interface Branch {
  id_branch?: string; 
  name_branch: string;
  id_bank: string; 
  address_branch: string;
  manager: string;
  phone_branch: string;
  
  bank?: {
    name_bank: string;
  };
}

// --- CRITERIA MANAGEMENT MODULE ---
export interface IndicatorGroup {
  id_group_indicator?: string; 
  code_group_indicator: string; 
  name_code_group_group_indicator: string; 
  indicator?: { count: number }[];
}

export interface Indicator {
  id_indicator?: string; 
  name_indicator: string;
  code_indicator: string; 
  describe: string; 
  id_group_indicator: string; 
  type_indicator: string;
  status_indicator?: string; 
  aggregation_time?: string; 
  order_num?: number; 
  data_expression?: string; 
  
  group_indicator?: {
    name_code_group_group_indicator: string;
  };
}

// Updated IndicatorAnswer Interface
export interface IndicatorAnswer {
  id_indicator_answer?: string; 
  indicator_id?: string; // Foreign Key to Indicator
  answer_text: string; 
  // Nullable numbers for flexible input
  display_order: number | null; 
  score: number | null; 
  max_value: number | null; 
  min_value: number | null; 
  condition_expr?: string; 
}

// --- SCORING MANAGEMENT (FORMULAS) ---

export interface ScoreType {
  id?: string; 
  code_type: string;
  name_type: string;
  description?: string;
  is_active?: boolean;
}

export interface ScoreGroup {
  id?: string; 
  score_type_id: string; 
  code_group: string;
  name_group: string;
  weight: number;
  display_order: number;
  description?: string;
  
  score_type?: {
      name_type: string;
  };
  
  // Relation for counting
  score_group_indicator?: { count: number }[];
}

export interface ScoreGroupIndicator {
  id?: string; 
  score_group_id: string; 
  indicator_id: string; 
  weight: number;
  display_order: number;
  sign: 1 | -1; 
  description?: string;
}

export interface IndicatorMapping extends Indicator {
  is_mapped: boolean;
  mapping_id?: string;
  mapped_weight?: number;
  mapped_order?: number;
  mapped_sign?: 1 | -1;
}

// --- CLASSIFICATION MODULE ---
export interface ScoreRating {
  id?: string; // UUID primary key
  score_type_id: string;
  code: string; 
  name: string;
  lower_bound: number;
  upper_bound: number;
  description?: string;
  sort_order: number;
  
  // Optional join
  score_type?: {
    name_type: string;
    code_type: string;
  };
}

// --- DATA DETAILS ---
export interface ScoreRaw {
  id?: string;
  year: number;
  period: string;
  id_branch: string;
  id_indicator: string;
  raw_value: number;
  source: string;
  uploaded_at: string;
}

export type StageType = 'backlog' | 'todo' | 'in_progress' | 'review' | 'done';

export type PriorityType = 'low' | 'medium' | 'high';

export interface Assignee {
  name: string;
  avatarUrl: string;
}

export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  stage: StageType;
  priority: PriorityType;
  subtasks: SubTask[];
  tags: string[];
  dueDate: string;
  assignee: Assignee;
  colorTheme?: 'indigo' | 'rose' | 'amber' | 'emerald' | 'sky' | 'neutral';
  createdAt: string;
}

export interface Stage {
  id: StageType;
  title: string;
  description: string;
  color: string; // Tailwind hex or class name
  borderColor: string;
  bgColor: string;
}

export interface ProjectInfo {
  name: string;
  description: string;
}

export interface AIAnalysisResult {
  analysis: string;
  timestamp: string;
}

export type CategoryType = 'none' | 'focus' | 'care' | 'leisure' | 'family' | 'waste' | 'urgent' | 'prayer';

export interface Subtask {
  id: string;
  text: string;
  completed: boolean;
  category?: CategoryType;
  startTime?: string; // HH:MM
  endTime?: string;   // HH:MM
  duration?: number;  // in minutes
  reminder?: boolean;
}

export interface WastedLog {
  id: string;
  reason: string;
  timeLost: string;
  loggedAt: string;
}

export interface ScreenTimeLog {
  id: string;
  appName: string;
  duration: string;
  loggedAt: string;
}

export interface Task {
  text: string;
  category: CategoryType;
  completed: boolean;
  subtasks: Subtask[];
  reminder?: boolean;
  energy?: 'low' | 'neutral' | 'high';
}

export interface DayTemplate {
  id: string;
  name: string;
  tasks: Record<number, Task>;
}

export type TrackData = Record<string, Record<number, Task>>;

export interface Course {
  id: string;
  name: string;
  targetGrade: string;
  currentScore: number;
}

export interface NeuralLog {
  id: string;
  message: string;
  type: 'warning' | 'reward' | 'info';
  timestamp: string;
  read: boolean;
}

export interface ProtocolSettings {
  wastedTimeThreshold: number;
  focusToRewardRatioFocus: number;
  focusToRewardRatioReward: number;
}

export interface DailyTheme {
  theme: CategoryType;
  text: string;
}

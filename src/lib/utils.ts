import { CategoryType, Task } from '../types';

export function formatHour(hour: number) {
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour % 12 || 12;
  return { time: `${displayHour}:00`, ampm };
}

export function getDayString(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createEmptyDay(defaultCategory: CategoryType = 'none'): Record<number, Task> {
  const day: Record<number, Task> = {};
  for (let i = 0; i < 24; i++) {
    day[i] = { text: '', category: defaultCategory, completed: false, subtasks: [] };
  }
  return day;
}

export function parseWastedDuration(str: string): number {
  if (!str) return 0;
  const minsMatch = str.match(/(\d+)\s*m/);
  const hoursMatch = str.match(/(\d+)\s*h/);
  let total = 0;
  if (hoursMatch) total += parseInt(hoursMatch[1]) * 60;
  if (minsMatch) total += parseInt(minsMatch[1]);
  if (!hoursMatch && !minsMatch) {
    const plainNum = parseInt(str);
    if (!isNaN(plainNum)) total = plainNum;
  }
  return total;
}

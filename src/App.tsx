import React, { useEffect, useState, useRef, useMemo } from 'react';
import { useLocalStorage } from './hooks/useLocalStorage';
import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle, Sparkles, X } from 'lucide-react';

import { 
  CategoryType, Task, TrackData, WastedLog, ScreenTimeLog, 
  DayTemplate, Course, NeuralLog, ProtocolSettings, DailyTheme, Subtask 
} from './types';
import { CATEGORIES } from './constants';
import { formatHour, getDayString, createEmptyDay, parseWastedDuration } from './lib/utils';

// Components
import { Header } from './components/Header';
import { StatsDashboard } from './components/StatsDashboard';
import { CategoryStatsChart } from './components/CategoryStatsChart';
import { HourGrid } from './components/HourGrid';
import { HourDetailPanel } from './components/HourDetailPanel';
import { MinimalViewContent } from './components/MinimalViewContent';

// Modals
import { WastedLogModal, TemplateModal } from './components/modals/LogsAndTemplates';
import { NeuralLogModal, ProtocolSettingsModal } from './components/modals/ProtocolAndNeural';
import { EditSubtaskModal } from './components/modals/EditSubtaskModal';
import { ScreenTimeModal } from './components/modals/ScreenTimeModal';
import { DailyMandateModal } from './components/modals/DailyMandateModal';
import { ComparisonModal } from './components/modals/ComparisonModal';

const App = () => {
  const [data, setData] = useLocalStorage<TrackData>('neural-track-data-v2', {});
  const [dailyThemes, setDailyThemes] = useLocalStorage<Record<string, DailyTheme>>('neural-daily-themes-v1', {});
  const [isMandateModalOpen, setIsMandateModalOpen] = useState(false);
  const [wastedData, setWastedData] = useLocalStorage<Record<string, WastedLog[]>>('waste-logs-v1', {});
  const [screenTimeData, setScreenTimeData] = useLocalStorage<Record<string, ScreenTimeLog[]>>('screen-time-logs-v1', {});
  const [masterTasks, setMasterTasks] = useLocalStorage<{id: string, text: string, completed: boolean, category?: CategoryType}[]>('neural-master-tasks-v2', []);
  const [templates, setTemplates] = useLocalStorage<DayTemplate[]>('neural-day-templates-v1', []);
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
  const [currentDateObj, setCurrentDateObj] = useState(new Date());
  const [actualHour, setActualHour] = useState<number>(new Date().getHours());
  const [selectedHour, setSelectedHour] = useState<number>(new Date().getHours());

  const [isWastedLogOpen, setIsWastedLogOpen] = useState(false);
  const [isScreenTimeOpen, setIsScreenTimeOpen] = useState(false);
  const [isCompareViewOpen, setIsCompareViewOpen] = useState(false);
  const [compareDate1, setCompareDate1] = useState(getDayString(new Date()));
  const [compareDate2, setCompareDate2] = useState(getDayString(new Date(Date.now() - 86400000)));
  
  const [editingSubtask, setEditingSubtask] = useState<{ hour: number; subtaskId: string } | null>(null);
  const [activeAsideTab, setActiveAsideTab] = useState<'hour' | 'master' | 'yield' | 'settings'>('hour');
  const [isProtocolSettingsOpen, setIsProtocolSettingsOpen] = useState(false);
  const [academicCourses, setAcademicCourses] = useLocalStorage<Course[]>('academic-courses-v1', [
    { id: '1', name: 'Neural Dynamics', targetGrade: 'A+', currentScore: 88 },
    { id: '2', name: 'Temporal Ethics', targetGrade: 'A', currentScore: 82 }
  ]);
  const notifiedSet = useRef(new Set<string>());
  const [isNeuralLogOpen, setIsNeuralLogOpen] = useState(false);
  const [viewDensity, setViewDensity] = useLocalStorage<'complex' | 'minimal'>('neural-view-density-v1', 'complex');
  const [neuralLogs, setNeuralLogs] = useLocalStorage<NeuralLog[]>('neural-logs-v1', []);
  const [alertDismissedForDebt, setAlertDismissedForDebt] = useState<number | null>(null);

  const [protocolSettings, setProtocolSettings] = useLocalStorage<ProtocolSettings>('neural-protocol-settings-v1', {
    wastedTimeThreshold: 60,
    focusToRewardRatioFocus: 60,
    focusToRewardRatioReward: 15
  });

  const dateStr = getDayString(currentDateObj);
  const todayStr = getDayString(new Date());

  const isToday = dateStr === todayStr;

  const dayTasks = data[dateStr] || createEmptyDay(dailyThemes[dateStr]?.theme || 'none');
  const dayWastedLogs = wastedData[dateStr] || [];
  const dayScreenTimeLogs = screenTimeData[dateStr] || [];

  useEffect(() => {
    const interval = setInterval(() => {
      const currentDate = new Date();
      setActualHour(currentDate.getHours());
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  // Notifications Effect
  useEffect(() => {
    const interval = setInterval(() => {
      if (Notification.permission !== 'granted') return;
      
      const now = new Date();
      const h = now.getHours();
      const m = now.getMinutes();
      const dStr = getDayString(now);

      const todayData = data[dStr];
      if (!todayData) return;

      const task = todayData[h];
      if (!task) return;

      const tKey = `${dStr}-${h}-task-${m}`;
      if (m === 0 && task.reminder && task.text && !notifiedSet.current.has(tKey)) {
        new Notification("Hour Started", { body: task.text });
        notifiedSet.current.add(tKey);
      }

      if (task.subtasks) {
        task.subtasks.forEach(st => {
          if (st.reminder && st.startTime) {
            const stMin = parseInt(st.startTime.split(':')[1] || '0');
            const key = `${dStr}-${h}-${m}-${st.id}`;
            if (m === stMin && !notifiedSet.current.has(key)) {
              new Notification("Subroutine", { body: st.text });
              notifiedSet.current.add(key);
            }
          }
        });
      }
    }, 10000); 

    return () => clearInterval(interval);
  }, [data]);

  // Unified Temporal Balance Engine
  const stats = useMemo(() => {
    let focusMinutes = 0;
    let wastedMinutes = 0;
    let leisureMinutes = 0;

    Object.entries(dayTasks).forEach(([_, t]) => {
      const tsk = t as Task;
      if (tsk.subtasks && tsk.subtasks.length > 0) {
        focusMinutes += tsk.subtasks.filter(s => s.completed && (s.category === 'focus' || (!s.category && tsk.category === 'focus'))).reduce((sum, s) => sum + (s.duration || 0), 0);
        wastedMinutes += tsk.subtasks.filter(s => s.completed && (s.category === 'waste' || (!s.category && tsk.category === 'waste'))).reduce((sum, s) => sum + (s.duration || 0), 0);
        leisureMinutes += tsk.subtasks.filter(s => s.completed && (s.category === 'leisure' || (!s.category && tsk.category === 'leisure'))).reduce((sum, s) => sum + (s.duration || 0), 0);
      } else if (tsk.completed) {
        if (tsk.category === 'focus') focusMinutes += 60;
        if (tsk.category === 'waste') wastedMinutes += 60;
        if (tsk.category === 'leisure') leisureMinutes += 60;
      }
    });

    dayWastedLogs.forEach(log => {
      wastedMinutes += parseWastedDuration(log.timeLost);
    });

    const earnedLeisure = Math.floor(focusMinutes / (protocolSettings.focusToRewardRatioFocus || 60)) * (protocolSettings.focusToRewardRatioReward || 15);
    
    let maxFocusStreak = 0;
    let currentFocusStreak = 0;
    
    for (let h = 0; h < 24; h++) {
        const hourTask = dayTasks[h];
        const hasWasteInHour = dayWastedLogs.some(log => {
            const hMatch = log.loggedAt?.match(/^(\d+):/);
            return hMatch && parseInt(hMatch[1], 10) === h;
        });

        let hourFocusMins = 0;
        if (hourTask.subtasks && hourTask.subtasks.length > 0) {
            hourFocusMins = hourTask.subtasks.filter(s => s.completed && (s.category === 'focus' || (!s.category && hourTask.category === 'focus'))).reduce((sum, s) => sum + (s.duration || 0), 0);
        } else if (hourTask.completed && hourTask.category === 'focus') {
            hourFocusMins = 60;
        }

        if (hourFocusMins > 0 && !hasWasteInHour) {
            currentFocusStreak += hourFocusMins;
            maxFocusStreak = Math.max(maxFocusStreak, currentFocusStreak);
        } else {
            currentFocusStreak = 0;
        }
    }

    const isDebtCleared = maxFocusStreak >= 120;
    const temporalDebt = Math.max(0, wastedMinutes - protocolSettings.wastedTimeThreshold);
    const activeDebt = isDebtCleared ? 0 : temporalDebt;
    const availableCredit = earnedLeisure - leisureMinutes - (isDebtCleared ? 0 : temporalDebt);

    return {
      focusMinutes, wastedMinutes, leisureMinutes, earnedLeisure, 
      maxFocusStreak, isDebtCleared, temporalDebt, activeDebt, availableCredit
    };
  }, [dayTasks, dayWastedLogs, protocolSettings]);

  // System Logs Effect
  useEffect(() => {
    if (!isToday) return;
    
    const { temporalDebt, isDebtCleared, wastedMinutes } = stats;

    setNeuralLogs(prev => {
      let newLogs = [...prev];
      let hasChanges = false;
      
      if (temporalDebt > 0 && !isDebtCleared) {
        if (!newLogs.some(l => l.id.startsWith(`warning-${todayStr}`))) {
          newLogs.push({
            id: `warning-${todayStr}-${Math.floor(wastedMinutes / 10)}`,
            type: 'warning',
            message: `BALANCE WARNING: System Red alert triggered. You are ${temporalDebt}m over limit. Redemption Protocol required (2hr Focus).`,
            timestamp: new Date().toISOString(),
            read: false
          });
          hasChanges = true;
        }
      }
      
      if (isDebtCleared) {
        if (!newLogs.some(l => l.id === `redemption-${todayStr}`)) {
          newLogs.push({
            id: `redemption-${todayStr}`,
            type: 'reward',
            message: 'REDEMPTION ARCHIVED: 120min consecutive focus achieved. Temporal debt zeroed.',
            timestamp: new Date().toISOString(),
            read: false
          });
          hasChanges = true;
        }
      }

      return hasChanges ? newLogs : prev;
    });
  }, [stats.activeDebt, stats.isDebtCleared, isToday, todayStr]);

  const toggleReminder = async (subtaskId?: string) => {
    if (Notification.permission === 'default') {
      const perm = await Notification.requestPermission();
      if (perm !== 'granted') return;
    }
    if (Notification.permission !== 'granted') return;

    if (subtaskId) {
      setData((prev) => {
        const newData = { ...prev };
        const task = newData[dateStr][selectedHour];
        const subtasks = [...(task.subtasks || [])];
        const idx = subtasks.findIndex((s) => s.id === subtaskId);
        if (idx !== -1) subtasks[idx] = { ...subtasks[idx], reminder: !subtasks[idx].reminder };
        newData[dateStr][selectedHour] = { ...task, subtasks };
        return newData;
      });
    } else {
      updateTask(selectedHour, 'reminder', !selectedTask.reminder);
    }
  };

  const updateTask = (hour: number, field: keyof Task, value: any) => {
    setData((prev) => {
      const newData = { ...prev };
      if (!newData[dateStr]) newData[dateStr] = createEmptyDay();
      newData[dateStr] = {
        ...newData[dateStr],
        [hour]: { ...newData[dateStr][hour], [field]: value }
      };
      return newData;
    });
  };

  const addSubtask = (hour: number, text: string, startMin: string = '0', endMin: string = '60', category: CategoryType = 'none') => {
    if (!text.trim()) return;
    setData((prev) => {
      const newData = { ...prev };
      if (!newData[dateStr]) newData[dateStr] = createEmptyDay();
      const task = newData[dateStr][hour];
      
      const sMin = parseInt(startMin) || 0;
      const eMin = parseInt(endMin) || 60;
      const duration = Math.abs(eMin - sMin);
      
      const hStr = hour % 12 || 12;
      const nextHStr = (hour + 1) % 12 || 12;
      
      const displayStart = `${hStr}:${sMin.toString().padStart(2, '0')}`;
      const displayEnd = eMin === 60 ? `${nextHStr}:00` : `${hStr}:${eMin.toString().padStart(2, '0')}`;

      newData[dateStr][hour] = {
        ...task,
        subtasks: [...(task.subtasks || []), { 
          id: Math.random().toString(36).substring(7), 
          text, completed: false, category,
          startTime: displayStart, endTime: displayEnd, duration 
        }]
      };
      return newData;
    });
  };

  const addWastedLog = (reason: string, timeLost: string) => {
    if (!reason.trim()) return;
    setWastedData(prev => ({
      ...prev,
      [dateStr]: [...(prev[dateStr] || []), {
        id: Math.random().toString(36).substring(7),
        reason, timeLost,
        loggedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]
    }));
  };

  const deleteWastedLog = (id: string) => {
    setWastedData(prev => ({
      ...prev,
      [dateStr]: (prev[dateStr] || []).filter(log => log.id !== id)
    }));
  };

  const addScreenTimeLog = (appName: string, duration: string) => {
    if (!appName.trim()) return;
    setScreenTimeData(prev => ({
      ...prev,
      [dateStr]: [...(prev[dateStr] || []), {
        id: Math.random().toString(36).substring(7),
        appName, duration,
        loggedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]
    }));
  };

  const deleteScreenTimeLog = (id: string) => {
    setScreenTimeData(prev => ({
      ...prev,
      [dateStr]: (prev[dateStr] || []).filter(log => log.id !== id)
    }));
  };

  const addMasterTask = (text: string, category: CategoryType = 'none') => {
    if (!text.trim()) return;
    setMasterTasks(prev => [...prev, { id: Math.random().toString(36).substring(7), text, completed: false, category }]);
  };

  const toggleMasterTask = (id: string) => {
    setMasterTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteMasterTask = (id: string) => {
    setMasterTasks(prev => prev.filter(t => t.id !== id));
  };

  const toggleSubtask = (hour: number, subtaskId: string) => {
    setData((prev) => {
      const newData = { ...prev };
      if (!newData[dateStr]) return prev;
      const task = newData[dateStr][hour];
      newData[dateStr][hour] = {
        ...task,
        subtasks: (task.subtasks || []).map(st => st.id === subtaskId ? { ...st, completed: !st.completed } : st)
      };
      return newData;
    });
  };

  const deleteSubtask = (hour: number, subtaskId: string) => {
    setData((prev) => {
      const newData = { ...prev };
      if (!newData[dateStr]) return prev;
      const task = newData[dateStr][hour];
      newData[dateStr][hour] = {
        ...task,
        subtasks: (task.subtasks || []).filter(st => st.id !== subtaskId)
      };
      return newData;
    });
  };

  const saveDayAsTemplate = (name: string) => {
    if (!name.trim()) return;
    const tasksToSave = JSON.parse(JSON.stringify(dayTasks));
    Object.keys(tasksToSave).forEach((key) => {
      const k = parseInt(key);
      tasksToSave[k].completed = false;
      if (tasksToSave[k].subtasks) tasksToSave[k].subtasks.forEach((st: any) => { st.completed = false; });
    });
    setTemplates(prev => [...prev, { id: Math.random().toString(36).substring(7), name, tasks: tasksToSave }]);
  };

  const applyTemplate = (template: DayTemplate) => {
    const tasksToApply = JSON.parse(JSON.stringify(template.tasks));
    Object.keys(tasksToApply).forEach((key) => {
      const k = parseInt(key);
      tasksToApply[k].completed = false;
      if (tasksToApply[k].subtasks) tasksToApply[k].subtasks.forEach((st: any) => { st.completed = false; });
    });
    setData(prev => ({ ...prev, [dateStr]: tasksToApply }));
    setIsTemplateModalOpen(false);
  };

  const deleteTemplate = (id: string) => {
    setTemplates(prev => prev.filter(t => t.id !== id));
  };

  const updateSubtaskDetails = (hour: number, subtaskId: string, updates: Partial<Subtask>) => {
    setData((prev) => {
      const newData = { ...prev };
      const task = newData[dateStr][hour];
      const subtasks = [...(task.subtasks || [])];
      const idx = subtasks.findIndex((s) => s.id === subtaskId);
      if (idx === -1) return prev;

      const st = subtasks[idx];
      const updatedSt = { ...st, ...updates };

      if ((updates.startTime || updates.endTime) && !Object.prototype.hasOwnProperty.call(updates, 'duration')) {
         const hMatch = updatedSt.startTime?.split(':')[0];
         const sMin = parseInt(updatedSt.startTime?.split(':')[1] || '0');
         let eMin = parseInt(updatedSt.endTime?.split(':')[1] || '0');
         const eHMatch = updatedSt.endTime?.split(':')[0];
         if (eMin === 0 && eHMatch !== hMatch) eMin = 60;
         updatedSt.duration = Math.abs(eMin - sMin);
      }

      subtasks[idx] = updatedSt;
      newData[dateStr][hour] = { ...task, subtasks };
      return newData;
    });
  };

  const reorderSubtasks = (hour: number, subtasks: Subtask[]) => {
    setData((prev) => {
      const newData = { ...prev };
      if (!newData[dateStr]) return prev;
      newData[dateStr][hour] = {
        ...newData[dateStr][hour],
        subtasks
      };
      return newData;
    });
  };

  const handleClearDay = () => {
    if (window.confirm("Purge all data for this day?")) {
      setData((prev) => {
        const newData = { ...prev };
        newData[dateStr] = createEmptyDay();
        return newData;
      });
    }
  };

  const shiftDay = (days: number) => {
    const nd = new Date(currentDateObj);
    nd.setDate(nd.getDate() + days);
    setCurrentDateObj(nd);
    if (getDayString(nd) === todayStr) setSelectedHour(new Date().getHours());
  };

  const jumpToToday = () => {
    setCurrentDateObj(new Date());
    setSelectedHour(new Date().getHours());
  };

  const saveDailyMandate = (text: string, theme: CategoryType) => {
    setDailyThemes(prev => ({ ...prev, [dateStr]: { text, theme } }));
    setData(prev => {
      const newData = { ...prev };
      if (!newData[dateStr]) newData[dateStr] = createEmptyDay(theme);
      else {
        const day = { ...newData[dateStr] };
        for (let i = 0; i < 24; i++) {
          if (day[i].text === '' && (!day[i].subtasks || day[i].subtasks.length === 0)) day[i] = { ...day[i], category: theme };
        }
        newData[dateStr] = day;
      }
      return newData;
    });
    setIsMandateModalOpen(false);
  };

  const calculateCategoryStats = (targetDateStr: string = dateStr) => {
    const targetDayTasks = data[targetDateStr] || createEmptyDay();
    const targetDayWastedLogs = wastedData[targetDateStr] || [];

    const stats = CATEGORIES.filter(c => c.id !== 'none').map(cat => {
      let totalMinutes = 0;
      Object.entries(targetDayTasks).forEach(([_, task]) => {
        const t = task as Task;
        if (t.subtasks && t.subtasks.length > 0) {
          totalMinutes += t.subtasks.filter(s => s.completed && (s.category === cat.id || (!s.category && t.category === cat.id))).reduce((sum, s) => sum + (s.duration || 0), 0);
        } else if (t.completed && t.category === cat.id) totalMinutes += 60;
      });
      if (cat.id === 'waste') targetDayWastedLogs.forEach(log => { totalMinutes += parseWastedDuration(log.timeLost); });
      return { ...cat, minutes: totalMinutes, hoursDisplay: (totalMinutes / 60).toFixed(1) };
    });
    return stats.sort((a, b) => b.minutes - a.minutes);
  };

  const categoryStats = useMemo(() => calculateCategoryStats(), [data, wastedData, dateStr]);
  const selectedTask = dayTasks[selectedHour] || { text: '', category: 'none', completed: false, subtasks: [] };

  const isWastedAlertGlobal = isToday && stats.activeDebt > 0 && alertDismissedForDebt !== stats.activeDebt;
  const isRestoredGlobal = isToday && stats.temporalDebt > 0 && stats.isDebtCleared;

  return (
    <div className={`min-h-screen bg-transparent pb-12 text-slate-300 font-sans relative overflow-hidden selection:bg-[#cfb991]/30 ${isWastedAlertGlobal ? 'border-4 border-[#8B0000] shadow-[inset_0_0_100px_rgba(139,0,0,0.4)]' : isRestoredGlobal ? 'border-4 border-[#cfb991] shadow-[inset_0_0_100px_rgba(207,185,145,0.2)]' : ''}`}>
      <div className="grain-overlay" />
      
      {/* Alert Overlays */}
      <AnimatePresence>
        {isWastedAlertGlobal && (
          <motion.div initial={{ opacity: 0, y: -50 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -50 }} className="fixed top-0 inset-x-0 bg-[#8B0000] shadow-[inset_0_0_20px_rgba(255,255,255,0.15),0_10px_40px_rgba(0,0,0,0.5)] border-b border-white/10 flex items-center justify-center h-12 z-[200] px-6">
            <div className="flex items-center gap-4 text-white font-black uppercase text-xs tracking-[0.25em]">
              <AlertTriangle className="w-4 h-4 text-white/50" />
              <span>PROTOCOL VIOLATED: <span className="font-mono text-white text-base mx-2">-{stats.activeDebt}m</span> DEBT RECOVERY ACTIVE</span>
              <AlertTriangle className="w-4 h-4 text-white/50" />
            </div>
            <button onClick={() => setAlertDismissedForDebt(stats.activeDebt)} className="absolute right-6 p-1.5 hover:bg-white/10 rounded-full transition-all text-white/60 hover:text-white"><X className="w-4 h-4" /></button>
          </motion.div>
        )}
        {isRestoredGlobal && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: '46px' }} exit={{ opacity: 0, height: 0 }} className="w-full pointer-events-none bg-[#cfb991] shadow-[0_4px_30px_rgba(207,185,145,0.8)] border-b border-black flex items-center justify-center overflow-hidden relative z-[100]">
            <div className="flex items-center gap-3 text-black font-black uppercase text-xs tracking-[0.2em] animate-pulse">
              <Sparkles className="w-4 h-4" /><span>PROTOCOL RESTORED. SYSTEM CLEARED.</span><Sparkles className="w-4 h-4" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Header 
        isWastedAlertGlobal={isWastedAlertGlobal} isRestoredGlobal={isRestoredGlobal} activeDebtToday={stats.activeDebt}
        setAlertDismissedForDebt={setAlertDismissedForDebt} alertDismissedForDebt={alertDismissedForDebt}
        currentDateObj={currentDateObj} dateStr={dateStr} shiftDay={shiftDay} jumpToToday={jumpToToday} isToday={isToday}
        dailyThemes={dailyThemes} setIsMandateModalOpen={setIsMandateModalOpen} viewDensity={viewDensity} setViewDensity={setViewDensity}
        setIsWastedLogOpen={setIsWastedLogOpen} setIsScreenTimeOpen={setIsScreenTimeOpen} setIsCompareViewOpen={setIsCompareViewOpen}
        setIsNeuralLogOpen={setIsNeuralLogOpen} neuralLogs={neuralLogs} setNeuralLogs={setNeuralLogs}
        setIsTemplateModalOpen={setIsTemplateModalOpen} setIsProtocolSettingsOpen={setIsProtocolSettingsOpen}
      />

      <main className={`w-full max-w-[1600px] mx-auto px-4 sm:px-6 py-6 md:py-12 flex flex-col gap-8 md:gap-12 relative z-10 transition-all duration-700 ${viewDensity === 'minimal' ? 'items-center min-h-[70vh] justify-center text-center' : ''}`}>
        {viewDensity === 'minimal' ? (
          <MinimalViewContent 
            currentDateObj={currentDateObj} dateStr={dateStr} dailyThemes={dailyThemes} stats={stats} 
            dayTasks={dayTasks} actualHour={actualHour} isToday={isToday} setSelectedHour={setSelectedHour} 
            setViewDensity={setViewDensity} setActiveAsideTab={setActiveAsideTab}
          />
        ) : (
          <>
            <StatsDashboard stats={stats} protocolSettings={protocolSettings} setIsNeuralLogOpen={setIsNeuralLogOpen} />
            <div className="flex flex-col lg:flex-row gap-8 md:gap-12 relative">
              <HourGrid 
                dayTasks={dayTasks} isToday={isToday} actualHour={actualHour} selectedHour={selectedHour} 
                setSelectedHour={setSelectedHour} dateStr={dateStr} dailyThemes={dailyThemes} shiftDay={shiftDay}
              />
              <HourDetailPanel 
                selectedHour={selectedHour} selectedTask={selectedTask} isToday={isToday}
                activeAsideTab={activeAsideTab} setActiveAsideTab={setActiveAsideTab} updateTask={updateTask}
                addSubtask={addSubtask} toggleSubtask={toggleSubtask} deleteSubtask={deleteSubtask}
                reorderSubtasks={reorderSubtasks}
                toggleReminder={toggleReminder} handleClearDay={handleClearDay} masterTasks={masterTasks}
                addMasterTask={addMasterTask} toggleMasterTask={toggleMasterTask} deleteMasterTask={deleteMasterTask}
                academicCourses={academicCourses} setAcademicCourses={setAcademicCourses}
                setEditingSubtask={setEditingSubtask} viewDensity={viewDensity}
              />
            </div>
            <div className="mt-12 group">
              <h3 className="text-sm font-serif italic text-white/40 mb-6 group-hover:text-[#cfb991] transition-colors">Cumulative Temporal Yield</h3>
              <CategoryStatsChart stats={categoryStats} />
            </div>
          </>
        )}
      </main>

      {/* Modals */}
      <WastedLogModal isOpen={isWastedLogOpen} onClose={() => setIsWastedLogOpen(false)} dayWastedLogs={dayWastedLogs} deleteWastedLog={deleteWastedLog} addWastedLog={addWastedLog} />
      <ScreenTimeModal isOpen={isScreenTimeOpen} onClose={() => setIsScreenTimeOpen(false)} dayScreenTimeLogs={dayScreenTimeLogs} deleteScreenTimeLog={deleteScreenTimeLog} addScreenTimeLog={addScreenTimeLog} />
      <TemplateModal isOpen={isTemplateModalOpen} onClose={() => setIsTemplateModalOpen(false)} templates={templates} saveDayAsTemplate={saveDayAsTemplate} applyTemplate={applyTemplate} deleteTemplate={deleteTemplate} />
      <NeuralLogModal isOpen={isNeuralLogOpen} onClose={() => setIsNeuralLogOpen(false)} neuralLogs={neuralLogs} />
      <ProtocolSettingsModal isOpen={isProtocolSettingsOpen} onClose={() => setIsProtocolSettingsOpen(false)} protocolSettings={protocolSettings} setProtocolSettings={setProtocolSettings} />
      <EditSubtaskModal editingSubtask={editingSubtask} onClose={() => setEditingSubtask(null)} subtasks={selectedTask.subtasks || []} updateSubtaskDetails={updateSubtaskDetails} />
      <DailyMandateModal isOpen={isMandateModalOpen} onClose={() => setIsMandateModalOpen(false)} dateStr={dateStr} dailyThemes={dailyThemes} saveDailyMandate={saveDailyMandate} />
      <ComparisonModal isOpen={isCompareViewOpen} onClose={() => setIsCompareViewOpen(false)} compareDate1={compareDate1} setCompareDate1={setCompareDate1} compareDate2={compareDate2} setCompareDate2={setCompareDate2} calculateCategoryStats={calculateCategoryStats} screenTimeData={screenTimeData} />
    </div>
  );
};

export default App;

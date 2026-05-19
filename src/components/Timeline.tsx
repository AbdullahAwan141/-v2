import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { LayoutList } from 'lucide-react';
import { Subtask, Task } from '../types';
import { CATEGORIES } from '../constants';

interface TimelineProps {
  subtasks: Subtask[];
  completedSubtasks: number;
  selectedHour: number;
  isToday: boolean;
  setEditingSubtask: (val: { hour: number; subtaskId: string } | null) => void;
  selectedTask: Task;
}

export const Timeline = ({ subtasks, completedSubtasks, selectedHour, isToday, setEditingSubtask, selectedTask }: TimelineProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  if (subtasks.length === 0) return null;
  const completionPercentage = (completedSubtasks / subtasks.length) * 100;

  // Calculate current time marker if it's the selected hour today
  const isCurrentHourSelected = now.getHours() === selectedHour && isToday;
  const currentMinPerc = (now.getMinutes() / 60) * 100;

  return (
    <div className="mb-8">
      <div className="flex justify-between items-center mb-3">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold text-[#EEDC9A]/40 font-serif italic tracking-[0.1em]">Circadian Rhythm</span>
          <div className="h-px w-8 bg-[#EEDC9A]/10"></div>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[10px] font-mono text-[#cfb991] bg-[#cfb991]/10 px-2 py-0.5 rounded border border-[#cfb991]/20">
            {completedSubtasks}/{subtasks.length} Sync
          </span>
          <span className="text-[10px] font-mono text-white/60">{Math.round(completionPercentage)}%</span>
        </div>
      </div>

      {/* Global Progress Bar */}
      <div className="h-1.5 w-full bg-white/5 rounded-full mb-6 overflow-hidden border border-white/5">
        <motion.div 
          className="h-full bg-[#cfb991] shadow-[0_0_10px_rgba(207,185,145,0.5)]"
          initial={{ width: 0 }}
          animate={{ width: `${completionPercentage}%` }}
          transition={{ type: "spring", stiffness: 100, damping: 20 }}
        />
      </div>

      <div ref={containerRef} className="h-16 w-full bg-white/[0.02] rounded-2xl relative border border-white/5 shadow-inner overflow-visible">
        {/* Detailed background grid */}
        <div className="absolute inset-0 flex pointer-events-none rounded-2xl overflow-hidden">
          {Array.from({ length: 60 }).map((_, m) => (
            <div 
              key={m} 
              className={`h-full border-r border-white/5 shrink-0 ${m % 15 === 0 ? 'bg-white/10 opacity-50' : m % 5 === 0 ? 'opacity-20' : 'opacity-5'}`}
              style={{ width: `${100/60}%` }}
            />
          ))}
        </div>
        
        <div className="absolute inset-x-0 bottom-1 h-[2px] bg-[#cfb991]/5 z-0"></div>

        {/* Current Time Marker */}
        {isCurrentHourSelected && (
          <motion.div 
            className="absolute top-0 bottom-0 w-[2px] bg-[#8B0000]/60 z-40 shadow-[0_0_10px_rgba(239,68,68,0.5)]"
            style={{ left: `${currentMinPerc}%` }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div className="absolute -top-1 -left-1 w-2 h-2 rounded-full bg-[#8B0000]"></div>
            <div className="absolute -top-4 -left-3 text-[7px] font-bold text-[#8B0000] bg-black/80 px-1 rounded uppercase">Now</div>
          </motion.div>
        )}

        <AnimatePresence>
          {subtasks.map((st) => {
            const sMin = parseInt(st.startTime?.split(':')[1] || '0');
            let eMin = parseInt(st.endTime?.split(':')[1] || '0');
            const endTimeParts = st.endTime?.split(':');
            const startTimeParts = st.startTime?.split(':');
            
            if (eMin === 0 && endTimeParts && startTimeParts && endTimeParts[0] !== startTimeParts[0]) {
              eMin = 60;
            }
            
            const widthPerc = Math.max(2, ((eMin - sMin) / 60) * 100);
            const leftPerc = (sMin / 60) * 100;
            const catColor = CATEGORIES.find(c => c.id === (st.category || selectedTask.category))?.color || 'bg-[#cfb991]';

            return (
              <motion.div
                key={st.id}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -2, zIndex: 100 }}
                onClick={() => setEditingSubtask({ hour: selectedHour, subtaskId: st.id })}
                className="absolute h-12 top-2 px-[1px] z-20 group/segment cursor-pointer"
                style={{ left: `${leftPerc}%`, width: `${widthPerc}%` }}
              >
                <div 
                  className={`
                    h-full w-full rounded-xl border flex flex-col items-center justify-center relative transition-all duration-300
                    ${st.completed 
                      ? `${catColor} border-white/40 shadow-[0_0_15px_rgba(255,255,255,0.2)]` 
                      : 'bg-[#111111]/80 border-white/10 hover:bg-[#222222]/90 hover:border-[#cfb991]/30 shadow-xl backdrop-blur-sm'}
                  `}
                  title={`${st.text} (${st.startTime} - ${st.endTime}) - Click to edit`}
                >
                  {/* Status Dot */}
                  <div className={`absolute top-1.5 left-1.5 w-1.5 h-1.5 rounded-full border border-white/20 ${st.completed ? 'bg-white/80' : 'bg-white/20'}`}></div>
                  
                  <span className={`
                    text-[9px] font-black tracking-tight truncate px-2 select-none mb-0.5
                    ${st.completed ? 'text-white' : 'text-white/40'}
                  `}>
                    {widthPerc > 12 ? st.text : ''}
                  </span>
                  
                  <span className={`
                    text-[8px] font-mono select-none
                    ${st.completed ? 'text-white/60' : 'text-white/20'}
                  `}>
                    {widthPerc > 15 ? `${st.duration}m` : ''}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
      <div className="flex justify-between mt-3 px-1 text-[8px] font-mono text-white/20 uppercase tracking-[0.4em]">
        <span>START</span>
        <span>15m</span>
        <span>30m</span>
        <span>45m</span>
        <span>END</span>
      </div>
    </div>
  );
};

import React from 'react';
import { LayoutList } from 'lucide-react';
import { Task, CategoryType, DailyTheme } from '../types';
import { CATEGORIES } from '../constants';
import { formatHour } from '../lib/utils';
import { TemporalProgressBar } from './Markers';

interface HourBlockProps {
  key: number;
  hour: number;
  task: Task;
  isToday: boolean;
  actualHour: number;
  selectedHour: number;
  setSelectedHour: (hour: number) => void;
  dateStr: string;
  dailyThemes: Record<string, DailyTheme>;
}

export const HourBlock = ({
  hour,
  task,
  isToday,
  actualHour,
  selectedHour,
  setSelectedHour,
  dateStr,
  dailyThemes
}: HourBlockProps) => {
  const isActualCurrent = isToday && hour === actualHour;
  const isSelected = selectedHour === hour;
  const timeInfo = formatHour(hour);
  const catInfo = CATEGORIES.find(c => c.id === task.category) || CATEGORIES[0];
  const hasContent = task.text.trim() !== '' || (task.subtasks?.length || 0) > 0;

  const isRestTheme = dailyThemes[dateStr]?.theme === 'leisure' || dailyThemes[dateStr]?.theme === 'care';
  const isDeepWorkTheme = dailyThemes[dateStr]?.theme === 'focus';
  
  let blockBaseStyle = 'hover:bg-white/[0.04] border-white/5 bg-white/[0.02]';
  
  if (task.energy === 'high') {
    blockBaseStyle = 'hover:bg-[#cfb991]/10 border-[#cfb991] bg-white/[0.02] shadow-[0_0_10px_rgba(207,185,145,0.4)]';
  } else if (task.energy === 'neutral') {
    blockBaseStyle = 'hover:bg-[#cfb991]/5 border-[#cfb991]/40 bg-white/[0.02] shadow-[0_0_10px_rgba(207,185,145,0.05)]';
  } else if (task.energy === 'low' || task.category === 'waste') {
    blockBaseStyle = 'hover:bg-white/[0.02] border-white/5 bg-black/40 opacity-50 grayscale transition-all';
  } else if (isRestTheme) {
    blockBaseStyle = 'hover:bg-white/[0.03] border-white/5 bg-black/20 opacity-80 backdrop-saturate-50';
  } else if (isDeepWorkTheme) {
    blockBaseStyle = 'hover:bg-[#cfb991]/10 border-[#cfb991]/30 bg-white/[0.02] shadow-[0_0_15px_rgba(207,185,145,0.03)]';
  }

  return (
    <button
      onClick={() => {
        setSelectedHour(hour);
        if (window.innerWidth < 1024) {
          document.getElementById('hour-detail-panel')?.scrollIntoView({ behavior: 'smooth' });
        }
      }}
      className={`
        relative p-2.5 sm:p-3 rounded-2xl flex flex-col justify-between text-left min-h-[6rem] sm:min-h-[6.5rem] border transition-all duration-300 group cursor-pointer overflow-hidden
        ${isSelected ? 'ring-1 ring-[#cfb991]/50 border-[#cfb991] scale-[1.02] bg-[#cfb991]/5 z-10 shadow-2xl shadow-[#cfb991]/10' : blockBaseStyle}
        ${isActualCurrent && !isSelected ? 'border-[#EEDC9A]/30 bg-[#EEDC9A]/5' : ''}
      `}
    >
      <TemporalProgressBar active={isActualCurrent} />
      <div className="flex justify-between items-start w-full relative z-10">
        <div className="flex flex-col">
          <span className={`text-[8px] font-black tracking-[0.2em] mb-0.5 ${isSelected ? 'text-[#EEDC9A]' : 'text-white/20'}`}>{timeInfo.ampm}</span>
          <span className={`text-xl font-black tabular-nums transition-colors ${isSelected ? 'text-white' : 'text-white/50 group-hover:text-white'}`}>{timeInfo.time}</span>
        </div>
        <div className="flex gap-1.5 items-center">
          <div className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${isSelected ? 'scale-125' : 'grayscale opacity-30'} ${catInfo.color}`}></div>
          {isActualCurrent && (
            <div className="absolute top-0 right-0 w-8 h-8 pointer-events-none opacity-20">
               <div className="absolute top-4 right-4 w-1.5 h-1.5 bg-[#EEDC9A] rounded-full animate-ping"></div>
            </div>
          )}
        </div>
      </div>
      
      <div className="mt-3 flex-grow overflow-hidden w-full h-full">
        {hasContent ? (
          <div className="flex flex-col gap-1.5 w-full">
            <div className={`text-[10px] font-serif italic tracking-wider leading-snug transition-all ${isSelected ? 'text-white' : (task.completed ? 'text-white/20 line-through' : 'text-white/80')}`}>
              {task.text || (task.subtasks?.length > 0 ? (
                <span className="flex items-center gap-2">
                  <LayoutList className={`w-3.5 h-3.5 ${isSelected ? 'text-[#EEDC9A]' : 'text-[#cfb991]/30'}`} />
                  Routines Active
                </span>
              ) : '')}
            </div>
            {task.subtasks?.length > 0 && (
              <div className={`flex flex-col gap-1.5 border-l border-white/10 pl-2 mt-1 max-h-[4rem] overflow-hidden transition-all ${isSelected ? 'border-[#cfb991]/30' : ''}`}>
                {task.subtasks.slice(0, 3).map(st => (
                  <div key={st.id} className={`text-[9px] truncate flex items-center justify-between gap-1.5 leading-none py-0.5 ${isSelected ? (st.completed ? 'text-white/40' : 'text-white/90') : (st.completed ? 'text-white/20 line-through' : 'text-white/40')}`}>
                    <span className="truncate flex items-center gap-2">
                      {st.category && st.category !== 'none' && (
                        <span className={`w-1 h-1 rounded-full ${CATEGORIES.find(c => c.id === st.category)?.color} opacity-40 shadow-[0_0_5px_rgba(255,255,255,0.1)]`}></span>
                      )}
                      {st.text}
                    </span>
                  </div>
                ))}
                {task.subtasks.length > 3 && (
                  <div className="text-[8px] font-black text-white/20 mt-1 uppercase tracking-widest">+{task.subtasks.length - 3} Routines</div>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="h-full flex items-center">
            <div className={`h-px w-4 ${isSelected ? 'bg-[#cfb991]/40' : 'bg-white/5'}`}></div>
          </div>
        )}
      </div>
    </button>
  );
};

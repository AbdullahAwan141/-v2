import React from 'react';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { Task, CategoryType, DailyTheme } from '../types';
import { CATEGORIES } from '../constants';
import { HourBlock } from './HourBlock';

interface HourGridProps {
  dayTasks: Record<number, Task>;
  isToday: boolean;
  actualHour: number;
  selectedHour: number;
  setSelectedHour: (hour: number) => void;
  dateStr: string;
  dailyThemes: Record<string, DailyTheme>;
  shiftDay: (num: number) => void;
}

export const HourGrid = ({
  dayTasks,
  isToday,
  actualHour,
  selectedHour,
  setSelectedHour,
  dateStr,
  dailyThemes,
  shiftDay
}: HourGridProps) => {
  return (
    <div className="flex-1 flex flex-col order-2 lg:order-1 transition-all duration-700">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 border-b border-white/5 pb-6">
        <div className="flex items-center gap-4">
          <div>
            <h2 className="text-xl font-serif italic tracking-wide text-[#cfb991]/80 mb-2">Circadian Map</h2>
            <p className="text-[9px] text-white/20 font-serif italic tracking-widest uppercase">Visualizing Time Density</p>
          </div>
          {dailyThemes[dateStr]?.text && (
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/40 border border-[#cfb991]/20">
              <div className={`w-1.5 h-1.5 rounded-full ${CATEGORIES.find(c => c.id === dailyThemes[dateStr]?.theme)?.color} shadow-[0_0_8px_currentColor]`}></div>
              <span className="text-[10px] font-serif italic text-white/80">{dailyThemes[dateStr].text}</span>
            </div>
          )}
        </div>
        <div className="flex flex-wrap gap-3 md:gap-6 bg-black/20 p-2 rounded-xl backdrop-blur-sm border border-white/5">
           {CATEGORIES.filter(c => c.id !== 'none').map(cat => (
             <span key={cat.id} className="flex items-center gap-2 text-[8px] font-bold tracking-widest uppercase text-white/40">
               <span className={`w-2 h-2 rounded-full ${cat.color} opacity-60`}></span> {cat.label}
             </span>
           ))}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4 transition-all">
        {Array.from({ length: 24 }).map((_, hour) => (
          <HourBlock
            key={hour}
            hour={hour}
            task={dayTasks[hour]}
            isToday={isToday}
            actualHour={actualHour}
            selectedHour={selectedHour}
            setSelectedHour={setSelectedHour}
            dateStr={dateStr}
            dailyThemes={dailyThemes}
          />
        ))}
      </div>
    </div>
  );
};

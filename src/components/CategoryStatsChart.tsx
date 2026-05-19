import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer, Cell, LabelList } from 'recharts';
import { CategoryType } from '../types';

interface StatsData {
  id: CategoryType;
  color: string;
  bgClass: string;
  label: string;
  hex: string;
  minutes: number;
  hoursDisplay: string;
}

interface CategoryStatsChartProps {
  stats: StatsData[];
}

export const CategoryStatsChart = ({ stats }: CategoryStatsChartProps) => {
  return (
    <div className="h-64 sm:h-80 w-full bg-black/40 border border-white/5 rounded-[32px] p-4 sm:p-8 backdrop-blur-md shadow-2xl relative overflow-hidden group">
      <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
        <div className="w-32 h-32 border-4 border-[#cfb991] rounded-full rotate-45 border-t-transparent border-l-transparent" />
      </div>
      
      <div className="absolute top-6 left-8 flex items-center gap-2">
        <div className="w-1.5 h-1.5 rounded-full bg-[#cfb991] animate-pulse"></div>
        <span className="text-[10px] font-black text-[#cfb991]/40 uppercase tracking-[0.3em]">Temporal Allocation</span>
      </div>

      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={stats.filter(s => s.minutes > 0)} margin={{ top: 40, right: 20, left: -20, bottom: 0 }}>
          <XAxis 
            dataKey="label" 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: 'rgba(255,255,255,0.2)', fontSize: 9, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.1em' }}
            dy={10}
          />
          <YAxis hide />
          <RechartsTooltip 
            cursor={{ fill: 'rgba(255,255,255,0.03)', radius: 12 }}
            content={({ active, payload }) => {
              if (active && payload && payload.length) {
                const data = payload[0].payload as StatsData;
                return (
                  <div className="bg-[#1a1c23] border border-white/10 p-4 rounded-2xl shadow-2xl backdrop-blur-xl">
                    <p className="text-[10px] font-black text-[#cfb991] uppercase tracking-widest mb-1">{data.label}</p>
                    <p className="text-xl font-mono text-white tracking-tighter">{data.minutes}m</p>
                    <p className="text-[9px] text-white/40 mt-1 uppercase font-bold tracking-tight">{data.hoursDisplay} Total Hours</p>
                  </div>
                );
              }
              return null;
            }} 
          />
          <Bar dataKey="minutes" radius={[12, 12, 4, 4]} barSize={40}>
            {stats.filter(s => s.minutes > 0).map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.hex} fillOpacity={0.8} stroke={entry.hex} strokeWidth={1} />
            ))}
            <LabelList 
              dataKey="minutes" 
              position="top" 
              content={(props: any) => {
                const { x, y, width, value } = props;
                return (
                  <text x={x + width / 2} y={y - 10} fill="rgba(255,255,255,0.4)" fontSize={9} fontWeight={900} textAnchor="middle" className="font-mono">
                    {value}m
                  </text>
                );
              }}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

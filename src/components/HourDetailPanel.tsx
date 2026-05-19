import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, ListTodo, RefreshCw, Clock, Plus, Target, Settings, ArrowRight, Activity, 
  Sparkles, Trash2, Pencil, Save, RotateCw, Trash, BellRing, GripVertical
} from 'lucide-react';
import { Task, CategoryType, Subtask, Course, TrackData } from '../types';
import { CATEGORIES } from '../constants';
import { Timeline } from './Timeline';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface SortableSubtaskProps {
  key: string;
  st: Subtask;
  selectedHour: number;
  toggleSubtask: (hour: number, id: string) => void;
  deleteSubtask: (hour: number, id: string) => void;
  setEditingSubtask: (val: { hour: number; subtaskId: string } | null) => void;
}

const SortableSubtask = ({ st, selectedHour, toggleSubtask, deleteSubtask, setEditingSubtask }: SortableSubtaskProps) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: st.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : 'auto'
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex items-center justify-between p-4 rounded-2xl border transition-all duration-300 group hover:scale-[1.01] ${st.completed ? 'bg-white/[0.03] border-white/5 opacity-40' : 'bg-[#111111]/80 border-white/10 shadow-xl backdrop-blur-sm'} ${isDragging ? 'opacity-50 ring-2 ring-[#cfb991]/50' : ''}`}
    >
      <div className="flex items-center gap-4 flex-grow min-w-0 pr-4">
        <div {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing p-1 text-white/10 hover:text-white/40">
           <GripVertical className="w-4 h-4" />
        </div>
        <button onClick={() => toggleSubtask(selectedHour, st.id)} className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all flex-shrink-0 ${st.completed ? 'bg-[#cfb991] border-[#cfb991]' : 'border-white/10 hover:border-[#cfb991]/50'}`}>
          <Plus className={`w-4 h-4 ${st.completed ? 'text-black' : 'text-white/10'}`} />
        </button>
        <div className="flex flex-col min-w-0">
           <div className="flex items-center gap-2 mb-1">
              <span className={`text-[10px] font-mono text-[#cfb991]/30 ${st.completed ? 'line-through' : ''}`}>{st.startTime}-{st.endTime}</span>
              {st.category && st.category !== 'none' && (
                <span className={`w-1 h-1 rounded-full ${CATEGORIES.find(c=>c.id===st.category)?.color}`}></span>
              )}
           </div>
           <span className={`text-sm font-medium truncate ${st.completed ? 'text-white/20 line-through' : 'text-white/80'}`}>{st.text}</span>
        </div>
      </div>
      <div className="flex items-center gap-1 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-all">
         <button 
           onClick={() => setEditingSubtask({ hour: selectedHour, subtaskId: st.id })}
           className="p-2 text-white/20 hover:text-[#cfb991] transition-all hover:bg-[#cfb991]/5 rounded-lg"
         >
           <Pencil className="w-3.5 h-3.5" />
         </button>
         <button 
           onClick={() => deleteSubtask(selectedHour, st.id)}
           className="p-2 text-white/20 hover:text-[#8B0000] transition-all hover:bg-[#8B0000]/5 rounded-lg"
         >
           <X className="w-4 h-4" />
         </button>
      </div>
    </div>
  );
};

interface HourDetailPanelProps {
  selectedHour: number;
  selectedTask: Task;
  isToday: boolean;
  activeAsideTab: 'hour' | 'master' | 'yield' | 'settings';
  setActiveAsideTab: (tab: 'hour' | 'master' | 'yield' | 'settings') => void;
  updateTask: (hour: number, field: keyof Task, value: any) => void;
  addSubtask: (hour: number, text: string, startMin: string, endMin: string, category: CategoryType) => void;
  toggleSubtask: (hour: number, id: string) => void;
  deleteSubtask: (hour: number, id: string) => void;
  reorderSubtasks: (hour: number, subtasks: Subtask[]) => void;
  toggleReminder: (id?: string) => void;
  handleClearDay: () => void;
  masterTasks: any[];
  addMasterTask: (text: string, cat: CategoryType) => void;
  toggleMasterTask: (id: string) => void;
  deleteMasterTask: (id: string) => void;
  academicCourses: Course[];
  setAcademicCourses: (courses: Course[]) => void;
  setEditingSubtask: (val: { hour: number; subtaskId: string } | null) => void;
  viewDensity: 'complex' | 'minimal';
}

export const HourDetailPanel = ({
  selectedHour,
  selectedTask,
  isToday,
  activeAsideTab,
  setActiveAsideTab,
  updateTask,
  addSubtask,
  toggleSubtask,
  deleteSubtask,
  reorderSubtasks,
  toggleReminder,
  handleClearDay,
  masterTasks,
  addMasterTask,
  toggleMasterTask,
  deleteMasterTask,
  academicCourses,
  setAcademicCourses,
  setEditingSubtask,
  viewDensity
}: HourDetailPanelProps) => {
  const [subtaskInput, setSubtaskInput] = useState('');
  const [subtaskCategory, setSubtaskCategory] = useState<CategoryType>('none');
  const [subtaskStart, setSubtaskStart] = useState('0');
  const [subtaskEnd, setSubtaskEnd] = useState('15');
  const [masterInput, setMasterInput] = useState('');
  const [masterTaskCategory, setMasterTaskCategory] = useState<CategoryType>('none');

  const displayHour = selectedHour % 12 || 12;
  const ampm = selectedHour >= 12 ? 'PM' : 'AM';
  const completedSubtasks = selectedTask.subtasks?.filter(s => s.completed).length || 0;

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = selectedTask.subtasks!.findIndex((st) => st.id === active.id);
      const newIndex = selectedTask.subtasks!.findIndex((st) => st.id === over.id);
      reorderSubtasks(selectedHour, arrayMove(selectedTask.subtasks!, oldIndex, newIndex));
    }
  };

  return (
    <aside id="hour-detail-panel" className="w-full lg:w-[450px] flex flex-col gap-8 order-1 lg:order-2 sticky top-[120px] h-fit">
      
      {/* Dynamic Header Badge */}
      <div className="flex items-center justify-between px-2">
         <div className="flex items-center gap-3">
           <div className="w-10 h-10 rounded-2xl bg-white/[0.03] border border-white/10 flex items-center justify-center font-mono text-lg font-black text-white/40 shadow-inner">
             {selectedHour.toString().padStart(2, '0')}
           </div>
           <div>
             <h3 className="text-xl font-serif italic text-white/90">{displayHour}:00 <span className="text-[10px] font-mono not-italic text-white/20 uppercase tracking-widest ml-1">{ampm}</span></h3>
             <p className="text-[10px] font-black uppercase text-[#cfb991]/40 tracking-widest mt-1">Focus Zone Status</p>
           </div>
         </div>
         <div className="flex bg-black/40 border border-white/5 p-1 rounded-2xl">
            {(['hour', 'master', 'yield', 'settings'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveAsideTab(tab)}
                className={`p-2.5 rounded-xl transition-all ${activeAsideTab === tab ? 'bg-[#cfb991]/10 text-[#cfb991] shadow-lg' : 'text-white/20 hover:text-white/40'}`}
              >
                {tab === 'hour' && <Clock className="w-4 h-4" />}
                {tab === 'master' && <ListTodo className="w-4 h-4" />}
                {tab === 'yield' && <Activity className="w-4 h-4" />}
                {tab === 'settings' && <Settings className="w-4 h-4" />}
              </button>
            ))}
         </div>
      </div>

      <div className="bg-black/40 border border-white/5 backdrop-blur-3xl rounded-[40px] flex flex-col overflow-hidden shadow-2xl relative">
        <div className="p-8 pb-4 relative z-10 flex-grow">
          <AnimatePresence mode="wait">
            {activeAsideTab === 'hour' && (
              <motion.div key="hour-tab" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                {/* Visual Timeline Section */}
                <Timeline 
                  subtasks={selectedTask.subtasks || []} 
                  completedSubtasks={completedSubtasks} 
                  selectedHour={selectedHour} 
                  isToday={isToday} 
                  setEditingSubtask={setEditingSubtask}
                  selectedTask={selectedTask}
                />

                <div className="mb-10 space-y-4">
                  <div className="flex items-center justify-between px-2">
                    <span className="text-[10px] font-black uppercase text-white/20 tracking-[0.4em]">Primary Directive</span>
                    <Sparkles className="w-3.5 h-3.5 text-[#cfb991]/30" />
                  </div>
                  <div className="relative group">
                    <input
                      type="text"
                      value={selectedTask.text}
                      onChange={(e) => updateTask(selectedHour, 'text', e.target.value)}
                      placeholder="Protocol for this hour..."
                      className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 pr-12 text-white font-serif italic text-lg focus:border-[#cfb991]/50 outline-none transition-all shadow-inner"
                    />
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-xl bg-white/[0.03] border border-white/10 text-white/20 group-hover:text-[#cfb991]/40 transition-colors">
                      <Target className="w-4 h-4" />
                    </div>
                  </div>
                </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between px-2 mb-2">
                      <span className="text-[10px] font-black uppercase text-white/20 tracking-[0.4em]">Sub-routines</span>
                      <span className="text-[10px] font-mono text-[#cfb991]/40 uppercase tracking-widest">{selectedTask.subtasks?.length || 0} Active</span>
                    </div>

                    <div className="space-y-3 max-h-[300px] overflow-y-auto px-1 custom-scrollbar">
                      <DndContext
                        sensors={sensors}
                        collisionDetection={closestCenter}
                        onDragEnd={handleDragEnd}
                      >
                        <SortableContext
                          items={(selectedTask.subtasks || []).map(st => st.id)}
                          strategy={verticalListSortingStrategy}
                        >
                          <AnimatePresence initial={false}>
                            {(selectedTask.subtasks || []).map((st) => (
                              <SortableSubtask
                                key={st.id}
                                st={st}
                                selectedHour={selectedHour}
                                toggleSubtask={toggleSubtask}
                                deleteSubtask={deleteSubtask}
                                setEditingSubtask={setEditingSubtask}
                              />
                            ))}
                          </AnimatePresence>
                        </SortableContext>
                      </DndContext>

                      {/* Quick Add Subtask Form */}
                      <div className="pt-6 border-t border-white/5 mt-4 group bg-black/20 p-4 rounded-2xl">
                         <div className="grid grid-cols-2 gap-2 mb-3">
                            <div className="relative">
                               <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[8px] font-black text-white/20 uppercase">Start</span>
                               <input 
                                 type="number" 
                                 min="0" max="59"
                                 value={subtaskStart}
                                 onChange={(e) => setSubtaskStart(e.target.value)}
                                 className="w-full bg-black/40 border border-white/10 rounded-xl pl-12 pr-4 py-2 text-xs text-white/70 focus:border-[#cfb991]/40 outline-none transition-all font-mono"
                               />
                            </div>
                            <div className="relative">
                               <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[8px] font-black text-white/20 uppercase">End</span>
                               <input 
                                 type="number" 
                                 min="1" max="60"
                                 value={subtaskEnd}
                                 onChange={(e) => setSubtaskEnd(e.target.value)}
                                 className="w-full bg-black/40 border border-white/10 rounded-xl pl-10 pr-4 py-2 text-xs text-white/70 focus:border-[#cfb991]/40 outline-none transition-all font-mono"
                               />
                            </div>
                         </div>
                         <div className="flex gap-2">
                            <input
                              type="text"
                              value={subtaskInput}
                              onChange={(e) => setSubtaskInput(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  addSubtask(selectedHour, subtaskInput, subtaskStart, subtaskEnd, subtaskCategory);
                                  setSubtaskInput('');
                                  setSubtaskStart(subtaskEnd);
                                  const nextEnd = parseInt(subtaskEnd) + 15;
                                  setSubtaskEnd(nextEnd > 60 ? '60' : nextEnd.toString());
                                }
                              }}
                              placeholder="Add routine entry..."
                              className="flex-grow bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-xs text-white/70 focus:border-[#cfb991]/40 outline-none transition-all placeholder:text-white/10"
                            />
                            <button
                              onClick={() => {
                                addSubtask(selectedHour, subtaskInput, subtaskStart, subtaskEnd, subtaskCategory);
                                setSubtaskInput('');
                                setSubtaskStart(subtaskEnd);
                                const nextEnd = parseInt(subtaskEnd) + 15;
                                setSubtaskEnd(nextEnd > 60 ? '60' : nextEnd.toString());
                              }}
                              className="bg-[#cfb991]/10 hover:bg-[#cfb991] hover:text-black text-[#cfb991] p-3 rounded-xl border border-[#cfb991]/20 transition-all active:scale-95 flex items-center justify-center shrink-0"
                            >
                              <Plus className="w-5 h-5" />
                            </button>
                         </div>
                         
                         <div className="flex flex-wrap gap-1.5 mt-3">
                            {CATEGORIES.map(cat => (
                              <button
                                key={cat.id}
                                onClick={() => setSubtaskCategory(cat.id)}
                                className={`px-2 py-1 rounded-lg border text-[8px] font-black uppercase tracking-widest transition-all ${subtaskCategory === cat.id ? 'bg-white/10 border-[#cfb991]/40 text-[#cfb991]' : 'bg-transparent border-white/5 text-white/20 hover:bg-white/5'}`}
                              >
                                {cat.label}
                              </button>
                            ))}
                         </div>
                      </div>
                    </div>
                  </div>
              </motion.div>
            )}

            {activeAsideTab === 'master' && (
              <motion.div key="master-tab" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8">
                 <div className="flex flex-col gap-2">
                    <h4 className="text-sm font-serif italic text-white tracking-widest">Temporal Backlog</h4>
                    <p className="text-[10px] uppercase text-[#cfb991]/30 font-black tracking-widest">Tasks awaiting assignment</p>
                 </div>

                 <div className="flex gap-2">
                    <input
                      type="text"
                      value={masterInput}
                      onChange={(e) => setMasterInput(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter') { addMasterTask(masterInput, masterTaskCategory); setMasterInput(''); } }}
                      placeholder="Log persistent objective..."
                      className="flex-grow bg-[#0a0a0a]/90 border border-white/10 rounded-2xl px-5 py-4 text-sm text-white focus:border-[#cfb991]/40 outline-none transition-all shadow-inner"
                    />
                    <button onClick={() => { addMasterTask(masterInput, masterTaskCategory); setMasterInput(''); }} className="bg-[#cfb991] hover:bg-[#EEDC9A] text-black px-6 rounded-2xl transform active:scale-95 transition-all shadow-xl shadow-[#cfb991]/10">
                      <Plus className="w-6 h-6" />
                    </button>
                 </div>

                 <div className="flex flex-wrap gap-2">
                    {CATEGORIES.map(cat => (
                      <button key={cat.id} onClick={() => setMasterTaskCategory(cat.id)} className={`px-3 py-2 rounded-xl border text-[9px] font-black uppercase tracking-widest transition-all ${masterTaskCategory === cat.id ? 'bg-white/10 text-white border-white/30' : 'bg-transparent border-white/5 text-white/20 hover:bg-white/5'}`}>
                        {cat.label}
                      </button>
                    ))}
                 </div>

                 <div className="space-y-3 max-h-[400px] overflow-y-auto custom-scrollbar pr-2">
                    <AnimatePresence>
                      {masterTasks.length === 0 ? (
                        <div className="text-center py-20 bg-white/[0.02] border border-dashed border-white/5 rounded-[40px]">
                           <ListTodo className="w-10 h-10 text-white/5 mx-auto mb-3" />
                           <p className="text-[10px] text-white/20 font-black uppercase tracking-[0.3em]">Vault is Empty</p>
                        </div>
                      ) : (
                        masterTasks.map((t) => (
                          <motion.div key={t.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} className={`flex items-center justify-between p-4 bg-[#14151a] border border-white/5 rounded-2xl group hover:border-[#cfb991]/30 transition-all ${t.completed ? 'opacity-30' : ''}`}>
                             <div className="flex items-center gap-4 flex-grow min-w-0 pr-4">
                                <button onClick={() => toggleMasterTask(t.id)} className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all shrink-0 ${t.completed ? 'bg-white/20 border-transparent' : 'border-white/10'}`}>
                                  <Plus className={`w-4 h-4 ${t.completed ? 'text-black' : 'text-white/10'}`} />
                                </button>
                                <div className="flex flex-col min-w-0">
                                   <span className={`text-sm font-medium truncate ${t.completed ? 'text-white/40 line-through' : 'text-white/80'}`}>{t.text}</span>
                                   <div className="flex items-center gap-1.5 mt-1">
                                      <span className={`w-1.5 h-1.5 rounded-full ${CATEGORIES.find(c=>c.id===(t.category||'none'))?.color} opacity-30`}></span>
                                      <span className="text-[8px] font-black uppercase text-white/20 tracking-widest">{CATEGORIES.find(c=>c.id===(t.category||'none'))?.label}</span>
                                   </div>
                                </div>
                             </div>
                             <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all">
                                <button
                                  onClick={() => {
                                    addSubtask(selectedHour, t.text, '0', '15', t.category || 'none');
                                    // Optional: set active tab to hour to see it
                                    setActiveAsideTab('hour');
                                  }}
                                  className="p-2 text-[#cfb991]/30 hover:text-[#cfb991] transition-all hover:bg-[#cfb991]/5 rounded-lg"
                                  title="Deploy to current hour"
                                >
                                  <RotateCw className="w-4 h-4" />
                                </button>
                                <button onClick={() => deleteMasterTask(t.id)} className="p-2 text-white/10 hover:text-[#8B0000] transition-all hover:bg-[#8B0000]/5 rounded-lg">
                                  <Trash2 className="w-4 h-4" />
                                </button>
                             </div>
                          </motion.div>
                        ))
                      )}
                    </AnimatePresence>
                 </div>
              </motion.div>
            )}

            {activeAsideTab === 'yield' && (
              <motion.div key="yield-tab" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8">
                 <div className="flex items-center justify-between">
                    <div className="flex flex-col gap-1">
                       <h4 className="text-sm font-serif italic text-white tracking-widest">Academic Yield</h4>
                       <p className="text-[10px] uppercase text-[#cfb991]/30 font-black tracking-widest">Synaptic retention tracking</p>
                    </div>
                    <Activity className="w-5 h-5 text-[#cfb991]/30" />
                 </div>

                 <div className="space-y-4">
                    {academicCourses.map(course => (
                       <div key={course.id} className="p-6 bg-white/[0.03] border border-white/5 rounded-[32px] space-y-4 relative overflow-hidden group hover:border-[#cfb991]/20 transition-all">
                          <div className="flex justify-between items-start">
                             <div>
                                <h5 className="text-white font-medium text-sm mb-1">{course.name}</h5>
                                <span className="text-[10px] font-mono text-white/20 uppercase tracking-widest">Target Grade: {course.targetGrade}</span>
                             </div>
                             <Target className={`w-5 h-5 ${course.currentScore >= 90 ? 'text-[#cfb991]' : 'text-white/10'} opacity-40 group-hover:opacity-100 transition-opacity`} />
                          </div>
                          
                          <div className="space-y-2">
                             <div className="flex justify-between text-[10px] font-mono text-white/30 uppercase tracking-[0.2em]">
                                <span>Optimization</span>
                                <span className="text-white/60">{course.currentScore}%</span>
                             </div>
                             <div className="w-full bg-black/60 h-1.5 rounded-full overflow-hidden shadow-inner flex items-center p-0.5">
                                <motion.div 
                                  className="h-full bg-gradient-to-r from-[#cfb991]/40 to-[#cfb991] rounded-full shadow-[0_0_15px_rgba(207,185,145,0.4)]"
                                  initial={{ width: 0 }}
                                  animate={{ width: `${course.currentScore}%` }}
                                  transition={{ duration: 1.5, ease: "easeOut" }}
                                />
                             </div>
                          </div>
                       </div>
                    ))}
                    
                    <button className="w-full py-4 border-2 border-dashed border-white/5 rounded-[32px] text-[10px] font-black uppercase tracking-[0.4em] text-white/20 hover:border-[#cfb991]/20 hover:text-[#cfb991]/40 transition-all">
                       Initialize New Course
                    </button>
                 </div>

                 {/* Focus Distribution Context (Small) */}
                 <div className="bg-[#cfb991]/5 border border-[#cfb991]/10 p-6 rounded-[32px] space-y-4">
                    <div className="flex items-center gap-3">
                       <Sparkles className="w-4 h-4 text-[#cfb991]" />
                       <span className="text-[10px] font-black uppercase text-[#cfb991] tracking-widest">Neural Recommendation</span>
                    </div>
                    <p className="text-xs text-[#cfb991]/60 font-serif italic leading-relaxed">
                       Current focus density is high in <span className="text-white">Conceptual Dynamics</span>. Redirect next 120m to <span className="text-white">Quantitative Analysis</span> for balanced yield.
                    </p>
                 </div>
              </motion.div>
            )}

            {activeAsideTab === 'settings' && (
              <motion.div key="settings-tab" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8">
                 <div className="flex flex-col gap-2">
                    <h4 className="text-sm font-serif italic text-white tracking-widest">Zone Config</h4>
                    <p className="text-[10px] uppercase text-[#cfb991]/30 font-black tracking-widest">Protocol Fine-Tuning</p>
                 </div>

                 <div className="space-y-6">
                    <div className="p-6 bg-white/[0.03] border border-white/5 rounded-3xl space-y-4">
                       <label className="text-[10px] font-black uppercase text-white/40 tracking-widest block">Energy Level State</label>
                       <div className="grid grid-cols-3 gap-3">
                          {(['low', 'neutral', 'high'] as const).map(lvl => (
                            <button
                              key={lvl}
                              onClick={() => updateTask(selectedHour, 'energy', lvl)}
                              className={`py-3 rounded-xl border text-[9px] font-black uppercase tracking-widest transition-all ${selectedTask.energy === lvl ? 'bg-[#cfb991]/10 border-[#cfb991]/40 text-[#cfb991]' : 'bg-transparent border-white/5 text-white/20'}`}
                            >
                              {lvl}
                            </button>
                          ))}
                       </div>
                    </div>

                    <div className="p-6 bg-white/[0.03] border border-white/5 rounded-3xl space-y-4">
                       <label className="text-[10px] font-black uppercase text-white/40 tracking-widest block">Hour Categorization</label>
                       <div className="grid grid-cols-2 gap-2">
                          {CATEGORIES.map(cat => (
                            <button
                              key={cat.id}
                              onClick={() => updateTask(selectedHour, 'category', cat.id)}
                              className={`flex items-center gap-3 p-3 rounded-xl border text-[9px] font-bold uppercase tracking-widest transition-all ${selectedTask.category === cat.id ? 'bg-white/10 border-white/30 text-white' : 'bg-transparent border-white/5 text-white/20 hover:bg-white/5'}`}
                            >
                              <div className={`w-1.5 h-1.5 rounded-full ${cat.color}`}></div>
                              {cat.label}
                            </button>
                          ))}
                       </div>
                    </div>

                    <div className="flex flex-col gap-3 pt-4">
                       <button 
                         onClick={() => toggleReminder()}
                         className={`w-full py-4 rounded-2xl border transition-all flex items-center justify-center gap-3 text-[10px] font-black uppercase tracking-widest ${selectedTask.reminder ? 'bg-[#cfb991]/10 border-[#cfb991]/40 text-[#cfb991]' : 'border-white/5 text-white/20 hover:bg-white/5'}`}
                       >
                         {selectedTask.reminder ? <BellRing className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
                         {selectedTask.reminder ? 'Audio Beacon Active' : 'Engage Temporal Alert'}
                       </button>
                       <button 
                         onClick={handleClearDay}
                         className="w-full py-4 rounded-2xl border border-[#8B0000]/20 text-[#8B0000]/40 text-[10px] font-black uppercase tracking-widest hover:bg-[#8B0000]/5 hover:text-[#8B0000] transition-all"
                       >
                         Purge Current Cycle
                       </button>
                    </div>
                 </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </aside>
  );
};

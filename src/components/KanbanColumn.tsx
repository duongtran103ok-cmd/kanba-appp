import React, { useState } from "react";
import { Stage, Task } from "../types";
import TaskCard from "./TaskCard";
import { Plus, MoreVertical, Ban, ClipboardList } from "lucide-react";

interface KanbanColumnProps {
  key?: any;
  stage: Stage;
  tasks: Task[];
  onDragStart: (e: React.DragEvent, taskId: string) => void;
  onDragEnd: (e: React.DragEvent) => void;
  onDropTask: (taskId: string, targetStage: Stage["id"]) => void;
  onOpenDetails: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
  onQuickAddTask: (stageId: Stage["id"]) => void;
}

export default function KanbanColumn({
  stage,
  tasks,
  onDragStart,
  onDragEnd,
  onDropTask,
  onOpenDetails,
  onDeleteTask,
  onQuickAddTask
}: KanbanColumnProps) {
  const [isDragOver, setIsDragOver] = useState(false);

  // Drag over handler to allow dropping
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const taskId = e.dataTransfer.getData("text/plain");
    if (taskId) {
      onDropTask(taskId, stage.id);
    }
  };

  // Extract header colors dynamically
  const getHeaderTextColorClass = (id: string) => {
    switch (id) {
      case "backlog": return "text-slate-700 bg-slate-100 border-slate-200";
      case "todo": return "text-indigo-700 bg-indigo-50 border-indigo-150";
      case "in_progress": return "text-amber-800 bg-amber-50 border-amber-200";
      case "review": return "text-rose-700 bg-rose-50 border-rose-200";
      case "done": return "text-emerald-700 bg-emerald-50 border-emerald-200";
      default: return "text-slate-700 bg-slate-100 border-slate-200";
    }
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`flex flex-col w-[280px] md:w-[325px] shrink-0 rounded-2xl border transition-all duration-200 h-full max-h-[calc(100vh-210px)] select-none ${
        isDragOver 
          ? "border-indigo-400 bg-indigo-50/20 shadow-inner scale-[1.005] ring-2 ring-indigo-500/10" 
          : "border-slate-200 bg-slate-50/50"
      }`}
    >
      {/* Column Header */}
      <div className="p-4 border-b border-slate-100 flex flex-col gap-1 bg-white rounded-t-2xl shadow-sm">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <span className={`w-2.5 h-2.5 rounded-full ${stage.color}`} />
            <h3 className="font-bold text-slate-800 text-sm md:text-base font-display tracking-tight">
              {stage.title}
            </h3>
            <span className={`text-2xs font-bold px-2 py-0.5 rounded-full border ${getHeaderTextColorClass(stage.id)}`}>
              {tasks.length}
            </span>
          </div>
          
          <button 
            onClick={() => onQuickAddTask(stage.id)}
            className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            title="Thêm nhanh công việc ở cột này"
          >
            <Plus size={16} />
          </button>
        </div>
        
        {/* Helper short description */}
        <p className="text-4xs text-slate-400 truncate mt-0.5">
          {stage.description}
        </p>
      </div>

      {/* Column Cards Container (Vertical scrollable body) */}
      <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-3 scroll-smooth">
        {tasks.length > 0 ? (
          tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onDragStart={onDragStart}
              onDragEnd={onDragEnd}
              onOpenDetails={onOpenDetails}
              onDeleteTask={onDeleteTask}
            />
          ))
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-10 text-center border-2 border-dashed border-slate-200/60 rounded-xl bg-white/50 my-2">
            <ClipboardList className="text-slate-300 mb-2 stroke-[1.2]" size={36} />
            <p className="text-2xs font-medium text-slate-400">Trống</p>
            <button
              onClick={() => onQuickAddTask(stage.id)}
              className="mt-2 text-3xs font-semibold text-indigo-600 hover:text-indigo-800 hover:underline"
            >
              Thêm công việc
            </button>
          </div>
        )}

        {/* Visual drop indicator spacer shown when hovering and list is empty */}
        {isDragOver && tasks.length === 0 && (
          <div className="h-20 border-2 border-dashed border-indigo-400/80 rounded-xl bg-indigo-50/40 flex items-center justify-center text-xs text-indigo-500 font-medium">
            Thả thẻ tại đây
          </div>
        )}
      </div>

      {/* Bottom Button Footer (Sleek full length action) */}
      <div className="p-2 border-t border-slate-150/40 bg-white/40 rounded-b-2xl">
        <button
          onClick={() => onQuickAddTask(stage.id)}
          className="w-full py-2 px-3 text-xs font-semibold text-slate-600 hover:text-indigo-600 hover:bg-white rounded-xl border border-transparent hover:border-slate-200/80 transition-all duration-150 flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Plus size={13} />
          Thêm việc mới
        </button>
      </div>
    </div>
  );
}

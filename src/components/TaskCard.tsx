import React from "react";
import { Task } from "../types";
import { Calendar, ListTodo, MoreHorizontal, Edit, Trash2, ArrowUpRight } from "lucide-react";

interface TaskCardProps {
  key?: any;
  task: Task;
  onDragStart: (e: React.DragEvent, taskId: string) => void;
  onDragEnd: (e: React.DragEvent) => void;
  onOpenDetails: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
}

export default function TaskCard({
  task,
  onDragStart,
  onDragEnd,
  onOpenDetails,
  onDeleteTask
}: TaskCardProps) {
  // Determine priority styles
  const getPriorityStyles = (p: string) => {
    switch (p) {
      case "high":
        return {
          bg: "bg-rose-50 text-rose-700 border-rose-200",
          dot: "bg-rose-500",
          text: "Cao"
        };
      case "medium":
        return {
          bg: "bg-amber-50 text-amber-700 border-amber-200",
          dot: "bg-amber-500",
          text: "Trung bình"
        };
      case "low":
      default:
        return {
          bg: "bg-slate-50 text-slate-700 border-slate-200",
          dot: "bg-slate-400",
          text: "Thấp"
        };
    }
  };

  const priorityStyle = getPriorityStyles(task.priority);

  // Subtask progress calculations
  const totalSubtasks = task.subtasks?.length || 0;
  const completedSubtasks = task.subtasks?.filter(s => s.completed).length || 0;
  const progressPercent = totalSubtasks > 0 ? Math.round((completedSubtasks / totalSubtasks) * 100) : 0;

  // Render priority color accent indicator line on card left
  const getThemeLineColor = (theme?: string) => {
    switch (theme) {
      case "indigo": return "bg-indigo-500";
      case "rose": return "bg-rose-500";
      case "amber": return "bg-amber-500";
      case "emerald": return "bg-emerald-500";
      case "sky": return "bg-sky-500";
      default: return "bg-slate-400";
    }
  };

  // Format date correctly
  const getFormattedDate = (dateStr: string) => {
    if (!dateStr) return "";
    try {
      const parts = dateStr.split("-");
      if (parts.length === 3) {
        return `${parts[2]}/${parts[1]}/${parts[0]}`;
      }
      return dateStr;
    } catch {
      return dateStr;
    }
  };

  // Handle local Drag Start representation
  const handleDragStart = (e: React.DragEvent) => {
    onDragStart(e, task.id);
  };

  return (
    <div
      id={`task-card-${task.id}`}
      draggable
      onDragStart={handleDragStart}
      onDragEnd={onDragEnd}
      className="group relative bg-white border border-slate-200/80 rounded-xl p-4 shadow-sm hover:shadow-md transition-all duration-200 cursor-grab active:cursor-grabbing hover:border-slate-300 flex flex-col gap-3 overflow-hidden"
    >
      {/* Accent strip on left */}
      <div className={`absolute top-0 left-0 bottom-0 w-1.5 ${getThemeLineColor(task.colorTheme)}`} />

      {/* Header section (Priority & Actions) */}
      <div className="flex justify-between items-center pl-1.5">
        <div className="flex items-center gap-1.5">
          <span className={`inline-flex items-center gap-1 text-2xs font-medium px-2 py-0.5 rounded-full border ${priorityStyle.bg}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${priorityStyle.dot}`} />
            {priorityStyle.text}
          </span>
          {task.dueDate && (
            <span className="inline-flex items-center gap-1 text-2xs text-slate-500 bg-slate-50 px-2 py-0.5 rounded-full border border-slate-100">
              <Calendar size={10} className="text-slate-400" />
              {getFormattedDate(task.dueDate)}
            </span>
          )}
        </div>
        
        {/* Simple pop-over or clean button triggers */}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-150">
          <button
            onClick={() => onOpenDetails(task)}
            title="Sửa công việc"
            className="p-1 text-slate-400 hover:text-indigo-600 hover:bg-slate-100 rounded transition-colors"
          >
            <Edit size={14} />
          </button>
          <button
            onClick={() => onDeleteTask(task.id)}
            title="Xóa công việc"
            className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {/* Main Title & Description */}
      <div 
        onClick={() => onOpenDetails(task)}
        className="flex-1 flex flex-col gap-1.5 cursor-pointer pl-1.5"
      >
        <h4 className="font-semibold text-slate-800 text-sm md:text-[14.5px] leading-snug group-hover:text-indigo-600 transition-colors">
          {task.title}
        </h4>
        {task.description && (
          <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
            {task.description}
          </p>
        )}
      </div>

      {/* Meta tags */}
      {task.tags && task.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 pl-1.5">
          {task.tags.map((tag, idx) => (
            <span
              key={idx}
              className="text-2xs bg-slate-100 text-slate-600 font-medium px-2 py-0.5 rounded border border-slate-200/50"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      {/* Progress & Subtasks */}
      {totalSubtasks > 0 && (
        <div className="flex flex-col gap-1.5 pl-1.5 bg-slate-50/50 p-2 rounded-lg border border-slate-100">
          <div className="flex justify-between items-center text-3xs font-medium text-slate-500">
            <span className="flex items-center gap-1">
              <ListTodo size={11} className="text-indigo-500" />
              Công việc phụ
            </span>
            <span>{completedSubtasks}/{totalSubtasks} ({progressPercent}%)</span>
          </div>
          <div className="w-full h-1 bg-slate-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-indigo-500 rounded-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      )}

      {/* Task Footer: Assignee & Direct Edit Detail button */}
      <div className="flex justify-between items-center mt-1 pt-2.5 border-t border-slate-100 pl-1.5">
        <div className="flex items-center gap-2">
          {task.assignee ? (
            <div className="flex items-center gap-1.5" title={`Phân công cho: ${task.assignee.name}`}>
              <img
                src={task.assignee.avatarUrl}
                alt={task.assignee.name}
                referrerPolicy="no-referrer"
                className="w-5.5 h-5.5 rounded-full border border-slate-200"
              />
              <span className="text-3xs font-medium text-slate-600 truncate max-w-[80px]">
                {task.assignee.name}
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-1 text-3xs text-slate-400">
              Chưa phân công
            </div>
          )}
        </div>
        
        <button
          onClick={() => onOpenDetails(task)}
          className="text-3xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-0.5 group/btn"
        >
          Chi tiết
          <ArrowUpRight size={10} className="transform group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform" />
        </button>
      </div>
    </div>
  );
}

import React, { useState, useEffect } from "react";
import { Task, SubTask, PriorityType, StageType, Assignee } from "../types";
import { ASSIGNEES_POOL, COLORS_POOL } from "../initialData";
import { X, Calendar, User, Tag, Trash2, Plus, Sparkles, CheckSquare, Square, RotateCcw } from "lucide-react";

interface TaskModalProps {
  task: Task | null; // null if creating a new task
  initialStageId?: StageType;
  onClose: () => void;
  onSave: (task: Task) => void;
}

export default function TaskModal({
  task,
  initialStageId = "todo",
  onClose,
  onSave
}: TaskModalProps) {
  const isEditMode = !!task;

  // Form states
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [stage, setStage] = useState<StageType>("todo");
  const [priority, setPriority] = useState<PriorityType>("medium");
  const [dueDate, setDueDate] = useState("");
  const [assignee, setAssignee] = useState<Assignee>(ASSIGNEES_POOL[0]);
  const [tags, setTags] = useState<string[]>([]);
  const [newTag, setNewTag] = useState("");
  const [subtasks, setSubtasks] = useState<SubTask[]>([]);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState("");
  const [colorTheme, setColorTheme] = useState<'indigo' | 'rose' | 'amber' | 'emerald' | 'sky' | 'neutral'>("indigo");

  // AI loading and status states
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [aiError, setAiError] = useState("");

  // Populate data when task opens
  useEffect(() => {
    if (task) {
      setTitle(task.title || "");
      setDescription(task.description || "");
      setStage(task.stage || "todo");
      setPriority(task.priority || "medium");
      setDueDate(task.dueDate || "");
      setAssignee(task.assignee || ASSIGNEES_POOL[0]);
      setTags(task.tags || []);
      setSubtasks(task.subtasks || []);
      setColorTheme(task.colorTheme || "indigo");
    } else {
      // Clear form for new task
      setTitle("");
      setDescription("");
      setStage(initialStageId);
      setPriority("medium");
      setDueDate(new Date().toISOString().split("T")[0]);
      setAssignee(ASSIGNEES_POOL[Math.floor(Math.random() * ASSIGNEES_POOL.length)]);
      setTags([]);
      setSubtasks([]);
      setColorTheme(COLORS_POOL[Math.floor(Math.random() * COLORS_POOL.length)]);
    }
    setAiError("");
  }, [task, initialStageId]);

  // Handle Save
  const handleSave = () => {
    if (!title.trim()) {
      alert("Vui lòng điền đề mục công việc.");
      return;
    }

    const savedTask: Task = {
      id: isEditMode && task ? task.id : `task-${Date.now()}`,
      title: title.trim(),
      description: description.trim(),
      stage,
      priority,
      dueDate,
      assignee,
      tags,
      subtasks,
      colorTheme,
      createdAt: isEditMode && task ? task.createdAt : new Date().toISOString()
    };

    onSave(savedTask);
  };

  // Add a tag
  const handleAddTag = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTag = newTag.trim();
    if (cleanTag && !tags.includes(cleanTag)) {
      setTags([...tags, cleanTag]);
      setNewTag("");
    }
  };

  // Remove a tag
  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter(t => t !== tagToRemove));
  };

  // Add a manual subtask
  const handleAddSubtask = () => {
    const cleanTitle = newSubtaskTitle.trim();
    if (cleanTitle) {
      const newSub: SubTask = {
        id: `sub-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        title: cleanTitle,
        completed: false
      };
      setSubtasks([...subtasks, newSub]);
      setNewSubtaskTitle("");
    }
  };

  // Toggle subtask status
  const handleToggleSubtask = (subId: string) => {
    setSubtasks(
      subtasks.map(s => (s.id === subId ? { ...s, completed: !s.completed } : s))
    );
  };

  // Delete subtask
  const handleDeleteSubtask = (subId: string) => {
    setSubtasks(subtasks.filter(s => s.id !== subId));
  };

  // Trigger Gemini AI to generate specific checklist
  const handleAIEnhance = async () => {
    if (!title.trim()) {
      setAiError("Vui lòng nhập tiêu đề để AI hiểu được ngữ cảnh công việc.");
      return;
    }

    setIsEnhancing(true);
    setAiError("");

    try {
      const response = await fetch("/api/ai/enhance", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim()
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Không thể lấy checklist từ AI.");
      }

      const data = await response.json();
      if (data.suggestedSubtasks && Array.isArray(data.suggestedSubtasks)) {
        const formattedSubtasks: SubTask[] = data.suggestedSubtasks.map((stText: string, i: number) => ({
          id: `ai-sub-${Date.now()}-${i}`,
          title: stText,
          completed: false
        }));
        
        // Append or replace
        setSubtasks([...subtasks, ...formattedSubtasks]);
      } else {
        throw new Error("Dữ liệu phản hồi từ AI không đúng định dạng.");
      }
    } catch (err: any) {
      console.error(err);
      setAiError(err.message || "Không thể kết nối với máy chủ AI.");
    } finally {
      setIsEnhancing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/65 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div 
        className="relative bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-2xl overflow-hidden flex flex-col my-8 max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Color stripe accent code */}
        <div className={`h-2 w-full bg-slate-200 flex`}>
          {COLORS_POOL.map((theme) => (
            <button
              key={theme}
              onClick={() => setColorTheme(theme)}
              className={`flex-1 transition-all hover:opacity-100 ${
                theme === "indigo" ? "bg-indigo-500" :
                theme === "rose" ? "bg-rose-500" :
                theme === "amber" ? "bg-amber-500" :
                theme === "emerald" ? "bg-emerald-500" :
                theme === "sky" ? "bg-sky-500" : "bg-slate-400"
              } ${colorTheme === theme ? "h-3 -translate-y-0.5" : "opacity-80"}`}
              title={`Đổi chủ đề màu: ${theme}`}
            />
          ))}
        </div>

        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <div>
            <span className="text-4xs text-slate-400 font-bold uppercase tracking-wider">
              {isEditMode ? "Chỉnh Sửa Thẻ Công Việc" : "Tạo Thẻ Công Việc Mới"}
            </span>
            <h3 className="font-bold text-slate-800 text-lg font-display">
              {title || <span className="text-slate-350 italic">Chưa đặt tiêu đề</span>}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          
          {/* Main Title Input */}
          <div className="space-y-1">
            <label className="text-2xs font-bold text-slate-500 uppercase tracking-wide">
              Đề mục công việc *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ví dụ: Thiết kế giao diện Dashboard"
              className="w-full px-3.5 py-2.5 text-sm font-semibold rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 bg-slate-50/30 transition-all font-display"
              required
            />
          </div>

          {/* Description */}
          <div className="space-y-1">
            <label className="text-2xs font-bold text-slate-500 uppercase tracking-wide">
              Mô tả chi tiết
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Mô tả cụ thể yêu cầu của công việc này hoặc ghi chú quan trọng..."
              rows={3}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 bg-slate-50/30 transition-all text-xs leading-relaxed"
            />
          </div>

          {/* Combined Options Grid (Stage, Priority, Date, Assignee) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50/60 p-4 rounded-2xl border border-slate-100">
            {/* Stage Selector */}
            <div className="space-y-1">
              <label className="text-3xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                <span>Trạng thái cột</span>
              </label>
              <select
                value={stage}
                onChange={(e) => setStage(e.target.value as StageType)}
                className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
              >
                <option value="backlog">Ý tưởng / Backlog</option>
                <option value="todo">Cần làm / ToDo</option>
                <option value="in_progress">⚡ Đang làm / In Progress</option>
                <option value="review">🔍 Kiểm thử / Review</option>
                <option value="done">🎉 Đã xong / Done</option>
              </select>
            </div>

            {/* Priority Selector */}
            <div className="space-y-1">
              <label className="text-3xs font-bold text-slate-500 uppercase tracking-wider">
                Độ ưu tiên
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as PriorityType)}
                className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
              >
                <option value="high">🔴 Cao (High)</option>
                <option value="medium">🟡 Trung bình (Medium)</option>
                <option value="low">🟢 Thấp (Low)</option>
              </select>
            </div>

            {/* Due Date */}
            <div className="space-y-1">
              <label className="text-3xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                <Calendar size={12} className="text-slate-400" />
                Hạn chót (Due Date)
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
              />
            </div>

            {/* Assignee Selection */}
            <div className="space-y-1">
              <label className="text-3xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                <User size={12} className="text-slate-400" />
                Phân công cho
              </label>
              <div className="flex gap-2">
                <select
                  value={assignee.name}
                  onChange={(e) => {
                    const found = ASSIGNEES_POOL.find(a => a.name === e.target.value);
                    if (found) setAssignee(found);
                  }}
                  className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
                >
                  {ASSIGNEES_POOL.map((a) => (
                    <option key={a.name} value={a.name}>
                      {a.name}
                    </option>
                  ))}
                </select>
                <img
                  src={assignee.avatarUrl}
                  alt={assignee.name}
                  referrerPolicy="no-referrer"
                  className="w-8 h-8 rounded-full border border-slate-200 shrink-0"
                />
              </div>
            </div>
          </div>

          {/* Tags Section */}
          <div className="space-y-2">
            <label className="text-2xs font-bold text-slate-500 uppercase tracking-wide flex items-center gap-1">
              <Tag size={12} className="text-indigo-500" />
              Nhãn chủ đề (Tags)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                placeholder="Nhập nhãn mới (ấn enter hoặc Thêm)"
                className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-indigo-500"
                onKeyDown={(e) => e.key === "Enter" && handleAddTag(e)}
              />
              <button
                type="button"
                onClick={handleAddTag}
                className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
              >
                Thêm
              </button>
            </div>
            {tags.length > 0 ? (
              <div className="flex flex-wrap gap-1 mt-1.5">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 text-2xs bg-indigo-50 text-indigo-700 font-semibold px-2 py-0.5 rounded-full border border-indigo-100"
                  >
                    #{tag}
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(tag)}
                      className="hover:text-red-500 p-0.5 rounded-full"
                    >
                      <X size={10} />
                    </button>
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-3xs text-slate-400 italic">Chưa gắn nhãn nào bôi nhạt thẻ.</p>
            )}
          </div>

          {/* Subtasks checklist section with Gemini AI smart integration */}
          <div className="space-y-3">
            <div className="flex flex-wrap justify-between items-center gap-2">
              <label className="text-2xs font-bold text-slate-500 uppercase tracking-wide flex items-center gap-1">
                <CheckSquare size={12} className="text-indigo-500" />
                Danh sách công việc phụ ({subtasks.length})
              </label>
              
              {/* Magic AI Button */}
              <button
                type="button"
                onClick={handleAIEnhance}
                disabled={isEnhancing}
                className="inline-flex items-center gap-1 text-3xs font-bold px-2.5 py-1 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white rounded-lg shadow-sm hover:shadow transition-all disabled:opacity-50 cursor-pointer"
              >
                <Sparkles size={11} className={`${isEnhancing ? "animate-spin" : ""}`} />
                {isEnhancing ? "AI Đang Tách Việc..." : "Ai Phân Rã Checklist"}
              </button>
            </div>

            {aiError && (
              <div className="text-2xs text-rose-600 bg-rose-50 border border-rose-100 p-2 rounded-lg">
                ⚠️ {aiError}
              </div>
            )}

            {/* List of subtasks */}
            {subtasks.length > 0 ? (
              <div className="space-y-2 max-h-[180px] overflow-y-auto pr-1">
                {subtasks.map((st) => (
                  <div
                    key={st.id}
                    className="flex justify-between items-center gap-2 p-2 bg-slate-50 hover:bg-slate-100/80 rounded-lg border border-slate-150/50 transition-all text-xs"
                  >
                    <button
                      type="button"
                      onClick={() => handleToggleSubtask(st.id)}
                      className="flex items-center gap-2 font-medium text-slate-700 flex-1 text-left"
                    >
                      {st.completed ? (
                        <CheckSquare size={15} className="text-emerald-500 shrink-0" />
                      ) : (
                        <Square size={15} className="text-slate-400 shrink-0" />
                      )}
                      <span className={st.completed ? "line-through text-slate-450" : ""}>
                        {st.title}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteSubtask(st.id)}
                      className="p-1 text-slate-450 hover:text-rose-600 rounded"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-3xs text-slate-400 italic bg-slate-50/50 p-4 rounded-xl border border-dashed border-slate-200 text-center">
                Chưa có công việc phụ nào ở đây. Nhấn nút AI ở trên để tự tạo tự động trong 2 giây!
              </p>
            )}

            {/* Add manual subtask */}
            <div className="flex gap-2">
              <input
                type="text"
                value={newSubtaskTitle}
                onChange={(e) => setNewSubtaskTitle(e.target.value)}
                placeholder="Thêm nhiệm vụ phụ thủ công..."
                className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-indigo-500"
                onKeyDown={(e) => e.key === "Enter" && handleAddSubtask()}
              />
              <button
                type="button"
                onClick={handleAddSubtask}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-900 text-white font-semibold text-xs rounded-lg transition-colors cursor-pointer"
              >
                Thêm việc
              </button>
            </div>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-slate-50/80 border-t border-slate-100 flex justify-between items-center">
          <div>
            {isEditMode && (
              <span className="text-3xs text-slate-400">
                Khởi tạo lúc: {new Date(task.createdAt).toLocaleString("vi-VN")}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 text-slate-600 hover:bg-slate-100 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
            >
              Hủy
            </button>
            <button
              onClick={handleSave}
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl shadow-sm hover:shadow transition-all cursor-pointer"
            >
              Cập nhật / Lưu
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}

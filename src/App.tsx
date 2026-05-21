import React, { useState, useEffect } from "react";
import { Stage, Task, StageType, PriorityType, Assignee, ProjectInfo, AIAnalysisResult } from "./types";
import { STAGES_CONFIG, INITIAL_TASKS, ASSIGNEES_POOL, COLORS_POOL } from "./initialData";
import KanbanColumn from "./components/KanbanColumn";
import TaskModal from "./components/TaskModal";

// Icons
import {
  Sparkles,
  Search,
  Filter,
  Plus,
  RefreshCw,
  Download,
  Upload,
  AlertTriangle,
  Flame,
  CheckCircle,
  HelpCircle,
  FileText,
  TrendingUp,
  BrainCircuit,
  Trash2,
  Calendar,
  X,
  Layers
} from "lucide-react";

export default function App() {
  // --- Persistent States ---
  const [tasks, setTasks] = useState<Task[]>([]);
  const [project, setProject] = useState<ProjectInfo>({
    name: "Bảng Kanban Dự Án",
    description: "Kéo thả trực quan, tối ưu chất lượng công việc và lập kế hoạch tức thì cùng Trợ lý AI"
  });

  // --- Filtering & UI States ---
  const [searchQuery, setSearchQuery] = useState("");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [assigneeFilter, setAssigneeFilter] = useState<string>("all");
  
  // --- Modals & Panels Controls ---
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalStageId, setModalStageId] = useState<StageType>("todo");

  // AI Planner Modal Panel
  const [isPlannerOpen, setIsPlannerOpen] = useState(false);
  const [plannerPrompt, setPlannerPrompt] = useState("");
  const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);
  const [plannerError, setPlannerError] = useState("");

  // AI Scrum Master Analytical Panel
  const [isAnalysisOpen, setIsAnalysisOpen] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<AIAnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState("");

  // Local storage loading once on mount
  useEffect(() => {
    try {
      const storedTasks = localStorage.getItem("kanban_tasks");
      if (storedTasks) {
        setTasks(JSON.parse(storedTasks));
      } else {
        setTasks(INITIAL_TASKS);
      }

      const storedProject = localStorage.getItem("kanban_project_info");
      if (storedProject) {
        setProject(JSON.parse(storedProject));
      }
    } catch (e) {
      console.error("Lỗi nạp trạng thái từ LocalStorage:", e);
      setTasks(INITIAL_TASKS);
    }
  }, []);

  // Sync back to local storage whenever tasks or project change
  useEffect(() => {
    if (tasks.length > 0) {
      localStorage.setItem("kanban_tasks", JSON.stringify(tasks));
    }
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem("kanban_project_info", JSON.stringify(project));
  }, [project]);

  // --- Drag & Drop Core Logic ---
  const [draggingTaskId, setDraggingTaskId] = useState<string | null>(null);

  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    setDraggingTaskId(taskId);
    e.dataTransfer.setData("text/plain", taskId);
    e.dataTransfer.effectAllowed = "move";
    
    // Slight opacity style to signal drag
    const element = document.getElementById(`task-card-${taskId}`);
    if (element) {
      setTimeout(() => {
        element.style.opacity = "0.4";
      }, 0);
    }
  };

  const handleDragEnd = (e: React.DragEvent) => {
    if (draggingTaskId) {
      const element = document.getElementById(`task-card-${draggingTaskId}`);
      if (element) {
        element.style.opacity = "1";
      }
    }
    setDraggingTaskId(null);
  };

  const handleDropTask = (taskId: string, targetStage: StageType) => {
    setTasks((prevTasks) => 
      prevTasks.map((t) => 
        t.id === taskId 
          ? { ...t, stage: targetStage } 
          : t
      )
    );
  };

  // --- Task CRUD & Updates ---
  const handleOpenNewTaskModal = (stageId: StageType) => {
    setSelectedTask(null);
    setModalStageId(stageId);
    setIsModalOpen(true);
  };

  const handleOpenEditTaskModal = (task: Task) => {
    setSelectedTask(task);
    setIsModalOpen(true);
  };

  const handleSaveTask = (savedTask: Task) => {
    const exists = tasks.some(t => t.id === savedTask.id);
    if (exists) {
      setTasks(tasks.map((t) => t.id === savedTask.id ? savedTask : t));
    } else {
      setTasks([...tasks, savedTask]);
    }
    setIsModalOpen(false);
  };

  const handleDeleteTask = (taskId: string) => {
    if (confirm("Bạn có chắc chắn muốn xóa công việc này không? Sau khi xóa sẽ không thể hoàn tác.")) {
      setTasks(tasks.filter(t => t.id !== taskId));
    }
  };

  // --- Reset to default presets ---
  const handleResetToDefault = () => {
    if (confirm("Mọi thẻ công việc của bạn sẽ được đặt lại về mẫu mặc định. Bạn có đồng ý không?")) {
      setTasks(INITIAL_TASKS);
      setProject({
        name: "Bảng Kanban Dự Án",
        description: "Kéo thả trực quan, tối ưu chất lượng công việc và lập kế hoạch tức thì cùng Trợ lý AI"
      });
      localStorage.removeItem("kanban_tasks");
      localStorage.removeItem("kanban_project_info");
      setAiAnalysis(null);
    }
  };

  // --- Backup: Export to JSON configuration ---
  const handleExportData = () => {
    try {
      const dataStr = JSON.stringify({ project, tasks }, null, 2);
      const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
      
      const exportFileDefaultName = `${project.name.toLowerCase().replace(/[^a-z0-9]/g, "_")}_kanban.json`;
      
      const linkElement = document.createElement('a');
      linkElement.setAttribute('href', dataUri);
      linkElement.setAttribute('download', exportFileDefaultName);
      linkElement.click();
    } catch (e) {
      alert("Đã xảy ra lỗi khi xuất file lưu trữ.");
    }
  };

  // --- Backup: Import JSON file ---
  const handleImportData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    if (e.target.files && e.target.files[0]) {
      fileReader.readAsText(e.target.files[0], "UTF-8");
      fileReader.onload = (event) => {
        try {
          const parsedData = JSON.parse(event.target?.result as string);
          if (parsedData && parsedData.tasks && Array.isArray(parsedData.tasks)) {
            setTasks(parsedData.tasks);
            if (parsedData.project) {
              setProject(parsedData.project);
            }
            alert("Đã nhập dữ liệu Kanban thành công!");
          } else {
            alert("Định dạng file lưu trữ không chính xác.");
          }
        } catch (err) {
          alert("Không thể giải mã nội dung file JSON nhập vào.");
        }
      };
    }
  };

  // --- AI Model integration: Generate Plan via Prompt ---
  const handleAIGeneratePlan = async () => {
    if (!plannerPrompt.trim()) {
      setPlannerError("Vui lòng cung cấp ý tưởng dự án của bạn.");
      return;
    }

    setIsGeneratingPlan(true);
    setPlannerError("");

    try {
      const response = await fetch("/api/ai/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ prompt: plannerPrompt.trim() })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Gặp sự cố khi gọi API tạo kế hoạch từ AI.");
      }

      const result = await response.json();
      
      // Setup Project info
      setProject({
        name: result.projectName || "Dự án mới từ AI",
        description: result.projectDescription || `Kế hoạch tự động cho ý tưởng "${plannerPrompt}"`
      });

      // Parse and construct correct Task structures from schema
      if (result.tasks && Array.isArray(result.tasks)) {
        const generatedTasks: Task[] = result.tasks.map((t: any, index: number) => {
          // Allocate a random avatar from the pool
          const randomAssignee = ASSIGNEES_POOL[index % ASSIGNEES_POOL.length];
          const color = COLORS_POOL[index % COLORS_POOL.length];
          
          return {
            id: `ai-task-${Date.now()}-${index}`,
            title: t.title || "Công việc không tiêu đề",
            description: t.description || "",
            stage: (t.stage || "todo") as StageType,
            priority: (t.priority || "medium") as PriorityType,
            tags: t.tags || ["AI-Plan"],
            dueDate: new Date(Date.now() + (index + 1) * 2 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
            assignee: randomAssignee,
            subtasks: (t.subtasks || []).map((sub: any, subIndex: number) => ({
              id: `ai-sub-${Date.now()}-${index}-${subIndex}`,
              title: sub.title || "Yêu cầu",
              completed: false
            })),
            colorTheme: color as any,
            createdAt: new Date().toISOString()
          };
        });

        setTasks(generatedTasks);
        setIsPlannerOpen(false);
        setPlannerPrompt("");
        // Reset old analyses
        setAiAnalysis(null);
      } else {
        throw new Error("Mẫu dữ liệu trả về từ mô phỏng không đồng bộ.");
      }
    } catch (err: any) {
      console.error(err);
      setPlannerError(err.message || "Đã xảy ra lỗi cục bộ khi truyền tải thông tin.");
    } finally {
      setIsGeneratingPlan(false);
    }
  };

  // --- AI Model integration: Analyze current board status ---
  const handleAIAnalyzeBoard = async () => {
    setIsAnalyzing(true);
    setAnalysisError("");
    setIsAnalysisOpen(true);

    try {
      const response = await fetch("/api/ai/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ tasks })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Không thể phân tích bảng Kanban từ máy chủ.");
      }

      const data = await response.json();
      setAiAnalysis({
        analysis: data.analysis,
        timestamp: new Date().toLocaleTimeString("vi-VN")
      });
    } catch (err: any) {
      console.error(err);
      setAnalysisError(err.message || "Gặp lỗi kết nối khi phân tích dữ liệu.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // --- Search & Filter pipeline ---
  const filteredTasks = tasks.filter((task) => {
    const matchesSearch = 
      task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesPriority = priorityFilter === "all" || task.priority === priorityFilter;
    const matchesAssignee = assigneeFilter === "all" || task.assignee.name === assigneeFilter;

    return matchesSearch && matchesPriority && matchesAssignee;
  });

  // Calculate high-level project analytics on active boards
  const totalTasks = tasks.length;
  const doneTasks = tasks.filter((t) => t.stage === "done").length;
  const inProgressTasks = tasks.filter((t) => t.stage === "in_progress").length;
  const todoTasks = tasks.filter((t) => t.stage === "todo").length;
  const reviewTasks = tasks.filter((t) => t.stage === "review").length;
  const completionPercentage = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;

  return (
    <div id="kanban-app-root" className="min-h-screen bg-slate-50/60 pb-12 flex flex-col font-sans transition-colors duration-250">
      
      {/* Dynamic Header */}
      <header className="bg-white border-b border-slate-200/80 sticky top-0 z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
          
          {/* Logo & Project description */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-600 to-violet-500 text-white flex items-center justify-center shadow-md shadow-indigo-200">
              <Layers size={22} className="stroke-[2.2]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={project.name}
                  onChange={(e) => setProject({ ...project, name: e.target.value })}
                  className="font-bold text-slate-800 text-lg md:text-xl font-display bg-transparent hover:bg-slate-100/80 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 rounded px-1 w-full max-w-[280px] md:max-w-[360px] transition-colors"
                  title="Nhấp đúp chuột để đổi tên dự án"
                />
              </div>
              <input
                type="text"
                value={project.description}
                onChange={(e) => setProject({ ...project, description: e.target.value })}
                className="text-xs text-slate-500 w-full max-w-[320px] md:max-w-[480px] bg-transparent hover:bg-slate-100/80 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 rounded px-1 mt-0.5 transition-colors block truncate"
                title="Nhấp để sửa mô tả ngắn"
              />
            </div>
          </div>

          {/* Action Hub */}
          <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
            {/* AI Planner trigger */}
            <button
              onClick={() => {
                setIsPlannerOpen(true);
                setPlannerError("");
              }}
              className="px-4 py-2 bg-gradient-to-r from-violet-600 via-indigo-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white text-xs font-bold rounded-xl shadow-lg shadow-indigo-100 flex items-center gap-1.5 cursor-pointer transition-all hover:scale-[1.02]"
            >
              <Sparkles size={14} className="animate-pulse" />
              💡 Nhờ AI Lên Kế Hoạch
            </button>

            {/* Smart Analytics analysis trigger */}
            <button
              onClick={handleAIAnalyzeBoard}
              className="px-3.5 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold rounded-xl border border-indigo-150 transition-colors flex items-center gap-1.5 cursor-pointer"
              title="Phân tích tiến trình và cảnh báo tắc nghẽn bằng AI"
            >
              <BrainCircuit size={14} />
              Chẩn Đoán Scrum AI
            </button>

            {/* Sub-actions dropdown tools */}
            <div className="flex items-center gap-1.5 bg-slate-100 p-1.5 rounded-xl border border-slate-200">
              {/* Import trigger */}
              <label 
                className="p-1 px-2 text-slate-600 hover:text-slate-900 rounded-md hover:bg-white transition-all text-3xs font-semibold cursor-pointer flex items-center gap-1"
                title="Khôi phục trạng thái từ File"
              >
                <Upload size={11} />
                Nhập
                <input
                  type="file"
                  accept=".json"
                  onChange={handleImportData}
                  className="hidden"
                />
              </label>

              <span className="text-slate-350 select-none">|</span>

              {/* Export trigger */}
              <button
                onClick={handleExportData}
                className="p-1 px-2 text-slate-600 hover:text-slate-900 rounded-md hover:bg-white transition-all text-3xs font-semibold cursor-pointer flex items-center gap-1"
                title="Lưu trữ cấu trúc bảng ra File JSON"
              >
                <Download size={11} />
                Xuất
              </button>

              <span className="text-slate-350 select-none">|</span>

              {/* Reset to initial trigger */}
              <button
                onClick={handleResetToDefault}
                className="p-1 text-slate-500 hover:text-rose-600 rounded-md hover:bg-white transition-all text-3xs"
                title="Đặt lại bảng gốc tự động"
              >
                <RefreshCw size={11} />
              </button>
            </div>
          </div>

        </div>
      </header>

      {/* Stats Indicators Banner Layout */}
      <section className="bg-slate-100/50 border-b border-slate-200/60 py-3.5 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          
          {/* Real-time statistics counters */}
          <div className="flex flex-wrap items-center gap-4 md:gap-6">
            <div className="flex items-center gap-3">
              <span className="text-2xs font-bold text-slate-500 uppercase tracking-widest block">Tiến độ chung:</span>
              <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-xl border border-slate-200">
                <span className="text-xs font-bold text-indigo-650">{completionPercentage}%</span>
                <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-150">
                  <div className="h-full bg-indigo-600 rounded-full transition-all duration-550" style={{ width: `${completionPercentage}%` }} />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3.5 text-2xs font-semibold text-slate-600 mt-1 md:mt-0">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-slate-400" /> Backlog: <strong>{tasks.filter(t => t.stage === 'backlog').length}</strong>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-indigo-500" /> ToDo: <strong>{todoTasks}</strong>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-500" /> Đang làm: <strong>{inProgressTasks}</strong>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-rose-500" /> Review: <strong>{reviewTasks}</strong>
              </span>
            </div>
          </div>

          {/* Prompt banner hint info */}
          <div className="text-3xs text-slate-450 bg-indigo-50/50 border border-indigo-100 px-3 py-1.5 rounded-xl flex items-center gap-1 w-full md:w-auto">
            <Sparkles size={11} className="text-indigo-500 stroke-[2]" />
            Mẹo: Kéo thả và thả các block thẻ để trực tiếp thay đổi Stage của thẻ.
          </div>

        </div>
      </section>

      {/* Dashboard Subheader & Filtering Control Bar */}
      <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 mt-6">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4">
          
          {/* Search form bar */}
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm kiếm công việc, mô tả hoặc tag nhãn..."
              className="w-full pl-10 pr-4 py-2 text-xs font-medium rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/15 focus:border-indigo-500 transition-all placeholder:text-slate-400"
            />
          </div>

          {/* Dropdown Filters row */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Priority filter */}
            <div className="flex items-center gap-1.5">
              <span className="text-3xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1 shrink-0">
                <Filter size={11} />
                Độ khẩn:
              </span>
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="bg-slate-50 border border-slate-200 text-slate-700 rounded-lg text-2xs px-2 py-1.5 focus:outline-none focus:border-indigo-500 font-medium cursor-pointer"
              >
                <option value="all">Tất cả thế lực</option>
                <option value="high">🔴 Cao nhất</option>
                <option value="medium">🟡 Vừa phải</option>
                <option value="low">🟢 Thấp</option>
              </select>
            </div>

            {/* Assignee filter value */}
            <div className="flex items-center gap-1.5">
              <span className="text-3xs font-bold text-slate-500 uppercase tracking-wider shrink-0">
                Thành viên:
              </span>
              <select
                value={assigneeFilter}
                onChange={(e) => setAssigneeFilter(e.target.value)}
                className="bg-slate-50 border border-slate-200 text-slate-700 rounded-lg text-2xs px-2 py-1.5 focus:outline-none focus:border-indigo-500 font-medium cursor-pointer"
              >
                <option value="all">Mọi người</option>
                {ASSIGNEES_POOL.map((as) => (
                  <option key={as.name} value={as.name}>
                    👤 {as.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Reset Filter indicator */}
            {(searchQuery || priorityFilter !== "all" || assigneeFilter !== "all") && (
              <button
                onClick={() => {
                  setSearchQuery("");
                  setPriorityFilter("all");
                  setAssigneeFilter("all");
                }}
                className="p-1 px-2.5 text-3xs font-semibold text-rose-600 hover:text-white bg-rose-50 hover:bg-rose-600 rounded-lg border border-rose-100 transition-colors"
              >
                Xóa lọc
              </button>
            )}

            {/* Direct Add Task Shortcut Button */}
            <button
              onClick={() => handleOpenNewTaskModal("todo")}
              className="md:ml-2.5 px-3 py-2 bg-slate-900 hover:bg-slate-800 text-white text-3xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Plus size={12} />
              Thêm Thẻ Mới
            </button>
          </div>

        </div>
      </section>

      {/* Main Grid Kanban Flow */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 mt-6 overflow-x-auto min-h-0">
        <div className="flex gap-4 md:gap-5 pb-6 overflow-x-auto h-full scroll-smooth" style={{ minHeight: 'calc(100vh - 280px)' }}>
          {STAGES_CONFIG.map((stage) => {
            const stageTasks = filteredTasks.filter((t) => t.stage === stage.id);
            return (
              <KanbanColumn
                key={stage.id}
                stage={stage}
                tasks={stageTasks}
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
                onDropTask={handleDropTask}
                onOpenDetails={handleOpenEditTaskModal}
                onDeleteTask={handleDeleteTask}
                onQuickAddTask={handleOpenNewTaskModal}
              />
            );
          })}
        </div>
      </main>

      {/* MODAL 1: Create or Edit Kanban Task Details */}
      {isModalOpen && (
        <TaskModal
          task={selectedTask}
          initialStageId={modalStageId}
          onClose={() => setIsModalOpen(false)}
          onSave={handleSaveTask}
        />
      )}

      {/* PANEL 2: AI Planner Setup Assistant Dialog */}
      {isPlannerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md animate-fade-in">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden border border-slate-200">
            <div className="px-6 py-4 border-b border-slate-100 bg-gradient-to-r from-violet-600 to-indigo-600 text-white flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Sparkles className="text-amber-300 animate-bounce" size={18} />
                <h3 className="font-bold font-display text-sm md:text-base">Trợ Lý AI Lên Kế Hoạch Dự Án</h3>
              </div>
              <button
                onClick={() => setIsPlannerOpen(false)}
                className="text-white hover:text-indigo-100 p-1 bg-white/10 hover:bg-white/25 rounded-md cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="p-4 bg-indigo-50 border border-indigo-100 rounded-xl space-y-2">
                <p className="text-xs text-indigo-800 leading-relaxed font-semibold">
                  🚀 Bạn đang muốn triển khai dự án gì? 
                </p>
                <p className="text-3xs text-indigo-600 leading-relaxed">
                  Nhập ý tưởng của bạn (ví dụ: "Viết ứng dụng giao đồ ăn", "Tổ chức tiệc sinh nhật bất ngờ", "Chiến dịch quảng cáo ra mắt sản phẩm mới"). AI của chúng tôi sẽ thiết kế và lập nên danh sách phân bố việc tương ứng từ backlog tới done!
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="text-2xs font-bold text-slate-500 uppercase tracking-wide">
                  Ý tưởng / Kế hoạch của bạn *
                </label>
                <textarea
                  value={plannerPrompt}
                  onChange={(e) => setPlannerPrompt(e.target.value)}
                  placeholder="Ví dụ: Thiết kế hành trình khai trương quán cafe trà sữa xinh xắn trong 3 tuần..."
                  rows={4}
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 bg-slate-50/30 transition-all placeholder:text-slate-400"
                  required
                />
              </div>

              {plannerError && (
                <div className="p-3 bg-rose-50 border border-rose-100 text-rose-700 text-2xs rounded-lg">
                  🔴 {plannerError}
                </div>
              )}

              <div className="flex items-center gap-2 text-4xs text-slate-450 italic justify-center">
                <Sparkles size={11} className="text-indigo-500" />
                Vận hành bởi Gemini 3.5 Flash siêu tốc của Google.
              </div>
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2.5">
              <button
                onClick={() => setIsPlannerOpen(false)}
                className="px-4 py-2 text-slate-500 hover:bg-slate-100 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
              >
                Hủy
              </button>
              <button
                onClick={handleAIGeneratePlan}
                disabled={isGeneratingPlan}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {isGeneratingPlan ? (
                  <>
                    <RefreshCw size={13} className="animate-spin" />
                    Đang Lập Kế Hoạch...
                  </>
                ) : (
                  <>
                    <Sparkles size={13} />
                    Dựng Bảng Kế Hoạch AI
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PANEL 3: AI Scrum Board Analysis Side Sheet Panel */}
      {isAnalysisOpen && (
        <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-white border-l border-slate-200 shadow-2xl flex flex-col animate-slide-in">
          {/* Panel Header */}
          <div className="px-6 py-5 border-b border-slate-100 bg-indigo-900 text-white flex justify-between items-center">
            <div className="flex items-center gap-2">
              <BrainCircuit className="text-amber-300 animate-pulse" size={18} />
              <h3 className="font-bold font-display text-sm md:text-base">Mã Phân Tích Scrum Master AI</h3>
            </div>
            <button
              onClick={() => setIsAnalysisOpen(false)}
              className="text-white hover:text-indigo-150 p-1.5 hover:bg-indigo-805 bg-white/10 rounded-lg cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>

          {/* Panel Body Content */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {isAnalyzing ? (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-4 py-20">
                <div className="w-12 h-12 rounded-full border-4 border-indigo-200 border-t-indigo-600 animate-spin" />
                <div className="space-y-1">
                  <p className="text-xs font-bold text-slate-800">Scrum Master AI đang chấm điểm...</p>
                  <p className="text-3xs text-slate-400">Đang quét phân bổ các thẻ và đọc thông tin nút thắt dự án</p>
                </div>
              </div>
            ) : analysisError ? (
              <div className="p-4 bg-rose-50 border border-rose-100 text-rose-700 text-xs rounded-xl space-y-2">
                <p className="font-bold">Nhận dạng lỗi xảy ra:</p>
                <p className="text-2xs">{analysisError}</p>
                <button
                  onClick={handleAIAnalyzeBoard}
                  className="mt-2 text-2xs font-bold text-rose-600 hover:underline flex items-center gap-1"
                >
                  <RefreshCw size={11} /> Thử lại
                </button>
              </div>
            ) : aiAnalysis ? (
              <div className="space-y-4">
                <div className="flex justify-between items-center bg-slate-50 p-3 rounded-lg border border-slate-150/60">
                  <span className="text-3xs text-slate-400 font-semibold uppercase">Lần cập nhật cuối</span>
                  <span className="text-3xs font-bold text-slate-700 bg-white border px-2 py-0.5 rounded">
                    ⏱️ Lúc {aiAnalysis.timestamp}
                  </span>
                </div>

                {/* AI Markdown response parsed visually */}
                <div className="prose prose-xs text-xs text-slate-700 leading-relaxed space-y-3.5">
                  <div className="bg-indigo-50/40 p-4 rounded-xl border border-indigo-100 text-slate-700 font-sans space-y-2 whitespace-pre-line text-2xs md:text-xs">
                    {aiAnalysis.analysis}
                  </div>
                </div>

                {/* Warning on empty high tasks */}
                {tasks.some(t => t.priority === "high" && t.stage !== "done") && (
                  <div className="p-3 bg-amber-50 border border-amber-100 rounded-xl flex gap-2.5 items-start">
                    <AlertTriangle className="text-amber-500 shrink-0 mt-0.5" size={15} />
                    <div className="text-3xs text-amber-800 leading-normal">
                      <strong className="font-bold">Cảnh báo từ Scrum Master:</strong> Nhiều thẻ độ ưu tiên <span className="font-bold underline text-amber-900">Cao (High)</span> chưa được đưa vào cột 'Đã xong'. Vui lòng điều chỉnh nguồn lực giải quyết các thẻ khẩn cấp này trước.
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-3 py-16">
                <BrainCircuit className="text-slate-300 stroke-[1.2]" size={42} />
                <p className="text-2xs font-semibold text-slate-500">Chưa có kết quả phân tích nào.</p>
                <button
                  onClick={handleAIAnalyzeBoard}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-all shadow-sm cursor-pointer"
                >
                  Nhấp để chạy chẩn đoán AI
                </button>
              </div>
            )}
          </div>

          <div className="px-6 py-4 bg-slate-50 border-t border-slate-100">
            <button
              onClick={() => setIsAnalysisOpen(false)}
              className="w-full py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold rounded-xl transition-colors cursor-pointer"
            >
              Đóng bảng phân tách
            </button>
          </div>
        </div>
      )}

      {/* Floating help section footer */}
      <footer className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 mt-12 text-center text-3xs text-slate-400 space-y-1">
        <p>© 2026 Bảng Kanban Thông Minh & Động Cơ Trợ Lý AI.</p>
        <p>Bảo toàn tính năng kéo thả trực quan theo đặc tính stages Agile quy định.</p>
      </footer>

    </div>
  );
}

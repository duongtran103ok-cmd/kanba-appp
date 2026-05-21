import { Stage, Task } from "./types";

export const STAGES_CONFIG: Stage[] = [
  {
    id: "backlog",
    title: "Ý tưởng",
    description: "Kế hoạch & yêu cầu chưa lên lịch",
    color: "bg-slate-500",
    borderColor: "border-slate-200 focus:border-slate-500",
    bgColor: "bg-slate-50/70"
  },
  {
    id: "todo",
    title: "Cần làm",
    description: "Hàng đợi công việc chuẩn bị thực hiện",
    color: "bg-indigo-500",
    borderColor: "border-indigo-200 focus:border-indigo-500",
    bgColor: "bg-indigo-50/40"
  },
  {
    id: "in_progress",
    title: "⚡ Đang làm",
    description: "Sáng tạo & giải quyết sự cố",
    color: "bg-amber-500",
    borderColor: "border-amber-200 focus:border-amber-500",
    bgColor: "bg-amber-50/40"
  },
  {
    id: "review",
    title: "🔍 Kiểm thử",
    description: "Đánh giá chất lượng & nghiệm thu",
    color: "bg-rose-500",
    borderColor: "border-rose-200 focus:border-rose-500",
    bgColor: "bg-rose-50/40"
  },
  {
    id: "done",
    title: "🎉 Đã xong",
    description: "Sản phẩm đầu ra đã nghiệm thu",
    color: "bg-emerald-500",
    borderColor: "border-emerald-200 focus:border-emerald-500",
    bgColor: "bg-emerald-50/40"
  }
];

export const INITIAL_TASKS: Task[] = [
  {
    id: "onboarding-1",
    title: "💡 Khám phá kéo thả thẻ công việc",
    description: "Hãy thử nhấn giữ thẻ này và di chuyển sang cột '⚡ Đang làm' hoặc '🎉 Đã xong'. Trực quan hóa tiến độ công việc của bạn tức thì!",
    stage: "todo",
    priority: "low",
    tags: ["Hướng dẫn", "Kéo Thả"],
    dueDate: "2026-05-31",
    assignee: {
      name: "Tú Anh",
      avatarUrl: "https://api.dicebear.com/7.x/adventurer/svg?seed=TuAnh"
    },
    subtasks: [
      { id: "sub-1-1", title: "Kéo thả thẻ", completed: false },
      { id: "sub-1-2", title: "Nhìn hiệu ứng di chuyển mượt mà", completed: false }
    ],
    colorTheme: "indigo",
    createdAt: new Date().toISOString()
  },
  {
    id: "onboarding-2",
    title: "🚀 Sử dụng Trợ lý AI thông minh",
    description: "Nhấn nút 'Nhờ AI Lên Kế Hoạch' ở góc trên bảng, nhập ý tưởng dự án mong muốn (ví dụ: 'Mở cửa hàng trà sữa', 'Viết ứng dụng di động') để AI tự động dựng sẵn toàn bộ sơ đồ các bước và thẻ công việc!",
    stage: "backlog",
    priority: "high",
    tags: ["Trí Tuệ Nhân Tạo", "Đỉnh Cao"],
    dueDate: "2026-05-25",
    assignee: {
      name: "Sơn Tùng",
      avatarUrl: "https://api.dicebear.com/7.x/adventurer/svg?seed=SonTung"
    },
    subtasks: [
      { id: "sub-2-1", title: "Thử tính năng AI Planner", completed: false },
      { id: "sub-2-2", title: "Đọc phân tích tiến độ từ Scrum Master AI", completed: false }
    ],
    colorTheme: "emerald",
    createdAt: new Date().toISOString()
  },
  {
    id: "onboarding-3",
    title: "📝 Chỉnh sửa chi tiết & Thêm danh sách phụ",
    description: "Nhấp đúp chuột hoặc chạm vào nút chỉnh sửa trên thẻ để đổi tên, mô tả, mức độ ưu tiên, ngày hết hạn hoặc gọi AI lập tự động danh sách các đầu việc nhỏ (checklist) chi tiết nhất.",
    stage: "in_progress",
    priority: "medium",
    tags: ["Tính năng", "Chi tiết"],
    dueDate: "2026-05-28",
    assignee: {
      name: "Phương Linh",
      avatarUrl: "https://api.dicebear.com/7.x/adventurer/svg?seed=PhuongLinh"
    },
    subtasks: [
      { id: "sub-3-1", title: "Nhấp chuột mở chi tiết", completed: true },
      { id: "sub-3-2", title: "Tích chọn hoàn thành công việc phụ", completed: false },
      { id: "sub-3-3", title: "Ấn nút AI để tự phân tách checklist", completed: false }
    ],
    colorTheme: "amber",
    createdAt: new Date().toISOString()
  },
  {
    id: "onboarding-4",
    title: "💾 Lưu trữ & Nhập/Xuất cấu trúc bảng",
    description: "Dữ liệu được lưu tự động trên trình duyệt của bạn (Local Storage) để không bị mất khi tải lại trang. Bạn có thể xuất ra file JSON làm backup hoặc chia sẻ với mọi người!",
    stage: "done",
    priority: "low",
    tags: ["Hệ thống", "Dữ liệu"],
    dueDate: "2026-05-21",
    assignee: {
      name: "Bảo Nam",
      avatarUrl: "https://api.dicebear.com/7.x/adventurer/svg?seed=BaoNam"
    },
    subtasks: [
      { id: "sub-4-1", title: "Lưu trữ tự động", completed: true },
      { id: "sub-4-2", title: "Xuất file JSON thành công", completed: true }
    ],
    colorTheme: "sky",
    createdAt: new Date().toISOString()
  }
];

export const ASSIGNEES_POOL = [
  { name: "Tú Anh", avatarUrl: "https://api.dicebear.com/7.x/adventurer/svg?seed=TuAnh" },
  { name: "Sơn Tùng", avatarUrl: "https://api.dicebear.com/7.x/adventurer/svg?seed=SonTung" },
  { name: "Phương Linh", avatarUrl: "https://api.dicebear.com/7.x/adventurer/svg?seed=PhuongLinh" },
  { name: "Bảo Nam", avatarUrl: "https://api.dicebear.com/7.x/adventurer/svg?seed=BaoNam" },
  { name: "Khánh Huyền", avatarUrl: "https://api.dicebear.com/7.x/adventurer/svg?seed=KhanhHuyen" }
];

export const COLORS_POOL: Array<'indigo' | 'rose' | 'amber' | 'emerald' | 'sky' | 'neutral'> = [
  "indigo",
  "rose",
  "amber",
  "emerald",
  "sky",
  "neutral"
];

import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

// Initialize GoogleGenAI client on the server side
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (apiKey) {
  ai = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
} else {
  console.warn("CẢNH BÁO: KEY GEMINI_API_KEY chưa được thiết lập. Các tính năng AI sẽ không khả dụng.");
}

// Enable parsing of JSON and urlencoded bodies
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Express API routers

/**
 * 1. API: AI Generate a full project with Kanban cards
 * Input: { prompt: string }
 * Output: Full initial tasks structure
 */
app.post("/api/ai/generate", async (req, res): Promise<any> => {
  const { prompt } = req.body;
  if (!prompt) {
    return res.status(400).json({ error: "Yêu cầu cung cấp thông tin dự án." });
  }

  if (!ai) {
    return res.status(503).json({ error: "Hệ thống AI chưa được cấu hình. Vui lòng thiết lập GEMINI_API_KEY trong cấu hình Secrets." });
  }

  try {
    const systemInstruction = `Bạn là một chuyên gia quản lý dự án Agile/Scrum tài ba. 
Nhiệm vụ của bạn là nhận vào ý tưởng dự án của người dùng và chuyển đổi nó thành một danh sách cực kỳ chi tiết các thẻ công việc (Kanban Tasks) phân bổ đều qua các giai đoạn (stages) khác nhau để bắt đầu làm việc.
Các stages khả dụng để phân loại bao gồm:
- 'backlog' (Ý tưởng/Kế hoạch xa)
- 'todo' (Cần làm sớm)
- 'in_progress' (Đang thực hiện)
- 'review' (Đang duyệt/Kiểm thử)
- 'done' (Đã hoàn thành)

Hãy phân bổ khoảng 6 đến 12 thẻ công việc thuộc các stages tương ứng sao cho trực quan, thực tế và dễ hiểu. Thuyết minh rõ ràng bằng tiếng Việt.`;

    const projectSchema = {
      type: Type.OBJECT,
      properties: {
        projectName: { type: Type.STRING, description: "Tên dự án ngắn gọn, trang nhã bằng tiếng Việt" },
        projectDescription: { type: Type.STRING, description: "Mô tả tổng quát mục tiêu của dự án" },
        tasks: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: "Tiêu đề công việc ngắn gọn, rõ ràng" },
              description: { type: Type.STRING, description: "Mô tả cụ thể nhiệm vụ của thẻ này" },
              stage: { type: Type.STRING, description: "Giai đoạn của thẻ: backlog, todo, in_progress, review, hoặc done" },
              priority: { type: Type.STRING, description: "Phải thuộc một trong ba giá trị: low, medium, hoặc high" },
              tags: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Nhãn phân biệt (ví dụ: Frontend, Backend, Thiết kế, Nội dung, Marketing, Cấu hình, v.v.) tối đa 2 tag mỗi task"
              },
              subtasks: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING, description: "Yêu cầu kiểm thử hoặc bước làm nhỏ" }
                  },
                  required: ["title"]
                },
                description: "Danh sách 2-4 đầu việc phụ cụ thể cần hoàn thành cho thẻ này"
              }
            },
            required: ["title", "description", "stage", "priority", "tags", "subtasks"]
          },
          description: "Mảng danh sách các thẻ công việc chi tiết"
        }
      },
      required: ["projectName", "projectDescription", "tasks"]
    };

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Hãy tạo sơ đồ tổ chức Kanban cho dự án/mục tiêu sau: "${prompt}"`,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: projectSchema,
        temperature: 1.0,
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("Không nhận được dữ liệu phản hồi từ AI Model.");
    }

    const data = JSON.parse(text.trim());
    return res.json(data);
  } catch (error: any) {
    console.error("Lỗi AI Generate:", error);
    return res.status(500).json({ error: "Lỗi tạo dự án từ AI: " + error.message });
  }
});

/**
 * 2. API: AI Analyze current Kanban board status and give recommendations
 * Input: { tasks: Array }
 * Output: Markdown analytics & tips
 */
app.post("/api/ai/analyze", async (req, res): Promise<any> => {
  const { tasks } = req.body;
  if (!tasks || !Array.isArray(tasks)) {
    return res.status(400).json({ error: "Yêu cầu cung cấp mảng dữ liệu thẻ công việc hiện tại." });
  }

  if (!ai) {
    return res.status(503).json({ error: "Hệ thống AI chưa được cấu hình. Vui lòng thiết lập GEMINI_API_KEY trong cấu hình Secrets." });
  }

  try {
    const tasksSummary = tasks.map(t => ({
      title: t.title,
      stage: t.stage,
      priority: t.priority,
      tags: t.tags || [],
      subtasksCount: t.subtasks?.length || 0,
      subtasksCompleted: t.subtasks?.filter((s: any) => s.completed).length || 0,
    }));

    const prompt = `Dưới đây là danh sách các thẻ công việc hiện có trên bảng Kanban của tôi:
${JSON.stringify(tasksSummary, null, 2)}

Hãy đóng vai trò một Scrum Master / Huấn luyện viên năng suất và đưa ra một bản phân tích dự án chi tiết, dễ hiểu bằng tiếng Việt (định dạng Markdown tuyệt đẹp):
1. Đánh giá tiến độ tổng quan (bao nhiêu % đã hoàn thành, nhận xét trạng thái phân bổ công việc giữa các cột).
2. Phát hiện các nút thắt cổ chai tiềm ẩn (ví dụ: quá nhiều thẻ ở 'in_progress', quá nhiều thẻ độ ưu tiên 'high' chưa giải quyết, cột 'review' bị tắc nghẽn, v.v.).
3. Đề xuất hành động cụ thể: Những thẻ công việc nào nên được ưu tiên xử lý ngay lập tức, cách phân chia việc hiệu quả hơn.
4. Một lời khích lệ ngắn, đầy cảm hứng tăng động lực cho thành viên làm việc!`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "Bạn là một Agile Scrum Master phân tích năng suất dự án. Hãy trả lời chi tiết và rõ ràng theo phong cách hiện đại, chuyên nghiệp, sử dụng biểu tượng cảm xúc phù hợp để làm báo cáo sinh động.",
        temperature: 0.7,
      }
    });

    return res.json({ analysis: response.text });
  } catch (error: any) {
    console.error("Lỗi AI Analyze:", error);
    return res.status(500).json({ error: "Lỗi phân tích dự án từ AI: " + error.message });
  }
});

/**
 * 3. API: AI Enhance a specific card with subtasks
 * Input: { title: string, description: string }
 * Output: { suggestedSubtasks: string[] }
 */
app.post("/api/ai/enhance", async (req, res): Promise<any> => {
  const { title, description } = req.body;
  if (!title) {
    return res.status(400).json({ error: "Yêu cầu cung cấp tiêu đề công việc." });
  }

  if (!ai) {
    return res.status(503).json({ error: "Hệ thống AI chưa được cấu hình. Vui lòng thiết lập GEMINI_API_KEY trong cấu hình Secrets." });
  }

  try {
    const systemInstruction = `Bạn là một trợ lý kỹ thuật chi tiết. Bạn nhận về tên một thẻ công việc và mô tả của nó, sau đó lên kế hoạch triển khai chi tiết bằng cách phân rã công việc đó thành một chuỗi từ 4 đến 6 công việc phụ nhỏ (subtasks) thực tế và dễ thực hiện nhất. Viết bằng tiếng Việt ngắn gọn.`;

    const subtasksSchema = {
      type: Type.OBJECT,
      properties: {
        suggestedSubtasks: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "Mảng danh sách các việc cần thực hiện cụ thể và thực tế"
        }
      },
      required: ["suggestedSubtasks"]
    };

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Hãy phân tách công việc này thành Checklist chi tiết:
Tiêu đề: "${title}"
Mô tả: "${description || 'Không có mô tả'}"`,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: subtasksSchema,
        temperature: 0.8,
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("Không nhận được dữ liệu checklist từ AI.");
    }

    const data = JSON.parse(text.trim());
    return res.json(data);
  } catch (error: any) {
    console.error("Lỗi AI Enhance:", error);
    return res.status(500).json({ error: "Lỗi lập checklist từ AI: " + error.message });
  }
});


// Configure development and production modes
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Development mode
    // Mount Vite dev server middleware to handle static files and hot reloading
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    
    app.use(vite.middlewares);
    console.log("Đã khởi chạy Vite Middleware cho môi trường Phát triển (Development).");
  } else {
    // Production mode
    // Serve client build artifacts directly from the dist directory
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Đã khởi chạy Express Static cho môi trường Sản phẩm (Production).");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`=== SERVER CHẠY THÀNH CÔNG ===`);
    console.log(`Đang lắng nghe tại địa chỉ: http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Không thể khởi động Server:", err);
});

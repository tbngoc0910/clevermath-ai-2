
import { GoogleGenAI, Type } from "@google/genai";
import { Question, StudentResult } from "../types";

export const generateMathQuestions = async (topic: string = "multiplication by 3", count: number = 3): Promise<Question[]> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate ${count} multiple-choice math questions for 3rd-grade students in Vietnamese. 
      The topic is: ${topic}.
      Make the tone fun and encouraging.
      Ensure the output is strictly JSON following the schema.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              text: { type: Type.STRING },
              options: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    text: { type: Type.STRING },
                    isCorrect: { type: Type.BOOLEAN }
                  },
                  required: ["id", "text", "isCorrect"]
                }
              },
              explanation: { type: Type.STRING },
              hint: { type: Type.STRING },
              level: { type: Type.INTEGER }
            },
            required: ["id", "text", "options"]
          }
        }
      }
    });

    if (response.text) {
      const data = JSON.parse(response.text) as Question[];
      return data.map((q, idx) => ({
        ...q,
        id: q.id || `gen-${Date.now()}-${idx}`,
        level: (q.level === 1 || q.level === 2 || q.level === 3) ? q.level : 2
      }));
    }
    return [];
  } catch (error) {
    console.error("Error generating questions:", error);
    return [];
  }
};

export const generateWorksheet = async (result: StudentResult): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const wrongAnswers = result.details
    .filter(d => !d.isCorrect)
    .map(d => d.questionText);

  const prompt = `Bạn là một giáo viên tiểu học tâm huyết. Hãy tạo nội dung PHIẾU BÀI TẬP PHỤ ĐẠO CÁ NHÂN cho học sinh.

YÊU CẦU BẮT BUỘC:
- NGÔN NGỮ: Sử dụng Tiếng Việt chuẩn, có đầy đủ dấu, hành văn nhẹ nhàng, khích lệ.
- ĐỊNH DẠNG: CHỈ DÙNG CHỮ VÀ SỐ. Tuyệt đối không dùng ký tự đặc biệt (*, #, _, ~, \`, >) hoặc định dạng Markdown.
- CẤU TRÚC PHIẾU:
  1. TIÊU ĐỀ: EM VUI HỌC TOÁN - PHIẾU BÀI TẬP PHỤ ĐẠO CÁ NHÂN
  2. THÔNG TIN: 
     - Họ và tên học sinh: ${result.studentName}
     - Chủ đề ôn tập: ${result.topic}
     - Ngày tạo phiếu: (Điền ngày hiện tại)
  3. LỜI NHẮN TỪ THẦY/CÔ: Nhận xét dựa trên kết quả (Đúng ${result.score}/${result.totalQuestions} câu). Hãy viết 2-3 câu khích lệ con cố gắng hơn.
  4. KIẾN THỨC CẦN NHỚ: Tóm tắt ngắn gọn quy tắc hoặc bảng tính liên quan đến chủ đề ${result.topic}.
  5. PHẦN BÀI TẬP ÔN LUYỆN: 
     - Tạo 5 câu hỏi trắc nghiệm mới.
     - Các câu hỏi phải tập trung vào các lỗi con đã gặp: ${wrongAnswers.length > 0 ? wrongAnswers.join(" | ") : "Ôn tập tổng hợp"}.
     - Mỗi câu hỏi có 4 phương án A, B, C, D rõ ràng.
  6. PHẦN KÝ TÊN: 
     - Chữ ký Giáo viên
     - Chữ ký Phụ huynh (Để phối hợp nhắc nhở con học bài).

DỮ LIỆU ĐẦU VÀO:
- Tên học sinh: ${result.studentName}
- Điểm số: ${result.score}/${result.totalQuestions}
- Chủ đề: ${result.topic}`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: prompt,
    });
    
    let cleanText = response.text || "";
    // Loại bỏ triệt để các ký tự định dạng markdown thường gặp để đảm bảo text thuần túy
    cleanText = cleanText.replace(/[*#_~`>]/g, ""); 
    
    return cleanText.trim();
  } catch (error) {
    console.error("Error generating worksheet:", error);
    return "Lỗi khi kết nối với AI. Vui lòng thử lại.";
  }
};

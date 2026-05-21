import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

let aiClient: GoogleGenAI | null = null;

function getGeminiClient() {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("未偵測到 GEMINI_API_KEY。請至 AI Studio 系統的 Settings > Secrets 開放並設定相應的 API 金鑰項目。");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// 聊天 API 端點
app.post("/api/chat", async (req: express.Request, res: express.Response): Promise<void> => {
  try {
    const { messages, systemInstruction } = req.body;

    if (!messages || !Array.isArray(messages)) {
       res.status(400).json({ error: "訊息格式不正確，必須是 messages 陣列。" });
       return;
    }

    const ai = getGeminiClient();

    // 呼叫 Gemini 3.5-flash，將對話歷史與系統提示指令傳入
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: messages,
      config: {
        systemInstruction: systemInstruction || "你是一位親切、專業、睿智的繁體中文客戶服務助理。",
        temperature: 0.7,
      },
    });

    const replyText = response.text || "親愛的使用者，很抱歉我一時間無法取得回覆內容。";

    res.json({ text: replyText });
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    res.status(500).json({
      error: error.message || "伺服器內部錯誤，無法取得對話回應。",
    });
  }
});

// 設定 Vite 中介軟體
const startServer = async () => {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
};

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});

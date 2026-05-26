import { GoogleGenAI } from "@google/genai";

// Vercel Serverless Function handler
export default async function handler(req: any, res: any) {
  // 處理 CORS 預檢請求
  if (req.method === "OPTIONS") {
    res.status(200).end();
    return;
  }

  if (req.method !== "POST") {
    res.status(405).json({ error: "Method Not Allowed" });
    return;
  }

  try {
    const { messages, systemInstruction, provider } = req.body;

    if (!messages || !Array.isArray(messages)) {
      res.status(400).json({ error: "訊息格式不正確，必須是 messages 陣列。" });
      return;
    }

    if (provider === "nvidia") {
      const apiKey = process.env.NVIDIA_API_KEY;
      if (!apiKey) {
        res.status(500).json({ error: "伺服器未偵測到 NVIDIA_API_KEY。請至 Vercel 後台設定該環境變數。" });
        return;
      }

      // 將前端傳入的對話歷史格式與系統提示詞轉換為 OpenAI/NVIDIA 相容的格式
      const openAIMessages = [];
      if (systemInstruction) {
        openAIMessages.push({ role: "system", content: systemInstruction });
      }
      for (const msg of messages) {
        const role = msg.role === "model" ? "assistant" : "user";
        const content = msg.parts.map((p: any) => p.text).join("\n");
        openAIMessages.push({ role, content });
      }

      // 呼叫 NVIDIA API (OpenAI 相容)
      const response = await fetch("https://integrate.api.nvidia.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "nvidia/nemotron-mini-4b-instruct",
          messages: openAIMessages,
          temperature: 0.7,
        }),
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`NVIDIA API 回傳錯誤: ${response.status} ${errText}`);
      }

      const data = await response.json();
      const replyText = data.choices?.[0]?.message?.content || "抱歉，NVIDIA 服務一時間無法取得回覆內容。";

      res.status(200).json({ text: replyText });
    } else {
      // 預設為 Google Gemini 服務
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        res.status(500).json({ error: "伺服器未偵測到 GEMINI_API_KEY。請至 Vercel 後台設定該環境變數。" });
        return;
      }

      // 初始化 Gemini SDK
      const ai = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });

      // 呼叫 Gemini 2.5-flash-lite
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-lite",
        contents: messages,
        config: {
          systemInstruction: systemInstruction || "你是一位親切、專業、睿智的繁體中文客戶服務助理。",
          temperature: 0.7,
        },
      });

      const replyText = response.text || "親愛的使用者，很抱歉我一時間無法取得回覆內容。";

      res.status(200).json({ text: replyText });
    }
  } catch (error: any) {
    console.error("Vercel Serverless Function Error:", error);
    res.status(500).json({
      error: error.message || "伺服器內部錯誤，無法取得對話回應。",
    });
  }
}

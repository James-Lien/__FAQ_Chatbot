import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

// 載入本地環境變數 (供本地開發 API 模擬使用)
dotenv.config({ path: '.env.local' });
dotenv.config();

// 本地 API 模擬中介軟體 (Vite Plugin)
function localApiMockPlugin() {
  return {
    name: 'local-api-mock',
    configureServer(server) {
      server.middlewares.use('/api/generate', async (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: 'Method Not Allowed' }));
          return;
        }

        let body = '';
        req.on('data', chunk => {
          body += chunk;
        });

        req.on('end', async () => {
          try {
            const { messages, systemInstruction, provider } = JSON.parse(body);

            if (!messages || !Array.isArray(messages)) {
              res.statusCode = 400;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: "訊息格式不正確，必須是 messages 陣列。" }));
              return;
            }

            if (provider === 'nvidia') {
              const apiKey = process.env.NVIDIA_API_KEY;
              if (!apiKey || apiKey.includes('你的_')) {
                res.statusCode = 500;
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify({ error: "本地開發環境未設定 NVIDIA_API_KEY，或尚未使用真實的金鑰。請在 .env.local 檔案中填寫真實金鑰。" }));
                return;
              }

              // 將對話歷史與人設轉成 OpenAI 規格
              const openAIMessages = [];
              if (systemInstruction) {
                openAIMessages.push({ role: 'system', content: systemInstruction });
              }
              for (const msg of messages) {
                const role = msg.role === 'model' ? 'assistant' : 'user';
                const content = msg.parts.map((p: any) => p.text).join('\n');
                openAIMessages.push({ role, content });
              }

              const apiResponse = await fetch('https://integrate.api.nvidia.com/v1/chat/completions', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  'Authorization': `Bearer ${apiKey}`
                },
                body: JSON.stringify({
                  model: 'nvidia/nemotron-mini-4b-instruct',
                  messages: openAIMessages,
                  temperature: 0.7,
                })
              });

              if (!apiResponse.ok) {
                const errText = await apiResponse.text();
                throw new Error(`NVIDIA API 回傳錯誤: ${apiResponse.status} ${errText}`);
              }

              const data = await apiResponse.json();
              const replyText = data.choices?.[0]?.message?.content || "抱歉，NVIDIA 服務一時間無法取得回覆內容。";

              res.statusCode = 200;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ text: replyText }));
            } else {
              // Google Gemini
              const apiKey = process.env.GEMINI_API_KEY;
              if (!apiKey || apiKey.includes('你的_')) {
                res.statusCode = 500;
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify({ error: "本地開發環境未設定 GEMINI_API_KEY，或尚未使用真實的金鑰。請在 .env.local 檔案中填寫真實金鑰。" }));
                return;
              }

              const ai = new GoogleGenAI({
                apiKey: apiKey,
                httpOptions: {
                  headers: {
                    'User-Agent': 'aistudio-build',
                  },
                },
              });

              const response = await ai.models.generateContent({
                model: 'gemini-3.5-flash',
                contents: messages,
                config: {
                  systemInstruction: systemInstruction || "你是一位親切、專業、睿智的繁體中文客戶服務助理。",
                  temperature: 0.7,
                },
              });

              const replyText = response.text || "親愛的使用者，很抱歉我一時間無法取得回覆內容。";

              res.statusCode = 200;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ text: replyText }));
            }
          } catch (err: any) {
            console.error("本地開發 API 錯誤:", err);
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: err.message || "本地開發 API 錯誤" }));
          }
        });
      });
    }
  };
}

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), localApiMockPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});

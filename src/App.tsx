import React, { useState, useEffect, useRef } from "react";
import { Message, PresetInstruction } from "./types";
import { DEFAULT_PRESETS } from "./constants";
import { ChatBubble } from "./components/ChatBubble";
import { InstructionEditor } from "./components/InstructionEditor";
import { QuickReplies } from "./components/QuickReplies";
import { 
  Bot, 
  User, 
  Send, 
  PlusCircle, 
  MessageSquare, 
  Trash2, 
  Sparkles, 
  ShieldCheck, 
  HelpCircle,
  Menu,
  ChevronRight,
  MonitorCheck,
  ChevronDown
} from "lucide-react";

interface ChatSession {
  id: string;
  title: string;
  presetId: string;
  systemInstructionCustom?: string;
  messages: Message[];
  createdAt: string;
}

export default function App() {
  // 對話 Sessions 狀態管理 (預設若無，自動建立一個)
  const [sessions, setSessions] = useState<ChatSession[]>(() => {
    const saved = localStorage.getItem("chatbot_sessions");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch (e) {
        console.error("Failed to parse sessions", e);
      }
    }
    
    // 初始化第一個預設對話
    const firstPreset = DEFAULT_PRESETS[0];
    return [{
      id: "session-1",
      title: "全新對話：萊拉小姐",
      presetId: firstPreset.id,
      messages: [
        {
          role: "model",
          parts: [{ text: `您好！我是您的專屬 AI 客服助理『${firstPreset.name}』。很高興今天有機會為您服務 😊\n請問有什麼我可以協助您的？` }]
        }
      ],
      createdAt: new Date().toLocaleTimeString("zh-TW", { hour: "2-digit", minute: "2-digit" })
    }];
  });

  const [activeSessionId, setActiveSessionId] = useState<string>(() => {
    return localStorage.getItem("chatbot_active_session_id") || "session-1";
  });

  const [provider, setProvider] = useState<'gemini' | 'nvidia'>(() => {
    return (localStorage.getItem("chatbot_provider") as 'gemini' | 'nvidia') || 'gemini';
  });

  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // 取得當前 Session
  const currentSession = sessions.find(s => s.id === activeSessionId) || sessions[0];
  const currentPreset = DEFAULT_PRESETS.find(p => p.id === currentSession.presetId) || DEFAULT_PRESETS[0];

  // 系統提示詞（支援使用者於 InstructionEditor 進階自訂）
  const systemInstruction = currentSession.systemInstructionCustom || currentPreset.systemInstruction;

  // 捲動對話之 Ref
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // 儲存 Sessions 至 localStorage
  useEffect(() => {
    localStorage.setItem("chatbot_sessions", JSON.stringify(sessions));
    localStorage.setItem("chatbot_active_session_id", activeSessionId);
    localStorage.setItem("chatbot_provider", provider);
  }, [sessions, activeSessionId, provider]);

  // 當訊息更新或 Loading 狀態改變，捲動到最下方
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [currentSession?.messages, isLoading]);

  // 新建對話 Session
  const handleNewSession = (preset: PresetInstruction = DEFAULT_PRESETS[0]) => {
    const newId = `session-${Date.now()}`;
    const newSession: ChatSession = {
      id: newId,
      title: `諮詢對話：${preset.name.split(" ")[0]}`,
      presetId: preset.id,
      messages: [
        {
          role: "model",
          parts: [{ text: `您好！我是您的專屬 AI 客服助理『${preset.name}』。很高興今天有機會為您服務 😊\n請問有什麼我可以協助您的？` }]
        }
      ],
      createdAt: new Date().toLocaleTimeString("zh-TW", { hour: "2-digit", minute: "2-digit" })
    };

    setSessions(prev => [newSession, ...prev]);
    setActiveSessionId(newId);
    setIsMobileSidebarOpen(false);
  };

  // 切換 Preset 時，應同步更新目前 Session 的預設與重置首條訊息
  const handlePresetChangeInSession = (preset: PresetInstruction) => {
    setSessions(prev => prev.map(s => {
      if (s.id === activeSessionId) {
        return {
          ...s,
          presetId: preset.id,
          systemInstructionCustom: undefined, // 切換 preset 時，清除特製自訂，使用新人設預設
          title: `諮詢對話：${preset.name.split(" ")[0]}`,
          messages: [
            {
              role: "model",
              parts: [{ text: `您好！我是您的專屬 AI 客服助理『${preset.name}』。很高興今天有機會為您服務 😊\n請問有什麼我可以協助您的？` }]
            }
          ]
        };
      }
      return s;
    }));
  };

  // 修改當前 Session 的自訂提示詞
  const handleCustomInstructionChange = (text: string) => {
    setSessions(prev => prev.map(s => {
      if (s.id === activeSessionId) {
        return {
          ...s,
          systemInstructionCustom: text
        };
      }
      return s;
    }));
  };

  // 清除當前 Session 的對話
  const handleClearCurrentSession = () => {
    setSessions(prev => prev.map(s => {
      if (s.id === activeSessionId) {
        return {
          ...s,
          messages: [
            {
              role: "model",
              parts: [{ text: `對話紀錄已清除，『${currentPreset.name}』隨時準備重新為您解答！有任何問題請隨時發問。` }]
            }
          ]
        };
      }
      return s;
    }));
  };

  // 清除所有 Sessions (重置)
  const handleClearAllSessions = () => {
    if (window.confirm("確定要清除所有對話紀錄並重置嗎？")) {
      const firstPreset = DEFAULT_PRESETS[0];
      const initialSession: ChatSession = {
        id: "session-1",
        title: "全新對話：萊拉小姐",
        presetId: firstPreset.id,
        messages: [
          {
            role: "model",
            parts: [{ text: `您好！我是您的專屬 AI 客服助理『${firstPreset.name}』。很高興今天有機會為您服務 😊\n請問有什麼我可以協助您的？` }]
          }
        ],
        createdAt: new Date().toLocaleTimeString("zh-TW", { hour: "2-digit", minute: "2-digit" })
      };
      setSessions([initialSession]);
      setActiveSessionId("session-1");
    }
  };

  // 傳送對話訊息
  const handleSendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isLoading) return;

    // 建立 User 訊息
    const userMessage: Message = {
      role: "user",
      parts: [{ text: trimmed }]
    };

    // 先將使用者訊息加入當前 Session 歷史
    const updatedMessages = [...currentSession.messages, userMessage];
    
    // 更新標題 (若只有一條訊息或仍為預設名稱時，可取使用者首句的前十個字作對話標題)
    let updatedTitle = currentSession.title;
    if (currentSession.messages.length <= 1) {
      updatedTitle = trimmed.length > 12 ? `${trimmed.substring(0, 11)}...` : trimmed;
    }

    setSessions(prev => prev.map(s => {
      if (s.id === activeSessionId) {
        return {
          ...s,
          title: updatedTitle,
          messages: updatedMessages
        };
      }
      return s;
    }));

    setInputText("");
    setIsLoading(true);

    try {
      // 呼叫伺服器 API
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: updatedMessages,
          systemInstruction: systemInstruction,
          provider: provider,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `Request failed with status ${response.status}`);
      }

      const data = await response.json();

      // 建立 AI Model 訊息
      const modelMessage: Message = {
        role: "model",
        parts: [{ text: data.text }]
      };

      setSessions(prev => prev.map(s => {
        if (s.id === activeSessionId) {
          return {
            ...s,
            messages: [...updatedMessages, modelMessage]
          };
        }
        return s;
      }));

    } catch (error: any) {
      console.error(error);
      const errorMessage: Message = {
        role: "model",
        parts: [{ text: `💥 **系統提示錯誤**：\n\n無法完成對話請求。錯誤原因：\n\`${error.message || "未知伺服器連線問題"}\`。\n\n請確認您的伺服器及 API 密鑰設置完好後重試。` }]
      };
      setSessions(prev => prev.map(s => {
        if (s.id === activeSessionId) {
          return {
            ...s,
            messages: [...updatedMessages, errorMessage]
          };
        }
        return s;
      }));
    } finally {
      setIsLoading(false);
    }
  };

  // 表單遞交
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSendMessage(inputText);
  };

  return (
    <div className="flex h-screen w-full bg-[#F1F5F9] font-sans overflow-hidden text-slate-800">
      
      {/* 1. 側邊欄 (Sidebar) - Professional Polish Palette: #1E293B */}
      <aside 
        className={`w-80 bg-[#1E293B] flex flex-col h-full text-slate-300 border-r border-slate-700/60 z-30 transition-transform duration-300 md:translate-x-0 absolute md:static 
          ${isMobileSidebarOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        {/* Sidebar Header */}
        <div className="p-6 flex items-center justify-between border-b border-slate-705/50">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-xl flex items-center justify-center shadow-lg shadow-teal-900/30">
              <Bot className="w-5.5 h-5.5 text-slate-900 stroke-[2.2]" />
            </div>
            <div>
              <span className="text-[17px] font-extrabold text-white tracking-wide block">智能客服系統</span>
              <span className="text-[10px] text-teal-400 tracking-wider font-semibold uppercase">Professional Standard</span>
            </div>
          </div>
          
          {/* 行動端關閉側欄按鈕 */}
          <button 
            onClick={() => setIsMobileSidebarOpen(false)}
            className="md:hidden p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white"
          >
            ✕
          </button>
        </div>

        {/* 建立新對話按鈕 */}
        <div className="p-4">
          <button
            onClick={() => handleNewSession(DEFAULT_PRESETS[0])}
            className="w-full flex items-center justify-center gap-2.5 p-3.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-semibold rounded-2xl text-sm transition-all shadow-md active:scale-98 cursor-pointer group"
          >
            <PlusCircle className="w-4.5 h-4.5 group-hover:rotate-90 transition-transform duration-200" />
            <span>開啟新客服對話</span>
          </button>
        </div>

        {/* 側欄主要滾動區：最近對話列表 */}
        <div className="flex-1 overflow-y-auto px-4 pb-4 space-y-5 scrollbar-thin scrollbar-thumb-slate-800">
          {/* 最近對話 */}
          <div className="space-y-2">
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-widest px-2.5">
              最近對話紀錄 ({sessions.length})
            </div>
            
            <nav className="space-y-1.5">
              {sessions.map((session) => {
                const isActive = session.id === activeSessionId;
                const sessionPreset = DEFAULT_PRESETS.find(p => p.id === session.presetId) || DEFAULT_PRESETS[0];
                return (
                  <div
                    key={session.id}
                    onClick={() => {
                      setActiveSessionId(session.id);
                      setIsMobileSidebarOpen(false);
                    }}
                    className={`flex items-center gap-3 p-3 rounded-2xl cursor-pointer group transition-all duration-150 border
                      ${isActive
                        ? "bg-slate-800/90 border-slate-700 text-white shadow-sm font-medium"
                        : "bg-transparent border-transparent hover:bg-slate-800/40 text-slate-400 hover:text-slate-200"
                      }`}
                  >
                    <span className="text-lg shrink-0">
                      {sessionPreset.avatar}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs truncate font-medium">{session.title}</p>
                      <p className="text-[10px] text-slate-500 font-mono mt-0.5">{session.createdAt}</p>
                    </div>
                    <ChevronRight className={`w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity ${isActive ? "text-emerald-400" : "text-slate-600"}`} />
                  </div>
                );
              })}
            </nav>
          </div>
        </div>

        {/* 側欄底部設定操作 */}
        <div className="p-4 border-t border-slate-800">
          <button
            onClick={handleClearAllSessions}
            className="w-full flex items-center justify-center gap-2 p-3 bg-slate-850 hover:bg-red-950/40 text-slate-400 hover:text-red-400 border border-slate-700/60 rounded-xl text-xs transition-all font-medium cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>清除所有歷史對話</span>
          </button>
        </div>
      </aside>

      {/* 遮罩，當行動版側欄開啟時 */}
      {isMobileSidebarOpen && (
        <div 
          onClick={() => setIsMobileSidebarOpen(false)}
          className="fixed inset-0 bg-black/50 z-20 md:hidden"
        />
      )}

      {/* 2. 主聊天視窗區域 (Main Canvas) */}
      <main className="flex-1 flex flex-col h-full bg-white relative overflow-hidden">
        
        {/* 主 Header */}
        <header className="h-16 border-b border-slate-100 flex items-center justify-between px-6 shrink-0 bg-white/95 backdrop-blur-md z-10">
          <div className="flex items-center gap-3">
            {/* 行動版漢堡排按鈕 */}
            <button
              onClick={() => setIsMobileSidebarOpen(true)}
              className="md:hidden p-1.5 -ml-1 rounded-xl hover:bg-slate-50 text-slate-600 shrink-0"
            >
              <Menu className="w-6 h-6" />
            </button>

            {/* AI 狀態標示 */}
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl leading-none select-none">{currentPreset.avatar}</span>
                <h1 className="text-sm font-bold text-slate-900 tracking-tight">
                  {currentPreset.name} 指導中
                </h1>
              </div>
              <div className="text-[11px] text-emerald-500 flex items-center gap-1 font-semibold mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>AI 客服助理已就緒</span>
              </div>
            </div>
          </div>

          {/* 右側操作面板 */}
          <div className="flex items-center gap-3">
            <button
              onClick={handleClearCurrentSession}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 text-xs font-semibold select-none transition-all cursor-pointer"
              title="重置當前對話紀錄"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">重置本對話</span>
            </button>

            <div className="relative flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 shadow-sm transition-all hover:bg-slate-100 focus-within:ring-2 focus-within:ring-emerald-500/25 focus-within:border-emerald-500 select-none">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600 mr-1.5 shrink-0" />
              <select
                id="ai-provider-select"
                value={provider}
                onChange={(e) => setProvider(e.target.value as 'gemini' | 'nvidia')}
                className="text-xs font-bold text-slate-700 bg-transparent border-none outline-none pr-6 cursor-pointer appearance-none font-sans shrink-0"
              >
                <option value="gemini">Google Gemini (gemini-2.5-flash-lite)</option>
                <option value="nvidia">NVIDIA (nemotron-mini-4b)</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2 text-slate-500">
                <ChevronDown className="w-3.5 h-3.5" />
              </div>
            </div>
          </div>
        </header>

        {/* 主要工作對話視窗滾動容器 */}
        <div className="flex-1 overflow-y-auto px-6 py-6 bg-[#F8FAFC] space-y-6 flex flex-col justify-between">
          
          <div className="space-y-6 flex-1">
            {/* 頂部：客服角色切換 (InstructionEditor) */}
            <InstructionEditor
              currentPreset={currentPreset}
              onPresetChange={handlePresetChangeInSession}
              systemInstruction={systemInstruction}
              onInstructionChange={handleCustomInstructionChange}
            />

            {/* 客服對話泡泡歷史 */}
            <div className="space-y-6">
              {currentSession.messages.map((msg, index) => (
                <ChatBubble
                  key={index}
                  sender={msg.role === "user" ? "user" : "bot"}
                  text={msg.parts[0]?.text || ""}
                  timestamp={currentSession.createdAt}
                  avatar={currentPreset.avatar}
                  botName={currentPreset.name.split(" ")[0]}
                />
              ))}

              {/* Loading AI 正在輸入動畫 */}
              {isLoading && (
                <div className="flex justify-start items-center gap-3 animate-pulse">
                  <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-slate-100 to-indigo-50 border border-slate-250 flex items-center justify-center text-lg shadow-sm">
                    {currentPreset.avatar}
                  </div>
                  <div className="bg-slate-200/60 px-4 py-2.5 rounded-2xl rounded-tl-sm flex items-center gap-1.5 border border-slate-100 shadow-[0_2px_8px_rgba(0,0,0,0.02)]">
                    <span className="text-xs text-slate-500 font-bold tracking-wide">
                      AI 正在分析與產生答覆中...
                    </span>
                    <span className="flex gap-0.5">
                      <span className="w-1 h-1 bg-slate-400 rounded-full animate-bounce delay-75"></span>
                      <span className="w-1 h-1 bg-slate-400 rounded-full animate-bounce delay-150"></span>
                      <span className="w-1 h-1 bg-slate-400 rounded-full animate-bounce delay-225"></span>
                    </span>
                  </div>
                </div>
              )}

              {/* 錨點 */}
              <div ref={messagesEndRef} />
            </div>
          </div>
        </div>

        {/* 下方控制區：推薦快捷語與輸入欄 */}
        <div className="p-6 bg-white border-t border-slate-100 shrink-0 space-y-4">
          <div className="max-w-4xl mx-auto space-y-4">
            {/* 快速回覆建議按鈕群 */}
            <QuickReplies
              prompts={currentPreset.quickPrompts}
              onPromptClick={handleSendMessage}
              disabled={isLoading}
            />

            {/* 輸入框 */}
            <form onSubmit={handleSubmit} className="flex gap-3 bg-slate-50 p-2.5 rounded-2xl border border-slate-200 ring-4 ring-slate-50/50">
              <input
                type="text"
                placeholder={`向 ${currentPreset.name.split(" ")[0]} 提問關於此業務...`}
                className="flex-1 bg-transparent px-4 text-[14.5px] outline-none placeholder:text-slate-400 text-slate-800 disabled:cursor-not-allowed"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                disabled={isLoading}
              />
              <button
                type="submit"
                disabled={isLoading || !inputText.trim()}
                className={`px-5 py-2.5 rounded-xl font-bold text-sm transition-all shadow-md flex items-center gap-2 cursor-pointer
                  ${isLoading || !inputText.trim()
                    ? "bg-slate-200 text-slate-400 cursor-not-allowed shadow-none"
                    : "bg-emerald-600 hover:bg-emerald-700 text-white hover:shadow-emerald-100"
                  }`}
              >
                <span>送出</span>
                <Send className="w-4 h-4" />
              </button>
            </form>

            <div className="flex items-center justify-between px-1.5">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-slate-300" />
                <span>Powered by {provider === "nvidia" ? "NVIDIA Nemotron" : "Google Gemini"} • 繁體中文金牌客服防範機制</span>
              </span>
              <span className="text-[10px] text-slate-400 font-mono">
                System Customizations: Enabled
              </span>
            </div>
          </div>
        </div>

      </main>
    </div>
  );
}

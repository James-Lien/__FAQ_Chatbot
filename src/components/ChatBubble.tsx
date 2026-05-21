import React from "react";
import { motion } from "motion/react";
import { MarkdownRenderer } from "./MarkdownRenderer";

interface ChatBubbleProps {
  sender: "user" | "bot";
  text: string;
  timestamp: string;
  avatar: string;
  botName: string;
}

export const ChatBubble: React.FC<ChatBubbleProps> = ({
  sender,
  text,
  timestamp,
  avatar,
  botName,
}) => {
  const isUser = sender === "user";

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className={`flex items-start gap-3 w-full max-w-[85%] ${
        isUser ? "ml-auto flex-row-reverse" : "mr-auto"
      }`}
    >
      {/* 頭像部分 */}
      <div
        className={`w-10 h-10 rounded-2xl flex items-center justify-center text-lg shadow-sm border shrink-0 
          ${isUser 
            ? "bg-gradient-to-br from-emerald-100 to-teal-50 border-emerald-200" 
            : "bg-gradient-to-br from-slate-100 to-indigo-50 border-slate-200"
          }`}
      >
        {isUser ? "👤" : avatar}
      </div>

      {/* 訊息氣泡主體 */}
      <div className={`flex flex-col gap-1 ${isUser ? "items-end" : "items-start"}`}>
        {/* 寄件者名稱 */}
        <span className="text-xs font-semibold text-slate-500 tracking-wide px-1">
          {isUser ? "您" : botName}
        </span>

        {/* 氣泡容器 */}
        <div
          className={`px-4 py-3 rounded-2xl shadow-[0_2px_8px_rgba(0,0,0,0.04)] text-[14.5px] border ${
            isUser
              ? "bg-gradient-to-tr from-emerald-600 to-teal-600 text-white border-emerald-500 rounded-tr-sm"
              : "bg-white/95 text-slate-800 border-slate-100 rounded-tl-sm"
          }`}
        >
          {isUser ? (
            <p className="whitespace-pre-wrap leading-relaxed break-words">{text}</p>
          ) : (
            <MarkdownRenderer content={text} />
          )}
        </div>

        {/* 時間 */}
        <span className="text-[10px] text-slate-400 font-mono tracking-wider px-1">
          {timestamp}
        </span>
      </div>
    </motion.div>
  );
};

import React from "react";
import { HelpCircle } from "lucide-react";

interface QuickRepliesProps {
  prompts: string[];
  onPromptClick: (prompt: string) => void;
  disabled: boolean;
}

export const QuickReplies: React.FC<QuickRepliesProps> = ({
  prompts,
  onPromptClick,
  disabled,
}) => {
  if (!prompts || prompts.length === 0) return null;

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-1 px-1">
        <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
        <span className="text-xs text-slate-400 font-semibold">
          常用諮詢範例（點選快速提問）:
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        {prompts.map((prompt, index) => (
          <button
            key={index}
            onClick={() => !disabled && onPromptClick(prompt)}
            disabled={disabled}
            className={`px-3.5 py-2 text-xs font-medium rounded-full border text-left transition-all duration-200 cursor-pointer
              ${disabled 
                ? "bg-slate-50 border-slate-100 text-slate-300 cursor-not-allowed" 
                : "bg-white hover:bg-emerald-50 border-slate-200 hover:border-emerald-300 text-slate-600 hover:text-emerald-700 active:scale-98 shadow-[0_1px_3px_rgba(0,0,0,0.02)]"
              }`}
          >
            {prompt}
          </button>
        ))}
      </div>
    </div>
  );
};

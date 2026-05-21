import React, { useState } from "react";
import { PresetInstruction } from "../types";
import { DEFAULT_PRESETS } from "../constants";
import { Sparkles, Sliders, Settings2, Info } from "lucide-react";

interface InstructionEditorProps {
  currentPreset: PresetInstruction;
  onPresetChange: (preset: PresetInstruction) => void;
  systemInstruction: string;
  onInstructionChange: (instruction: string) => void;
}

export const InstructionEditor: React.FC<InstructionEditorProps> = ({
  currentPreset,
  onPresetChange,
  systemInstruction,
  onInstructionChange,
}) => {
  const [showAdvanced, setShowAdvanced] = useState(false);

  return (
    <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-[0_4px_24px_rgba(0,0,0,0.03)] space-y-4">
      {/* 標題與說明 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600">
            <Settings2 className="w-4.5 h-4.5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-800">客服角色人設切換</h2>
            <p className="text-[11px] text-slate-400">一鍵切換不同問答情境或自訂規則</p>
          </div>
        </div>

        <button
          onClick={() => setShowAdvanced(!showAdvanced)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all duration-200
            ${showAdvanced 
              ? "bg-slate-100 text-slate-600" 
              : "bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
            }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          <span>{showAdvanced ? "收起自訂" : "進階修改"}</span>
        </button>
      </div>

      {/* 內建預設客服助理 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {DEFAULT_PRESETS.map((preset) => {
          const isSelected = preset.id === currentPreset.id;
          return (
            <button
              key={preset.id}
              onClick={() => onPresetChange(preset)}
              className={`p-4 rounded-2xl flex flex-col items-start gap-2.5 text-left border transition-all duration-200 cursor-pointer relative overflow-hidden group
                ${isSelected 
                  ? "bg-emerald-50/70 border-emerald-300 ring-2 ring-emerald-500/20" 
                  : "bg-slate-50/50 hover:bg-slate-50 border-slate-100 hover:border-slate-200"
                }`}
            >
              <div className="flex items-center gap-2">
                <span className="text-2xl">{preset.avatar}</span>
                <span className="font-bold text-sm text-slate-800">{preset.name}</span>
              </div>
              <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed leading-[1.45]">
                {preset.description}
              </p>
              {isSelected && (
                <div className="absolute top-1 right-1 w-3 h-3 rounded-full bg-emerald-500 ring-4 ring-emerald-100" />
              )}
            </button>
          );
        })}
      </div>

      {/* 進階自訂系統提示詞 / SYSTEM_INSTRUCTIONS */}
      {showAdvanced && (
        <div className="pt-3 border-t border-slate-100 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>自訂對話問答規則 (SYSTEM_INSTRUCTIONS)</span>
            </span>
          </div>
          <textarea
            value={systemInstruction}
            onChange={(e) => onInstructionChange(e.target.value)}
            className="w-full h-36 p-3.5 border border-slate-200 rounded-2xl text-xs text-slate-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 leading-relaxed font-mono transition-shadow shrink-0 resize-y"
            placeholder="請設定你希望 AI 扮演的角色與必須遵守的客服問答原則..."
          />
          <div className="flex items-start gap-1.5 text-[10px] text-slate-400 leading-normal pl-1">
            <Info className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
            <span>
              注意：當您手動修改上述提示詞後，系統預設的客服問答原則將會以此自訂內容為主。適用於模擬您實際公司的客製化官方客服！
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

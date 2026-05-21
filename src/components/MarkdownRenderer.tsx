import React from "react";

interface MarkdownRendererProps {
  content: string;
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content }) => {
  if (!content) return null;

  // 將整篇內容按行分開處理
  const lines = content.split("\n");

  const parseInlineStyles = (text: string) => {
    // 處理行內粗體 **bold**
    const boldRegex = /\*\*(.*?)\*\*/g;
    const parts = [];
    let lastIndex = 0;
    let match;

    while ((match = boldRegex.exec(text)) !== null) {
      const matchIndex = match.index;
      if (matchIndex > lastIndex) {
        parts.push(text.substring(lastIndex, matchIndex));
      }
      parts.push(
        <strong key={`bold-${matchIndex}`} className="font-semibold text-emerald-950 dark:text-white">
          {match[1]}
        </strong>
      );
      lastIndex = boldRegex.lastIndex;
    }

    if (lastIndex < text.length) {
      parts.push(text.substring(lastIndex));
    }

    // 將純文字字元與 HTML 代碼合併，支援行內微小樣式
    return parts.length > 0 ? (
      <>
        {parts.map((p, idx) => {
          if (typeof p === "string") {
            // 處理行內代碼 `code`
            const codeParts = p.split(/`(.*?)`/);
            return codeParts.map((cp, cIdx) => (
              cIdx % 2 === 1 ? (
                <code key={`code-${idx}-${cIdx}`} className="bg-gray-100 px-1.5 py-0.5 rounded font-mono text-pink-600 text-[13px] border border-gray-200">
                  {cp}
                </code>
              ) : (
                cp
              )
            ));
          }
          return p;
        })}
      </>
    ) : (
      text
    );
  };

  return (
    <div className="space-y-2 text-[14.5px] leading-relaxed text-gray-800 break-words antialiased">
      {lines.map((line, index) => {
        const trimmedLine = line.trim();

        // 1. 處理空行
        if (!trimmedLine) {
          return <div key={`empty-${index}`} className="h-1.5" />;
        }

        // 2. 處理數字列表項目 (如 "1. "、"2. ")
        const orderedListMatch = trimmedLine.match(/^(\d+)\.\s+(.*)$/);
        if (orderedListMatch) {
          const [, num, itemContent] = orderedListMatch;
          return (
            <div key={`ol-${index}`} className="flex items-start gap-2 pl-2">
              <span className="font-semibold text-emerald-600 select-none shrink-0 min-w-[20px] text-right">
                {num}.
              </span>
              <div className="flex-1 text-gray-700">{parseInlineStyles(itemContent)}</div>
            </div>
          );
        }

        // 3. 處理無序列表項目 (如 "- " 或 "* ")
        if (trimmedLine.startsWith("- ") || trimmedLine.startsWith("* ")) {
          const itemContent = trimmedLine.substring(2);
          return (
            <div key={`ul-${index}`} className="flex items-start gap-2 pl-2">
              <span className="text-emerald-500 font-bold select-none shrink-0">
                •
              </span>
              <div className="flex-1 text-gray-700">{parseInlineStyles(itemContent)}</div>
            </div>
          );
        }

        // 4. 處理標題 (如 "### 標題" 或 "## 標題")
        if (trimmedLine.startsWith("#")) {
          const level = (trimmedLine.match(/^#+/) || ["#"])[0].length;
          const headingText = trimmedLine.replace(/^#+\s*/, "");
          const headingStyle =
            level === 1
              ? "text-xl font-bold text-emerald-950 mt-3"
              : level === 2
              ? "text-lg font-bold text-emerald-950 mt-2"
              : "text-[15px] font-semibold text-emerald-900 mt-1";
          return (
            <div key={`header-${index}`} className={headingStyle}>
              {parseInlineStyles(headingText)}
            </div>
          );
        }

        // 5. 處理分隔線 "---" 
        if (trimmedLine === "---" || trimmedLine === "___" || trimmedLine === "***") {
          return <hr key={`hr-${index}`} className="my-3 border-gray-200" />;
        }

        // 6. 一般文字段落
        return (
          <p key={`p-${index}`} className="text-gray-700 my-0.5">
            {parseInlineStyles(line)}
          </p>
        );
      })}
    </div>
  );
};

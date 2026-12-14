import React, { useState, useEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../utils/api";
import { 
  Send, FileText, Bot, User, Bookmark, HelpCircle, 
  Sparkles, Layers, RefreshCw, BookmarkCheck
} from "lucide-react";

type Message = {
  id: number;
  sender: "user" | "ai";
  text: string;
  sources?: string[];
  bookmarked?: boolean;
  historyId?: number;
};

const MarkdownText: React.FC<{ text: string }> = ({ text }) => {
  const parts = text.split(/(```[\s\S]*?```|\*\*.*?\*\*|`.*?`|\n)/);
  return (
    <>
      {parts.map((part, index) => {
        if (part.startsWith("```")) {
          const content = part.replace(/^```[a-zA-Z]*\n/, "").replace(/```$/, "");
          return (
            <pre key={index} className="my-2 p-3 bg-slate-950 text-emerald-400 rounded-xl overflow-x-auto text-[10px] sm:text-xs font-mono border border-white/5">
              <code>{content}</code>
            </pre>
          );
        }
        if (part.startsWith("**") && part.endsWith("**")) {
          return <strong key={index} className="font-bold text-foreground">{part.slice(2, -2)}</strong>;
        }
        if (part.startsWith("`") && part.endsWith("`")) {
          return <code key={index} className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 font-mono text-xs">{part.slice(1, -1)}</code>;
        }
        if (part === "\n") {
          return <br key={index} />;
        }
        return part;
      })}
    </>
  );
};

type FileSelect = {
  id: number;
  filename: string;
};

export const PdfChat: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [files, setFiles] = useState<FileSelect[]>([]);
  const [selectedFileId, setSelectedFileId] = useState<number | "">("");
  
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      sender: "ai",
      text: "Hello! I am your AI study companion. Upload document notes in the **Uploads Center** and select them here to query them directly, or ask me any general scientific questions."
    }
  ]);
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Load uploaded files
  const loadFiles = async () => {
    try {
      const data = await api.upload.list();
      setFiles(data.map((f: any) => ({ id: f.id, filename: f.filename })));
      
      // Auto-select file if provided in query params
      const paramUploadId = searchParams.get("upload_id");
      if (paramUploadId) {
        setSelectedFileId(Number(paramUploadId));
      }
      
      // Auto-fill query if provided in query params
      const paramQuery = searchParams.get("query");
      if (paramQuery) {
        setInputText(decodeURIComponent(paramQuery));
      }
    } catch (err) {
      console.error("Error loading files list:", err);
    }
  };

  useEffect(() => {
    loadFiles();
  }, [searchParams]);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || loading) return;

    setError("");
    const userMsg = inputText.trim();
    setInputText("");
    
    // Append user message
    const userMsgId = Date.now();
    setMessages(prev => [...prev, { id: userMsgId, sender: "user", text: userMsg }]);
    setLoading(true);

    try {
      const fileIdVal = selectedFileId === "" ? undefined : Number(selectedFileId);
      const res = await api.chat.send(userMsg, fileIdVal);
      
      // Log study activity
      await api.dashboard.updateActivity({ hours_studied: 0.1 });

      // Append AI response
      setMessages(prev => [
        ...prev, 
        { 
          id: Date.now() + 1, 
          sender: "ai", 
          text: res.response,
          sources: res.sources 
        }
      ]);
    } catch (err: any) {
      setError(err.message || "Failed to communicate with AI.");
    } finally {
      setLoading(false);
    }
  };

  const handleToggleBookmarkMessage = async (msgId: number) => {
    // History bookmarking is done on history entries. For local chat, we simulate or query.
    // We'll update the local state.
    setMessages(prev => prev.map(m => {
      if (m.id === msgId) {
        return { ...m, bookmarked: !m.bookmarked };
      }
      return m;
    }));
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8.5rem)] relative space-y-4">
      {/* Top controls: Select note file */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl bg-card border border-border glass shadow">
        <div className="flex items-center gap-2">
          <Layers className="w-5 h-5 text-violet-500" />
          <h2 className="text-sm font-bold text-foreground font-primary">Study Reference Context</h2>
        </div>

        <select
          value={selectedFileId}
          onChange={(e) => setSelectedFileId(e.target.value === "" ? "" : Number(e.target.value))}
          className="w-full sm:w-64 px-3 py-2 rounded-xl border border-border bg-slate-950/40 text-foreground focus:outline-none focus:border-violet-500 text-xs font-semibold"
        >
          <option value="" className="bg-card">General Knowledgebase</option>
          {files.map((file) => (
            <option key={file.id} value={file.id} className="bg-card">
              📄 {file.filename}
            </option>
          ))}
        </select>
      </div>

      {/* Messages Scroll Box */}
      <div className="flex-1 overflow-y-auto p-4 rounded-2xl border border-border bg-slate-950/20 glass space-y-4">
        {messages.map((msg) => (
          <div 
            key={msg.id}
            className={`flex gap-3 max-w-3xl ${
              msg.sender === "user" ? "ml-auto flex-row-reverse" : "mr-auto"
            }`}
          >
            {/* Avatar bubble */}
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-white font-bold text-xs shadow ${
              msg.sender === "user" 
                ? "bg-gradient-to-tr from-violet-600 to-fuchsia-600" 
                : "bg-gradient-to-tr from-slate-800 to-slate-700 border border-white/5"
            }`}>
              {msg.sender === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4 text-violet-400" />}
            </div>

            {/* Content box */}
            <div className="space-y-2">
              <div className={`p-4 rounded-2xl text-xs sm:text-sm shadow-md leading-relaxed whitespace-pre-wrap ${
                msg.sender === "user"
                  ? "bg-violet-600 text-white rounded-tr-none"
                  : "bg-card border border-border text-foreground rounded-tl-none glass"
              }`}>
                <MarkdownText text={msg.text} />
              </div>

              {/* RAG Context Sources */}
              {msg.sources && msg.sources.length > 0 && (
                <details className="text-left text-xs bg-slate-900/40 dark:bg-slate-900/40 p-2.5 rounded-xl border border-white/5 max-w-lg">
                  <summary className="cursor-pointer font-bold text-violet-400 select-none">
                    View Source References ({msg.sources.length})
                  </summary>
                  <div className="mt-2 space-y-1.5 max-h-48 overflow-y-auto pr-1">
                    {msg.sources.map((src, sIdx) => (
                      <p key={sIdx} className="text-[10px] text-muted-foreground bg-slate-950/60 p-2 rounded-lg leading-normal">
                        <strong>Source segment {sIdx + 1}:</strong> {src}
                      </p>
                    ))}
                  </div>
                </details>
              )}
            </div>

            {/* Bookmark button */}
            {msg.sender === "ai" && (
              <button
                onClick={() => handleToggleBookmarkMessage(msg.id)}
                className="self-start mt-2 text-muted-foreground hover:text-amber-500 transition-colors"
                title="Bookmark Answer"
              >
                {msg.bookmarked ? (
                  <BookmarkCheck className="w-4 h-4 text-amber-500 fill-current" />
                ) : (
                  <Bookmark className="w-4 h-4" />
                )}
              </button>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex gap-3 max-w-md mr-auto">
            <div className="w-8 h-8 rounded-xl bg-slate-800 flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4 text-violet-400 animate-spin" />
            </div>
            <div className="p-4 rounded-2xl bg-card border border-border text-foreground rounded-tl-none glass">
              <div className="flex gap-1.5">
                <span className="w-1.5 h-1.5 bg-violet-600 rounded-full animate-bounce" />
                <span className="w-1.5 h-1.5 bg-violet-600 rounded-full animate-bounce [animation-delay:0.2s]" />
                <span className="w-1.5 h-1.5 bg-violet-600 rounded-full animate-bounce [animation-delay:0.4s]" />
              </div>
            </div>
          </div>
        )}

        {error && (
          <p className="text-center text-xs text-red-500 font-bold bg-red-500/10 p-2.5 rounded-xl border border-red-500/20 max-w-sm mx-auto">
            ⚠️ {error}
          </p>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input bar */}
      <form onSubmit={handleSendMessage} className="flex gap-2">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder={selectedFileId ? "Ask a question about the selected document..." : "Ask me anything..."}
          className="flex-1 px-4 py-3 rounded-2xl border border-border bg-card text-foreground placeholder-slate-500 focus:outline-none focus:border-violet-500 text-sm glass"
        />
        <button
          type="submit"
          disabled={!inputText.trim() || loading}
          className="px-4.5 py-3 rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white font-bold transition-all shadow glow-primary active:scale-95 disabled:opacity-50 shrink-0"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};

import React, { useState, useEffect } from "react";
import { api } from "../utils/api";
import { 
  Sparkles, FileText, Download, Printer, Copy, CheckCircle2, 
  HelpCircle, AlertCircle, Bookmark, BookOpen
} from "lucide-react";

type FileSelect = {
  id: number;
  filename: string;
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

export const RevisionNotes: React.FC = () => {
  const [files, setFiles] = useState<FileSelect[]>([]);
  const [selectedFileId, setSelectedFileId] = useState<number | "">("");
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  
  const [noteTitle, setNoteTitle] = useState("");
  const [noteContent, setNoteContent] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchFiles = async () => {
      try {
        const data = await api.upload.list();
        setFiles(data.map((f: any) => ({ id: f.id, filename: f.filename })));
      } catch (err) {
        console.error("Error loading files list:", err);
      }
    };
    fetchFiles();
  }, []);

  const handleGenerateRevision = async (action: "summarize" | "short-notes" | "important-topics" | "1page" | "5min" | "night_before") => {
    if (!selectedFileId) {
      setError("Please select a note document from your library first.");
      return;
    }

    setError("");
    setLoading(true);
    setNoteTitle("");
    setNoteContent("");

    try {
      const fileId = Number(selectedFileId);
      let res;
      if (action === "summarize") {
        res = await api.summary.summarize(fileId);
      } else if (action === "short-notes") {
        res = await api.summary.shortNotes(fileId);
      } else if (action === "important-topics") {
        res = await api.summary.importantTopics(fileId);
      } else {
        res = await api.summary.revision(fileId, action);
      }

      setNoteTitle(res.title);
      setNoteContent(res.content);
      
      // Update activity points (log study time)
      await api.dashboard.updateActivity({ hours_studied: 0.2 });
    } catch (err: any) {
      setError(err.message || "Failed to generate revision material.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!noteContent) return;
    navigator.clipboard.writeText(noteContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadTxt = () => {
    if (!noteContent) return;
    const blob = new Blob([noteContent], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${noteTitle.replace(/[^a-zA-Z0-9]/g, "_")}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8 pb-12 print:p-0">
      <div className="print:hidden">
        <h1 className="text-3xl font-extrabold text-foreground font-primary">Smart Revision Center</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Select uploaded materials to synthesize summaries, list important topics, or generate 5-minute revision card sheets.
        </p>
      </div>

      {/* Selector Dashboard Card */}
      <div className="p-6 rounded-3xl bg-card border border-border glass shadow-lg space-y-4 print:hidden">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-violet-500" />
            <span className="text-sm font-bold text-foreground">Select Reference Notes</span>
          </div>
          <select
            value={selectedFileId}
            onChange={(e) => setSelectedFileId(e.target.value === "" ? "" : Number(e.target.value))}
            className="w-full sm:w-80 px-3 py-2.5 rounded-xl border border-border bg-slate-950/40 text-foreground text-sm font-semibold"
          >
            <option value="">Choose a file from your library...</option>
            {files.map((file) => (
              <option key={file.id} value={file.id}>
                📄 {file.filename}
              </option>
            ))}
          </select>
        </div>

        {error && (
          <div className="p-3 text-xs bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl max-w-md">
            ⚠️ {error}
          </div>
        )}

        {/* Generate options grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-2">
          {[
            { id: "summarize", label: "Executive Summary" },
            { id: "short-notes", label: "Short Bullet Notes" },
            { id: "important-topics", label: "Important Topics" },
            { id: "1page", label: "1-Page Notes" },
            { id: "5min", label: "5-Min Sheet" },
            { id: "night_before", label: "Night Before Exam" },
          ].map((opt) => (
            <button
              key={opt.id}
              disabled={loading || !selectedFileId}
              onClick={() => handleGenerateRevision(opt.id as any)}
              className="py-2.5 px-3 border border-border rounded-xl text-xs font-bold text-muted-foreground hover:text-white hover:bg-violet-600 hover:border-violet-500 transition-all disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-muted-foreground shadow"
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Loading Display */}
      {loading && (
        <div className="p-8 rounded-3xl bg-card border border-border glass shadow-lg flex flex-col items-center justify-center min-h-[300px]">
          <div className="w-12 h-12 rounded-full border-4 border-violet-500/20 border-t-violet-500 animate-spin mb-4" />
          <p className="text-sm font-bold text-foreground font-primary">Synthesizing Notes...</p>
          <p className="text-xs text-muted-foreground mt-1">Extracting definitions, algorithms, and key summaries.</p>
        </div>
      )}

      {/* Output Notes Panel */}
      {noteContent && (
        <div className="p-6 rounded-3xl bg-card border border-border glass shadow-lg space-y-6 print:border-none print:shadow-none print:bg-transparent">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-4 print:hidden">
            <div>
              <span className="text-[10px] uppercase font-bold text-violet-500 tracking-wider">REVISION SHEET</span>
              <h2 className="text-base font-bold font-primary text-foreground truncate max-w-sm sm:max-w-md">{noteTitle}</h2>
            </div>
            <div className="flex items-center gap-2">
              <button 
                onClick={handleCopy}
                className="p-2 rounded-xl border border-border bg-slate-950/20 hover:bg-slate-950/40 text-muted-foreground hover:text-foreground transition-all"
                title="Copy Content"
              >
                {copied ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
              </button>
              <button 
                onClick={downloadTxt}
                className="px-3.5 py-1.5 rounded-xl border border-border bg-slate-950/20 hover:bg-slate-950/40 text-xs font-bold text-muted-foreground hover:text-foreground transition-all"
              >
                TXT
              </button>
              <button 
                onClick={() => window.print()}
                className="flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-violet-600 text-white font-bold text-xs shadow hover:bg-violet-500 transition-all"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print</span>
              </button>
            </div>
          </div>

          {/* Core Notes content */}
          <div className="prose dark:prose-invert max-w-none text-xs sm:text-sm text-left leading-relaxed whitespace-pre-wrap text-slate-300">
            <MarkdownText text={noteContent} />
          </div>
        </div>
      )}

      {!noteContent && !loading && (
        <div className="p-8 rounded-3xl bg-card border border-border glass shadow-lg flex flex-col items-center justify-center min-h-[300px]">
          <div className="w-12 h-12 rounded-xl bg-violet-500/10 flex items-center justify-center text-violet-600 mb-3">
            <FileText className="w-6 h-6" />
          </div>
          <p className="text-sm font-bold text-foreground">Revision manual empty</p>
          <p className="text-xs text-muted-foreground mt-1">
            Choose a reference file from your library and click any note style above to synthesize.
          </p>
        </div>
      )}
    </div>
  );
};

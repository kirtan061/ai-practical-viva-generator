import React, { useState } from "react";
import { api } from "../utils/api";
import { FileText, Download, Printer, Copy, CheckCircle2, Sparkles, BookOpen } from "lucide-react";

export const QuestionPaper: React.FC = () => {
  const [subject, setSubject] = useState("");
  const [paperStyle, setPaperStyle] = useState("University Style Paper"); // 'University Style Paper', 'Internal Exam', 'Practical Exam'
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [paperContent, setPaperContent] = useState("");
  const [copied, setCopied] = useState(false);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject) {
      setError("Please input a subject name.");
      return;
    }

    setError("");
    setLoading(true);
    setPaperContent("");

    const prompt = `Generate a complete, formal, college-level question paper for the subject:
Subject: ${subject}
Exam Format Style: ${paperStyle}

Structure the exam paper exactly like a university assessment:
- Header details containing: Subject Name, Code, Max Marks (100 or 50), Time Duration (3 hours or 2 hours), and specific instructions.
- PART A: 10 Short-answer questions (2 marks each) testing basic terminologies.
- PART B: 5 Medium-length analytical questions (6 marks each, with internal choice e.g., 'Either A or B').
- PART C: 2 Comprehensive long problems, code implementations, or architectural designs (15 marks each).

Format the output cleanly in markdown with distinct divider lines. Do not include answer keys in the main paper.`;

    try {
      const res = await api.chat.send(prompt);
      setPaperContent(res.response);
      
      // Update activity points
      await api.dashboard.updateActivity({ hours_studied: 0.15 });
    } catch (err: any) {
      setError(err.message || "Failed to generate question paper.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!paperContent) return;
    navigator.clipboard.writeText(paperContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadTxt = () => {
    if (!paperContent) return;
    const blob = new Blob([paperContent], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${paperStyle.replace(/[^a-zA-Z0-9]/g, "_")}_${subject.replace(/[^a-zA-Z0-9]/g, "_")}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8 pb-12 print:p-0">
      <div className="print:hidden">
        <h1 className="text-3xl font-extrabold text-foreground font-primary">Exam Paper Generator</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Generate professional University terminal papers, internal evaluation tests, or practical lab assessment sheets.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Settings Card */}
        <div className="p-6 rounded-3xl bg-card border border-border glass shadow-lg space-y-6 print:hidden">
          <h3 className="text-lg font-bold font-primary text-foreground">Configure Paper</h3>

          {error && (
            <div className="p-3 text-xs bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl">
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleGenerate} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">Subject Title</label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. Operating Systems"
                className="w-full px-3 py-2.5 rounded-xl border border-border bg-slate-950/40 text-foreground placeholder-slate-500 focus:outline-none focus:border-violet-500 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">Paper Format Style</label>
              <select
                value={paperStyle}
                onChange={(e) => setPaperStyle(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-border bg-slate-950/40 text-foreground text-sm font-semibold"
              >
                <option value="University Style Paper">University Term Paper (100m)</option>
                <option value="Internal Exam">Internal Assessment Test (50m)</option>
                <option value="Practical Exam">Practical Lab Exam (50m)</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex items-center justify-center gap-2 w-full py-3.5 mt-6 font-bold text-sm text-white bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 rounded-xl transition-all shadow glow-primary disabled:opacity-50"
            >
              {loading ? "Compiling paper..." : "Generate Paper"}
            </button>
          </form>
        </div>

        {/* Paper Display Panel */}
        <div className="lg:col-span-2 space-y-6">
          {loading && (
            <div className="p-8 rounded-3xl bg-card border border-border glass shadow-lg flex flex-col items-center justify-center min-h-[300px]">
              <div className="w-12 h-12 rounded-full border-4 border-violet-500/20 border-t-violet-500 animate-spin mb-4" />
              <p className="text-sm font-bold text-foreground font-primary">Compiling Exam Paper...</p>
              <p className="text-xs text-muted-foreground mt-1">Checking curriculum standards and structuring sections.</p>
            </div>
          )}

          {paperContent && (
            <div className="p-6 rounded-3xl bg-card border border-border glass shadow-lg space-y-6 print:border-none print:shadow-none print:bg-transparent">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-4 print:hidden">
                <div>
                  <span className="text-[10px] uppercase font-bold text-violet-500 tracking-wider">GENERATED ASSESSMENT</span>
                  <h2 className="text-base font-bold font-primary text-foreground truncate max-w-xs sm:max-w-md">{subject}</h2>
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
                    <span>Print Paper</span>
                  </button>
                </div>
              </div>

              {/* Printable Header */}
              <div className="hidden print:block text-center border-b-2 border-double border-slate-900 pb-4 mb-6 font-serif">
                <h1 className="text-xl font-bold uppercase tracking-wide text-slate-900">ACADEMIQ BOARD OF EXAMINATIONS</h1>
                <p className="text-xs uppercase font-bold text-slate-700 mt-1">Terminal Assessment / Theory Paper</p>
                <div className="grid grid-cols-2 text-left text-xs font-semibold mt-4 gap-y-2 border-t border-slate-300 pt-3">
                  <div><strong>Subject:</strong> {subject}</div>
                  <div><strong>Style:</strong> {paperStyle}</div>
                  <div><strong>Max Marks:</strong> {paperStyle.includes("100") || paperStyle.includes("University") ? "100 Marks" : "50 Marks"}</div>
                  <div><strong>Duration:</strong> {paperStyle.includes("Practical") || paperStyle.includes("Internal") ? "2 Hours" : "3 Hours"}</div>
                </div>
                <div className="border-t border-slate-300 pt-2 text-[10px] italic text-slate-600 text-left mt-2">
                  Instructions: Answer all sections. Read the questions carefully before writing your answers.
                </div>
              </div>

              {/* Exam paper text box */}
              <div className="p-6 rounded-2xl bg-white text-slate-900 border border-slate-300 font-serif text-left leading-relaxed whitespace-pre-wrap max-h-[500px] overflow-y-auto print:max-h-none print:overflow-visible print:border-none print:p-0">
                {paperContent}
              </div>
            </div>
          )}

          {!paperContent && !loading && (
            <div className="p-8 rounded-3xl bg-card border border-border glass shadow-lg flex flex-col items-center justify-center min-h-[300px]">
              <div className="w-12 h-12 rounded-xl bg-violet-500/10 flex items-center justify-center text-violet-600 mb-3">
                <FileText className="w-6 h-6" />
              </div>
              <p className="text-sm font-bold text-foreground">Exam paper empty</p>
              <p className="text-xs text-muted-foreground mt-1">
                Enter your subject title at the side and click **Generate Paper** to format.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

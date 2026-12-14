import React, { useState } from "react";
import { api } from "../utils/api";
import { FileText, Download, Sparkles, BookOpen, Printer, Copy, CheckCircle2 } from "lucide-react";

export const AssignmentGenerator: React.FC = () => {
  const [subject, setSubject] = useState("");
  const [topic, setTopic] = useState("");
  const [assignmentType, setAssignmentType] = useState("Assignment"); // 'Assignment', 'Report', 'Synopsis', 'Experiment'
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState("");
  const [copied, setCopied] = useState(false);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject || !topic) {
      setError("Please fill in both the Subject and Topic.");
      return;
    }

    setError("");
    setLoading(true);
    setResult("");

    try {
      // In python api, we will add an endpoint under /api/practical/assignment
      // For now, we will query via a custom fetch client in api.ts or practical endpoint
      // We will make a call using the practical router
      // Since we need to write the route, let's call our api wrapper
      // We'll update api.ts to expose api.practical.generateAssignment shortly
      const response = await fetch("http://localhost:8000/api/practical/assignment", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("token")}`
        },
        body: JSON.stringify({
          subject,
          topic,
          type: assignmentType
        })
      });

      if (!response.ok) {
        throw new Error("Failed to generate assignment. Please try again.");
      }

      const data = await response.json();
      setResult(data.content);
      
      // Update activity points (log study time)
      await api.dashboard.updateActivity({ hours_studied: 0.25 });
    } catch (err: any) {
      setError(err.message || "Failed to generate assignment.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!result) return;
    navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadFile = (format: "txt" | "docx") => {
    if (!result) return;
    const blob = new Blob([result], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${assignmentType}_${subject}_${topic}.${format}`.replace(/[^a-zA-Z0-9_.]/g, "_");
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8 pb-12 print:p-0">
      <div className="print:hidden">
        <h1 className="text-3xl font-extrabold text-foreground font-primary">Assignment & Report Builder</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Create structured term assignments, technical synopses, and experiment records based on academic subject criteria.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Configure Panel */}
        <div className="p-6 rounded-3xl bg-card border border-border glass shadow-lg space-y-6 print:hidden">
          <h3 className="text-lg font-bold font-primary text-foreground">Configure Document</h3>

          {error && (
            <div className="p-3 text-xs bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl">
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleGenerate} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">Subject Name</label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. Database Management Systems"
                className="w-full px-3 py-2.5 rounded-xl border border-border bg-slate-950/40 text-foreground placeholder-slate-500 focus:outline-none focus:border-violet-500 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">Topic Title</label>
              <input
                type="text"
                required
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. ACID Properties & Transaction Management"
                className="w-full px-3 py-2.5 rounded-xl border border-border bg-slate-950/40 text-foreground placeholder-slate-500 focus:outline-none focus:border-violet-500 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">Document Type</label>
              <div className="grid grid-cols-2 gap-2">
                {["Assignment", "Report", "Synopsis", "Experiment"].map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setAssignmentType(type)}
                    className={`py-2 rounded-xl text-xs font-bold border transition-colors ${
                      assignmentType === type
                        ? "bg-violet-600 border-violet-500 text-white"
                        : "border-border bg-slate-950/20 text-muted-foreground hover:bg-slate-950/40"
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex items-center justify-center gap-2 w-full py-3.5 mt-6 font-bold text-sm text-white bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 rounded-xl transition-all shadow glow-primary disabled:opacity-50"
            >
              {loading ? "Drafting Content..." : "Generate Document"}
            </button>
          </form>
        </div>

        {/* Output Panel */}
        <div className="lg:col-span-2 space-y-6">
          {loading && (
            <div className="p-8 rounded-3xl bg-card border border-border glass shadow-lg flex flex-col items-center justify-center min-h-[300px]">
              <div className="w-12 h-12 rounded-full border-4 border-violet-500/20 border-t-violet-500 animate-spin mb-4" />
              <p className="text-sm font-bold text-foreground font-primary">Drafting Academic Document...</p>
              <p className="text-xs text-muted-foreground mt-1">AI is writing introduction, theory, and references.</p>
            </div>
          )}

          {result && (
            <div className="p-6 rounded-3xl bg-card border border-border glass shadow-lg space-y-6 print:border-none print:bg-transparent print:shadow-none">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-4 print:hidden">
                <div>
                  <span className="text-[10px] uppercase font-bold text-violet-500 tracking-wider">GENERATED {assignmentType.toUpperCase()}</span>
                  <h2 className="text-base font-bold font-primary text-foreground truncate max-w-xs sm:max-w-md">{topic}</h2>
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
                    onClick={() => downloadFile("txt")}
                    className="px-3 py-1.5 rounded-xl border border-border bg-slate-950/20 hover:bg-slate-950/40 text-xs font-bold text-muted-foreground hover:text-foreground transition-all"
                  >
                    TXT
                  </button>
                  <button 
                    onClick={() => downloadFile("docx")}
                    className="px-3 py-1.5 rounded-xl border border-border bg-slate-950/20 hover:bg-slate-950/40 text-xs font-bold text-muted-foreground hover:text-foreground transition-all"
                  >
                    DOCX
                  </button>
                  <button 
                    onClick={() => window.print()}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-violet-600 text-white font-bold text-xs shadow hover:bg-violet-500 transition-all"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print</span>
                  </button>
                </div>
              </div>

              {/* Assignment Markdown Document */}
              <div className="prose dark:prose-invert max-w-none text-xs sm:text-sm text-left leading-relaxed whitespace-pre-wrap text-slate-300">
                {result}
              </div>
            </div>
          )}

          {!result && !loading && (
            <div className="p-8 rounded-3xl bg-card border border-border glass shadow-lg flex flex-col items-center justify-center min-h-[300px]">
              <div className="w-12 h-12 rounded-xl bg-violet-500/10 flex items-center justify-center text-violet-600 mb-3">
                <FileText className="w-6 h-6" />
              </div>
              <p className="text-sm font-bold text-foreground">Document Sheet Empty</p>
              <p className="text-xs text-muted-foreground mt-1">
                Configure your subject, topic name, select the document type, and click **Generate**
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

import React, { useState } from "react";
import { api } from "../utils/api";
import { 
  FileText, Code, Settings, Sparkles, Download, 
  BookOpen, ChevronRight, Copy, Terminal, CheckCircle2
} from "lucide-react";

type PracticalData = {
  aim: string;
  theory: string;
  algorithm: string;
  flowchart: string;
  code: string;
  explanation: string;
  output: string;
  conclusion: string;
  advantages: string;
  disadvantages: string;
  applications: string;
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

export const PracticalGenerator: React.FC = () => {
  const [subject, setSubject] = useState("");
  const [unit, setUnit] = useState("");
  const [topic, setTopic] = useState("");
  const [language, setLanguage] = useState("Python");
  const [difficulty, setDifficulty] = useState("Medium");
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [report, setReport] = useState<PracticalData | null>(null);
  const [activeTab, setActiveTab] = useState<"manual" | "algorithm" | "code" | "applications">("manual");
  const [copied, setCopied] = useState(false);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject || !unit || !topic) {
      setError("Please fill in the Subject, Unit, and Topic/Experiment.");
      return;
    }
    
    setError("");
    setLoading(true);
    setReport(null);

    try {
      const data = await api.practical.generate({
        subject,
        unit,
        topic,
        language,
        difficulty
      });
      setReport(data);
      
      // Update activity points (log study time)
      await api.dashboard.updateActivity({ hours_studied: 0.2 });
    } catch (err: any) {
      setError(err.message || "Failed to generate practical manual.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopyCode = () => {
    if (!report) return;
    navigator.clipboard.writeText(report.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadFile = (format: "txt" | "docx") => {
    if (!report) return;
    
    const title = `${subject}_${topic}`.replace(/[^a-zA-Z0-9]/g, "_");
    const content = `
AIM:
${report.aim}

THEORY:
${report.theory}

ALGORITHM:
${report.algorithm}

MERMAID FLOWCHART:
${report.flowchart}

IMPLEMENTATION CODE (${language}):
${report.code}

CODE EXPLANATION:
${report.explanation}

OUTPUT PREVIEW:
${report.output}

CONCLUSION:
${report.conclusion}

ADVANTAGES:
${report.advantages}

DISADVANTAGES:
${report.disadvantages}

APPLICATIONS:
${report.applications}
`;

    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${title}.${format}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handlePrintPDF = () => {
    window.print();
  };

  return (
    <div className="space-y-8 pb-12 print:p-0">
      <div className="print:hidden">
        <h1 className="text-3xl font-extrabold text-foreground font-primary">Practical manual Generator</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Generate high-fidelity lab records including flowchart structures, algorithm explanations, and compilable source code.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Input Parameters Box */}
        <div className="p-6 rounded-3xl bg-card border border-border glass shadow-lg space-y-6 print:hidden">
          <h3 className="text-lg font-bold font-primary text-foreground">Configure Experiment</h3>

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
                placeholder="e.g. Data Structures & Algorithms"
                className="w-full px-3 py-2.5 rounded-xl border border-border bg-slate-950/40 text-foreground placeholder-slate-500 focus:outline-none focus:border-violet-500 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">Unit / Module</label>
                <input
                  type="text"
                  required
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  placeholder="e.g. Unit 3"
                  className="w-full px-3 py-2.5 rounded-xl border border-border bg-slate-950/40 text-foreground placeholder-slate-500 focus:outline-none focus:border-violet-500 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">Language</label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-border bg-slate-950/40 text-foreground focus:outline-none focus:border-violet-500 text-sm"
                >
                  <option value="Python" className="bg-card">Python</option>
                  <option value="C++" className="bg-card">C++</option>
                  <option value="Java" className="bg-card">Java</option>
                  <option value="C" className="bg-card">C</option>
                  <option value="JavaScript" className="bg-card">JavaScript</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">Experiment Topic</label>
              <input
                type="text"
                required
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. Dijkstra's Shortest Path Algorithm"
                className="w-full px-3 py-2.5 rounded-xl border border-border bg-slate-950/40 text-foreground placeholder-slate-500 focus:outline-none focus:border-violet-500 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">Academic Rigor / Difficulty</label>
              <div className="grid grid-cols-3 gap-2">
                {["Easy", "Medium", "Hard"].map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setDifficulty(lvl)}
                    className={`py-2 rounded-xl text-xs font-bold border transition-colors ${
                      difficulty === lvl
                        ? "bg-violet-600 border-violet-500 text-white"
                        : "border-border bg-slate-950/20 text-muted-foreground hover:bg-slate-950/40"
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex items-center justify-center gap-2 w-full py-3.5 mt-6 font-bold text-sm text-white bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 rounded-xl transition-all shadow glow-primary disabled:opacity-50"
            >
              {loading ? "Generating Manual..." : "Generate Practical"}
            </button>
          </form>
        </div>

        {/* Output Report Display Panel */}
        <div className="lg:col-span-2 space-y-6">
          {loading && (
            <div className="p-8 rounded-3xl bg-card border border-border glass shadow-lg flex flex-col items-center justify-center min-h-[300px]">
              <div className="w-12 h-12 rounded-full border-4 border-violet-500/20 border-t-violet-500 animate-spin mb-4" />
              <p className="text-sm font-bold text-foreground">AI is structuring the practical manual...</p>
              <p className="text-xs text-muted-foreground mt-1">This takes about 10-15 seconds</p>
            </div>
          )}

          {report && (
            <div className="p-6 rounded-3xl bg-card border border-border glass shadow-lg space-y-6 print:border-none print:bg-transparent print:shadow-none">
              {/* Report Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-4 print:hidden">
                <div>
                  <span className="text-[10px] uppercase font-bold text-violet-500 tracking-wider">LAB MANUAL SHEET</span>
                  <h2 className="text-xl font-bold font-primary text-foreground truncate max-w-md">{topic}</h2>
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => downloadFile("txt")}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-xl border border-border bg-slate-950/20 hover:bg-slate-950/40 text-xs font-bold text-muted-foreground hover:text-foreground transition-all"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>TXT</span>
                  </button>
                  <button 
                    onClick={() => downloadFile("docx")}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-xl border border-border bg-slate-950/20 hover:bg-slate-950/40 text-xs font-bold text-muted-foreground hover:text-foreground transition-all"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>DOCX</span>
                  </button>
                  <button 
                    onClick={handlePrintPDF}
                    className="flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-xs font-bold text-white transition-all shadow"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Print/PDF</span>
                  </button>
                </div>
              </div>

              {/* Tabs Segment (Hidden when printing) */}
              <div className="flex border-b border-border print:hidden overflow-x-auto">
                {[
                  { id: "manual", label: "Core Manual", icon: BookOpen },
                  { id: "algorithm", label: "Logic & Diagram", icon: FileText },
                  { id: "code", label: "Source Code", icon: Code },
                  { id: "applications", label: "Applications", icon: Settings },
                ].map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as any)}
                      className={`flex items-center gap-2 px-4 py-3 border-b-2 font-bold text-xs shrink-0 transition-colors ${
                        activeTab === tab.id
                          ? "border-violet-600 text-violet-600 dark:text-violet-400"
                          : "border-transparent text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Report Tab Contents */}
              <div className="space-y-6 text-xs sm:text-sm text-left leading-relaxed">
                {/* 1. Core Manual Tab */}
                {(activeTab === "manual" || window.matchMedia("print").matches) && (
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <h4 className="font-extrabold text-foreground tracking-wide font-primary text-sm uppercase">1. AIM OF EXPERIMENT</h4>
                      <p className="p-3.5 rounded-2xl bg-violet-500/5 border border-violet-500/10 text-foreground italic font-medium">
                        {report.aim}
                      </p>
                    </div>

                    <div className="space-y-2">
                      <h4 className="font-extrabold text-foreground tracking-wide font-primary text-sm uppercase">2. TECHNICAL THEORY</h4>
                      <p className="whitespace-pre-line text-muted-foreground"><MarkdownText text={report.theory} /></p>
                    </div>

                    <div className="space-y-2">
                      <h4 className="font-extrabold text-foreground tracking-wide font-primary text-sm uppercase">3. EXPERIMENTAL CONCLUSION</h4>
                      <p className="whitespace-pre-line text-muted-foreground"><MarkdownText text={report.conclusion} /></p>
                    </div>
                  </div>
                )}

                {/* 2. Logic & Diagram Tab */}
                {(activeTab === "algorithm" || window.matchMedia("print").matches) && (
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <h4 className="font-extrabold text-foreground tracking-wide font-primary text-sm uppercase">1. LOGICAL ALGORITHM</h4>
                      <p className="whitespace-pre-line text-muted-foreground p-4 bg-slate-950/20 rounded-2xl border border-border">
                        <MarkdownText text={report.algorithm} />
                      </p>
                    </div>

                    <div className="space-y-2">
                      <h4 className="font-extrabold text-foreground tracking-wide font-primary text-sm uppercase">2. MERMAID FLOWCHART SYNTAX</h4>
                      <div className="p-4 bg-slate-900 rounded-2xl border border-border text-[11px] font-mono text-slate-300 overflow-x-auto whitespace-pre">
                        {report.flowchart}
                      </div>
                    </div>
                  </div>
                )}

                {/* 3. Source Code Tab */}
                {(activeTab === "code" || window.matchMedia("print").matches) && (
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <div className="flex justify-between items-center print:hidden">
                        <h4 className="font-extrabold text-foreground tracking-wide font-primary text-sm uppercase">1. IMPLEMENTATION CODE ({language})</h4>
                        <button
                          onClick={handleCopyCode}
                          className="flex items-center gap-1 px-3 py-1 rounded-lg bg-slate-950/20 hover:bg-slate-950/40 text-[10px] font-bold text-muted-foreground hover:text-foreground transition-all"
                        >
                          {copied ? <CheckCircle2 className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                          <span>{copied ? "Copied" : "Copy"}</span>
                        </button>
                      </div>
                      <div className="relative rounded-2xl border border-border overflow-hidden bg-slate-950 font-mono text-[11px] text-slate-300">
                        <div className="flex items-center justify-between px-4 py-2 border-b border-white/5 bg-slate-900/60 text-slate-400 font-sans">
                          <span>source_code.{language === "Python" ? "py" : language === "C++" ? "cpp" : "txt"}</span>
                        </div>
                        <pre className="p-4 overflow-x-auto whitespace-pre leading-relaxed">{report.code}</pre>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <h4 className="font-extrabold text-foreground tracking-wide font-primary text-sm uppercase">2. CODE LINE EXPLANATIONS</h4>
                      <p className="whitespace-pre-line text-muted-foreground"><MarkdownText text={report.explanation} /></p>
                    </div>

                    <div className="space-y-2">
                      <h4 className="font-extrabold text-foreground tracking-wide font-primary text-sm uppercase">3. EXPERIMENTAL CONSOLE OUTPUT</h4>
                      <pre className="p-4 bg-slate-900 rounded-2xl border border-border font-mono text-[11px] text-emerald-400 overflow-x-auto whitespace-pre">
                        {report.output}
                      </pre>
                    </div>
                  </div>
                )}

                {/* 4. Applications Tab */}
                {(activeTab === "applications" || window.matchMedia("print").matches) && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/10 space-y-2">
                        <h5 className="font-bold text-emerald-600 dark:text-emerald-400 uppercase text-xs">Advantages</h5>
                        <p className="whitespace-pre-line text-muted-foreground"><MarkdownText text={report.advantages} /></p>
                      </div>
                      <div className="p-4 rounded-2xl bg-red-500/5 border border-red-500/10 space-y-2">
                        <h5 className="font-bold text-red-500 dark:text-red-400 uppercase text-xs">Limitations & Drawbacks</h5>
                        <p className="whitespace-pre-line text-muted-foreground"><MarkdownText text={report.disadvantages} /></p>
                      </div>
                    </div>

                    <div className="space-y-2 pt-2">
                      <h4 className="font-extrabold text-foreground tracking-wide font-primary text-sm uppercase">REAL-WORLD ENGINEERING APPLICATIONS</h4>
                      <p className="whitespace-pre-line text-muted-foreground"><MarkdownText text={report.applications} /></p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {!report && !loading && (
            <div className="p-8 rounded-3xl bg-card border border-border glass shadow-lg flex flex-col items-center justify-center min-h-[300px]">
              <div className="w-12 h-12 rounded-xl bg-violet-500/10 flex items-center justify-center text-violet-600 mb-3">
                <FileText className="w-6 h-6" />
              </div>
              <p className="text-sm font-bold text-foreground">Lab record empty</p>
              <p className="text-xs text-muted-foreground mt-1">
                Configure standard subject requirements at the side and click **Generate**
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

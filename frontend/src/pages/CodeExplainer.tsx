import React, { useState } from "react";
import { api } from "../utils/api";
import { Code, Bug, Lightbulb, Sparkles, Copy, CheckCircle2, ChevronRight, Play, Terminal } from "lucide-react";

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

export const CodeExplainer: React.FC = () => {
  const [sourceCode, setSourceCode] = useState("");
  const [language, setLanguage] = useState("Python");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  
  // Section states
  const [lineBreakdown, setLineBreakdown] = useState("");
  const [bugsList, setBugsList] = useState("");
  const [optimizedCode, setOptimizedCode] = useState("");
  const [optimizationsExplanation, setOptimizationsExplanation] = useState("");
  
  const [activeTab, setActiveTab] = useState<"explanation" | "bugs" | "optimized" | "playground">("explanation");
  const [copied, setCopied] = useState(false);

  // Live Playground Sandbox states
  const [playgroundCode, setPlaygroundCode] = useState(`// JavaScript Live Playground\nconsole.log("Welcome to AcademiQ Live Sandbox!");\n\nfunction calculateFactorial(n) {\n    if (n === 0 || n === 1) return 1;\n    return n * calculateFactorial(n - 1);\n}\n\nconsole.log("Factorial of 5 is:", calculateFactorial(5));\n`);
  const [logs, setLogs] = useState<string[]>([]);
  const [isRunning, setIsRunning] = useState(false);

  const runPlaygroundCode = () => {
    setIsRunning(true);
    setLogs([]);
    
    // Tiny delay to show runner feedback
    setTimeout(() => {
      try {
        const iframe = document.createElement("iframe");
        iframe.style.display = "none";
        document.body.appendChild(iframe);

        const frameWindow = iframe.contentWindow as any;
        if (!frameWindow) {
          setLogs(["Error: Sandbox iframe window not initialized."]);
          document.body.removeChild(iframe);
          setIsRunning(false);
          return;
        }

        const capturedLogs: string[] = [];
        frameWindow.console.log = (...args: any[]) => {
          capturedLogs.push(args.map(a => typeof a === "object" ? JSON.stringify(a) : String(a)).join(" "));
        };
        frameWindow.console.error = (...args: any[]) => {
          capturedLogs.push("[ERROR] " + args.map(a => typeof a === "object" ? JSON.stringify(a) : String(a)).join(" "));
        };

        try {
          frameWindow.eval(playgroundCode);
          if (capturedLogs.length === 0) {
            setLogs(["Execution completed with no console output."]);
          } else {
            setLogs(capturedLogs);
          }
        } catch (evalErr: any) {
          setLogs([...capturedLogs, `[Execution Error] ${evalErr.message}`]);
        }

        document.body.removeChild(iframe);
      } catch (err: any) {
        setLogs([`Sandbox Error: ${err.message}`]);
      } finally {
        setIsRunning(false);
      }
    }, 300);
  };

  const handleExplain = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sourceCode.trim()) {
      setError("Please paste your source code first.");
      return;
    }

    setError("");
    setLoading(true);
    setLineBreakdown("");
    setBugsList("");
    setOptimizedCode("");
    setOptimizationsExplanation("");

    const prompt = `Analyze the following ${language} source code. Separate your analysis into exactly four sections, using the divider ===SECTION=== before each section. Here are the sections:
1. LINE BY LINE: Walk through the code logic block-by-block and explain it pedagogically.
2. BUGS AND ISSUES: Scan the code for syntax bugs, logical flaws, memory leaks, and security holes. List them clearly as bullet points.
3. OPTIMIZED CODE: Provide only the complete, refactored, clean, and highly optimized version of the code.
4. REFACTOR EXPLANATION: Explain the specific optimization techniques you used (e.g. time complexity, resource use).

Source Code to analyze:
\`\`\`${language.toLowerCase()}
${sourceCode}
\`\`\``;

    try {
      // Direct call to general chat endpoint
      const res = await api.chat.send(prompt);
      const rawText = res.response;
      
      // Update study activity
      await api.dashboard.updateActivity({ hours_studied: 0.2 });

      // Parse the sections
      const sections = rawText.split("===SECTION===");
      
      // If AI didn't format it with exactly 4 separators, parse sequentially
      if (sections.length >= 4) {
        setLineBreakdown(sections[1].replace(/^\d\.\s*LINE\s*BY\s*LINE:?\n?/i, "").trim());
        setBugsList(sections[2].replace(/^\d\.\s*BUGS.*:?\n?/i, "").trim());
        setOptimizedCode(sections[3].replace(/^\d\.\s*OPTIMIZED.*:?\n?/i, "").trim());
        setOptimizationsExplanation(sections[4].replace(/^\d\.\s*REFACTOR.*:?\n?/i, "").trim());
      } else {
        // Fallback: put entire text in lineBreakdown
        setLineBreakdown(rawText);
        setBugsList("No specific bugs parsed. Check explanation tab for full details.");
        setOptimizedCode(sourceCode);
        setOptimizationsExplanation("No specific optimizations parsed.");
      }
    } catch (err: any) {
      setError(err.message || "Failed to analyze code.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopyCode = () => {
    if (!optimizedCode) return;
    // Extract code from markdown block if present
    let cleanCode = optimizedCode;
    if (cleanCode.startsWith("```")) {
      cleanCode = cleanCode.replace(/^```[a-zA-Z]*\n/, "").replace(/\n```$/, "");
    }
    navigator.clipboard.writeText(cleanCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-8 pb-12">
      <div>
        <h1 className="text-3xl font-extrabold text-foreground font-primary">AI Code Explainer & Optimizer</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Paste complex scripts to receive line-by-line logical analysis, bug lists, and refactored performance suggestions.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Paste Code Box */}
        <div className="p-6 rounded-3xl bg-card border border-border glass shadow-lg space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-bold font-primary text-foreground">Input Code</h3>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="px-2 py-1 rounded-xl border border-border bg-slate-950/40 text-foreground text-xs font-semibold"
            >
              <option value="Python">Python</option>
              <option value="C++">C++</option>
              <option value="Java">Java</option>
              <option value="JavaScript">JavaScript</option>
              <option value="C">C</option>
              <option value="SQL">SQL</option>
            </select>
          </div>

          {error && (
            <div className="p-3 text-xs bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl">
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleExplain} className="space-y-4">
            <textarea
              rows={14}
              required
              value={sourceCode}
              onChange={(e) => setSourceCode(e.target.value)}
              placeholder={`# Paste your ${language} code here...\n\ndef search_node(root, val):\n    # logic...`}
              className="w-full p-4 rounded-2xl border border-border bg-slate-950/40 font-mono text-xs text-slate-300 focus:outline-none focus:border-violet-500 placeholder-slate-700"
            />

            <button
              type="submit"
              disabled={loading}
              className="flex items-center justify-center gap-2 w-full py-3.5 font-bold text-sm text-white bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 rounded-xl transition-all shadow glow-primary disabled:opacity-50"
            >
              {loading ? "Analyzing Script..." : "Analyze Code"}
            </button>
          </form>
        </div>

        {/* Output Panel */}
        <div className="lg:col-span-2 space-y-6">
          {loading && (
            <div className="p-8 rounded-3xl bg-card border border-border glass shadow-lg flex flex-col items-center justify-center min-h-[300px]">
              <div className="w-12 h-12 rounded-full border-4 border-violet-500/20 border-t-violet-500 animate-spin mb-4" />
              <p className="text-sm font-bold text-foreground font-primary">Scanning Source Code...</p>
              <p className="text-xs text-muted-foreground mt-1">Checking logical paths and formatting optimized code blocks.</p>
            </div>
          )}

          {lineBreakdown && (
            <div className="p-6 rounded-3xl bg-card border border-border glass shadow-lg space-y-6">
              {/* Tab navigation */}
              <div className="flex border-b border-border">
                {[
                  { id: "explanation", label: "Logical Breakdown", icon: Lightbulb },
                  { id: "bugs", label: "Bugs & Safety Scans", icon: Bug },
                  { id: "optimized", label: "Optimized Version", icon: Code },
                  { id: "playground", label: "Live Sandbox", icon: Play },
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

              {/* Tab Contents */}
              <div className="text-xs sm:text-sm text-left leading-relaxed">
                {activeTab === "explanation" && (
                  <div className="space-y-4">
                    <h4 className="font-extrabold text-foreground font-primary uppercase text-xs tracking-wider">Line-by-Line logic Walkthrough</h4>
                    <p className="whitespace-pre-wrap text-slate-300"><MarkdownText text={lineBreakdown} /></p>
                  </div>
                )}

                {activeTab === "bugs" && (
                  <div className="space-y-4">
                    <h4 className="font-extrabold text-foreground font-primary uppercase text-xs tracking-wider">Vulnerability & Efficiency scans</h4>
                    <p className="whitespace-pre-wrap text-slate-300 p-4 bg-slate-950/20 rounded-2xl border border-border">
                      <MarkdownText text={bugsList} />
                    </p>
                  </div>
                )}

                {activeTab === "optimized" && (
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <h4 className="font-extrabold text-foreground font-primary uppercase text-xs tracking-wider">Refactored Clean Code</h4>
                        <button
                          onClick={handleCopyCode}
                          className="flex items-center gap-1 px-3 py-1 rounded-lg bg-slate-950/20 hover:bg-slate-950/40 text-[10px] font-bold text-muted-foreground hover:text-foreground transition-all"
                        >
                          {copied ? <CheckCircle2 className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                          <span>{copied ? "Copied" : "Copy"}</span>
                        </button>
                      </div>
                      <div className="rounded-2xl border border-border bg-slate-950 p-4 font-mono text-[11px] text-slate-300 overflow-x-auto whitespace-pre">
                        {optimizedCode.startsWith("```") ? (
                          <pre>{optimizedCode.replace(/^```[a-zA-Z]*\n/, "").replace(/\n```$/, "")}</pre>
                        ) : (
                          <pre>{optimizedCode}</pre>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <h4 className="font-extrabold text-foreground font-primary uppercase text-xs tracking-wider">Optimization Breakdown</h4>
                      <p className="whitespace-pre-wrap text-slate-300"><MarkdownText text={optimizationsExplanation} /></p>
                    </div>
                  </div>
                )}

                {activeTab === "playground" && (
                  <div className="space-y-6">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                      <div>
                        <h4 className="font-extrabold text-foreground font-primary uppercase text-xs tracking-wider">JavaScript Live Sandbox</h4>
                        <p className="text-[10px] text-muted-foreground mt-0.5">Test, debug, and execute your code snippets locally.</p>
                      </div>
                      <div className="flex gap-2">
                        {optimizedCode && (
                          <button
                            onClick={() => {
                              let clean = optimizedCode;
                              if (clean.startsWith("```")) {
                                clean = clean.replace(/^```[a-zA-Z]*\n/, "").replace(/\n```$/, "");
                              }
                              setPlaygroundCode(clean);
                              setLogs(["Loaded optimized version into Sandbox."]);
                            }}
                            className="px-3 py-1.5 rounded-lg border border-border bg-slate-950/20 hover:bg-slate-950/40 text-[10px] font-bold text-muted-foreground hover:text-foreground transition-all"
                          >
                            Load Optimized Code
                          </button>
                        )}
                        <button
                          onClick={runPlaygroundCode}
                          disabled={isRunning}
                          className="flex items-center gap-1 px-4 py-1.5 rounded-lg bg-violet-600 text-white font-bold text-xs shadow hover:bg-violet-500 transition-all disabled:opacity-50"
                        >
                          <Play className="w-3 h-3" />
                          <span>{isRunning ? "Running..." : "Run Code"}</span>
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Code Editor */}
                      <div className="space-y-2">
                        <label className="block text-[10px] uppercase font-bold text-violet-500 tracking-wider">Editor</label>
                        <textarea
                          rows={12}
                          value={playgroundCode}
                          onChange={(e) => setPlaygroundCode(e.target.value)}
                          className="w-full p-4 rounded-2xl border border-border bg-slate-950 font-mono text-[11px] text-emerald-400 focus:outline-none focus:border-violet-500"
                        />
                      </div>

                      {/* Log Console Terminal */}
                      <div className="space-y-2">
                        <label className="block text-[10px] uppercase font-bold text-violet-500 tracking-wider flex items-center gap-1">
                          <Terminal className="w-3.5 h-3.5" />
                          <span>Terminal Console</span>
                        </label>
                        <div className="w-full h-[256px] p-4 rounded-2xl border border-border bg-slate-950 text-slate-300 font-mono text-[11px] overflow-y-auto space-y-1.5 text-left select-text">
                          {logs.length > 0 ? (
                            logs.map((log, idx) => (
                              <div key={idx} className={log.startsWith("[ERROR]") || log.startsWith("[Execution Error]") ? "text-red-400" : log.startsWith("Loaded") ? "text-violet-400" : "text-slate-350"}>
                                {log}
                              </div>
                            ))
                          ) : (
                            <span className="text-slate-600 italic">Click "Run Code" to view output console logs...</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {!lineBreakdown && !loading && (
            <div className="p-8 rounded-3xl bg-card border border-border glass shadow-lg flex flex-col items-center justify-center min-h-[300px]">
              <div className="w-12 h-12 rounded-xl bg-violet-500/10 flex items-center justify-center text-violet-600 mb-3">
                <Code className="w-6 h-6" />
              </div>
              <p className="text-sm font-bold text-foreground">Analysis details empty</p>
              <p className="text-xs text-muted-foreground mt-1">
                Paste your logic script inside the editor card and click **Analyze Code**
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

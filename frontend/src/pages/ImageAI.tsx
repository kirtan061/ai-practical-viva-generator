import React, { useState } from "react";
import { api } from "../utils/api";
import { 
  Upload, Image as ImageIcon, Sparkles, BookOpen, 
  AlertCircle, FileText, CheckCircle2, ChevronRight, HelpCircle
} from "lucide-react";

type MCQItem = {
  question: string;
  options: string[];
  correct_answer: string;
  explanation: string;
};

export const ImageAI: React.FC = () => {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [uploadId, setUploadId] = useState<number | null>(null);
  const [ocrText, setOcrText] = useState("");
  
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  
  // Results panel
  const [explainResult, setExplainResult] = useState("");
  const [mcqResult, setMcqResult] = useState<MCQItem[]>([]);
  const [activeView, setActiveView] = useState<"ocr" | "explanation" | "mcqs">("ocr");

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setImageFile(e.target.files[0]);
      setError("");
      setSuccess("");
      setOcrText("");
      setExplainResult("");
      setMcqResult([]);
      setUploadId(null);
    }
  };

  const handleUploadImage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageFile) {
      setError("Please select an image file first.");
      return;
    }

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const res = await api.upload.uploadFile(imageFile);
      setUploadId(res.id);
      setOcrText(res.text_content || "No text could be extracted from this image. Make sure the notes are readable.");
      setSuccess("Image OCR processed successfully! Select an AI action below.");
      setActiveView("ocr");
      
      // Update activity points (log study time)
      await api.dashboard.updateActivity({ hours_studied: 0.1 });
    } catch (err: any) {
      setError(err.message || "Failed to process image OCR.");
    } finally {
      setLoading(false);
    }
  };

  const handleExplain = async () => {
    if (!ocrText || actionLoading) return;
    
    setError("");
    setExplainResult("");
    setMcqResult([]);
    setActionLoading(true);
    setActiveView("explanation");

    try {
      const prompt = `Carefully review the following extracted study notes from an image. Provide a detailed, easy-to-understand explanation of all terms, algorithms, formulas, or concepts mentioned:\n\n${ocrText}`;
      const res = await api.chat.send(prompt);
      setExplainResult(res.response);
    } catch (err: any) {
      setError(err.message || "Failed to explain notes.");
      setActiveView("ocr");
    } finally {
      setActionLoading(false);
    }
  };

  const handleSummarize = async () => {
    if (!ocrText || actionLoading) return;

    setError("");
    setExplainResult("");
    setMcqResult([]);
    setActionLoading(true);
    setActiveView("explanation");

    try {
      const prompt = `Summarize the following study notes extracted from an image into key bullet points and high-priority revision terms:\n\n${ocrText}`;
      const res = await api.chat.send(prompt);
      setExplainResult(res.response);
    } catch (err: any) {
      setError(err.message || "Failed to summarize notes.");
      setActiveView("ocr");
    } finally {
      setActionLoading(false);
    }
  };

  const handleGenerateMCQs = async () => {
    if (!uploadId || actionLoading) return;

    setError("");
    setExplainResult("");
    setMcqResult([]);
    setActionLoading(true);
    setActiveView("mcqs");

    try {
      // Call standard MCQ generator using this upload ID
      const res = await api.mcq.generate({
        upload_id: uploadId,
        count: 5,
        difficulty: "Medium"
      });
      setMcqResult(res);
    } catch (err: any) {
      setError(err.message || "Failed to generate MCQs.");
      setActiveView("ocr");
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-8 pb-12">
      <div>
        <h1 className="text-3xl font-extrabold text-foreground font-primary">Image Notes AI (OCR)</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Upload handwriting snapshots, board captures, or textbook photos to extract text, summarize core topics, and create test questions.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Upload Card */}
        <div className="p-6 rounded-3xl bg-card border border-border glass shadow-lg space-y-6">
          <h3 className="text-lg font-bold font-primary text-foreground">Upload Notes Image</h3>

          {error && (
            <div className="p-3 text-xs bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl">
              ⚠️ {error}
            </div>
          )}

          {success && (
            <div className="p-3 text-xs bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl">
              ✅ {success}
            </div>
          )}

          <form onSubmit={handleUploadImage} className="space-y-4">
            <div className="border-2 border-dashed border-border/80 rounded-2xl p-6 text-center hover:border-violet-500/50 transition-colors relative cursor-pointer group bg-slate-950/20">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="absolute inset-0 opacity-0 cursor-pointer"
              />
              <div className="flex flex-col items-center">
                <div className="w-12 h-12 rounded-xl bg-violet-500/10 flex items-center justify-center text-violet-500 mb-3 group-hover:scale-105 transition-transform">
                  <ImageIcon className="w-6 h-6" />
                </div>
                {imageFile ? (
                  <p className="text-xs font-bold text-foreground truncate max-w-[200px]">
                    {imageFile.name}
                  </p>
                ) : (
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-foreground">Select notes photo</p>
                    <p className="text-[10px] text-muted-foreground">
                      PNG, JPG, JPEG, WEBP files
                    </p>
                  </div>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !imageFile}
              className="flex items-center justify-center gap-2 w-full py-3 font-bold text-sm text-white bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 rounded-xl transition-all shadow glow-primary disabled:opacity-50"
            >
              {loading ? "Performing OCR Scan..." : "Scan & Extract Text"}
            </button>
          </form>

          {/* AI Actions (Activated post upload) */}
          {ocrText && (
            <div className="space-y-2 pt-4 border-t border-border/60">
              <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                Image AI Operations
              </span>
              <button
                onClick={handleExplain}
                disabled={actionLoading}
                className="w-full text-left px-4 py-2.5 rounded-xl border border-border text-xs font-bold text-foreground hover:bg-violet-600 hover:text-white transition-all flex justify-between items-center"
              >
                <span>Explain Image Text</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={handleSummarize}
                disabled={actionLoading}
                className="w-full text-left px-4 py-2.5 rounded-xl border border-border text-xs font-bold text-foreground hover:bg-violet-600 hover:text-white transition-all flex justify-between items-center"
              >
                <span>Summarize Content</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={handleGenerateMCQs}
                disabled={actionLoading}
                className="w-full text-left px-4 py-2.5 rounded-xl border border-border text-xs font-bold text-foreground hover:bg-violet-600 hover:text-white transition-all flex justify-between items-center"
              >
                <span>Generate 5 MCQs</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Output Panel */}
        <div className="lg:col-span-2 space-y-6">
          {actionLoading && (
            <div className="p-8 rounded-3xl bg-card border border-border glass shadow-lg flex flex-col items-center justify-center min-h-[300px]">
              <div className="w-12 h-12 rounded-full border-4 border-violet-500/20 border-t-violet-500 animate-spin mb-4" />
              <p className="text-sm font-bold text-foreground font-primary">AI Processing...</p>
              <p className="text-xs text-muted-foreground mt-1">Applying LLM summarizer models.</p>
            </div>
          )}

          {!actionLoading && ocrText && (
            <div className="p-6 rounded-3xl bg-card border border-border glass shadow-lg space-y-6">
              {/* Tab Selector */}
              <div className="flex border-b border-border">
                <button
                  onClick={() => setActiveView("ocr")}
                  className={`px-4 py-3 border-b-2 font-bold text-xs transition-colors ${
                    activeView === "ocr"
                      ? "border-violet-600 text-violet-600 dark:text-violet-400"
                      : "border-transparent text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Extracted Raw Text
                </button>
                {explainResult && (
                  <button
                    onClick={() => setActiveView("explanation")}
                    className={`px-4 py-3 border-b-2 font-bold text-xs transition-colors ${
                      activeView === "explanation"
                        ? "border-violet-600 text-violet-600 dark:text-violet-400"
                        : "border-transparent text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    AI Explanation & Summary
                  </button>
                )}
                {mcqResult.length > 0 && (
                  <button
                    onClick={() => setActiveView("mcqs")}
                    className={`px-4 py-3 border-b-2 font-bold text-xs transition-colors ${
                      activeView === "mcqs"
                        ? "border-violet-600 text-violet-600 dark:text-violet-400"
                        : "border-transparent text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    Generated MCQs ({mcqResult.length})
                  </button>
                )}
              </div>

              {/* View Panel */}
              <div className="text-xs sm:text-sm text-left leading-relaxed">
                {activeView === "ocr" && (
                  <div className="space-y-2">
                    <h4 className="font-extrabold text-foreground font-primary uppercase text-xs">OCR Raw Output</h4>
                    <p className="whitespace-pre-wrap p-4 bg-slate-950/20 rounded-2xl border border-border text-slate-300 font-sans">
                      {ocrText}
                    </p>
                  </div>
                )}

                {activeView === "explanation" && explainResult && (
                  <div className="space-y-4">
                    <h4 className="font-extrabold text-foreground font-primary uppercase text-xs">AI Response</h4>
                    <p className="whitespace-pre-wrap text-slate-300 leading-relaxed font-sans">
                      {explainResult}
                    </p>
                  </div>
                )}

                {activeView === "mcqs" && mcqResult.length > 0 && (
                  <div className="space-y-6">
                    {mcqResult.map((q, idx) => (
                      <div key={idx} className="p-4 bg-slate-950/20 border border-border rounded-2xl space-y-3">
                        <h4 className="font-bold text-foreground">
                          Q{idx + 1}. {q.question}
                        </h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                          {q.options.map((opt, oIdx) => (
                            <div key={oIdx} className="p-2 rounded bg-slate-900/60 border border-white/5 flex gap-2">
                              <span className="font-black text-violet-400">{String.fromCharCode(65 + oIdx)}.</span>
                              <span>{opt}</span>
                            </div>
                          ))}
                        </div>
                        <div className="p-3 bg-emerald-500/5 border border-emerald-500/10 rounded-xl text-xs text-slate-400 leading-normal">
                          <strong className="text-emerald-500">Correct Answer: {q.correct_answer}</strong>
                          <p className="mt-1">{q.explanation}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {!ocrText && !loading && (
            <div className="p-8 rounded-3xl bg-card border border-border glass shadow-lg flex flex-col items-center justify-center min-h-[300px]">
              <div className="w-12 h-12 rounded-xl bg-violet-500/10 flex items-center justify-center text-violet-600 mb-3">
                <ImageIcon className="w-6 h-6" />
              </div>
              <p className="text-sm font-bold text-foreground">OCR Workbench Empty</p>
              <p className="text-xs text-muted-foreground mt-1">
                Select your class handwritten notes image at the side card and execute **Scan**
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

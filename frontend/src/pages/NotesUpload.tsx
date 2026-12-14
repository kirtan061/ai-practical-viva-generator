import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { api } from "../utils/api";
import { 
  Upload, FileText, Trash2, MessageSquare, Sparkles, 
  AlertCircle, CheckCircle2, ChevronRight, HelpCircle
} from "lucide-react";

type UploadItem = {
  id: number;
  filename: string;
  file_type: string;
  subject_name: string | null;
  created_at: string;
};

type Subject = {
  id: number;
  name: string;
  code: string;
};

export const NotesUpload: React.FC = () => {
  const [uploads, setUploads] = useState<UploadItem[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState<number | "">("");
  
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchData = async () => {
    try {
      const uploadList = await api.upload.list();
      setUploads(uploadList);
      
      const subjectList = await api.admin.listSubjects();
      setSubjects(subjectList);
    } catch (err) {
      console.error("Error loading data:", err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setError("");
      setSuccess("");
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError("Please select a file to upload.");
      return;
    }
    
    setError("");
    setSuccess("");
    setLoading(true);
    setUploadProgress("Uploading file and processing text content via OCR...");

    try {
      const subjectIdVal = selectedSubjectId === "" ? undefined : Number(selectedSubjectId);
      await api.upload.uploadFile(file, subjectIdVal);
      
      // Update activity study points
      await api.dashboard.updateActivity({ hours_studied: 0.1 });
      
      setSuccess(`File "${file.name}" uploaded, parsed, and semantically indexed in FAISS successfully!`);
      setFile(null);
      setSelectedSubjectId("");
      fetchData();
    } catch (err: any) {
      setError(err.message || "Failed to process note file.");
    } finally {
      setLoading(false);
      setUploadProgress("");
    }
  };

  const handleDelete = async (id: number, filename: string) => {
    if (!window.confirm(`Are you sure you want to delete ${filename}? All associated MCQs, Viva, and FAISS vectors will be cleared.`)) {
      return;
    }
    try {
      await api.upload.delete(id);
      setSuccess(`Deleted ${filename} successfully.`);
      fetchData();
    } catch (err: any) {
      setError(err.message || "Failed to delete file.");
    }
  };

  return (
    <div className="space-y-8 pb-12">
      <div>
        <h1 className="text-3xl font-extrabold text-foreground font-primary">Study Material Center</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Upload your lecture PDFs, PowerPoint PPTX slides, Word DOCX, TXT documents, or notes images.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Upload Form Panel */}
        <div className="p-6 rounded-3xl bg-card border border-border glass shadow-lg space-y-6">
          <h3 className="text-lg font-bold font-primary text-foreground">Upload Document</h3>
          
          {error && (
            <div className="flex items-start gap-2 p-3 text-xs rounded-xl bg-red-500/10 border border-red-500/20 text-red-400">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="flex items-start gap-2 p-3 text-xs rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{success}</span>
            </div>
          )}

          <form onSubmit={handleUploadSubmit} className="space-y-4">
            {/* File Drag Box */}
            <div className="border-2 border-dashed border-border/80 rounded-2xl p-6 text-center hover:border-violet-500/50 transition-colors relative cursor-pointer group bg-slate-950/20">
              <input
                type="file"
                accept=".pdf,.docx,.pptx,.txt,.png,.jpg,.jpeg,.webp,.bmp"
                onChange={handleFileChange}
                className="absolute inset-0 opacity-0 cursor-pointer"
              />
              <div className="flex flex-col items-center">
                <div className="w-12 h-12 rounded-xl bg-violet-500/10 flex items-center justify-center text-violet-500 mb-3 group-hover:scale-105 transition-transform">
                  <Upload className="w-6 h-6" />
                </div>
                {file ? (
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-foreground truncate max-w-[200px] mx-auto">
                      {file.name}
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      {(file.size / (1024 * 1024)).toFixed(2)} MB
                    </p>
                  </div>
                ) : (
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-foreground">Click to browse or drop file</p>
                    <p className="text-[10px] text-muted-foreground leading-relaxed">
                      PDF, DOCX, PPTX, TXT or Image notes up to 10MB
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Subject Select */}
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                Associate with Subject (Optional)
              </label>
              <select
                value={selectedSubjectId}
                onChange={(e) => setSelectedSubjectId(e.target.value === "" ? "" : Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-xl border border-border bg-slate-950/40 text-foreground placeholder-slate-500 focus:outline-none focus:border-violet-500 text-sm"
              >
                <option value="" className="bg-card">None (General Reference)</option>
                {subjects.map((sub) => (
                  <option key={sub.id} value={sub.id} className="bg-card">
                    {sub.code} - {sub.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex items-center justify-center gap-2 w-full py-3 font-bold text-sm text-white bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 rounded-xl transition-all shadow glow-primary disabled:opacity-50"
            >
              {loading ? "Processing Notes..." : "Index Document"}
            </button>

            {loading && (
              <div className="space-y-2 text-center pt-2">
                <p className="text-[10px] text-violet-400 font-bold leading-normal animate-pulse">
                  {uploadProgress}
                </p>
                <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-violet-600 rounded-full animate-pulse" style={{ width: "65%" }} />
                </div>
              </div>
            )}
          </form>
        </div>

        {/* Uploads List */}
        <div className="lg:col-span-2 p-6 rounded-3xl bg-card border border-border glass shadow-lg space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-bold font-primary text-foreground">Indexed Library</h3>
            <span className="text-xs font-bold text-violet-500 bg-violet-500/10 px-2.5 py-1 rounded-full">
              {uploads.length} Files
            </span>
          </div>

          <div className="divide-y divide-border/60">
            {uploads.map((item) => (
              <div key={item.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-4 first:pt-0 last:pb-0">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="p-2.5 rounded-xl bg-violet-500/10 text-violet-600 shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-xs font-bold text-foreground truncate max-w-sm sm:max-w-md">
                      {item.filename}
                    </h4>
                    <div className="flex flex-wrap items-center gap-2 mt-1">
                      <span className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-[8px] font-bold text-muted-foreground uppercase">
                        {item.file_type}
                      </span>
                      {item.subject_name && (
                        <span className="text-[10px] font-semibold text-violet-500">
                          📚 {item.subject_name}
                        </span>
                      )}
                      <span className="text-[10px] text-muted-foreground">
                        Indexed: {new Date(item.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    to={`/chat?upload_id=${item.id}`}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-violet-600 text-white hover:bg-violet-500 transition-colors shadow shadow-violet-600/10"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>PDF Chat</span>
                  </Link>
                  <button
                    onClick={() => handleDelete(item.id, item.filename)}
                    className="p-2 rounded-xl hover:bg-red-500/10 text-muted-foreground hover:text-red-500 transition-colors border border-border"
                    title="Delete File"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}

            {uploads.length === 0 && (
              <div className="text-center py-12">
                <div className="w-12 h-12 rounded-xl bg-slate-900 border border-white/5 flex items-center justify-center mx-auto text-muted-foreground mb-3">
                  <HelpCircle className="w-6 h-6" />
                </div>
                <p className="text-sm font-semibold text-muted-foreground">Your library is empty</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Upload study documents to begin generating MCQ, Viva, and revision flashcards.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

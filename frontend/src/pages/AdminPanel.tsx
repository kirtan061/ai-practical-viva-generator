import React, { useState, useEffect } from "react";
import { api } from "../utils/api";
import { 
  Settings, Users, FileText, BarChart2, Plus, 
  Trash2, ShieldAlert, Sparkles, BookOpen, AlertCircle, CheckCircle2
} from "lucide-react";

type Stats = {
  users: number;
  uploads: number;
  history_logs: number;
  subjects: number;
  total_study_hours: number;
};

type UserRecord = {
  id: number;
  name: string;
  email: string;
  role: string;
  created_at: string;
};

type UploadRecord = {
  id: number;
  filename: string;
  file_type: string;
  user_name: string;
  user_email: string;
  created_at: string;
};

type Subject = {
  id: number;
  name: string;
  code: string;
};

export const AdminPanel: React.FC = () => {
  const [stats, setStats] = useState<Stats | null>(null);
  const [userList, setUserList] = useState<UserRecord[]>([]);
  const [uploadList, setUploadList] = useState<UploadRecord[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [prompts, setPrompts] = useState<Record<string, string>>({});
  
  const [activeTab, setActiveTab] = useState<"stats" | "users" | "uploads" | "subjects" | "prompts">("stats");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Subjects form
  const [subjectName, setSubjectName] = useState("");
  const [subjectCode, setSubjectCode] = useState("");

  // Prompt edit state
  const [selectedPromptKey, setSelectedPromptKey] = useState("");
  const [promptContent, setPromptContent] = useState("");

  const loadAdminData = async () => {
    setLoading(true);
    setError("");
    try {
      const statsData = await api.admin.getStats();
      setStats(statsData);

      const users = await api.admin.listUsers();
      setUserList(users);

      const uploads = await api.admin.listUploads();
      setUploadList(uploads);

      const subs = await api.admin.listSubjects();
      setSubjects(subs);

      const promptData = await api.admin.getPrompts();
      setPrompts(promptData);
      
      const firstPromptKey = Object.keys(promptData)[0];
      if (firstPromptKey) {
        setSelectedPromptKey(firstPromptKey);
        setPromptContent(promptData[firstPromptKey]);
      }
    } catch (err: any) {
      setError(err.message || "Failed to fetch administrative records.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleDeleteUser = async (id: number, name: string) => {
    if (!window.confirm(`Are you sure you want to permanently delete user "${name}"? This removes all uploads and histories.`)) {
      return;
    }
    try {
      await api.admin.deleteUser(id);
      setSuccess(`Deleted user "${name}" successfully.`);
      loadAdminData();
    } catch (err: any) {
      setError(err.message || "Failed to delete user.");
    }
  };

  const handleDeleteUpload = async (id: number, filename: string) => {
    if (!window.confirm(`Are you sure you want to delete file "${filename}"?`)) {
      return;
    }
    try {
      await api.admin.deleteUpload(id);
      setSuccess(`Deleted file "${filename}" successfully.`);
      loadAdminData();
    } catch (err: any) {
      setError(err.message || "Failed to delete upload.");
    }
  };

  const handleAddSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subjectName || !subjectCode) return;
    
    setError("");
    setSuccess("");
    try {
      await api.admin.createSubject({ name: subjectName, code: subjectCode });
      setSuccess(`Subject "${subjectName}" created successfully!`);
      setSubjectName("");
      setSubjectCode("");
      loadAdminData();
    } catch (err: any) {
      setError(err.message || "Failed to add subject registry.");
    }
  };

  const handlePromptSelect = (key: string) => {
    setSelectedPromptKey(key);
    setPromptContent(prompts[key] || "");
  };

  const handleUpdatePrompt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPromptKey || !promptContent) return;

    setError("");
    setSuccess("");
    try {
      await api.admin.updatePrompt({
        template_name: selectedPromptKey,
        content: promptContent
      });
      setSuccess("AI Prompt Template updated successfully!");
      // Update local prompts dictionary
      setPrompts(prev => ({ ...prev, [selectedPromptKey]: promptContent }));
    } catch (err: any) {
      setError(err.message || "Failed to update prompt template.");
    }
  };

  return (
    <div className="space-y-8 pb-12">
      <div>
        <h1 className="text-3xl font-extrabold text-foreground font-primary">System Administration Panel</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Monitor active user scopes, delete materials, coordinate standard subjects, and customize LLM prompts.
        </p>
      </div>

      {error && (
        <div className="p-3 text-xs bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl max-w-lg">
          ⚠️ {error}
        </div>
      )}

      {success && (
        <div className="p-3 text-xs bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl max-w-lg">
          ✅ {success}
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b border-border overflow-x-auto bg-slate-900/40 p-1 rounded-2xl">
        {[
          { id: "stats", label: "Stats overview", icon: BarChart2 },
          { id: "users", label: "Users registry", icon: Users },
          { id: "uploads", label: "File uploads", icon: FileText },
          { id: "subjects", label: "Subject lists", icon: BookOpen },
          { id: "prompts", label: "Prompt templates", icon: Settings },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs shrink-0 transition-colors ${
                activeTab === tab.id
                  ? "bg-violet-600 text-white shadow"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Panels */}
      <div className="space-y-6">
        {loading && (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-violet-500 mx-auto"></div>
          </div>
        )}

        {!loading && (
          <>
            {/* 1. STATS VIEW */}
            {activeTab === "stats" && stats && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="p-5 rounded-2xl bg-card border border-border text-center relative overflow-hidden">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase">Registered Users</span>
                  <h3 className="text-3xl font-black text-foreground font-primary mt-2">{stats.users}</h3>
                </div>
                <div className="p-5 rounded-2xl bg-card border border-border text-center">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase">Files Uploaded</span>
                  <h3 className="text-3xl font-black text-foreground font-primary mt-2">{stats.uploads}</h3>
                </div>
                <div className="p-5 rounded-2xl bg-card border border-border text-center">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase">AI Actions logged</span>
                  <h3 className="text-3xl font-black text-foreground font-primary mt-2">{stats.history_logs}</h3>
                </div>
                <div className="p-5 rounded-2xl bg-card border border-border text-center">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase">Combined study hours</span>
                  <h3 className="text-3xl font-black text-foreground font-primary mt-2">{stats.total_study_hours.toFixed(1)} hrs</h3>
                </div>
              </div>
            )}

            {/* 2. USERS REGISTRY */}
            {activeTab === "users" && (
              <div className="p-6 rounded-3xl bg-card border border-border glass shadow-lg overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-border/80 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                      <th className="pb-3">Name</th>
                      <th className="pb-3">Email</th>
                      <th className="pb-3">Role</th>
                      <th className="pb-3">Registered Date</th>
                      <th className="pb-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {userList.map((usr) => (
                      <tr key={usr.id} className="hover:bg-muted/10">
                        <td className="py-3 font-semibold text-foreground">{usr.name}</td>
                        <td className="py-3 text-slate-300">{usr.email}</td>
                        <td className="py-3">
                          <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                            usr.role === "admin" ? "bg-amber-500/10 text-amber-500 border border-amber-500/20" : "bg-slate-200 dark:bg-slate-800 text-muted-foreground"
                          }`}>
                            {usr.role}
                          </span>
                        </td>
                        <td className="py-3 text-muted-foreground">{new Date(usr.created_at).toLocaleDateString()}</td>
                        <td className="py-3 text-right">
                          <button
                            onClick={() => handleDeleteUser(usr.id, usr.name)}
                            className="p-1.5 rounded-lg hover:bg-red-500/10 text-muted-foreground hover:text-red-500 border border-border transition-colors"
                            title="Delete User"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* 3. UPLOADS REGISTRY */}
            {activeTab === "uploads" && (
              <div className="p-6 rounded-3xl bg-card border border-border glass shadow-lg overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-border/80 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                      <th className="pb-3">Filename</th>
                      <th className="pb-3">Format</th>
                      <th className="pb-3">Uploader Name</th>
                      <th className="pb-3">Uploader Email</th>
                      <th className="pb-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {uploadList.map((file) => (
                      <tr key={file.id} className="hover:bg-muted/10">
                        <td className="py-3 font-semibold text-foreground truncate max-w-[200px]">{file.filename}</td>
                        <td className="py-3">
                          <span className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-[8px] font-bold text-muted-foreground uppercase">
                            {file.file_type}
                          </span>
                        </td>
                        <td className="py-3 text-slate-300">{file.user_name}</td>
                        <td className="py-3 text-muted-foreground">{file.user_email}</td>
                        <td className="py-3 text-right">
                          <button
                            onClick={() => handleDeleteUpload(file.id, file.filename)}
                            className="p-1.5 rounded-lg hover:bg-red-500/10 text-muted-foreground hover:text-red-500 border border-border transition-colors"
                            title="Delete File"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* 4. SUBJECT MANAGEMENT */}
            {activeTab === "subjects" && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                {/* Form */}
                <div className="p-6 rounded-3xl bg-card border border-border glass shadow-lg space-y-4">
                  <h3 className="text-base font-bold text-foreground font-primary">Add New Subject</h3>
                  <form onSubmit={handleAddSubject} className="space-y-4">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Subject Name</label>
                      <input
                        type="text"
                        required
                        value={subjectName}
                        onChange={(e) => setSubjectName(e.target.value)}
                        placeholder="e.g. Operating Systems"
                        className="w-full px-3 py-2.5 rounded-xl border border-border bg-slate-950/40 text-foreground text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">Subject Code</label>
                      <input
                        type="text"
                        required
                        value={subjectCode}
                        onChange={(e) => setSubjectCode(e.target.value)}
                        placeholder="e.g. CSE-302"
                        className="w-full px-3 py-2.5 rounded-xl border border-border bg-slate-950/40 text-foreground text-xs"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full py-2.5 font-bold text-xs text-white bg-violet-600 hover:bg-violet-500 rounded-xl shadow w-full"
                    >
                      Create Subject
                    </button>
                  </form>
                </div>

                {/* List */}
                <div className="lg:col-span-2 p-6 rounded-3xl bg-card border border-border glass shadow-lg space-y-4">
                  <h3 className="text-base font-bold text-foreground font-primary">Subject Registry</h3>
                  <div className="divide-y divide-border/60">
                    {subjects.map((sub) => (
                      <div key={sub.id} className="flex justify-between items-center py-2.5">
                        <div>
                          <h4 className="text-xs sm:text-sm font-bold text-foreground">{sub.name}</h4>
                          <span className="text-[10px] text-violet-500 font-semibold uppercase">{sub.code}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 5. PROMPT TEMPLATES */}
            {activeTab === "prompts" && Object.keys(prompts).length > 0 && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                {/* Selector */}
                <div className="p-6 rounded-3xl bg-card border border-border glass shadow-lg space-y-3">
                  <h3 className="text-base font-bold text-foreground font-primary mb-2">Select Prompt</h3>
                  {Object.keys(prompts).map((key) => (
                    <button
                      key={key}
                      onClick={() => handlePromptSelect(key)}
                      className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-bold border transition-colors ${
                        selectedPromptKey === key
                          ? "bg-violet-600 border-violet-500 text-white"
                          : "border-border text-muted-foreground hover:bg-slate-900/60"
                      }`}
                    >
                      {key.replace(/_/g, " ").toUpperCase()}
                    </button>
                  ))}
                </div>

                {/* Editor form */}
                <div className="lg:col-span-2 p-6 rounded-3xl bg-card border border-border glass shadow-lg space-y-4">
                  <div className="flex justify-between items-center border-b border-border pb-3">
                    <h3 className="text-base font-bold text-foreground font-primary">
                      Edit: {selectedPromptKey.replace(/_/g, " ").toUpperCase()}
                    </h3>
                  </div>
                  <form onSubmit={handleUpdatePrompt} className="space-y-4">
                    <textarea
                      rows={12}
                      required
                      value={promptContent}
                      onChange={(e) => setPromptContent(e.target.value)}
                      className="w-full p-4 rounded-2xl border border-border bg-slate-950/40 text-foreground font-mono text-xs focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="px-6 py-2.5 bg-violet-600 text-white font-bold text-xs rounded-xl shadow glow-primary hover:bg-violet-500"
                    >
                      Save Prompt Changes
                    </button>
                  </form>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

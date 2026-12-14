import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../utils/api";
import { 
  BookOpen, Clock, AlertTriangle, FileText, ArrowRight, 
  Award, Zap, Award as BadgeIcon, BookMarked, Play
} from "lucide-react";
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer 
} from "recharts";

type Stats = {
  study_hours: number;
  progress_percentage: number;
  weak_topics: string[];
  performance_history: { date: string; score: number; quiz: string }[];
  recent_files: { id: number; filename: string; file_type: string; created_at: string }[];
  subject_counts: Record<string, number>;
  gamification: {
    xp: number;
    level: number;
    xp_to_next_level: number;
    badges: { name: string; icon: string; desc: string }[];
  };
};

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await api.dashboard.getStats();
        setStats(data);
      } catch (err) {
        console.error("Error loading dashboard stats:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-violet-500"></div>
      </div>
    );
  }

  const quickLinks = [
    { title: "Practical Generator", desc: "Build code, flowcharts, & reports", path: "/practical", color: "from-blue-600/10 to-cyan-600/10 border-blue-500/20" },
    { title: "Voice Viva Practice", desc: "Speak with AI and get scored", path: "/viva", color: "from-violet-600/10 to-fuchsia-600/10 border-violet-500/20" },
    { title: "MCQ Generator", desc: "Practice customizable mock quizzes", path: "/mcq", color: "from-pink-600/10 to-rose-600/10 border-pink-500/20" },
    { title: "Assignment Builder", desc: "Generate report/experiment synopsis", path: "/assignments", color: "from-amber-600/10 to-orange-600/10 border-amber-500/20" },
  ];

  return (
    <div className="space-y-8 pb-12">
      {/* Header and Smart Revision Countdown */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 p-6 rounded-3xl bg-gradient-to-r from-violet-600/20 via-fuchsia-500/10 to-transparent border border-violet-500/10 glass">
        <div>
          <h1 className="text-3xl font-extrabold text-foreground font-primary leading-tight">
            Academic Performance Hub
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Track daily hours, weak topics, and prepare for lab exams.
          </p>
        </div>
        <div className="flex items-center gap-3 bg-slate-900/60 dark:bg-slate-900/60 px-5 py-3 rounded-2xl border border-white/10 glass shadow">
          <div className="text-left">
            <span className="text-[10px] uppercase font-bold text-violet-400 tracking-wider">Revision Countdown</span>
            <h3 className="text-lg font-black text-white font-primary">14 Days Left</h3>
          </div>
          <div className="w-1.5 h-8 bg-violet-600 rounded-full animate-pulse" />
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Study Hours Card */}
        <div className="p-6 rounded-2xl bg-card border border-border glass flex items-center justify-between shadow-lg relative overflow-hidden group">
          <div className="space-y-2">
            <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Study Pacing</span>
            <h2 className="text-3xl font-black font-primary text-foreground">{stats?.study_hours} hrs</h2>
            <p className="text-xs text-muted-foreground">Logged study time this week</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-violet-500/10 flex items-center justify-center text-violet-600 dark:text-violet-400 group-hover:scale-110 transition-transform">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        {/* Progress Card */}
        <div className="p-6 rounded-2xl bg-card border border-border glass flex flex-col justify-between shadow-lg group">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest font-sans">Syllabus Covered</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-500">
              <BookMarked className="w-5 h-5" />
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between items-baseline">
              <h2 className="text-3xl font-black font-primary text-foreground">{stats?.progress_percentage}%</h2>
              <span className="text-xs font-bold text-emerald-500">+12% this week</span>
            </div>
            {/* Glowing progress slider */}
            <div className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full glow-primary"
                style={{ width: `${stats?.progress_percentage}%` }}
              />
            </div>
          </div>
        </div>

        {/* Gamification Level Card */}
        <div className="p-6 rounded-2xl bg-card border border-border glass shadow-lg flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-amber-500/10 to-transparent rounded-bl-full" />
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-yellow-400 flex items-center justify-center text-slate-950 font-bold text-xl shadow shadow-amber-500/30">
              {stats?.gamification.level}
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-amber-500 tracking-wider">Scholar rank</span>
              <h3 className="text-sm font-bold text-foreground">Level {stats?.gamification.level} Learner</h3>
            </div>
          </div>
          <div className="space-y-1.5 mt-4">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-muted-foreground">{stats?.gamification.xp} XP</span>
              <span className="text-amber-500">Next level: {stats?.gamification.xp_to_next_level} XP</span>
            </div>
            <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
              <div 
                className="h-full bg-amber-500 rounded-full" 
                style={{ width: `${((stats?.gamification.xp || 0) / (stats?.gamification.xp_to_next_level || 500)) * 100}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Charts, Weak Topics, Badges */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Performance Chart */}
        <div className="lg:col-span-2 p-6 rounded-3xl bg-card border border-border glass shadow-lg space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-lg font-bold text-foreground font-primary">Mock Exam Progression</h3>
              <p className="text-xs text-muted-foreground">Historical score logs for MCQ & Viva tests</p>
            </div>
          </div>
          <div className="h-64 w-full">
            {stats && stats.performance_history.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats.performance_history} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="scoreColor" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                  <XAxis dataKey="date" stroke="currentColor" className="text-[10px] text-muted-foreground" />
                  <YAxis stroke="currentColor" className="text-[10px] text-muted-foreground" domain={[0, 100]} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: "rgba(15, 23, 42, 0.9)", 
                      borderRadius: "12px", 
                      border: "1px solid rgba(255, 255, 255, 0.15)",
                      color: "#fff"
                    }} 
                  />
                  <Area type="monotone" dataKey="score" stroke="#8b5cf6" strokeWidth={2} fillOpacity={1} fill="url(#scoreColor)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-sm text-muted-foreground">
                No quiz scores recorded yet. Make a quiz to build analytics.
              </div>
            )}
          </div>
        </div>

        {/* Weak Topics & Badges Panel */}
        <div className="space-y-6">
          {/* Weak Topics Card */}
          <div className="p-6 rounded-3xl bg-card border border-border glass shadow-lg space-y-4">
            <div className="flex items-center gap-2 text-amber-500">
              <AlertTriangle className="w-5 h-5" />
              <h3 className="text-base font-bold font-primary text-foreground">AI Weakness Detection</h3>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              These subjects had low scores in evaluations. Select a topic to ask the AI Chat.
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              {stats?.weak_topics.map((topic, idx) => (
                <Link
                  key={idx}
                  to={`/chat?query=Explain%20${encodeURIComponent(topic)}`}
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-red-500/10 text-red-500 dark:text-red-400 border border-red-500/20 hover:bg-red-500/25 transition-all"
                >
                  ⚠️ {topic}
                </Link>
              ))}
              {(!stats?.weak_topics || stats.weak_topics.length === 0) && (
                <span className="text-xs text-muted-foreground">Perfect! No weak topics detected.</span>
              )}
            </div>
          </div>

          {/* Achievements Card */}
          <div className="p-6 rounded-3xl bg-card border border-border glass shadow-lg space-y-4">
            <div className="flex items-center gap-2 text-amber-500">
              <Award className="w-5 h-5 text-amber-500" />
              <h3 className="text-base font-bold font-primary text-foreground">Learner Badges</h3>
            </div>
            <div className="grid grid-cols-4 gap-3">
              {stats?.gamification.badges.map((badge, idx) => (
                <div 
                  key={idx}
                  title={`${badge.name}: ${badge.desc}`}
                  className="group relative flex flex-col items-center justify-center p-2 rounded-xl bg-slate-900/60 border border-white/10 text-center hover:bg-slate-900 transition-colors shadow"
                >
                  <span className="text-2xl group-hover:animate-bounce">{badge.icon}</span>
                  <span className="text-[9px] font-bold text-slate-300 truncate w-full mt-1">{badge.name}</span>
                </div>
              ))}
              {(!stats?.gamification.badges || stats.gamification.badges.length === 0) && (
                <span className="text-xs text-muted-foreground">Complete actions to earn badges!</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Access Grid */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-foreground font-primary">Quick Actions</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {quickLinks.map((link, idx) => (
            <Link
              key={idx}
              to={link.path}
              className={`p-5 rounded-2xl border bg-gradient-to-br ${link.color} flex flex-col justify-between h-36 hover:scale-102 hover:shadow-lg transition-all duration-300 group`}
            >
              <div className="space-y-1">
                <h4 className="font-bold text-sm text-foreground group-hover:text-violet-500 transition-colors">{link.title}</h4>
                <p className="text-xs text-muted-foreground leading-snug">{link.desc}</p>
              </div>
              <div className="flex items-center justify-between text-xs font-bold text-violet-500 mt-4">
                <span>Launch Tool</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Recent Files Dashboard Row */}
      <div className="p-6 rounded-3xl bg-card border border-border glass shadow-lg space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-lg font-bold text-foreground font-primary">Recently Uploaded Notes</h3>
            <p className="text-xs text-muted-foreground">Upload class materials to start RAG chat Q&A</p>
          </div>
          <Link to="/uploads" className="text-xs font-bold text-violet-500 hover:underline">
            View All Uploads
          </Link>
        </div>
        <div className="divide-y divide-border/60">
          {stats?.recent_files.map((file) => (
            <div key={file.id} className="flex items-center justify-between py-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-2 rounded-lg bg-violet-500/10 text-violet-600 shrink-0">
                  <FileText className="w-4 h-4" />
                </div>
                <span className="text-xs font-semibold text-foreground truncate max-w-sm sm:max-w-md">
                  {file.filename}
                </span>
                <span className="px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-[9px] font-bold text-muted-foreground uppercase">
                  {file.file_type}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <Link
                  to={`/chat?upload_id=${file.id}`}
                  className="flex items-center gap-1 px-3 py-1 rounded-lg text-[10px] font-bold bg-violet-600 text-white hover:bg-violet-500 transition-colors"
                >
                  <Play className="w-2.5 h-2.5 fill-current" />
                  <span>Chat</span>
                </Link>
              </div>
            </div>
          ))}
          {(!stats?.recent_files || stats.recent_files.length === 0) && (
            <div className="text-center py-6 text-xs text-muted-foreground">
              No files uploaded yet.{" "}
              <Link to="/uploads" className="text-violet-500 font-bold underline">
                Upload files here.
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

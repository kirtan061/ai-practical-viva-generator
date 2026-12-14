import React, { useState, useEffect } from "react";
import { api } from "../utils/api";
import { 
  Calendar, Clock, Plus, Trash2, BookOpen, 
  Sparkles, CheckCircle2, ChevronRight, ListTodo
} from "lucide-react";

type PlanScheduleItem = {
  day: number;
  topic: string;
  hours: number;
  activity: string;
};

type StudyPlanData = {
  overview: string;
  weekly_distribution: {
    subject_allocations: Record<string, string>;
  };
  milestones: string[];
  schedule: PlanScheduleItem[];
};

export const StudyPlanner: React.FC = () => {
  const [examDate, setExamDate] = useState("");
  const [subjects, setSubjects] = useState<string[]>([]);
  const [subjectInput, setSubjectInput] = useState("");
  const [dailyHours, setDailyHours] = useState(4);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [plan, setPlan] = useState<StudyPlanData | null>(null);

  // Load existing plan on mount
  useEffect(() => {
    const fetchCurrentPlan = async () => {
      try {
        const current = await api.planner.getCurrent();
        setPlan(current.plan_content as any);
        setExamDate(current.exam_date);
        setSubjects(current.subjects);
        setDailyHours(current.daily_hours);
      } catch {
        // No plan generated yet, safe to ignore
      }
    };
    fetchCurrentPlan();
  }, []);

  const handleAddSubject = () => {
    if (subjectInput.trim() && !subjects.includes(subjectInput.trim())) {
      setSubjects(prev => [...prev, subjectInput.trim()]);
      setSubjectInput("");
    }
  };

  const handleRemoveSubject = (idx: number) => {
    setSubjects(prev => prev.filter((_, i) => i !== idx));
  };

  const handleGeneratePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!examDate) {
      setError("Please set a valid future exam date.");
      return;
    }
    if (subjects.length === 0) {
      setError("Please specify at least one subject to study.");
      return;
    }

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const data = await api.planner.generate({
        exam_date: examDate,
        subjects,
        daily_hours: dailyHours
      });
      setPlan(data.plan_content as any);
      setSuccess("Your customized AI study schedule has been generated and saved!");
    } catch (err: any) {
      setError(err.message || "Failed to generate study plan.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 pb-12">
      <div>
        <h1 className="text-3xl font-extrabold text-foreground font-primary">AI Exam Study Planner</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Input your target subjects and exam date to formulate a day-by-day revision roadmap.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Setup Form Card */}
        <div className="p-6 rounded-3xl bg-card border border-border glass shadow-lg space-y-6">
          <h3 className="text-lg font-bold font-primary text-foreground">Configure Schedule</h3>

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

          <form onSubmit={handleGeneratePlan} className="space-y-4">
            {/* Date Pick */}
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">Exam Date</label>
              <div className="relative">
                <input
                  type="date"
                  required
                  value={examDate}
                  onChange={(e) => setExamDate(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-border bg-slate-950/40 text-foreground focus:outline-none focus:border-violet-500 text-sm font-semibold"
                />
              </div>
            </div>

            {/* Daily hours slide */}
            <div>
              <div className="flex justify-between items-baseline mb-2">
                <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">Daily Study Hours</label>
                <span className="text-xs font-black text-violet-500">{dailyHours} hrs/day</span>
              </div>
              <input
                type="range"
                min={2}
                max={12}
                step={1}
                value={dailyHours}
                onChange={(e) => setDailyHours(Number(e.target.value))}
                className="w-full accent-violet-600 cursor-pointer"
              />
            </div>

            {/* Subjects Multi list */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">Register Subjects</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={subjectInput}
                  onChange={(e) => setSubjectInput(e.target.value)}
                  placeholder="e.g. Operating Systems"
                  className="flex-1 px-3 py-2 rounded-xl border border-border bg-slate-950/40 text-foreground placeholder-slate-500 focus:outline-none focus:border-violet-500 text-xs"
                />
                <button
                  type="button"
                  onClick={handleAddSubject}
                  className="px-3 py-2 bg-violet-600 hover:bg-violet-500 text-white rounded-xl shadow"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {/* Added subject tags list */}
              <div className="flex flex-wrap gap-1.5 pt-2">
                {subjects.map((sub, idx) => (
                  <span 
                    key={idx}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold bg-violet-500/10 text-violet-600 dark:text-violet-400 border border-violet-500/20"
                  >
                    <span>{sub}</span>
                    <button 
                      type="button" 
                      onClick={() => handleRemoveSubject(idx)}
                      className="text-red-500 hover:text-red-400 font-bold ml-1 text-[11px]"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex items-center justify-center gap-2 w-full py-3.5 mt-6 font-bold text-sm text-white bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 rounded-xl transition-all shadow glow-primary disabled:opacity-50"
            >
              {loading ? "Constructing Calendar..." : "Generate AI Study Plan"}
            </button>
          </form>
        </div>

        {/* Calendar Output Panel */}
        <div className="lg:col-span-2 space-y-6">
          {loading && (
            <div className="p-8 rounded-3xl bg-card border border-border glass shadow-lg flex flex-col items-center justify-center min-h-[300px]">
              <div className="w-12 h-12 rounded-full border-4 border-violet-500/20 border-t-violet-500 animate-spin mb-4" />
              <p className="text-sm font-bold text-foreground font-primary">Structuring Schedule...</p>
              <p className="text-xs text-muted-foreground mt-1">AI is parsing date boundaries and pacing subject sessions.</p>
            </div>
          )}

          {plan && (
            <div className="space-y-6">
              {/* Strategy overview */}
              <div className="p-6 rounded-3xl bg-card border border-border glass shadow-lg space-y-4">
                <div className="flex items-center gap-2 text-violet-500">
                  <Sparkles className="w-5 h-5" />
                  <h3 className="text-base font-bold font-primary text-foreground">Strategic Pacing Strategy</h3>
                </div>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  {plan.overview}
                </p>
              </div>

              {/* Milestones check */}
              <div className="p-6 rounded-3xl bg-card border border-border glass shadow-lg space-y-4">
                <div className="flex items-center gap-2 text-violet-500">
                  <ListTodo className="w-5 h-5" />
                  <h3 className="text-base font-bold font-primary text-foreground">Key Checkpoints & Milestones</h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  {plan.milestones.map((stone, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-xs text-muted-foreground bg-slate-900/40 p-3 rounded-xl border border-white/5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span className="leading-snug">{stone}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Day-by-Day schedule list */}
              <div className="p-6 rounded-3xl bg-card border border-border glass shadow-lg space-y-4">
                <div className="flex items-center gap-2 text-violet-500 border-b border-border pb-3">
                  <Calendar className="w-5 h-5" />
                  <h3 className="text-base font-bold font-primary text-foreground">Daily Study Log Roadmap</h3>
                </div>
                <div className="divide-y divide-border/60 max-h-96 overflow-y-auto pr-1">
                  {plan.schedule.map((item) => (
                    <div key={item.day} className="flex justify-between items-center gap-4 py-3">
                      <div className="flex items-start gap-3 min-w-0">
                        <span className="w-10 h-10 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 font-black text-xs flex items-center justify-center shrink-0">
                          Day {item.day}
                        </span>
                        <div className="min-w-0">
                          <h4 className="text-xs font-bold text-foreground truncate max-w-sm">
                            {item.topic}
                          </h4>
                          <span className="inline-block mt-1 text-[9px] font-bold text-violet-500 uppercase">
                            ⚙️ {item.activity}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground shrink-0 font-semibold">
                        <Clock className="w-3.5 h-3.5 text-slate-500" />
                        <span>{item.hours} hrs</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {!plan && !loading && (
            <div className="p-8 rounded-3xl bg-card border border-border glass shadow-lg flex flex-col items-center justify-center min-h-[300px]">
              <div className="w-12 h-12 rounded-xl bg-violet-500/10 flex items-center justify-center text-violet-600 mb-3">
                <Calendar className="w-6 h-6" />
              </div>
              <p className="text-sm font-bold text-foreground">Calendar view empty</p>
              <p className="text-xs text-muted-foreground mt-1">
                Configure your target subjects at the side card and click **Generate Study Plan**
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

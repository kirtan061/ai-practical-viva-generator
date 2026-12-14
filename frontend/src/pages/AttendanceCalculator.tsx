import React, { useState } from "react";
import { Sparkles, Calendar, CheckCircle2, AlertTriangle, Lightbulb } from "lucide-react";

export const AttendanceCalculator: React.FC = () => {
  const [totalLectures, setTotalLectures] = useState<number | "">("");
  const [attendedLectures, setAttendedLectures] = useState<number | "">("");
  const [targetPercentage, setTargetPercentage] = useState(75); // 75% standard default

  // Computed results
  const computeStats = () => {
    if (totalLectures === "" || attendedLectures === "" || totalLectures <= 0) return null;
    if (attendedLectures > totalLectures) return null;

    const currentPercent = (attendedLectures / totalLectures) * 100;
    
    // Calculate required classes to reach target
    let requiredClasses = 0;
    let tempAttended = Number(attendedLectures);
    let tempTotal = Number(totalLectures);
    
    if (currentPercent < targetPercentage) {
      while ((tempAttended / tempTotal) * 100 < targetPercentage) {
        tempAttended += 1;
        tempTotal += 1;
        requiredClasses += 1;
      }
    }

    // Calculate maximum missable classes
    let missableClasses = 0;
    tempAttended = Number(attendedLectures);
    tempTotal = Number(totalLectures);
    
    if (currentPercent >= targetPercentage) {
      while (((tempAttended) / (tempTotal + 1)) * 100 >= targetPercentage) {
        tempTotal += 1;
        missableClasses += 1;
      }
    }

    return {
      currentPercent: currentPercent.toFixed(1),
      requiredClasses,
      missableClasses,
      status: currentPercent >= targetPercentage ? "safe" : "danger"
    };
  };

  const results = computeStats();

  const getAiPredictionText = () => {
    if (!results) return "";
    const pct = parseFloat(results.currentPercent);
    if (pct < 50) {
      return "Critical Danger! Your attendance is extremely low. You need to attend the next lectures continuously. Speak to your academic tutor to review your registration status.";
    } else if (pct < 75) {
      return `Pacing Alert! You are currently short of the required threshold. You need to attend exactly ${results.requiredClasses} lectures consecutively to cross the ${targetPercentage}% eligibility line. Avoid bunking upcoming sessions.`;
    } else if (pct < 85) {
      return `Good Standing! You are clear of the eligibility cutoff. You can safely afford to miss up to ${results.missableClasses} lectures if needed. Try to maintain this pace.`;
    } else {
      return "Honor Roll! Exceptional attendance record. This shows outstanding consistency and significantly boosts your practical internal evaluation scores.";
    }
  };

  return (
    <div className="space-y-8 pb-12 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-extrabold text-foreground font-primary">Smart Attendance Predictor</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Calculate current attendance percentages, track safety margins, and evaluate eligibility benchmarks.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        {/* Input form */}
        <div className="p-6 rounded-3xl bg-card border border-border glass shadow-lg space-y-6">
          <h3 className="text-lg font-bold font-primary text-foreground">Attendance Parameters</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">Total Lectures Conducted</label>
              <input
                type="number"
                value={totalLectures}
                onChange={(e) => setTotalLectures(e.target.value === "" ? "" : Number(e.target.value))}
                placeholder="e.g. 45"
                className="w-full px-3 py-2.5 rounded-xl border border-border bg-slate-950/40 text-foreground placeholder-slate-600 focus:outline-none focus:border-violet-500 text-sm font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">Lectures Attended</label>
              <input
                type="number"
                value={attendedLectures}
                onChange={(e) => setAttendedLectures(e.target.value === "" ? "" : Number(e.target.value))}
                placeholder="e.g. 32"
                className="w-full px-3 py-2.5 rounded-xl border border-border bg-slate-950/40 text-foreground placeholder-slate-600 focus:outline-none focus:border-violet-500 text-sm font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">Target Cutoff Eligibility</label>
              <div className="grid grid-cols-3 gap-2">
                {[75, 80, 85].map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => setTargetPercentage(pct)}
                    className={`py-2 rounded-xl text-xs font-bold border transition-colors ${
                      targetPercentage === pct
                        ? "bg-violet-600 border-violet-500 text-white"
                        : "border-border bg-slate-950/20 text-muted-foreground hover:bg-slate-950/40"
                    }`}
                  >
                    {pct}% Target
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Results display */}
        <div className="space-y-6">
          {results ? (
            <div className="p-6 rounded-3xl bg-card border border-border glass shadow-lg space-y-6 animate-fade-in">
              <div className="text-center space-y-2">
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Current Percentage</span>
                <h2 className={`text-5xl font-black font-primary ${
                  results.status === "safe" ? "text-emerald-500 animate-pulse" : "text-red-500 animate-pulse"
                }`}>
                  {results.currentPercent}%
                </h2>
              </div>

              {/* Threshold margin stats */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-slate-900/60 border border-white/5">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Classes to Attend</span>
                  <h3 className="text-xl font-black text-foreground font-primary mt-1">
                    {results.requiredClasses} classes
                  </h3>
                  <p className="text-[9px] text-muted-foreground mt-0.5">Consecutive attendance needed</p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-900/60 border border-white/5">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Classes Can Bunk</span>
                  <h3 className="text-xl font-black text-foreground font-primary mt-1">
                    {results.missableClasses} classes
                  </h3>
                  <p className="text-[9px] text-muted-foreground mt-0.5">Safety cushion remaining</p>
                </div>
              </div>

              {/* AI Prediction block */}
              <div className={`p-4 rounded-2xl border space-y-2 ${
                results.status === "safe" 
                  ? "bg-emerald-500/5 border-emerald-500/20 text-emerald-600 dark:text-emerald-400" 
                  : "bg-red-500/5 border-red-500/20 text-red-500 dark:text-red-400"
              }`}>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
                  <Sparkles className="w-4 h-4" />
                  <span>AI Predictive Assessment</span>
                </div>
                <p className="text-xs leading-relaxed text-slate-300">
                  {getAiPredictionText()}
                </p>
              </div>
            </div>
          ) : (
            <div className="p-8 rounded-3xl bg-card border border-border glass shadow-lg flex flex-col items-center justify-center min-h-[300px]">
              <div className="w-12 h-12 rounded-xl bg-violet-500/10 flex items-center justify-center text-violet-600 mb-3">
                <Calendar className="w-6 h-6" />
              </div>
              <p className="text-sm font-bold text-foreground">Results empty</p>
              <p className="text-xs text-muted-foreground mt-1">
                Enter total conducted and attended lecture numbers to compute predictive stats.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

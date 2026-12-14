import React, { useState, useEffect } from "react";
import { api } from "../utils/api";
import { 
  FileQuestion, HelpCircle, CheckCircle2, AlertTriangle, 
  ChevronRight, Award, Trophy, Info, BookOpen
} from "lucide-react";

type MCQItem = {
  question: string;
  options: string[];
  correct_answer: string; // 'A', 'B', 'C', 'D'
  explanation: string;
};

type FileSelect = {
  id: number;
  filename: string;
};

export const McqGenerator: React.FC = () => {
  const [files, setFiles] = useState<FileSelect[]>([]);
  const [selectedFileId, setSelectedFileId] = useState<number | "">("");
  const [subjectTopic, setSubjectTopic] = useState("");
  const [difficulty, setDifficulty] = useState("Medium");
  const [count, setCount] = useState(20);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [mcqs, setMcqs] = useState<MCQItem[]>([]);
  
  // Interactive Quiz state
  const [quizStarted, setQuizStarted] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [answersLog, setAnswersLog] = useState<{ idx: number; chosen: string; correct: string; isCorrect: boolean }[]>([]);

  useEffect(() => {
    const fetchFiles = async () => {
      try {
        const data = await api.upload.list();
        setFiles(data.map((f: any) => ({ id: f.id, filename: f.filename })));
      } catch (err) {
        console.error("Error loading files list:", err);
      }
    };
    fetchFiles();
  }, []);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    setMcqs([]);
    setQuizStarted(false);
    setQuizFinished(false);
    setCurrentIdx(0);
    setScore(0);
    setSubmitted(false);
    setSelectedOption(null);
    setAnswersLog([]);

    try {
      const data = await api.mcq.generate({
        upload_id: selectedFileId === "" ? undefined : Number(selectedFileId),
        subject: selectedFileId === "" ? (subjectTopic || "General Computer Science") : undefined,
        count,
        difficulty
      });
      setMcqs(data);
    } catch (err: any) {
      setError(err.message || "Failed to generate MCQs.");
    } finally {
      setLoading(false);
    }
  };

  const handleStartQuiz = () => {
    setQuizStarted(true);
  };

  const handleOptionSelect = (opt: string) => {
    if (submitted) return;
    setSelectedOption(opt);
  };

  const handleSubmitAnswer = () => {
    if (!selectedOption || submitted) return;
    
    setSubmitted(true);
    const q = mcqs[currentIdx];
    const optionLetter = String.fromCharCode(65 + q.options.indexOf(selectedOption)); // 'A', 'B', 'C', 'D'
    const isCorrect = optionLetter === q.correct_answer;
    
    if (isCorrect) {
      setScore(prev => prev + 1);
    }
    
    setAnswersLog(prev => [...prev, {
      idx: currentIdx,
      chosen: optionLetter,
      correct: q.correct_answer,
      isCorrect
    }]);
  };

  const handleNextQuestion = () => {
    setSelectedOption(null);
    setSubmitted(false);
    if (currentIdx < mcqs.length - 1) {
      setCurrentIdx(prev => prev + 1);
    } else {
      handleFinishQuiz();
    }
  };

  const handleFinishQuiz = async () => {
    setQuizFinished(true);
    
    // Log user score details to backend analytics
    const percentScore = Math.round((score / mcqs.length) * 10);
    try {
      await api.dashboard.updateActivity({
        hours_studied: 0.25,
        score_achieved: percentScore,
        quiz_name: `MCQ: ${subjectTopic || "Indexed Document"}`
      });
    } catch (err) {
      console.error("Failed to log activity score:", err);
    }
  };

  return (
    <div className="space-y-8 pb-12">
      <div>
        <h1 className="text-3xl font-extrabold text-foreground font-primary">MCQ Prep Master</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Test your preparation with customized multi-question mock tests. Learn via instant key explanations.
        </p>
      </div>

      {/* Settings Form */}
      {!quizStarted && !quizFinished && (
        <div className="p-6 rounded-3xl bg-card border border-border glass shadow-lg space-y-6">
          <form onSubmit={handleGenerate} className="grid grid-cols-1 md:grid-cols-4 gap-6 items-end">
            <div className="md:col-span-2 space-y-2">
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">Source Material</label>
              <select
                value={selectedFileId}
                onChange={(e) => setSelectedFileId(e.target.value === "" ? "" : Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-xl border border-border bg-slate-950/40 text-foreground text-sm font-semibold"
              >
                <option value="">General Subject Topic...</option>
                {files.map((file) => (
                  <option key={file.id} value={file.id}>
                    📄 {file.filename}
                  </option>
                ))}
              </select>
            </div>

            {selectedFileId === "" && (
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">Subject Topic Name</label>
                <input
                  type="text"
                  value={subjectTopic}
                  onChange={(e) => setSubjectTopic(e.target.value)}
                  placeholder="e.g. Operating Systems"
                  className="w-full px-3 py-2.5 rounded-xl border border-border bg-slate-950/40 text-foreground text-sm"
                />
              </div>
            )}

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">Difficulty & Count</label>
              <div className="flex gap-2">
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className="w-1/2 px-2 py-2.5 rounded-xl border border-border bg-slate-950/40 text-foreground text-sm font-semibold"
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
                <select
                  value={count}
                  onChange={(e) => setCount(Number(e.target.value))}
                  className="w-1/2 px-2 py-2.5 rounded-xl border border-border bg-slate-950/40 text-foreground text-sm font-semibold"
                >
                  <option value={20}>20 MCQs</option>
                  <option value={50}>50 MCQs</option>
                  <option value={100}>100 MCQs</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 font-bold text-sm text-white bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 rounded-xl shadow glow-primary disabled:opacity-50"
            >
              {loading ? "Generating Quiz..." : "Build Mock Test"}
            </button>
          </form>
        </div>
      )}

      {loading && (
        <div className="p-8 rounded-3xl bg-card border border-border glass shadow-lg flex flex-col items-center justify-center min-h-[300px]">
          <div className="w-12 h-12 rounded-full border-4 border-violet-500/20 border-t-violet-500 animate-spin mb-4" />
          <p className="text-sm font-bold text-foreground font-primary">Formulating Questions...</p>
          <p className="text-xs text-muted-foreground mt-1">This will build exactly {count} structured MCQs.</p>
        </div>
      )}

      {error && (
        <div className="p-3 text-xs bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl max-w-md mx-auto">
          ⚠️ {error}
        </div>
      )}

      {/* MCQs Preview before starting */}
      {mcqs.length > 0 && !quizStarted && !quizFinished && (
        <div className="p-6 rounded-3xl bg-card border border-border glass shadow-lg text-center space-y-4 max-w-md mx-auto">
          <BookOpen className="w-12 h-12 text-violet-500 mx-auto" />
          <h3 className="text-lg font-bold font-primary text-foreground">Quiz Ready</h3>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Exactly {mcqs.length} multiple choice questions generated. Complete the quiz to record your progression stats.
          </p>
          <button
            onClick={handleStartQuiz}
            className="w-full py-3 font-bold text-xs text-white bg-violet-600 hover:bg-violet-500 rounded-xl shadow"
          >
            Start Mock Exam
          </button>
        </div>
      )}

      {/* Interactive Quiz Segment */}
      {quizStarted && !quizFinished && mcqs[currentIdx] && (
        <div className="max-w-3xl mx-auto space-y-6">
          {/* Tracker bar */}
          <div className="flex justify-between items-center text-xs">
            <span className="font-semibold text-violet-500">Question {currentIdx + 1} of {mcqs.length}</span>
            <span className="font-bold text-foreground">Score: {score}</span>
          </div>

          <div className="p-6 rounded-3xl bg-card border border-border glass shadow-lg space-y-6">
            {/* Question */}
            <h3 className="text-base sm:text-lg font-bold text-foreground leading-snug">
              {mcqs[currentIdx].question}
            </h3>

            {/* Options list */}
            <div className="space-y-3">
              {mcqs[currentIdx].options.map((opt, oIdx) => {
                const optLetter = String.fromCharCode(65 + oIdx); // 'A', 'B', 'C', 'D'
                const isSelected = selectedOption === opt;
                
                let btnStyle = "border-border hover:bg-muted/40 text-foreground";
                if (isSelected) {
                  btnStyle = "border-violet-500 bg-violet-500/10 text-violet-600 dark:text-violet-400";
                }
                
                if (submitted) {
                  const correctLetter = mcqs[currentIdx].correct_answer;
                  const isCurrentCorrect = optLetter === correctLetter;
                  
                  if (isCurrentCorrect) {
                    btnStyle = "border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold";
                  } else if (isSelected) {
                    btnStyle = "border-red-500 bg-red-500/10 text-red-500 dark:text-red-400";
                  } else {
                    btnStyle = "border-border text-muted-foreground opacity-60";
                  }
                }

                return (
                  <button
                    key={oIdx}
                    onClick={() => handleOptionSelect(opt)}
                    className={`w-full text-left p-4 rounded-2xl border transition-all text-xs sm:text-sm flex gap-3 items-center ${btnStyle}`}
                  >
                    <span className="w-6 h-6 rounded-lg bg-slate-200 dark:bg-slate-800 text-[11px] font-black flex items-center justify-center shrink-0">
                      {optLetter}
                    </span>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>

            {/* Explanation box on submit */}
            {submitted && (
              <div className="p-4 rounded-2xl bg-slate-900/60 border border-white/5 space-y-2 animate-fade-in">
                <div className="flex items-center gap-2 text-violet-400 text-xs font-bold uppercase tracking-wider">
                  <Info className="w-4 h-4" />
                  <span>Answer Explanation</span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {mcqs[currentIdx].explanation}
                </p>
              </div>
            )}

            {/* Bottom Actions */}
            <div className="flex justify-end pt-4 border-t border-border/60">
              {!submitted ? (
                <button
                  onClick={handleSubmitAnswer}
                  disabled={!selectedOption}
                  className="px-6 py-2.5 rounded-xl bg-violet-600 text-white font-bold text-xs shadow glow-primary disabled:opacity-50 hover:bg-violet-500"
                >
                  Submit Answer
                </button>
              ) : (
                <button
                  onClick={handleNextQuestion}
                  className="flex items-center gap-1 px-6 py-2.5 rounded-xl bg-violet-600 text-white font-bold text-xs shadow hover:bg-violet-500"
                >
                  <span>{currentIdx < mcqs.length - 1 ? "Next Question" : "View Results"}</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Quiz Finished details */}
      {quizFinished && (
        <div className="max-w-2xl mx-auto p-6 rounded-3xl bg-card border border-border glass shadow-lg space-y-6 text-center animate-slide-up">
          <Trophy className="w-16 h-16 text-amber-500 mx-auto animate-bounce" />
          
          <div className="space-y-2">
            <h2 className="text-2xl font-black font-primary text-foreground">Practice Completed</h2>
            <p className="text-xs text-muted-foreground leading-normal">
              Excellent job finishing the quiz! Review your score breakdown below.
            </p>
          </div>

          {/* Score card grid */}
          <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto pt-2">
            <div className="p-4 rounded-2xl bg-slate-900/60 border border-white/5">
              <span className="text-[10px] font-bold text-muted-foreground uppercase">Correct answers</span>
              <h3 className="text-2xl font-black text-foreground font-primary mt-1">{score} / {mcqs.length}</h3>
            </div>
            <div className="p-4 rounded-2xl bg-slate-900/60 border border-white/5">
              <span className="text-[10px] font-bold text-muted-foreground uppercase">Passing Rate</span>
              <h3 className={`text-2xl font-black font-primary mt-1 ${
                (score/mcqs.length) >= 0.7 ? "text-emerald-500" : "text-amber-500"
              }`}>
                {Math.round((score / mcqs.length) * 100)}%
              </h3>
            </div>
          </div>

          {/* Quick return button */}
          <div className="pt-4 flex gap-4 justify-center">
            <button
              onClick={() => {
                setMcqs([]);
                setQuizStarted(false);
                setQuizFinished(false);
              }}
              className="px-6 py-3 bg-violet-600 hover:bg-violet-500 text-white font-bold text-xs rounded-xl shadow"
            >
              Start New Test
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

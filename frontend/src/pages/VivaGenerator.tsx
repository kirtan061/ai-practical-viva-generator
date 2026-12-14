import React, { useState, useEffect, useRef } from "react";
import { api } from "../utils/api";
import { 
  Mic, MicOff, Volume2, Bot, User, HelpCircle, 
  Sparkles, CheckCircle2, AlertTriangle, Layers, Play, Award
} from "lucide-react";

type VivaItem = {
  question: string;
  answer: string;
  difficulty: string;
};

type FileSelect = {
  id: number;
  filename: string;
};

export const VivaGenerator: React.FC = () => {
  const [files, setFiles] = useState<FileSelect[]>([]);
  const [selectedFileId, setSelectedFileId] = useState<number | "">("");
  
  const recognitionRef = useRef<any>(null);
  const [subjectTopic, setSubjectTopic] = useState("");
  const [difficulty, setDifficulty] = useState("Medium");
  const [count, setCount] = useState(10);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [questions, setQuestions] = useState<VivaItem[]>([]);
  
  // Modes: 'list' (study) or 'mock' (interactive test)
  const [mode, setMode] = useState<"list" | "mock">("list");
  
  // Mock test state
  const [currentIdx, setCurrentIdx] = useState(0);
  const [userAnswer, setUserAnswer] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [evaluation, setEvaluation] = useState<{ score: number; feedback: string; model_answer: string } | null>(null);
  const [scoreHistory, setScoreHistory] = useState<number[]>([]);
  
  // Examiner Auto voice-interview flow
  const [examinerFlow, setExaminerFlow] = useState(false);
  
  // Standard List display toggles
  const [revealedIdxs, setRevealedIdxs] = useState<Record<number, boolean>>({});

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
    setQuestions([]);
    setEvaluation(null);
    setCurrentIdx(0);
    setScoreHistory([]);

    try {
      const data = await api.viva.generate({
        upload_id: selectedFileId === "" ? undefined : Number(selectedFileId),
        subject: selectedFileId === "" ? (subjectTopic || "Computer Science") : undefined,
        count,
        difficulty
      });
      setQuestions(data);
      setRevealedIdxs({});
      
      if (mode === "mock" && examinerFlow && data.length > 0) {
        setTimeout(() => speakQuestionFlow(0, data), 500);
      }
    } catch (err: any) {
      setError(err.message || "Failed to generate Viva questions.");
    } finally {
      setLoading(false);
    }
  };

  // Text to Speech with end-event callback support
  const speakText = (text: string, onEndCallback?: () => void) => {
    if (!window.speechSynthesis) {
      alert("Text-to-speech is not supported in this browser.");
      return;
    }
    window.speechSynthesis.cancel(); // Stop current playing audio
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.95;
    if (onEndCallback) {
      utterance.onend = () => {
        onEndCallback();
      };
    }
    window.speechSynthesis.speak(utterance);
  };

  const speakQuestionFlow = (idx: number, customQuestions?: VivaItem[]) => {
    const targetQs = customQuestions || questions;
    if (!targetQs[idx]) return;
    const q = targetQs[idx];
    speakText(q.question, () => {
      if (examinerFlow) {
        setTimeout(() => {
          startVoiceRecognitionDirectly(idx, targetQs);
        }, 500);
      }
    });
  };

  const startVoiceRecognitionDirectly = (targetIdx: number, customQuestions?: VivaItem[]) => {
    const targetQs = customQuestions || questions;
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.warn("Speech recognition not supported.");
      return;
    }
    const rec = new SpeechRecognition();
    rec.continuous = false;
    rec.interimResults = false;
    rec.lang = "en-US";

    rec.onstart = () => {
      setIsRecording(true);
      setUserAnswer("");
    };

    rec.onresult = async (event: any) => {
      const resultText = event.results[0][0].transcript;
      setUserAnswer(resultText);
      setIsRecording(false);
      await evaluateDirectly(resultText, targetIdx, targetQs);
    };

    rec.onerror = (event: any) => {
      console.error("Speech Recognition Error:", event.error);
      setIsRecording(false);
    };

    rec.onend = () => {
      setIsRecording(false);
    };

    recognitionRef.current = rec;
    rec.start();
  };

  const evaluateDirectly = async (textVal: string, targetIdx: number, customQuestions?: VivaItem[]) => {
    const targetQs = customQuestions || questions;
    if (!textVal.trim() || evaluating || !targetQs[targetIdx]) return;

    setEvaluating(true);
    setEvaluation(null);
    try {
      const q = targetQs[targetIdx];
      const res = await api.viva.evaluate({
        question: q.question,
        expected_answer: q.answer,
        user_answer: textVal
      });
      setEvaluation(res);
      setScoreHistory(prev => [...prev, res.score]);
      
      // Update global user stats on backend dashboard
      await api.dashboard.updateActivity({
        hours_studied: 0.1,
        score_achieved: res.score,
        quiz_name: `Viva: ${q.question.substring(0, 30)}...`
      });

      if (examinerFlow) {
        const feedbackText = `You scored ${res.score} out of 10. ${res.feedback}`;
        speakText(feedbackText, () => {
          setTimeout(() => {
            if (targetIdx < targetQs.length - 1) {
              const nextIndex = targetIdx + 1;
              setCurrentIdx(nextIndex);
              setUserAnswer("");
              setEvaluation(null);
              speakQuestionFlow(nextIndex, targetQs);
            } else {
              speakText("Mock viva assessment is complete! Excellent effort.");
            }
          }, 1500);
        });
      }
    } catch (err: any) {
      setError(err.message || "Failed to evaluate answer.");
    } finally {
      setEvaluating(false);
    }
  };

  const toggleRecording = () => {
    if (isRecording) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsRecording(false);
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition is not supported in this browser. Please use Google Chrome or type your answer manually.");
      return;
    }

    const rec = new SpeechRecognition();
    rec.continuous = false;
    rec.interimResults = false;
    rec.lang = "en-US";

    rec.onstart = () => {
      setIsRecording(true);
      setUserAnswer("");
    };

    rec.onresult = (event: any) => {
      const resultText = event.results[0][0].transcript;
      setUserAnswer(resultText);
    };

    rec.onerror = (event: any) => {
      console.error("Speech Recognition Error:", event.error);
      if (event.error === "aborted") {
        return; // Ignore manual stops
      }
      if (event.error === "not-allowed") {
        setError("Microphone access was denied. Please check your browser address bar permissions and allow microphone input.");
      } else if (event.error === "no-speech") {
        setError("No voice answer detected. Please check your microphone connection and speak clearly.");
      } else {
        setError(`Failed to record voice (Error: ${event.error}). Please try again.`);
      }
      setIsRecording(false);
    };

    rec.onend = () => {
      setIsRecording(false);
    };

    recognitionRef.current = rec;
    rec.start();
  };

  const handleEvaluateAnswer = async () => {
    await evaluateDirectly(userAnswer, currentIdx);
  };

  const handleNextQuestion = () => {
    setEvaluation(null);
    setUserAnswer("");
    if (currentIdx < questions.length - 1) {
      const nextIndex = currentIdx + 1;
      setCurrentIdx(nextIndex);
      if (examinerFlow) {
        speakQuestionFlow(nextIndex);
      }
    }
  };

  const toggleRevealAnswer = (idx: number) => {
    setRevealedIdxs(prev => ({ ...prev, [idx]: !prev[idx] }));
  };

  const handleSwitchMode = (newMode: "list" | "mock") => {
    setMode(newMode);
    window.speechSynthesis.cancel();
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setIsRecording(false);
    
    if (newMode === "mock" && examinerFlow && questions.length > 0) {
      setTimeout(() => speakQuestionFlow(currentIdx), 500);
    }
  };

  return (
    <div className="space-y-8 pb-12">
      <div>
        <h1 className="text-3xl font-extrabold text-foreground font-primary">Interactive AI Viva Voce</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Simulate a real-time lab viva. Study generated answers or practice speaking answers with AI vocal review.
        </p>
      </div>

      {/* Select settings block */}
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
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">Subject / Topic Name</label>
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
                <option value={10}>10 Qs</option>
                <option value={20}>20 Qs</option>
                <option value={50}>50 Qs</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 font-bold text-sm text-white bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 rounded-xl shadow glow-primary disabled:opacity-50"
          >
            {loading ? "Generating..." : "Generate Viva"}
          </button>
        </form>
      </div>

      {error && (
        <div className="p-3 text-xs bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl max-w-md mx-auto">
          ⚠️ {error}
        </div>
      )}

      {/* Main Study / Mock segments */}
      {questions.length > 0 && (
        <div className="space-y-6">
          {/* Mode Switcher & Examiner Flow toggle */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex bg-slate-900/60 p-1.5 rounded-xl border border-white/10 w-fit">
              <button
                onClick={() => handleSwitchMode("list")}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                  mode === "list" ? "bg-violet-600 text-white shadow" : "text-slate-400 hover:text-white"
                }`}
              >
                Study Question List
              </button>
              <button
                onClick={() => handleSwitchMode("mock")}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                  mode === "mock" ? "bg-violet-600 text-white shadow" : "text-slate-400 hover:text-white"
                }`}
              >
                Interactive Mock Viva (Speech)
              </button>
            </div>

            {mode === "mock" && (
              <label className="flex items-center gap-2 text-xs font-bold text-slate-350 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={examinerFlow}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setExaminerFlow(checked);
                    if (checked) {
                      speakQuestionFlow(currentIdx);
                    } else {
                      window.speechSynthesis.cancel();
                      if (recognitionRef.current) {
                        recognitionRef.current.stop();
                      }
                      setIsRecording(false);
                    }
                  }}
                  className="w-4 h-4 rounded border-white/10 text-violet-600 focus:ring-violet-500 bg-slate-950/40"
                />
                <span className="flex items-center gap-1">
                  <Bot className="w-3.5 h-3.5 text-violet-500" />
                  <span>Examiner Mode (Full Auto-Voice Interview)</span>
                </span>
              </label>
            )}
          </div>

          {/* Mode A: List of Qs */}
          {mode === "list" && (
            <div className="space-y-4 max-w-4xl">
              {questions.map((q, idx) => (
                <div key={idx} className="p-5 rounded-2xl bg-card border border-border glass shadow-sm space-y-3">
                  <div className="flex justify-between items-start gap-4">
                    <h3 className="text-sm sm:text-base font-bold text-foreground flex gap-2">
                      <span className="text-violet-500 shrink-0">Q{idx + 1}.</span>
                      <span>{q.question}</span>
                    </h3>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => speakText(q.question)}
                        className="p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground border border-border"
                        title="Speak Question"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => toggleRevealAnswer(idx)}
                        className="px-3 py-1.5 rounded-xl text-[10px] font-bold bg-violet-500/10 text-violet-500 dark:text-violet-400 border border-violet-500/20"
                      >
                        {revealedIdxs[idx] ? "Hide Answer" : "Reveal Answer"}
                      </button>
                    </div>
                  </div>
                  {revealedIdxs[idx] && (
                    <div className="p-4 rounded-xl bg-violet-500/5 border border-violet-500/10 text-xs sm:text-sm text-slate-300 leading-relaxed animate-fade-in">
                      <strong>Ideal Answer:</strong> {q.answer}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Mode B: Speech Interactive Viva Mock */}
          {mode === "mock" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start max-w-6xl">
              {/* Question board */}
              <div className="lg:col-span-2 p-6 rounded-3xl bg-card border border-border glass shadow-lg space-y-6">
                {/* Tracker */}
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-violet-500">Question {currentIdx + 1} of {questions.length}</span>
                  <span className="px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-[10px] font-bold text-muted-foreground uppercase">
                    {questions[currentIdx].difficulty}
                  </span>
                </div>

                {/* Question core */}
                <div className="p-6 rounded-2xl bg-violet-500/5 border border-violet-500/10 space-y-4 text-center">
                  <h3 className="text-base sm:text-lg font-bold text-foreground">
                    {questions[currentIdx].question}
                  </h3>
                  <button
                    onClick={() => speakText(questions[currentIdx].question)}
                    className="flex items-center gap-1.5 px-4 py-2 mx-auto rounded-xl bg-violet-600 text-white font-bold text-xs shadow hover:bg-violet-500"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>Speak Question</span>
                  </button>
                </div>

                {/* Student Speech input */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">Your Answer</label>
                    <button
                      onClick={toggleRecording}
                      className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                        isRecording 
                          ? "bg-red-500/20 border-red-500 text-red-500 animate-pulse" 
                          : "border-border bg-slate-950/20 text-muted-foreground hover:bg-slate-950/40"
                      }`}
                    >
                      {isRecording ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                      <span>{isRecording ? "Listening..." : "Answer with Voice"}</span>
                    </button>
                  </div>
                  <textarea
                    rows={4}
                    value={userAnswer}
                    onChange={(e) => setUserAnswer(e.target.value)}
                    placeholder="Speak your answer using the mic button, or type your answer here..."
                    className="w-full p-4 rounded-2xl border border-border bg-slate-950/40 text-foreground text-sm focus:outline-none focus:border-violet-500 placeholder-slate-600"
                  />
                  <div className="flex justify-end">
                    <button
                      onClick={handleEvaluateAnswer}
                      disabled={!userAnswer.trim() || evaluating}
                      className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-bold text-xs shadow glow-primary disabled:opacity-50 hover:from-violet-500 hover:to-fuchsia-500"
                    >
                      {evaluating ? "Evaluating Answer..." : "Submit Answer"}
                    </button>
                  </div>
                </div>

                {/* Score & Evaluation Feedback */}
                {evaluation && (
                  <div className="p-5 rounded-2xl bg-card border border-border space-y-4 animate-slide-up">
                    <div className="flex items-center gap-3">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-black text-xl shadow ${
                        evaluation.score >= 7 
                          ? "bg-emerald-500/10 text-emerald-500 shadow-emerald-500/10" 
                          : "bg-amber-500/10 text-amber-500 shadow-amber-500/10"
                      }`}>
                        {evaluation.score}/10
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-foreground">AI Evaluation Grade</h4>
                        <p className="text-[10px] text-muted-foreground">Constructive viva feedback response</p>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <h5 className="text-[10px] uppercase font-bold text-violet-500 tracking-wider">constructive criticism</h5>
                      <p className="text-xs text-muted-foreground leading-relaxed">{evaluation.feedback}</p>
                    </div>

                    <div className="space-y-1">
                      <h5 className="text-[10px] uppercase font-bold text-violet-500 tracking-wider">Refined Model Answer</h5>
                      <p className="text-xs text-slate-300 leading-relaxed italic bg-slate-950/40 p-3 rounded-xl border border-white/5">{evaluation.model_answer}</p>
                    </div>

                    <div className="flex justify-end pt-2">
                      <button
                        onClick={handleNextQuestion}
                        className="flex items-center gap-1 px-4 py-2 rounded-xl bg-violet-600 text-white font-bold text-xs shadow hover:bg-violet-500"
                      >
                        <span>{currentIdx < questions.length - 1 ? "Next Question" : "Complete Mock Test"}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Side Status Box */}
              <div className="p-6 rounded-3xl bg-card border border-border glass shadow-lg space-y-6">
                <h3 className="text-base font-bold font-primary text-foreground">Session Statistics</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center border-b border-border pb-2 text-xs">
                    <span className="text-muted-foreground font-semibold">Total Score</span>
                    <span className="font-bold text-foreground">
                      {scoreHistory.length > 0 
                        ? `${(scoreHistory.reduce((a,b)=>a+b, 0) / scoreHistory.length).toFixed(1)} / 10` 
                        : "N/A"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center border-b border-border pb-2 text-xs">
                    <span className="text-muted-foreground font-semibold">Completed</span>
                    <span className="font-bold text-foreground">{scoreHistory.length} / {questions.length}</span>
                  </div>
                </div>

                {scoreHistory.length === questions.length && (
                  <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-center space-y-3">
                    <Award className="w-10 h-10 text-emerald-500 mx-auto animate-bounce" />
                    <h4 className="text-sm font-bold text-foreground">Viva Session Complete!</h4>
                    <p className="text-[11px] text-muted-foreground leading-normal">
                      Excellent work! Check your dashboard for XP updates.
                    </p>
                    <button
                      onClick={() => {
                        setQuestions([]);
                        setScoreHistory([]);
                        setCurrentIdx(0);
                      }}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow w-full"
                    >
                      Restart Practice
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {!loading && questions.length === 0 && (
        <div className="p-8 rounded-3xl bg-card border border-border glass shadow-lg flex flex-col items-center justify-center min-h-[300px]">
          <div className="w-12 h-12 rounded-xl bg-violet-500/10 flex items-center justify-center text-violet-600 mb-3">
            <Mic className="w-6 h-6" />
          </div>
          <p className="text-sm font-bold text-foreground">No questions generated</p>
          <p className="text-xs text-muted-foreground mt-1">
            Configure settings above and click **Generate Viva** to initiate.
          </p>
        </div>
      )}
    </div>
  );
};

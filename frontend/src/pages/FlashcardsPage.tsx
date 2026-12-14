import React, { useState, useEffect } from "react";
import { api } from "../utils/api";
import { 
  Brain, HelpCircle, Check, X, RefreshCw, 
  ChevronLeft, ChevronRight, Award, Sparkles, AlertCircle
} from "lucide-react";

type Flashcard = {
  front: string;
  back: string;
};

type FileSelect = {
  id: number;
  filename: string;
};

export const FlashcardsPage: React.FC = () => {
  const [files, setFiles] = useState<FileSelect[]>([]);
  const [selectedFileId, setSelectedFileId] = useState<number | "">("");
  const [subjectTopic, setSubjectTopic] = useState("");
  const [count, setCount] = useState(10);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [cards, setCards] = useState<Flashcard[]>([]);
  
  // Leitner spaced repetition boxes
  const [cardBoxes, setCardBoxes] = useState<Record<string, number>>({});
  
  // Interactive flip states
  const [currentIdx, setCurrentIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  
  // Scoring/Recall state
  const [correctCount, setCorrectCount] = useState(0);
  const [incorrectCount, setIncorrectCount] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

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
    setCards([]);
    setCurrentIdx(0);
    setFlipped(false);
    setCorrectCount(0);
    setIncorrectCount(0);
    setQuizFinished(false);

    try {
      const data = await api.flashcards.generate({
        upload_id: selectedFileId === "" ? undefined : Number(selectedFileId),
        subject: selectedFileId === "" ? (subjectTopic || "Computer Science") : undefined,
        count
      });
      setCards(data);

      // Load boxes from localStorage or initialize to 1
      const storageKey = `academiq_srs_${selectedFileId || "general"}_${(subjectTopic || "cs").replace(/\s+/g, '_')}`;
      const savedBoxes = localStorage.getItem(storageKey);
      let parsedBoxes: Record<string, number> = {};
      if (savedBoxes) {
        try { parsedBoxes = JSON.parse(savedBoxes); } catch (err) {}
      }
      
      const newBoxes = { ...parsedBoxes };
      data.forEach((card: Flashcard) => {
        if (!newBoxes[card.front]) {
          newBoxes[card.front] = 1; // Default to Box 1
        }
      });
      setCardBoxes(newBoxes);
      localStorage.setItem(storageKey, JSON.stringify(newBoxes));
    } catch (err: any) {
      setError(err.message || "Failed to generate flashcards.");
    } finally {
      setLoading(false);
    }
  };

  const handleFlip = () => {
    setFlipped(!flipped);
  };

  const handleScore = (gotRight: boolean) => {
    const currentCard = cards[currentIdx];
    const storageKey = `academiq_srs_${selectedFileId || "general"}_${(subjectTopic || "cs").replace(/\s+/g, '_')}`;
    
    if (currentCard) {
      const currentBox = cardBoxes[currentCard.front] || 1;
      let nextBox = currentBox;
      if (gotRight) {
        nextBox = Math.min(3, currentBox + 1);
      } else {
        nextBox = 1; // Leitner rule: wrong cards reset back to Box 1
      }
      const updatedBoxes = { ...cardBoxes, [currentCard.front]: nextBox };
      setCardBoxes(updatedBoxes);
      localStorage.setItem(storageKey, JSON.stringify(updatedBoxes));
    }

    if (gotRight) {
      setCorrectCount(prev => prev + 1);
    } else {
      setIncorrectCount(prev => prev + 1);
    }

    setFlipped(false);
    
    setTimeout(() => {
      if (currentIdx < cards.length - 1) {
        setCurrentIdx(prev => prev + 1);
      } else {
        setQuizFinished(true);
        // Log study time
        api.dashboard.updateActivity({ hours_studied: 0.15 });
      }
    }, 150);
  };

  const handleRestart = () => {
    setCurrentIdx(0);
    setFlipped(false);
    setCorrectCount(0);
    setIncorrectCount(0);
    setQuizFinished(false);
  };

  return (
    <div className="space-y-8 pb-12">
      <div>
        <h1 className="text-3xl font-extrabold text-foreground font-primary">Active Recall Flashcards</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Generate quick Q&A cards to review key formulas, definitions, and concepts. Use active recall to test memory.
        </p>
      </div>

      {/* Configuration Settings */}
      {!quizFinished && cards.length === 0 && (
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
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">Card Count</label>
              <select
                value={count}
                onChange={(e) => setCount(Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-xl border border-border bg-slate-950/40 text-foreground text-sm font-semibold"
              >
                <option value={10}>10 Cards</option>
                <option value={20}>20 Cards</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 font-bold text-sm text-white bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 rounded-xl shadow glow-primary disabled:opacity-50"
            >
              {loading ? "Creating Cards..." : "Generate Cards"}
            </button>
          </form>
        </div>
      )}

      {loading && (
        <div className="p-8 rounded-3xl bg-card border border-border glass shadow-lg flex flex-col items-center justify-center min-h-[300px]">
          <div className="w-12 h-12 rounded-full border-4 border-violet-500/20 border-t-violet-500 animate-spin mb-4" />
          <p className="text-sm font-bold text-foreground font-primary">Creating Flashcards...</p>
          <p className="text-xs text-muted-foreground mt-1">Extracting high-priority concepts.</p>
        </div>
      )}

      {error && (
        <div className="p-3 text-xs bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl max-w-md mx-auto">
          ⚠️ {error}
        </div>
      )}

      {/* Active Card Viewer */}
      {cards.length > 0 && !quizFinished && cards[currentIdx] && (
        <div className="max-w-md mx-auto space-y-6">
          {/* Leitner Box Progress */}
          <div className="grid grid-cols-3 gap-2 text-center text-[10px] font-bold">
            <div className="p-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500">
              Box 1: {cards.filter(c => (cardBoxes[c.front] || 1) === 1).length} (Learning)
            </div>
            <div className="p-2 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400">
              Box 2: {cards.filter(c => (cardBoxes[c.front] || 1) === 2).length} (Familiar)
            </div>
            <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500">
              Box 3: {cards.filter(c => (cardBoxes[c.front] || 1) === 3).length} (Mastered)
            </div>
          </div>

          <div className="flex justify-between items-center text-xs font-semibold">
            <span className="text-violet-500 font-bold">Card {currentIdx + 1} of {cards.length}</span>
            <span className="text-muted-foreground">Recall Rate: {correctCount}/{currentIdx}</span>
          </div>

          {/* Flashcard container with 3D Flip simulation */}
          <div 
            onClick={handleFlip}
            className="w-full h-80 rounded-3xl border border-border bg-card p-6 shadow-2xl glass flex items-center justify-center text-center cursor-pointer relative overflow-hidden transition-all duration-300 transform select-none hover:shadow-violet-500/10"
          >
            <div className={`absolute top-3 left-3 px-2 py-0.5 rounded text-[9px] font-bold border ${
              (cardBoxes[cards[currentIdx].front] || 1) === 3
                ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500"
                : (cardBoxes[cards[currentIdx].front] || 1) === 2
                ? "bg-blue-500/10 border-blue-500/20 text-blue-400"
                : "bg-red-500/10 border-red-500/20 text-red-400"
            }`}>
              {flipped ? "BACK (ANSWER)" : `FRONT (BOX ${(cardBoxes[cards[currentIdx].front] || 1)})`}
            </div>

            {flipped ? (
              <div className="space-y-4 px-4 animate-fade-in">
                <h3 className="text-lg sm:text-xl font-extrabold text-foreground font-primary leading-snug">
                  {cards[currentIdx].back}
                </h3>
              </div>
            ) : (
              <div className="space-y-4 px-4">
                <h3 className="text-base sm:text-lg font-bold text-foreground leading-snug">
                  {cards[currentIdx].front}
                </h3>
                <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-black animate-pulse">
                  Click card to flip
                </p>
              </div>
            )}
          </div>

          {/* Grading Controls */}
          <div className="flex gap-4 justify-center">
            <button
              onClick={() => handleScore(false)}
              className="flex items-center justify-center gap-1.5 px-6 py-3 rounded-xl border border-red-500/20 bg-red-500/5 text-red-500 font-bold text-xs hover:bg-red-500/10 shadow active:scale-95 transition-all"
            >
              <X className="w-4 h-4" />
              <span>Need Practice</span>
            </button>
            <button
              onClick={() => handleScore(true)}
              className="flex items-center justify-center gap-1.5 px-6 py-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5 text-emerald-500 font-bold text-xs hover:bg-emerald-500/10 shadow active:scale-95 transition-all"
            >
              <Check className="w-4 h-4" />
              <span>Know It!</span>
            </button>
          </div>
        </div>
      )}

      {/* Quiz Complete screen */}
      {quizFinished && (
        <div className="max-w-md mx-auto p-6 rounded-3xl bg-card border border-border glass shadow-lg text-center space-y-6 animate-slide-up">
          <Award className="w-16 h-16 text-amber-500 mx-auto" />
          <div className="space-y-2">
            <h2 className="text-2xl font-black font-primary text-foreground">Review Session Finished</h2>
            <p className="text-xs text-muted-foreground leading-normal">
              Active recall complete. Check your recall percentage below.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-2xl bg-slate-900/60 border border-white/5">
              <span className="text-[10px] font-bold text-muted-foreground uppercase">Correct cards</span>
              <h3 className="text-xl font-black text-foreground mt-1">{correctCount} / {cards.length}</h3>
            </div>
            <div className="p-4 rounded-2xl bg-slate-900/60 border border-white/5">
              <span className="text-[10px] font-bold text-muted-foreground uppercase">Recall accuracy</span>
              <h3 className="text-xl font-black text-violet-500 mt-1">
                {Math.round((correctCount / cards.length) * 100)}%
              </h3>
            </div>
          </div>

          <div className="flex gap-4 pt-4">
            <button
              onClick={handleRestart}
              className="flex-1 py-3 bg-violet-600 hover:bg-violet-500 text-white font-bold text-xs rounded-xl shadow transition-colors"
            >
              Review Again
            </button>
            <button
              onClick={() => {
                setCards([]);
                setQuizFinished(false);
              }}
              className="flex-1 py-3 border border-border bg-slate-950/20 hover:bg-slate-950/40 text-muted-foreground hover:text-foreground font-bold text-xs rounded-xl transition-colors"
            >
              Reset Setup
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

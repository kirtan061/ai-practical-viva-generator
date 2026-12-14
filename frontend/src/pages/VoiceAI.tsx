import React, { useState, useEffect, useRef } from "react";
import { api } from "../utils/api";
import { Mic, MicOff, Volume2, Bot, User, Sparkles, RefreshCw, AlertCircle } from "lucide-react";

export const VoiceAI: React.FC = () => {
  const [inputText, setInputText] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  
  const [chatLog, setChatLog] = useState<{ sender: "user" | "ai"; text: string }[]>([
    { sender: "ai", text: "Hello! I am ready to converse. Click the microphone button, ask your question vocally, and I will reply aloud." }
  ]);

  const recognitionRef = useRef<any>(null);

  // Stop vocal replies if page closes or swaps
  useEffect(() => {
    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const speakText = (text: string) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.95;
    window.speechSynthesis.speak(utterance);
  };

  const toggleVoiceRecord = () => {
    if (isRecording) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsRecording(false);
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition is not supported in your browser. Please use Chrome or Safari.");
      return;
    }

    const rec = new SpeechRecognition();
    rec.continuous = false;
    rec.interimResults = false;
    rec.lang = "en-US";

    rec.onstart = () => {
      setIsRecording(true);
      setInputText("");
      setError("");
    };

    rec.onresult = (event: any) => {
      const text = event.results[0][0].transcript;
      setInputText(text);
    };

    rec.onerror = (event: any) => {
      console.error("Speech Recognition Error:", event.error);
      if (event.error === "aborted") {
        return; // Ignore manual stops/aborts
      }
      if (event.error === "not-allowed") {
        setError("Microphone access was denied. Please click the lock/settings icon in your browser address bar and allow microphone permissions.");
      } else if (event.error === "no-speech") {
        setError("No voice speech detected. Please make sure your mic is unmuted and speak clearly.");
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

  const handleVoiceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || loading) return;

    const query = inputText.trim();
    setInputText("");
    setError("");
    setChatLog(prev => [...prev, { sender: "user", text: query }]);
    setLoading(true);

    try {
      // Direct call to general chat endpoint
      const res = await api.chat.send(query);
      const answer = res.response;
      
      setChatLog(prev => [...prev, { sender: "ai", text: answer }]);
      
      // Auto speak response
      speakText(answer);
      
      // Update activity points (log study time)
      await api.dashboard.updateActivity({ hours_studied: 0.1 });
    } catch (err: any) {
      setError(err.message || "Failed to communicate with Voice AI.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 pb-12 max-w-3xl mx-auto">
      <div>
        <h1 className="text-3xl font-extrabold text-foreground font-primary">Voice AI Tutor</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Have an oral study conversation with the AI. Speak your queries and listen to synthesized lecture replies.
        </p>
      </div>

      {error && (
        <div className="p-3 text-xs bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl">
          ⚠️ {error}
        </div>
      )}

      {/* Voice Radar Circle */}
      <div className="p-8 rounded-3xl bg-card border border-border glass shadow-lg text-center space-y-6 relative overflow-hidden">
        {/* Pulsing circular animations */}
        <div className="flex justify-center py-6">
          <button
            onClick={toggleVoiceRecord}
            disabled={loading}
            className={`w-32 h-32 rounded-full flex items-center justify-center relative transition-all duration-300 ${
              isRecording 
                ? "bg-red-500/20 text-red-500 scale-105" 
                : "bg-violet-600/10 text-violet-500 border border-violet-500/20 hover:scale-102"
            }`}
          >
            {isRecording && (
              <>
                <span className="absolute inset-0 rounded-full border-4 border-red-500/40 animate-ping [animation-duration:1.5s]" />
                <span className="absolute -inset-4 rounded-full border-2 border-red-500/20 animate-ping [animation-duration:2s]" />
              </>
            )}
            <div className={`w-24 h-24 rounded-full flex items-center justify-center shadow-lg ${
              isRecording ? "bg-red-600 text-white" : "bg-violet-600 text-white glow-primary"
            }`}>
              {isRecording ? <MicOff className="w-8 h-8" /> : <Mic className="w-8 h-8" />}
            </div>
          </button>
        </div>

        <div className="space-y-1">
          <h3 className="text-base font-bold text-foreground">
            {isRecording ? "Listening to your voice..." : "Click microphone to speak"}
          </h3>
          <p className="text-xs text-muted-foreground">
            {isRecording ? "Speak clearly. AI will transcribe..." : "Ask: 'What is quicksort?' or 'Explain ACID properties'"}
          </p>
        </div>

        {/* Input box showing transcribed voice */}
        <form onSubmit={handleVoiceSubmit} className="space-y-4 max-w-lg mx-auto pt-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Voice transcript will appear here. Press enter or click submit."
            className="w-full px-4 py-3 rounded-2xl border border-border bg-slate-950/40 text-foreground placeholder-slate-600 focus:outline-none focus:border-violet-500 text-sm text-center"
          />
          <button
            type="submit"
            disabled={!inputText.trim() || loading}
            className="px-6 py-2.5 bg-violet-600 text-white font-bold text-xs rounded-xl shadow glow-primary hover:bg-violet-500 disabled:opacity-40 w-fit mx-auto flex gap-2 items-center"
          >
            {loading && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
            <span>{loading ? "AI responding..." : "Submit Voice query"}</span>
          </button>
        </form>
      </div>

      {/* Mini Chat Logs */}
      <div className="p-6 rounded-3xl bg-card border border-border glass shadow-lg space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">Oral Dialogue History</h3>
        <div className="space-y-4 max-h-60 overflow-y-auto pr-1">
          {chatLog.map((log, idx) => (
            <div 
              key={idx}
              className={`flex gap-3 max-w-xl ${
                log.sender === "user" ? "ml-auto flex-row-reverse" : "mr-auto"
              }`}
            >
              <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-white font-bold text-[10px] ${
                log.sender === "user" ? "bg-violet-600" : "bg-slate-800"
              }`}>
                {log.sender === "user" ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
              </div>
              <div className="space-y-1">
                <p className={`p-3 rounded-2xl text-xs leading-normal shadow ${
                  log.sender === "user"
                    ? "bg-violet-600 text-white rounded-tr-none"
                    : "bg-slate-900/60 border border-white/5 text-slate-300 rounded-tl-none"
                }`}>
                  {log.text}
                </p>
                {log.sender === "ai" && (
                  <button
                    onClick={() => speakText(log.text)}
                    className="flex items-center gap-1 text-[9px] font-bold text-violet-400 hover:underline pt-0.5 ml-2"
                  >
                    <Volume2 className="w-3 h-3" />
                    <span>Re-play Audio</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { 
  ChevronLeft, ChevronRight, Play, Server, Cpu, Database, 
  Settings, Award, Sparkles, BookOpen, MessageSquare, Mic, Code, Layers 
} from "lucide-react";

export const Presentation: React.FC = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const navigate = useNavigate();

  const slides = [
    // Slide 1: Welcome Hero
    {
      title: "AI Practical & Viva Generator",
      subtitle: "A Next-Gen SaaS Academic Laboratory Preparation Platform",
      layout: "hero",
      image: "/assets/presentation_hero.jpg",
      accent: "from-violet-600 to-fuchsia-600",
      description: "Empowering engineering students with custom practical report synthesis, real-time voice viva evaluation, and localized syllabus indexing."
    },
    // Slide 2: The Problem
    {
      title: "The Problem in Laboratory Preparation",
      subtitle: "Why Traditional Methods Fall Short",
      layout: "problem",
      accent: "from-red-500 to-amber-500",
      points: [
        { title: "Manual Copy-Pasting", desc: "Students blindly duplicate obsolete lab manuals without understanding theoretical concepts." },
        { title: "Ineffective Viva Practice", desc: "No training tool exists to test students verbally before facing examiners." },
        { title: "Syllabus Divergence", desc: "General AI engines lack contextual awareness of university-specific reference books and syllabus paths." }
      ]
    },
    // Slide 3: The Solution
    {
      title: "The Solution: Smart Study Agent",
      subtitle: "All-in-One Practical & Voice AI Mentor",
      layout: "features",
      accent: "from-emerald-500 to-teal-500",
      features: [
        { icon: BookOpen, title: "Lab Report Builder", desc: "Generates Aim, Theory, Source Code, Explanations, and interactive Mermaid Flowcharts." },
        { icon: Mic, title: "Voice-Activated Viva", desc: "Speaks lab exam questions, captures responses, and scores answers using Gemini." },
        { icon: Layers, title: "PDF RAG Context", desc: "Allows uploading syllabus books/notes to align study materials to local exams." },
        { icon: Code, title: "Advanced Explainer", desc: "Line-by-line logic breakdown, performance analysis, and code optimizer." }
      ]
    },
    // Slide 4: System Architecture
    {
      title: "Technical Architecture",
      subtitle: "RAG Pipeline & LLM Engine",
      layout: "architecture",
      accent: "from-blue-600 to-cyan-500",
      description: "How files are processed and indexed for contextual QA and generations."
    },
    // Slide 5: Technology Stack
    {
      title: "Enterprise Technology Stack",
      subtitle: "Sleek, Fast, & Locally Engineered",
      layout: "techstack",
      accent: "from-fuchsia-600 to-rose-500",
      image: "/assets/presentation_features.jpg"
    },
    // Slide 6: Gamification & Stats
    {
      title: "Engagement & Calculations",
      subtitle: "Keeping Students on Track",
      layout: "gamification",
      accent: "from-amber-500 to-orange-500",
      points: [
        { title: "Gamified Progress", desc: "XP levels, study pacing metrics, and weak topic alerts." },
        { title: "Academic Calculators", desc: "Predict CGPA requirements and calculate lab attendance targets dynamically." },
        { title: "Admin Center", desc: "Manage pre-configured prompt templates, user database entries, and study resources." }
      ]
    },
    // Slide 7: Conclusion
    {
      title: "Live Demonstration",
      subtitle: "Ready to explore the Future of Lab Prep?",
      layout: "conclusion",
      accent: "from-violet-600 to-fuchsia-600",
      description: "Thank you! Let's jump into the interactive user dashboard."
    }
  ];

  // Navigation handlers
  const nextSlide = () => {
    if (currentSlide < slides.length - 1) {
      setCurrentSlide(currentSlide + 1);
    }
  };

  const prevSlide = () => {
    if (currentSlide > 0) {
      setCurrentSlide(currentSlide - 1);
    }
  };

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "Space") {
        e.preventDefault();
        nextSlide();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        prevSlide();
      } else if (e.key === "Escape") {
        navigate("/");
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentSlide]);

  const slide = slides[currentSlide];

  return (
    <div className="min-h-screen bg-slate-950 text-foreground flex flex-col justify-between p-6 sm:p-12 relative overflow-hidden select-none">
      
      {/* Background Decorative Gradients */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-violet-600/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-fuchsia-600/10 blur-[120px] pointer-events-none" />
      
      {/* Top Header Row */}
      <div className="flex justify-between items-center z-10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-violet-600 to-fuchsia-600 flex items-center justify-center font-bold text-white shadow glow-primary">
            A
          </div>
          <span className="text-xs font-bold uppercase tracking-wider text-slate-300">Viva & Practical AI</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-muted-foreground font-mono">Slide {currentSlide + 1} of {slides.length}</span>
          <button 
            onClick={() => navigate("/")}
            className="px-3.5 py-1.5 rounded-xl bg-slate-900 border border-white/10 hover:border-white/20 text-xs font-bold text-slate-300 hover:text-white transition-all shadow"
          >
            Exit Deck
          </button>
        </div>
      </div>

      {/* Slide Body */}
      <div className="flex-1 flex items-center justify-center py-8 z-10">
        <div className="w-full max-w-5xl h-full flex flex-col justify-center transition-all duration-500 transform">
          
          {/* Hero Layout */}
          {slide.layout === "hero" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center animate-slide-up">
              <div className="space-y-6 text-left">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-600/10 border border-violet-500/20 text-xs font-bold text-violet-400">
                  <Sparkles className="w-3.5 h-3.5 animate-pulse" />
                  <span>Next-Level Presentation</span>
                </div>
                <h1 className="text-4xl sm:text-6xl font-black font-primary leading-tight text-white bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-100 to-slate-400">
                  {slide.title}
                </h1>
                <h3 className={`text-lg sm:text-xl font-bold bg-gradient-to-r ${slide.accent} bg-clip-text text-transparent`}>
                  {slide.subtitle}
                </h3>
                <p className="text-sm sm:text-base text-slate-400 leading-relaxed max-w-lg">
                  {slide.description}
                </p>
                <div className="pt-4">
                  <button 
                    onClick={nextSlide}
                    className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-bold text-sm shadow-lg glow-primary hover:scale-102 transition-transform"
                  >
                    <span>Start Presentation</span>
                    <Play className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="relative group">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-violet-600 to-fuchsia-600 rounded-3xl blur opacity-30 group-hover:opacity-40 transition duration-1000" />
                <div className="relative rounded-3xl overflow-hidden border border-white/10 shadow-2xl">
                  <img src={slide.image} alt="Hero illustration" className="w-full h-full object-cover scale-102 group-hover:scale-105 transition-transform duration-700" />
                </div>
              </div>
            </div>
          )}

          {/* Problem Layout */}
          {slide.layout === "problem" && (
            <div className="space-y-8 animate-slide-up text-left">
              <div className="text-center lg:text-left space-y-2">
                <span className="text-xs font-bold uppercase tracking-widest text-red-500">Challenges</span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-white font-primary">{slide.title}</h2>
                <p className="text-sm text-slate-400">{slide.subtitle}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {slide.points?.map((pt, idx) => (
                  <div key={idx} className="p-6 rounded-3xl bg-card border border-white/5 shadow-xl glass hover:border-red-500/20 hover:scale-102 transition-all duration-300 relative group overflow-hidden">
                    <div className="absolute top-0 left-0 w-2 h-full bg-gradient-to-b from-red-600 to-amber-500" />
                    <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center text-red-500 font-black mb-4">
                      {idx + 1}
                    </div>
                    <h4 className="text-base font-bold text-white mb-2">{pt.title}</h4>
                    <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">{pt.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Features Layout */}
          {slide.layout === "features" && (
            <div className="space-y-8 animate-slide-up text-left">
              <div className="text-center lg:text-left space-y-2">
                <span className="text-xs font-bold uppercase tracking-widest text-emerald-400">Core Solution</span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-white font-primary">{slide.title}</h2>
                <p className="text-sm text-slate-400">{slide.subtitle}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {slide.features?.map((ft, idx) => {
                  const Icon = ft.icon;
                  return (
                    <div key={idx} className="p-6 rounded-3xl bg-card border border-white/5 shadow-xl glass hover:border-emerald-500/20 hover:scale-102 transition-all duration-300 relative group overflow-hidden">
                      <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 mb-4 group-hover:scale-110 transition-transform">
                        <Icon className="w-5 h-5" />
                      </div>
                      <h4 className="text-base font-bold text-white mb-2">{ft.title}</h4>
                      <p className="text-xs text-slate-400 leading-relaxed">{ft.desc}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Architecture Diagram Layout */}
          {slide.layout === "architecture" && (
            <div className="space-y-8 animate-slide-up">
              <div className="text-center space-y-2">
                <span className="text-xs font-bold uppercase tracking-widest text-blue-400">System Mechanics</span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-white font-primary">{slide.title}</h2>
                <p className="text-sm text-slate-400">{slide.subtitle}</p>
              </div>

              {/* Visual Flow Architecture Nodes */}
              <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 items-center justify-center pt-4">
                
                {/* Node 1 */}
                <div className="p-4 rounded-2xl bg-card border border-white/5 glass text-center space-y-2 relative group hover:border-blue-500/30 transition-all duration-300">
                  <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400 mx-auto">
                    <Server className="w-5 h-5" />
                  </div>
                  <h5 className="text-xs font-bold text-white">1. Input PDF / Image</h5>
                  <p className="text-[10px] text-slate-400">User reference syllabus material uploads</p>
                </div>

                <div className="hidden lg:block text-slate-600 font-extrabold text-xl text-center">➔</div>

                {/* Node 2 */}
                <div className="p-4 rounded-2xl bg-card border border-white/5 glass text-center space-y-2 relative group hover:border-blue-500/30 transition-all duration-300">
                  <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400 mx-auto">
                    <Cpu className="w-5 h-5" />
                  </div>
                  <h5 className="text-xs font-bold text-white">2. Local RAG Embed</h5>
                  <p className="text-[10px] text-slate-400">All-MiniLM-L6-v2 indexes text blocks</p>
                </div>

                <div className="hidden lg:block text-slate-600 font-extrabold text-xl text-center">➔</div>

                {/* Node 3 */}
                <div className="p-4 rounded-2xl bg-card border border-white/5 glass text-center space-y-2 relative group hover:border-blue-500/30 transition-all duration-300">
                  <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400 mx-auto">
                    <Database className="w-5 h-5" />
                  </div>
                  <h5 className="text-xs font-bold text-white">3. FAISS Vector DB</h5>
                  <p className="text-[10px] text-slate-400">Cosine similarity context lookup queries</p>
                </div>

                <div className="hidden lg:block text-slate-600 font-extrabold text-xl text-center">➔</div>

                {/* Node 4 */}
                <div className="p-4 rounded-2xl bg-card border border-white/5 glass text-center space-y-2 relative group hover:border-blue-500/30 transition-all duration-300">
                  <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400 mx-auto">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <h5 className="text-xs font-bold text-white">4. Gemini AI Model</h5>
                  <p className="text-[10px] text-slate-400">2.0 Flash / 2.5 Pro processes responses</p>
                </div>

                <div className="hidden lg:block text-slate-600 font-extrabold text-xl text-center">➔</div>

                {/* Node 5 */}
                <div className="p-4 rounded-2xl bg-card border border-white/5 glass text-center space-y-2 relative group hover:border-blue-500/30 transition-all duration-300">
                  <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400 mx-auto">
                    <Settings className="w-5 h-5" />
                  </div>
                  <h5 className="text-xs font-bold text-white">5. Output Delivery</h5>
                  <p className="text-[10px] text-slate-400">Lab records, Flowcharts, Evaluated scores</p>
                </div>

              </div>
            </div>
          )}

          {/* Tech Stack Layout */}
          {slide.layout === "techstack" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center animate-slide-up">
              <div className="space-y-6 text-left">
                <div className="space-y-2">
                  <span className="text-xs font-bold uppercase tracking-widest text-fuchsia-400">Technology stack</span>
                  <h2 className="text-3xl sm:text-4xl font-extrabold text-white font-primary">{slide.title}</h2>
                  <p className="text-sm text-slate-400">{slide.subtitle}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-slate-900/60 border border-white/5 hover:border-fuchsia-500/20 transition-all">
                    <h5 className="text-xs font-black text-fuchsia-400 uppercase tracking-wide">Frontend</h5>
                    <p className="text-sm text-white font-bold mt-1">React + TypeScript</p>
                    <p className="text-[10px] text-slate-400">TailwindCSS, Lucide Icons</p>
                  </div>
                  <div className="p-4 rounded-2xl bg-slate-900/60 border border-white/5 hover:border-fuchsia-500/20 transition-all">
                    <h5 className="text-xs font-black text-fuchsia-400 uppercase tracking-wide">Backend API</h5>
                    <p className="text-sm text-white font-bold mt-1">FastAPI (Python)</p>
                    <p className="text-[10px] text-slate-400">Uvicorn, Pydantic, CORS</p>
                  </div>
                  <div className="p-4 rounded-2xl bg-slate-900/60 border border-white/5 hover:border-fuchsia-500/20 transition-all">
                    <h5 className="text-xs font-black text-fuchsia-400 uppercase tracking-wide">Database</h5>
                    <p className="text-sm text-white font-bold mt-1">SQLite & FAISS</p>
                    <p className="text-[10px] text-slate-400">SQLAlchemy, Vector Stores</p>
                  </div>
                  <div className="p-4 rounded-2xl bg-slate-900/60 border border-white/5 hover:border-fuchsia-500/20 transition-all">
                    <h5 className="text-xs font-black text-fuchsia-400 uppercase tracking-wide">AI Models</h5>
                    <p className="text-sm text-white font-bold mt-1">Gemini 2.0 & 2.5</p>
                    <p className="text-[10px] text-slate-400">SentenceTransformers Local</p>
                  </div>
                </div>
              </div>
              <div className="relative group">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-fuchsia-600 to-rose-500 rounded-3xl blur opacity-30 group-hover:opacity-40 transition duration-1000" />
                <div className="relative rounded-3xl overflow-hidden border border-white/10 shadow-2xl">
                  <img src={slide.image} alt="Feature illustration" className="w-full h-full object-cover scale-102 group-hover:scale-105 transition-transform duration-700" />
                </div>
              </div>
            </div>
          )}

          {/* Gamification Layout */}
          {slide.layout === "gamification" && (
            <div className="space-y-8 animate-slide-up text-left">
              <div className="text-center lg:text-left space-y-2">
                <span className="text-xs font-bold uppercase tracking-widest text-orange-400">Platform Features</span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-white font-primary">{slide.title}</h2>
                <p className="text-sm text-slate-400">{slide.subtitle}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {slide.points?.map((pt, idx) => (
                  <div key={idx} className="p-6 rounded-3xl bg-card border border-white/5 shadow-xl glass hover:border-orange-500/20 hover:scale-102 transition-all duration-300 relative group overflow-hidden">
                    <div className="absolute top-0 left-0 w-2 h-full bg-gradient-to-b from-amber-500 to-orange-500" />
                    <div className="w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center text-orange-400 font-black mb-4">
                      {idx + 1}
                    </div>
                    <h4 className="text-base font-bold text-white mb-2">{pt.title}</h4>
                    <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">{pt.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Conclusion / CTA */}
          {slide.layout === "conclusion" && (
            <div className="space-y-6 text-center animate-slide-up max-w-xl mx-auto">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-600/10 border border-violet-500/20 text-xs font-bold text-violet-400 mx-auto">
                <Award className="w-3.5 h-3.5 animate-pulse" />
                <span>Presentation Completed</span>
              </div>
              <h1 className="text-4xl sm:text-5xl font-black font-primary text-white leading-tight">
                {slide.title}
              </h1>
              <h3 className="text-lg font-bold text-slate-300">
                {slide.subtitle}
              </h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                {slide.description}
              </p>
              <div className="pt-6 flex justify-center gap-4">
                <button 
                  onClick={() => setCurrentSlide(0)}
                  className="px-5 py-2.5 rounded-xl border border-white/10 hover:border-white/20 text-xs font-bold text-slate-300 hover:text-white transition-all shadow"
                >
                  Restart Deck
                </button>
                <button 
                  onClick={() => navigate("/")}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-bold text-xs shadow glow-primary hover:scale-102 transition-transform"
                >
                  Go to Live Dashboard
                </button>
              </div>
            </div>
          )}

        </div>
      </div>

      {/* Bottom Control Bar */}
      <div className="flex justify-between items-center border-t border-white/5 pt-4 z-10">
        <div className="flex items-center gap-1.5">
          {slides.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentSlide(idx)}
              className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
                currentSlide === idx 
                  ? "bg-violet-600 scale-125 glow-primary" 
                  : "bg-slate-800 hover:bg-slate-700"
              }`}
              title={`Go to slide ${idx + 1}`}
            />
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={prevSlide}
            disabled={currentSlide === 0}
            className="p-2.5 rounded-xl border border-white/10 hover:border-white/20 text-slate-300 hover:text-white disabled:opacity-40 disabled:hover:border-white/10 disabled:hover:text-slate-300 transition-all shadow"
            title="Previous Slide (Left Arrow)"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={nextSlide}
            disabled={currentSlide === slides.length - 1}
            className="p-2.5 rounded-xl bg-violet-600 text-white hover:bg-violet-500 disabled:opacity-40 disabled:hover:bg-violet-600 transition-all shadow"
            title="Next Slide (Right Arrow / Space)"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

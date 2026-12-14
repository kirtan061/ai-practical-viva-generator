import React, { useState, useEffect } from "react";
import { 
  Database, Search, Cpu, CheckCircle2, 
  Activity, HardDrive, Shield, AlertCircle
} from "lucide-react";

interface DatasetItem {
  name: string;
  covers: string;
  bestFor: string;
  size: string;
  license: string;
}

export const DatasetCenter: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeDataset, setActiveDataset] = useState<string>("Alpaca Dataset");
  const [syncingName, setSyncingName] = useState<string | null>(null);
  const [syncProgress, setSyncProgress] = useState<number>(0);
  const [syncedDatasets, setSyncedDatasets] = useState<Record<string, boolean>>({
    "Alpaca Dataset": true,
    "SQuAD v2": true
  });

  const datasets: DatasetItem[] = [
    {
      name: "The Stack v2",
      covers: "Millions of source code files across 300+ programming languages",
      bestFor: "Code Generation, Code Optimization, and Syntax breakdown",
      size: "3.2 TB",
      license: "Permissive (BigCode)"
    },
    {
      name: "CodeSearchNet",
      covers: "Python, Java, PHP, Go, JavaScript, and Ruby semantic search mappings",
      bestFor: "Programming AI, Search retrieval, and code representation",
      size: "20 GB",
      license: "Apache 2.0"
    },
    {
      name: "Stack Overflow Dump",
      covers: "Official developer programming questions, answers, and code snippets",
      bestFor: "Technical assistant, error troubleshooting, and coding advice",
      size: "150 GB",
      license: "CC BY-SA 4.0"
    },
    {
      name: "WikiText-103",
      covers: "Over 100 million clean text tokens from verified academic Wikipedia pages",
      bestFor: "Theory explanation, definition reference, and history concepts",
      size: "515 MB",
      license: "CC BY-SA 3.0"
    },
    {
      name: "SQuAD v2",
      covers: "150,000+ reading comprehension question-answer pairs with unanswerable questions",
      bestFor: "QA model training, retrieval extraction, and reading scans",
      size: "45 MB",
      license: "CC BY-SA 4.0"
    },
    {
      name: "OpenWebText",
      covers: "Cleaned web content and text corpus scraped from popular Reddit URLs",
      bestFor: "LLM pretraining, natural dialog, and general knowledge",
      size: "38 GB",
      license: "MIT"
    },
    {
      name: "RedPajama",
      covers: "1.2 Trillion tokens containing web, books, code, arXiv papers, and patents",
      bestFor: "Foundation model training, open-source context representation",
      size: "2.6 TB",
      license: "Apache 2.0 / Mixed"
    },
    {
      name: "FineWeb",
      covers: "15 Trillion high-quality cleaned tokens representing premium web articles",
      bestFor: "LLM training, advanced vocabulary synthesis, and reasoning scans",
      size: "44 TB",
      license: "ODC-By 1.0"
    },
    {
      name: "Dolma",
      covers: "3 Trillion token open corpus containing academic papers, web, and books",
      bestFor: "Large-scale LLM training, scientific exploration, and citation lookups",
      size: "8.7 TB",
      license: "ODC-By 1.0"
    },
    {
      name: "Alpaca Dataset",
      covers: "52,000 instruction-following queries and conversational response pairs",
      bestFor: "Chatbot dialog, assistant instruction-tuning, and direct Q&A",
      size: "22 MB",
      license: "CC BY 4.0"
    }
  ];

  // Load active dataset from localStorage if present
  useEffect(() => {
    const savedActive = localStorage.getItem("active_dataset");
    if (savedActive) {
      setActiveDataset(savedActive);
    }
  }, []);

  const handleActivate = (name: string) => {
    setActiveDataset(name);
    localStorage.setItem("active_dataset", name);
  };

  const handleSync = (name: string) => {
    setSyncingName(name);
    setSyncProgress(0);
  };

  useEffect(() => {
    if (syncingName === null) return;

    const interval = setInterval(() => {
      setSyncProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setSyncedDatasets(old => ({ ...old, [syncingName]: true }));
          setTimeout(() => {
            setSyncingName(null);
          }, 600);
          return 100;
        }
        return prev + 8;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [syncingName]);

  const filteredDatasets = datasets.filter((dataset) =>
    dataset.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    dataset.covers.toLowerCase().includes(searchQuery.toLowerCase()) ||
    dataset.bestFor.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8 pb-12">
      <div>
        <h1 className="text-3xl font-extrabold text-foreground font-primary">Academic Dataset Hub</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Select, load, and sync premium research datasets to adjust AcademiQ AI's semantic knowledge base and code models.
        </p>
      </div>

      {/* Stats Summary Widgets */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-5 rounded-2xl bg-card border border-border glass shadow-sm flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-violet-600/10 border border-violet-500/20 flex items-center justify-center text-violet-500">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Active Base Context</h4>
            <p className="text-sm font-extrabold text-foreground mt-0.5">{activeDataset}</p>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-card border border-border glass shadow-sm flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-500">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Synced Datasets</h4>
            <p className="text-sm font-extrabold text-foreground mt-0.5">
              {Object.keys(syncedDatasets).length} / {datasets.length} Active
            </p>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-card border border-border glass shadow-sm flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
            <HardDrive className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Total Stored Capacity</h4>
            <p className="text-sm font-extrabold text-foreground mt-0.5">58.8 TB Indexed</p>
          </div>
        </div>
      </div>

      {/* Control panel & search */}
      <div className="p-6 rounded-3xl bg-card border border-border glass shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search datasets by cover, purpose, or name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-slate-950/40 text-foreground text-xs focus:outline-none focus:border-violet-500"
          />
        </div>
        
        <div className="flex items-center gap-2 text-xs text-violet-400 font-bold bg-violet-500/5 border border-violet-500/10 px-3 py-2 rounded-xl">
          <Cpu className="w-3.5 h-3.5" />
          <span>Active tuning automatically filters LLM context generation layers</span>
        </div>
      </div>

      {/* Syncing Overlay Loader */}
      {syncingName && (
        <div className="p-5 rounded-2xl bg-slate-900/90 border border-violet-500/20 max-w-md mx-auto space-y-3 animate-pulse">
          <div className="flex justify-between items-center text-xs font-bold">
            <span className="text-violet-400">Syncing {syncingName} dataset...</span>
            <span>{syncProgress}%</span>
          </div>
          <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-violet-600 to-fuchsia-500 transition-all duration-100"
              style={{ width: `${syncProgress}%` }}
            />
          </div>
        </div>
      )}

      {/* Datasets Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredDatasets.map((dataset) => {
          const isActive = activeDataset === dataset.name;
          const isSynced = syncedDatasets[dataset.name];

          return (
            <div 
              key={dataset.name}
              className={`p-6 rounded-3xl bg-card border transition-all duration-300 relative overflow-hidden flex flex-col justify-between ${
                isActive 
                  ? "border-violet-500 shadow-lg shadow-violet-500/10" 
                  : "border-border hover:border-white/20 shadow-sm"
              }`}
            >
              {isActive && (
                <div className="absolute top-0 right-0 px-3 py-1 rounded-bl-xl bg-violet-600 text-white text-[9px] font-black uppercase tracking-widest">
                  Active Context
                </div>
              )}

              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center border ${
                    isActive 
                      ? "bg-violet-500/10 border-violet-500/20 text-violet-500" 
                      : "bg-slate-950/40 border-border text-slate-400"
                  }`}>
                    <Database className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-foreground font-primary text-sm sm:text-base">{dataset.name}</h3>
                    <div className="flex gap-2 items-center mt-0.5">
                      <span className="text-[9px] font-bold text-slate-400 px-1.5 py-0.2 bg-slate-950/60 rounded border border-border">{dataset.size}</span>
                      <span className="text-[9px] font-bold text-slate-400 px-1.5 py-0.2 bg-slate-950/60 rounded border border-border">{dataset.license}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 text-xs text-left leading-relaxed">
                  <div>
                    <span className="font-bold text-violet-400 uppercase text-[9px] tracking-wider block">Coverage Scope</span>
                    <p className="text-slate-300 text-[11px] sm:text-xs mt-0.5">{dataset.covers}</p>
                  </div>
                  <div>
                    <span className="font-bold text-violet-400 uppercase text-[9px] tracking-wider block">Recommended Purpose</span>
                    <p className="text-slate-350 text-[11px] sm:text-xs mt-0.5">{dataset.bestFor}</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-6 mt-6 border-t border-border/60">
                <div className="flex items-center gap-1.5">
                  {isSynced ? (
                    <span className="flex items-center gap-1 text-[10px] text-emerald-500 font-bold bg-emerald-500/5 border border-emerald-500/10 px-2 py-0.5 rounded-lg">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Synced</span>
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-[10px] text-amber-500 font-bold bg-amber-500/5 border border-amber-500/10 px-2 py-0.5 rounded-lg">
                      <AlertCircle className="w-3 h-3" />
                      <span>Not Loaded</span>
                    </span>
                  )}
                </div>

                <div className="flex gap-2">
                  {!isSynced && (
                    <button
                      onClick={() => handleSync(dataset.name)}
                      className="px-3 py-1.5 rounded-xl border border-border hover:bg-white/5 text-[10px] font-bold text-muted-foreground hover:text-foreground transition-all"
                    >
                      Sync Dataset
                    </button>
                  )}
                  <button
                    onClick={() => handleActivate(dataset.name)}
                    disabled={isActive}
                    className={`px-4 py-1.5 rounded-xl font-bold text-xs shadow transition-all ${
                      isActive
                        ? "bg-violet-950/40 border border-violet-500/20 text-violet-400 cursor-default"
                        : "bg-violet-600 text-white hover:bg-violet-500"
                    }`}
                  >
                    {isActive ? "Active Selection" : "Load Context"}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

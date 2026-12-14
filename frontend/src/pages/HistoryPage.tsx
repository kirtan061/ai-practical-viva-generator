import React, { useState, useEffect } from "react";
import { api } from "../utils/api";
import { 
  Search, Trash2, Bookmark, BookmarkCheck, Clock, 
  HelpCircle, Sparkles, AlertCircle, ChevronDown, ChevronUp
} from "lucide-react";

type HistoryItem = {
  id: number;
  action_type: string;
  query: string;
  response: string;
  is_bookmarked: boolean;
  created_at: string;
};

export const HistoryPage: React.FC = () => {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [bookmarkOnly, setBookmarkOnly] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [expandedIds, setExpandedIds] = useState<Record<number, boolean>>({});

  const fetchHistory = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await api.history.list(searchQuery || undefined, bookmarkOnly);
      setHistory(data);
    } catch (err: any) {
      setError(err.message || "Failed to load history list.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [bookmarkOnly]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchHistory();
  };

  const handleToggleBookmark = async (id: number) => {
    try {
      await api.history.toggleBookmark(id);
      // Toggle locally
      setHistory(prev => prev.map(item => {
        if (item.id === id) {
          return { ...item, is_bookmarked: !item.is_bookmarked };
        }
        return item;
      }));
      // If we are in bookmarkOnly view, remove item from list
      if (bookmarkOnly) {
        setHistory(prev => prev.filter(item => item.id !== id));
      }
    } catch (err: any) {
      setError(err.message || "Failed to update bookmark.");
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this study record?")) {
      return;
    }
    try {
      await api.history.delete(id);
      setHistory(prev => prev.filter(item => item.id !== id));
    } catch (err: any) {
      setError(err.message || "Failed to delete history record.");
    }
  };

  const toggleExpand = (id: number) => {
    setExpandedIds(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-8 pb-12 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-extrabold text-foreground font-primary">Study Archive & History</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Access all previous chat records, MCQ tests, practical guidelines, and revision notes.
        </p>
      </div>

      {/* Filters & Search */}
      <div className="p-4 rounded-2xl bg-card border border-border glass shadow flex flex-col sm:flex-row items-center justify-between gap-4">
        <form onSubmit={handleSearchSubmit} className="flex-1 flex gap-2 w-full">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search past logs or keywords..."
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-border bg-slate-950/40 text-foreground placeholder-slate-600 focus:outline-none focus:border-violet-500 text-xs"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white font-bold text-xs rounded-xl shadow"
          >
            Search
          </button>
        </form>

        <div className="flex bg-slate-900/60 p-1 rounded-xl border border-white/10 shrink-0">
          <button
            onClick={() => setBookmarkOnly(false)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
              !bookmarkOnly ? "bg-violet-600 text-white shadow" : "text-slate-400 hover:text-white"
            }`}
          >
            All Logs
          </button>
          <button
            onClick={() => setBookmarkOnly(true)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
              bookmarkOnly ? "bg-violet-600 text-white shadow" : "text-slate-400 hover:text-white"
            }`}
          >
            Bookmarks
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3 text-xs bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl">
          ⚠️ {error}
        </div>
      )}

      {/* History log block */}
      <div className="space-y-4">
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-violet-500 mx-auto"></div>
          </div>
        ) : (
          history.map((item) => {
            const isExpanded = !!expandedIds[item.id];
            return (
              <div 
                key={item.id} 
                className="p-5 rounded-2xl bg-card border border-border glass shadow-sm space-y-3"
              >
                {/* Header info */}
                <div className="flex justify-between items-start gap-4">
                  <div className="flex items-start gap-3 min-w-0" onClick={() => toggleExpand(item.id)}>
                    <div className="p-2 rounded-xl bg-violet-500/10 text-violet-600 shrink-0 mt-0.5 cursor-pointer">
                      <Clock className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 cursor-pointer">
                      <h4 className="text-xs sm:text-sm font-bold text-foreground truncate max-w-sm sm:max-w-md">
                        {item.query}
                      </h4>
                      <div className="flex flex-wrap items-center gap-2 mt-1">
                        <span className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-[8px] font-bold text-muted-foreground uppercase">
                          {item.action_type}
                        </span>
                        <span className="text-[10px] text-muted-foreground">
                          {new Date(item.created_at).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => handleToggleBookmark(item.id)}
                      className="p-2 rounded-xl hover:bg-amber-500/10 text-muted-foreground hover:text-amber-500 transition-colors border border-border"
                      title="Bookmark Log"
                    >
                      {item.is_bookmarked ? (
                        <BookmarkCheck className="w-3.5 h-3.5 text-amber-500 fill-current" />
                      ) : (
                        <Bookmark className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="p-2 rounded-xl hover:bg-red-500/10 text-muted-foreground hover:text-red-500 transition-colors border border-border"
                      title="Delete Entry"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => toggleExpand(item.id)}
                      className="p-2 rounded-xl hover:bg-muted text-muted-foreground hover:text-foreground transition-colors border border-border"
                    >
                      {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                {/* Expanded Answer body */}
                {isExpanded && (
                  <div className="p-4 rounded-xl bg-violet-500/5 border border-violet-500/10 text-xs sm:text-sm text-slate-300 leading-relaxed whitespace-pre-wrap max-h-80 overflow-y-auto font-sans animate-fade-in">
                    {item.response}
                  </div>
                )}
              </div>
            );
          })
        )}

        {!loading && history.length === 0 && (
          <div className="text-center py-12 bg-card border border-border glass rounded-3xl">
            <div className="w-12 h-12 rounded-xl bg-slate-900 border border-white/5 flex items-center justify-center mx-auto text-muted-foreground mb-3">
              <HelpCircle className="w-6 h-6" />
            </div>
            <p className="text-sm font-semibold text-muted-foreground">Archive search is empty</p>
            <p className="text-xs text-muted-foreground mt-1">
              Your generated study aids and search bookmark results will appear here.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

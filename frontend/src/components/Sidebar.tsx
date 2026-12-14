import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { 
  LayoutDashboard, FileText, Settings, LogOut, Code, Clock, 
  HelpCircle, CheckCircle2, Percent, BookOpen, Brain, 
  Sparkles, MessageSquare, Image, Mic, FileQuestion, Calendar,
  Database, Play
} from "lucide-react";

type SidebarProps = {
  isOpen: boolean;
  onClose: () => void;
};

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const menuGroups = [
    {
      title: "Core Workspace",
      items: [
        { name: "Dashboard", path: "/", icon: LayoutDashboard },
        { name: "Presentation Deck", path: "/presentation", icon: Play },
        { name: "Dataset Hub", path: "/datasets", icon: Database },
        { name: "Notes & RAG Chat", path: "/chat", icon: MessageSquare },
        { name: "Uploads Center", path: "/uploads", icon: FileText },
        { name: "Image Notes AI", path: "/image-ai", icon: Image },
        { name: "Voice AI Assistant", path: "/voice-ai", icon: Mic },
      ]
    },
    {
      title: "Generators",
      items: [
        { name: "Practical Generator", path: "/practical", icon: Code },
        { name: "AI Viva practice", path: "/viva", icon: HelpCircle },
        { name: "MCQ Generator", path: "/mcq", icon: FileQuestion },
        { name: "Assignment Builder", path: "/assignments", icon: BookOpen },
        { name: "Code Explainer", path: "/code-explainer", icon: Code },
        { name: "Exam Paper Builder", path: "/question-paper", icon: FileText },
      ]
    },
    {
      title: "Revision Tools",
      items: [
        { name: "Flashcards", path: "/flashcards", icon: Brain },
        { name: "Revision Notes", path: "/revision", icon: Sparkles },
        { name: "Study Planner", path: "/planner", icon: Calendar },
      ]
    },
    {
      title: "Calculators & Records",
      items: [
        { name: "Attendance Pred", path: "/attendance", icon: CheckCircle2 },
        { name: "CGPA Calculator", path: "/cgpa", icon: Percent },
        { name: "History & Bookmarks", path: "/history", icon: Clock },
      ]
    }
  ];

  return (
    <>
      {/* Mobile Sidebar Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar container */}
      <aside 
        className={`fixed top-0 bottom-0 left-0 z-50 flex flex-col w-72 border-r border-white/10 bg-slate-950/80 dark:bg-slate-950/80 backdrop-blur-xl transition-transform duration-300 lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        } print:hidden`}
      >
        {/* Brand Header */}
        <div className="flex items-center gap-3 px-6 py-5 border-b border-white/15">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-violet-600 to-fuchsia-500 shadow-md">
            <span className="text-xl font-bold text-white">🎓</span>
          </div>
          <div>
            <h1 className="text-lg font-extrabold text-white leading-tight font-primary">AcademiQ AI</h1>
            <p className="text-[10px] text-violet-400 font-semibold font-sans uppercase tracking-wider">Study Workspace</p>
          </div>
        </div>

        {/* Scrollable Nav Link list */}
        <nav className="flex-1 px-4 py-4 space-y-6 overflow-y-auto">
          {menuGroups.map((group, gIdx) => (
            <div key={gIdx} className="space-y-1.5">
              <span className="px-3 text-xs font-semibold uppercase tracking-wider text-violet-400/80">
                {group.title}
              </span>
              <ul className="space-y-0.5">
                {group.items.map((item, iIdx) => {
                  const isActive = location.pathname === item.path;
                  const Icon = item.icon;
                  return (
                    <li key={iIdx}>
                      <Link
                        to={item.path}
                        onClick={onClose}
                        className={`flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 ${
                          isActive 
                            ? "bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-md glow-primary" 
                            : "text-slate-300 hover:text-white hover:bg-white/5"
                        }`}
                      >
                        <Icon className={`w-4 h-4 ${isActive ? "text-white" : "text-violet-400"}`} />
                        <span>{item.name}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}

          {/* Admin Panel (Privileged) */}
          {user?.role === "admin" && (
            <div className="space-y-1.5 pt-2 border-t border-white/10">
              <span className="px-3 text-xs font-semibold uppercase tracking-wider text-amber-400">
                Admin Settings
              </span>
              <Link
                to="/admin"
                onClick={onClose}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 ${
                  location.pathname === "/admin" 
                    ? "bg-amber-600 text-white shadow-md" 
                    : "text-slate-300 hover:text-white hover:bg-white/5"
                }`}
              >
                <Settings className="w-4 h-4 text-amber-400" />
                <span>Admin Dashboard</span>
              </Link>
            </div>
          )}
        </nav>

        {/* User profile segment & logout */}
        <div className="p-4 border-t border-white/10 bg-slate-900/40">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-violet-600 to-fuchsia-500 flex items-center justify-center text-white font-bold text-sm shadow">
              {user?.name.charAt(0).toUpperCase() || "U"}
            </div>
            <div className="overflow-hidden">
              <h4 className="text-sm font-semibold text-white truncate leading-snug">{user?.name}</h4>
              <p className="text-xs text-slate-400 truncate leading-snug">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center justify-center gap-2 w-full px-3 py-2 text-xs font-bold text-red-400 hover:text-white hover:bg-red-950/40 border border-red-500/20 hover:border-red-500/50 rounded-lg transition-all"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Logout Account</span>
          </button>
        </div>
      </aside>
    </>
  );
};

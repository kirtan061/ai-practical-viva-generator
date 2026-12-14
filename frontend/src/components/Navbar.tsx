import React, { useState } from "react";
import { useTheme } from "./ThemeProvider";
import { Sun, Moon, Bell, Menu, Sparkles, BookOpen } from "lucide-react";
import { useAuth } from "../hooks/useAuth";

type NavbarProps = {
  onMenuToggle: () => void;
};

export const Navbar: React.FC<NavbarProps> = ({ onMenuToggle }) => {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);

  // Mock Notification logs including system countdowns and daily triggers
  const notifications = [
    {
      id: 1,
      title: "Daily Study Reminder ⏰",
      desc: "Prepare for 'CSE-201: Data Structures' today. Suggested: 2 hours.",
      time: "Just now",
      read: false
    },
    {
      id: 2,
      title: "Smart Revision Countdown ⏳",
      desc: "Your exam schedule starts in 14 days! Focus on weak topics: Semaphores.",
      time: "2 hours ago",
      read: false
    },
    {
      id: 3,
      title: "Document Processed 📄",
      desc: "Notes on 'Operating Systems.pdf' successfully processed and indexed.",
      time: "Yesterday",
      read: true
    }
  ];

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between w-full h-16 px-6 border-b border-border bg-background/60 backdrop-blur-md print:hidden">
      {/* Sidebar Mobile Toggle & Brand title */}
      <div className="flex items-center gap-4">
        <button 
          onClick={onMenuToggle}
          className="p-2 rounded-lg lg:hidden hover:bg-muted text-foreground transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div>
          <h2 className="text-base font-bold text-foreground flex items-center gap-1.5 leading-none">
            <Sparkles className="w-4 h-4 text-violet-500 animate-pulse-slow" />
            <span>AI Study Companion</span>
          </h2>
          <p className="text-[10px] text-muted-foreground mt-0.5">Welcome back, {user?.name}</p>
        </div>
      </div>

      {/* Header Actions */}
      <div className="flex items-center gap-3">
        {/* Quick info / countdown badge */}
        <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-violet-500/10 text-violet-600 dark:text-violet-400 border border-violet-500/20">
          <BookOpen className="w-3.5 h-3.5" />
          <span>Next Exam: July 29</span>
        </div>

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2.5 rounded-xl hover:bg-muted text-muted-foreground hover:text-foreground transition-colors border border-border"
          aria-label="Toggle theme"
        >
          {theme === "dark" ? <Sun className="w-4.5 h-4.5 text-amber-400" /> : <Moon className="w-4.5 h-4.5" />}
        </button>

        {/* Notification bell and dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2.5 rounded-xl hover:bg-muted text-muted-foreground hover:text-foreground transition-colors border border-border"
          >
            <Bell className="w-4.5 h-4.5" />
            {notifications.some(n => !n.read) && (
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-violet-600 animate-ping" />
            )}
          </button>

          {showNotifications && (
            <>
              {/* Dismiss overlay */}
              <div className="fixed inset-0 z-40" onClick={() => setShowNotifications(false)} />
              
              <div className="absolute right-0 mt-2 z-50 w-80 rounded-2xl border border-border bg-card p-2 shadow-2xl glass animate-slide-up">
                <div className="flex items-center justify-between px-3 py-2 border-b border-border">
                  <h3 className="text-xs font-bold text-foreground uppercase tracking-wider">Alert Center</h3>
                  <span className="text-[10px] font-semibold text-violet-500">3 Notifications</span>
                </div>
                <div className="divide-y divide-border/60 max-h-72 overflow-y-auto">
                  {notifications.map((notif) => (
                    <div 
                      key={notif.id}
                      className={`p-3 text-left transition-colors hover:bg-muted/40 ${
                        !notif.read ? "bg-violet-500/5" : ""
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-xs font-bold text-foreground">{notif.title}</h4>
                        <span className="text-[9px] text-muted-foreground">{notif.time}</span>
                      </div>
                      <p className="text-[11px] text-muted-foreground mt-1 leading-snug">
                        {notif.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        {/* User initials circle */}
        <div className="w-8.5 h-8.5 rounded-xl bg-violet-600/15 border border-violet-500/20 text-violet-600 dark:text-violet-400 font-bold text-xs flex items-center justify-center">
          {user?.name.substring(0, 2).toUpperCase() || "ST"}
        </div>
      </div>
    </header>
  );
};

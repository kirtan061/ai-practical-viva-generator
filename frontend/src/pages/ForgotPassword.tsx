import React, { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../utils/api";
import { Mail, CheckCircle2, ArrowLeft, AlertCircle } from "lucide-react";

export const ForgotPassword: React.FC = () => {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    setError("");
    setLoading(true);
    try {
      const res = await api.auth.forgotPassword(email);
      setMessage(res.message || "Password reset instructions sent successfully!");
    } catch (err: any) {
      setError(err.message || "Email address not found.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-950 px-4 relative overflow-hidden">
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-violet-600/20 rounded-full blur-3xl bg-glow-1" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-fuchsia-600/15 rounded-full blur-3xl bg-glow-2" />

      <div className="w-full max-w-md p-8 rounded-3xl border border-white/10 bg-slate-900/60 backdrop-blur-xl shadow-2xl glass">
        <div className="flex flex-col items-center mb-6 text-center">
          <div className="flex items-center justify-center w-14 h-14 mb-4 rounded-2xl bg-gradient-to-tr from-violet-600 to-fuchsia-500 shadow-lg glow-primary">
            <span className="text-3xl">🔑</span>
          </div>
          <h1 className="text-2xl font-black text-white font-primary tracking-tight">Reset Password</h1>
          <p className="text-sm text-slate-400 mt-1">We will send you security code instructions</p>
        </div>

        {message && (
          <div className="flex items-start gap-2.5 p-4 mb-5 text-sm rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
            <p className="leading-snug">{message}</p>
          </div>
        )}

        {error && (
          <div className="flex items-center gap-2 p-3 mb-5 text-sm rounded-xl bg-red-500/10 border border-red-500/20 text-red-400">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {!message ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                Your Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-slate-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@university.edu"
                  className="w-full pl-11 pr-4 py-3 rounded-xl border border-white/10 bg-slate-950/40 text-white placeholder-slate-500 focus:outline-none focus:border-violet-500 transition-colors text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex items-center justify-center gap-2 w-full py-3.5 mt-6 font-bold text-sm text-white bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 rounded-xl transition-all shadow-lg glow-primary active:scale-95 disabled:opacity-50"
            >
              {loading ? "Sending link..." : "Send Reset Code"}
            </button>
          </form>
        ) : (
          <div className="text-center mt-6">
            <p className="text-slate-400 text-xs mb-4">
              Didn't receive the email? Double-check spam or try again.
            </p>
          </div>
        )}

        <div className="flex justify-center mt-8">
          <Link to="/login" className="flex items-center gap-2 text-xs font-bold text-slate-300 hover:text-white transition-colors">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Login</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

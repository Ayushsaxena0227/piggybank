import { useState, type FormEvent } from "react";
import { ArrowRight, Eye, EyeOff, Sparkles } from "lucide-react";
import { isFirebaseConfigured } from "../lib/firebase";
import {
  loginDemoUser,
  signInEmail,
  signInGoogle,
  signUpEmail,
} from "../lib/store";
import type { AppUser } from "../types";

interface AuthScreenProps {
  onDemoLogin: (user: AppUser) => void;
  onAuthNotice?: (message: string) => void;
}

export function AuthScreen({ onDemoLogin, onAuthNotice }: AuthScreenProps) {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (mode === "login") {
        await signInEmail(email, password);
        onAuthNotice?.("Signed in to piggybank™");
      } else {
        await signUpEmail(email, password, name);
        onAuthNotice?.("Account created — welcome to piggybank™");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError("");
    setLoading(true);
    try {
      await signInGoogle();
      onAuthNotice?.("Signed in with Google");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Google sign-in failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleDemo = () => {
    const demoUser = loginDemoUser("Alex");
    onDemoLogin(demoUser);
    onAuthNotice?.("Entered Demo Mode");
  };

  return (
    <div className="min-h-screen bg-[#111214] ambient-glow flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md card-surface p-8 shadow-2xl">
        {/* Brand */}
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-xs text-slate-300 mb-4">
            <span className="h-2 w-2 rounded-full bg-[#f472b6]" />
            <span className="h-2 w-2 rounded-full bg-[#7dd3fc] -ml-1" />
            <span>made by bubu dev</span>
          </div>
          <h1 className=" text-3xl font-bold tracking-tight text-white flex items-center gap-2">
            <span>🐷</span>
            <span>
              piggybank
              <sup className="text-sm font-sans-ui text-[#f472b6] ml-0.5">
                ™
              </sup>
            </span>
          </h1>
          <p className="text-sm text-slate-400 mt-2">
            Track daily spending in seconds with clear category breakdowns and
            trend insights.
          </p>
        </div>

        {/* Mode Switch */}
        <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#111214] border border-white/[0.06] mb-6">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError("");
            }}
            className={`py-2 text-xs font-medium rounded-lg transition-all cursor-pointer ${
              mode === "login"
                ? "bg-white/[0.08] text-white"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("signup");
              setError("");
            }}
            className={`py-2 text-xs font-medium rounded-lg transition-all cursor-pointer ${
              mode === "signup"
                ? "bg-white/[0.08] text-white"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Create Account
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "signup" && (
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full rounded-xl bg-[#111214] border border-white/[0.08] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#7dd3fc]/60"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl bg-[#111214] border border-white/[0.08] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#7dd3fc]/60"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl bg-[#111214] border border-white/[0.08] pl-3.5 pr-10 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#f472b6]/60"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-400 hover:text-[#7dd3fc] hover:bg-white/[0.05] transition-colors cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {error && (
            <div className="rounded-xl bg-[#fb7185]/10 border border-[#fb7185]/30 px-3.5 py-2.5 text-xs text-[#fda4af]">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !isFirebaseConfigured}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#f472b6] to-[#7dd3fc] text-[#111214] font-semibold text-sm py-2.5 px-4 transition-opacity hover:opacity-90 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            <span>{mode === "login" ? "Sign In" : "Create Account"}</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          {isFirebaseConfigured && (
            <button
              type="button"
              onClick={handleGoogle}
              disabled={loading}
              className="w-full rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-sm font-medium text-white py-2.5 px-4 transition-colors cursor-pointer"
            >
              Continue with Google
            </button>
          )}
        </form>

        {/* Demo Mode Divider */}
        <div className="my-6 flex items-center gap-3">
          <div className="h-px flex-1 bg-white/[0.08]" />
          <span className="text-[11px] uppercase tracking-wider text-slate-500">
            or
          </span>
          <div className="h-px flex-1 bg-white/[0.08]" />
        </div>

        <button
          type="button"
          onClick={handleDemo}
          className="w-full flex items-center justify-center gap-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.1] text-sm font-medium text-white py-2.5 px-4 transition-colors cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-[#f472b6]" />
          <span>Launch Instant Demo Mode</span>
        </button>

        {!isFirebaseConfigured && (
          <p className="mt-4 text-[11px] text-center text-slate-500 leading-relaxed">
            Firebase env vars not set yet — use{" "}
            <span className="text-[#7dd3fc]">Instant Demo Mode</span> right now,
            or add your keys to <code className="text-slate-300">.env</code> to
            sync with Firebase.
          </p>
        )}

        <p className="mt-6 pt-4 border-t border-white/[0.06] text-[11px] text-center text-slate-500">
          piggybank™ · made with <span className="text-[#f472b6]">♡</span> by{" "}
          <span className="text-[#7dd3fc] font-medium">bubu dev</span>
        </p>
      </div>
    </div>
  );
}

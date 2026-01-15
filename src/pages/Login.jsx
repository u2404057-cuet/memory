import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
} from "firebase/auth";
import { auth } from "../firebase";

export default function Login() {
  const navigate = useNavigate();
  const provider = useMemo(() => new GoogleAuthProvider(), []);

  const [mode, setMode] = useState("login"); // "login" | "signup"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const title = mode === "login" ? "Welcome back" : "Create your account";
  const subtitle =
    mode === "login"
      ? "Sign in to continue to your memories."
      : "Sign up to start saving your memories.";

  async function handleEmailAuth(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (mode === "login") {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
      }
      navigate("/", { replace: true });
    } catch (err) {
      setError(err?.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    setError("");
    setLoading(true);
    try {
      await signInWithPopup(auth, provider);
      navigate("/", { replace: true });
    } catch (err) {
      setError(err?.message || "Google sign-in failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center px-4">
      {/* subtle background glow */}
      <div className="pointer-events-none absolute inset-0 opacity-60">
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 h-72 w-72 rounded-full bg-indigo-500/10 blur-3xl" />
        <div className="absolute bottom-0 right-0 h-72 w-72 rounded-full bg-fuchsia-500/10 blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        <div className="rounded-2xl border border-zinc-800/70 bg-zinc-900/40 backdrop-blur p-6 shadow-xl">
          <div className="mb-6 text-center">
            <div className="mx-auto mb-3 h-11 w-11 rounded-2xl bg-zinc-800/70 border border-zinc-700/60 flex items-center justify-center">
              <span className="text-lg">🌓</span>
            </div>
            <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
            <p className="mt-1 text-sm text-zinc-400">{subtitle}</p>
          </div>

          <button
            onClick={handleGoogle}
            disabled={loading}
            className="w-full rounded-xl border border-zinc-800 bg-zinc-950/40 hover:bg-zinc-950/60 transition px-4 py-3 text-sm font-medium flex items-center justify-center gap-2 disabled:opacity-60"
          >
            <span className="text-base">G</span>
            Continue with Google
          </button>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-zinc-800" />
            <div className="text-xs text-zinc-500">or</div>
            <div className="h-px flex-1 bg-zinc-800" />
          </div>

          <form onSubmit={handleEmailAuth} className="space-y-3">
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl bg-zinc-950/40 border border-zinc-800 px-3 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500/40"
                required
              />
            </div>

            <div>
              <label className="block text-xs text-zinc-400 mb-1">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl bg-zinc-950/40 border border-zinc-800 px-3 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500/40"
                required
              />
              <p className="mt-2 text-[11px] text-zinc-500">
                Tip: use at least 6 characters (Firebase requirement).
              </p>
            </div>

            {error ? (
              <div className="rounded-xl border border-red-900/40 bg-red-950/30 px-3 py-2 text-xs text-red-200">
                {error}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-indigo-600 hover:bg-indigo-500 transition px-4 py-3 text-sm font-semibold disabled:opacity-60"
            >
              {loading
                ? "Please wait…"
                : mode === "login"
                ? "Login"
                : "Create account"}
            </button>
          </form>

          <div className="mt-4 text-center text-sm text-zinc-400">
            {mode === "login" ? (
              <>
                Don’t have an account?{" "}
                <button
                  onClick={() => setMode("signup")}
                  className="text-indigo-300 hover:text-indigo-200 font-medium"
                >
                  Sign up
                </button>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <button
                  onClick={() => setMode("login")}
                  className="text-indigo-300 hover:text-indigo-200 font-medium"
                >
                  Login
                </button>
              </>
            )}
          </div>
        </div>

        <p className="mt-4 text-center text-xs text-zinc-600">
          Project Memory • Night Minimal UI
        </p>
      </div>
    </div>
  );
}

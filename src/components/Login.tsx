import React, { useState } from "react";
import { motion } from "motion/react";
import { UserData } from "../types";

interface LoginProps {
  onLogin: (token: string, user: UserData) => void;
}

export default function Login({ onLogin }: LoginProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (!isLogin) {
        // Register flow
        const registerResponse = await fetch("/api/v1/users/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }), 
        });

        let registerData;
        try {
          registerData = await registerResponse.json();
        } catch (e) {
          if (registerResponse.status >= 500 || !registerResponse.ok) {
            throw new Error("The cloud backend server is currently waking up from sleep mode (cold start). Please wait 30–60 seconds and click Submit again!");
          }
          throw new Error("Backend server is not responding correctly. Please check if the server is running.");
        }

        if (!registerResponse.ok) {
          if (registerData && Array.isArray(registerData.detail)) {
            throw new Error(registerData.detail[0].msg);
          }
          throw new Error((registerData && registerData.detail) || "Registration failed");
        }
        // Registration successful! Now fall through to login automatically.
      }

      // Login flow (runs if isLogin is true, OR if registration just succeeded)
      const formData = new URLSearchParams();
      formData.append("username", email);
      formData.append("password", password);
      
      const loginResponse = await fetch("/api/v1/login/access-token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: formData.toString(),
      });

      let loginData;
      try {
        loginData = await loginResponse.json();
      } catch (e) {
        if (loginResponse.status >= 500 || !loginResponse.ok) {
          throw new Error("The cloud backend server is currently waking up from sleep mode (cold start). Please wait 30–60 seconds and click Submit again!");
        }
        throw new Error("Backend server is not responding correctly. Please check if the server is running.");
      }

      if (!loginResponse.ok) {
        if (loginData && Array.isArray(loginData.detail)) {
          throw new Error(loginData.detail[0].msg);
        }
        const detailMsg = (loginData && loginData.detail) || "Authentication failed";
        if (detailMsg === "Could not validate credentials" || detailMsg === "Incorrect email or password") {
          throw new Error("Incorrect email or password (or session expired). Note: On Render free tier cloud hosting, SQLite databases reset when the server restarts or sleeps from inactivity. If your account was reset, please click 'Sign up' below to re-register!");
        }
        throw new Error(detailMsg);
      }

      onLogin(loginData.access_token, { email, role: "user" });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-8 backdrop-blur-xl shadow-[0_8px_30px_rgb(0,0,0,0.04)]"
      >
        <div className="text-center mb-8">
          <div className="h-12 w-12 bg-brand-primary/20 rounded-xl flex items-center justify-center mx-auto mb-4 border border-brand-primary/50">
            <svg
              className="w-6 h-6 text-brand-primary"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
              />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-slate-900">URL Shortener</h2>
          <p className="text-slate-500 mt-2">
            {isLogin ? "Welcome back! Please login." : "Create a new account."}
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-500/50 rounded-lg text-red-400 text-sm text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-primary/50 focus:border-brand-primary transition-all"
              placeholder="you@example.com"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-primary/50 focus:border-brand-primary transition-all"
              placeholder="••••••••"
            />
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={loading}
            className="w-full bg-brand-primary hover:bg-brand-secondary text-white font-medium py-2.5 rounded-lg transition-all flex items-center justify-center space-x-2 shadow-[0_0_15px_rgba(124,58,237,0.3)] hover:shadow-[0_0_25px_rgba(124,58,237,0.5)] disabled:opacity-50"
          >
            {loading ? (
              <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <span>{isLogin ? "Sign In" : "Sign Up"}</span>
            )}
          </motion.button>
        </form>

        <div className="mt-6 text-center text-sm text-slate-500">
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            type="button"
            onClick={() => {
              setIsLogin(!isLogin);
              setError("");
            }}
            className="text-brand-primary hover:text-brand-secondary transition-colors"
          >
            {isLogin ? "Sign up" : "Sign in"}
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}

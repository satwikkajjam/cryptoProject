"use client";

import { motion, cubicBezier } from "framer-motion";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const fadeUpSoft = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: cubicBezier(0.22, 1, 0.36, 1) },
  },
};

export default function LoginPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleEmailLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("role", data.role);
        router.push("/dashboard");
      } else {
        setError(
          data.message || "Login failed. Please check your credentials.",
        );
      }
    } catch (err) {
      setError("An error occurred. Please try again.");
      console.error("Login error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError("");
    if (
      typeof window === "undefined" ||
      !window.google ||
      !process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID
    ) {
      setError("Google Sign-In not ready. Please refresh.");
      return;
    }

    const google = window.google;

    google.accounts.id.initialize({
      client_id: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
      callback: async (response) => {
        try {
          const res = await fetch("/api/auth/google", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              credential: response.credential,
            }),
          });

          const data = await res.json();

          if (res.ok) {
            localStorage.setItem("token", data.token);
            localStorage.setItem("role", data.role);
            router.push("/dashboard");
          } else {
            setError(data.message || "Google login failed");
          }
        } catch {
          setError("Google login failed");
        }
      },
    });

    google.accounts.id.prompt();
  };

  return (
    <main className="min-h-screen bg-[#F7F9F8] text-[#0F172A] flex items-center justify-center px-6 relative overflow-hidden">
      {/* Subtle background orbs */}
      <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-[#A7D7C5] opacity-20 blur-3xl" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 rounded-full bg-[#1F7A63] opacity-15 blur-3xl" />

      {/* Back to Home */}
      <Link
        href="/"
        className="absolute top-8 left-8 flex items-center gap-2 text-[#1F7A63] hover:text-[#175c4d] transition-colors"
      >
        <svg
          className="w-5 h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M15 19l-7-7 7-7"
          />
        </svg>
        <span className="text-sm font-medium">Back</span>
      </Link>

      {/* Brand */}
      <div className="absolute top-8 left-1/2 -translate-x-1/2 flex items-baseline">
        <span className="font-serif italic text-2xl text-[#1F7A63]">
          ProofLeaf
        </span>
        <span className="ml-1 h-1 w-1 rounded-full bg-[#A7D7C5]" />
      </div>

      {/* Login Card */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
        className="relative w-full max-w-md"
      >
        <motion.div
          variants={fadeUpSoft}
          className="bg-white rounded-3xl p-8 shadow-xl border border-[#A7D7C5]/20"
        >
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-medium mb-2">Welcome back</h1>
            <p className="text-[#475569] text-sm">Sign in to your account</p>
          </div>

          {/* Error */}
          {error && (
            <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleEmailLogin} className="space-y-5">
            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-2">
                Email address
              </label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                className="w-full px-4 py-3 rounded-xl bg-[#F7F9F8] border border-[#A7D7C5]/40 
                         text-[#0F172A] placeholder-[#64748b]
                         focus:outline-none focus:ring-2 focus:ring-[#1F7A63]/30 focus:border-[#1F7A63]
                         transition-all"
                placeholder="you@example.com"
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-2">
                Password
              </label>
              <input
                type="password"
                required
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
                className="w-full px-4 py-3 rounded-xl bg-[#F7F9F8] border border-[#A7D7C5]/40 
                         text-[#0F172A] placeholder-[#64748b]
                         focus:outline-none focus:ring-2 focus:ring-[#1F7A63]/30 focus:border-[#1F7A63]
                         transition-all"
                placeholder="••••••••"
              />
            </div>

            {/* Remember & Forgot */}
            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  className="w-4 h-4 rounded border-[#A7D7C5] text-[#1F7A63] focus:ring-[#1F7A63]/30"
                />
                <span className="text-[#475569]">Remember me</span>
              </label>
              <a
                href="#"
                className="text-[#1F7A63] hover:text-[#175c4d] font-medium"
              >
                Forgot password?
              </a>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 rounded-xl bg-[#1F7A63] text-white font-medium
                       hover:bg-[#175c4d] disabled:opacity-50 disabled:cursor-not-allowed
                       transition-all shadow-lg shadow-[#1F7A63]/20"
            >
              {isLoading ? "Signing in..." : "Sign in"}
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#A7D7C5]/40" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-white text-[#475569]">
                Or continue with
              </span>
            </div>
          </div>

          {/* Google */}
          <button
            onClick={handleGoogleLogin}
            className="w-full py-3 rounded-xl border border-[#E5E7EB] bg-white text-[#0F172A]
                     font-medium hover:border-[#A7D7C5] hover:bg-[#F7F9F8] transition-all
                     flex items-center justify-center gap-3"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            Continue with Google
          </button>

          {/* Register Link */}
          <div className="mt-6 text-center">
            <p className="text-sm text-[#475569]">
              New to ProofLeaf?{" "}
              <Link
                href="/register"
                className="text-[#1F7A63] hover:text-[#175c4d] font-medium"
              >
                Create an account
              </Link>
            </p>
          </div>
        </motion.div>
      </motion.div>
    </main>
  );
}

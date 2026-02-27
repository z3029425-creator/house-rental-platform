import React, { useState } from "react";
import { Eye, EyeOff, Home, Loader2, LogIn } from "lucide-react";
import { SiGoogle, SiFacebook } from "react-icons/si";
import { useLogin } from "../hooks/useQueries";
import { UserProfile } from "../backend.d";

interface LoginPageProps {
  onLoginSuccess: (user: UserProfile) => void;
  onNavigateSignup: () => void;
  onNavigateHome: () => void;
}

export function LoginPage({ onLoginSuccess, onNavigateSignup, onNavigateHome }: LoginPageProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const loginMutation = useLogin();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!email) {
      setError("Please enter your email address.");
      return;
    }
    try {
      const user = await loginMutation.mutateAsync(email);
      if (user) {
        onLoginSuccess(user);
      } else {
        setError("No account found with this email. Please sign up first.");
      }
    } catch {
      setError("Login failed. Please try again.");
    }
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4 py-16"
      style={{
        background:
          "linear-gradient(135deg, oklch(0.96 0.01 250) 0%, oklch(0.98 0.005 250) 100%)",
      }}
    >
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute top-20 right-20 w-64 h-64 rounded-full opacity-10"
          style={{ background: "radial-gradient(circle, oklch(0.48 0.18 252), transparent)" }}
        />
        <div
          className="absolute bottom-20 left-20 w-80 h-80 rounded-full opacity-8"
          style={{ background: "radial-gradient(circle, oklch(0.75 0.17 82), transparent)" }}
        />
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* Card */}
        <div className="bg-white rounded-3xl shadow-card-hover border border-border p-8">
          {/* Logo */}
          <div className="text-center mb-8">
            <button
              type="button"
              onClick={onNavigateHome}
              className="inline-flex items-center gap-2 justify-center mb-4"
            >
              <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-blue">
                <Home className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold font-display text-foreground">DreamHome</span>
            </button>
            <h1 className="text-2xl font-bold font-display text-foreground">Welcome back</h1>
            <p className="text-muted-foreground text-sm mt-1">Sign in to your account to continue</p>
          </div>

          {/* Social logins (UI only) */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            <button
              type="button"
              disabled
              className="flex items-center justify-center gap-2 border border-border rounded-xl py-2.5 text-sm font-medium text-muted-foreground bg-muted/50 cursor-not-allowed opacity-60"
              title="Google login coming soon"
            >
              <SiGoogle className="h-4 w-4" />
              Google
            </button>
            <button
              type="button"
              disabled
              className="flex items-center justify-center gap-2 border border-border rounded-xl py-2.5 text-sm font-medium text-muted-foreground bg-muted/50 cursor-not-allowed opacity-60"
              title="Facebook login coming soon"
            >
              <SiFacebook className="h-4 w-4" />
              Facebook
            </button>
          </div>

          <div className="flex items-center gap-3 mb-6">
            <div className="flex-1 h-px bg-border" />
            <span className="text-xs text-muted-foreground">or continue with email</span>
            <div className="flex-1 h-px bg-border" />
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="loginEmail" className="block text-sm font-medium text-foreground mb-1.5">
                Email Address
              </label>
              <input
                id="loginEmail"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                autoComplete="email"
                className="w-full border border-border rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary transition-colors"
              />
            </div>

            <div>
              <label htmlFor="loginPassword" className="block text-sm font-medium text-foreground mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  id="loginPassword"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Your password"
                  autoComplete="current-password"
                  className="w-full border border-border rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary transition-colors pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-border text-primary accent-primary"
                />
                <span className="text-sm text-foreground">Remember me</span>
              </label>
              <button
                type="button"
                className="text-sm text-primary hover:underline font-medium"
              >
                Forgot password?
              </button>
            </div>

            {error && (
              <div className="rounded-xl bg-red-50 border border-red-100 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loginMutation.isPending}
              className="w-full bg-primary text-primary-foreground font-semibold py-3.5 rounded-xl hover:opacity-90 active:scale-95 transition-all shadow-blue flex items-center justify-center gap-2"
            >
              {loginMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  <LogIn className="h-4 w-4" />
                  Sign In
                </>
              )}
            </button>
          </form>

          <p className="text-center text-sm text-muted-foreground mt-6">
            Don&apos;t have an account?{" "}
            <button
              type="button"
              onClick={onNavigateSignup}
              className="text-primary font-semibold hover:underline"
            >
              Create one free
            </button>
          </p>
        </div>

        <p className="text-center text-xs text-muted-foreground mt-4">
          Note: On this platform, login uses your email address only.
        </p>
      </div>
    </div>
  );
}

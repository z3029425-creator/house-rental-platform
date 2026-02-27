import React, { useState } from "react";
import { Eye, EyeOff, Home, Loader2, UserPlus, Building2, User } from "lucide-react";
import { useRegister } from "../hooks/useQueries";
import { UserProfile, UserRole } from "../backend.d";

interface SignupPageProps {
  onSignupSuccess: (user: UserProfile) => void;
  onNavigateLogin: () => void;
  onNavigateHome: () => void;
}

export function SignupPage({ onSignupSuccess, onNavigateLogin, onNavigateHome }: SignupPageProps) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState<UserRole>(UserRole.tenant);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const registerMutation = useRegister();

  function validate(): boolean {
    const newErrors: Record<string, string> = {};
    if (!fullName.trim()) newErrors.fullName = "Full name is required.";
    if (!email.trim()) newErrors.email = "Email is required.";
    else if (!/\S+@\S+\.\S+/.test(email)) newErrors.email = "Please enter a valid email.";
    if (!password) newErrors.password = "Password is required.";
    else if (password.length < 6) newErrors.password = "Password must be at least 6 characters.";
    if (password !== confirmPassword) newErrors.confirmPassword = "Passwords do not match.";
    if (!agreeTerms) newErrors.terms = "You must agree to the terms.";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    try {
      const user = await registerMutation.mutateAsync({ fullName, email, phone, role });
      onSignupSuccess(user);
    } catch {
      setErrors({ submit: "Registration failed. This email may already be in use." });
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
      <div className="relative z-10 w-full max-w-md">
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
            <h1 className="text-2xl font-bold font-display text-foreground">Create an account</h1>
            <p className="text-muted-foreground text-sm mt-1">Join thousands finding their dream home</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Full Name */}
            <div>
              <label htmlFor="signupName" className="block text-sm font-medium text-foreground mb-1.5">
                Full Name
              </label>
              <input
                id="signupName"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Jane Doe"
                autoComplete="name"
                className={`w-full border rounded-xl px-4 py-3 text-sm outline-none transition-colors ${errors.fullName ? "border-destructive" : "border-border focus:border-primary"}`}
              />
              {errors.fullName && (
                <p className="text-xs text-destructive mt-1">{errors.fullName}</p>
              )}
            </div>

            {/* Email */}
            <div>
              <label htmlFor="signupEmail" className="block text-sm font-medium text-foreground mb-1.5">
                Email Address
              </label>
              <input
                id="signupEmail"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                className={`w-full border rounded-xl px-4 py-3 text-sm outline-none transition-colors ${errors.email ? "border-destructive" : "border-border focus:border-primary"}`}
              />
              {errors.email && (
                <p className="text-xs text-destructive mt-1">{errors.email}</p>
              )}
            </div>

            {/* Phone */}
            <div>
              <label htmlFor="signupPhone" className="block text-sm font-medium text-foreground mb-1.5">
                Phone <span className="text-muted-foreground font-normal">(optional)</span>
              </label>
              <input
                id="signupPhone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 (555) 000-0000"
                autoComplete="tel"
                className="w-full border border-border rounded-xl px-4 py-3 text-sm outline-none focus:border-primary transition-colors"
              />
            </div>

            {/* Password */}
            <div>
              <label htmlFor="signupPassword" className="block text-sm font-medium text-foreground mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  id="signupPassword"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  autoComplete="new-password"
                  className={`w-full border rounded-xl px-4 py-3 text-sm outline-none transition-colors pr-12 ${errors.password ? "border-destructive" : "border-border focus:border-primary"}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-destructive mt-1">{errors.password}</p>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <label htmlFor="signupConfirm" className="block text-sm font-medium text-foreground mb-1.5">
                Confirm Password
              </label>
              <div className="relative">
                <input
                  id="signupConfirm"
                  type={showConfirm ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  autoComplete="new-password"
                  className={`w-full border rounded-xl px-4 py-3 text-sm outline-none transition-colors pr-12 ${errors.confirmPassword ? "border-destructive" : "border-border focus:border-primary"}`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label={showConfirm ? "Hide password" : "Show password"}
                >
                  {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="text-xs text-destructive mt-1">{errors.confirmPassword}</p>
              )}
            </div>

            {/* Role */}
            <div>
              <p className="block text-sm font-medium text-foreground mb-2.5">
                I am a
              </p>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRole(UserRole.tenant)}
                  className={`flex items-center gap-3 p-4 rounded-xl border-2 transition-all text-left ${
                    role === UserRole.tenant
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/40"
                  }`}
                >
                  <User className={`h-5 w-5 ${role === UserRole.tenant ? "text-primary" : "text-muted-foreground"}`} />
                  <div>
                    <div className="font-semibold text-sm text-foreground">Tenant</div>
                    <div className="text-xs text-muted-foreground">Looking to rent</div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setRole(UserRole.owner)}
                  className={`flex items-center gap-3 p-4 rounded-xl border-2 transition-all text-left ${
                    role === UserRole.owner
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/40"
                  }`}
                >
                  <Building2 className={`h-5 w-5 ${role === UserRole.owner ? "text-primary" : "text-muted-foreground"}`} />
                  <div>
                    <div className="font-semibold text-sm text-foreground">Owner</div>
                    <div className="text-xs text-muted-foreground">Listing properties</div>
                  </div>
                </button>
              </div>
            </div>

            {/* Terms */}
            <div>
              <label htmlFor="agreeTerms" className="flex items-start gap-2.5 cursor-pointer">
                <input
                  id="agreeTerms"
                  type="checkbox"
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  className="w-4 h-4 mt-0.5 rounded border-border accent-primary"
                />
                <span className="text-sm text-foreground">
                  I agree to the{" "}
                  <button type="button" className="text-primary hover:underline">
                    Terms of Service
                  </button>{" "}
                  and{" "}
                  <button type="button" className="text-primary hover:underline">
                    Privacy Policy
                  </button>
                </span>
              </label>
              {errors.terms && (
                <p className="text-xs text-destructive mt-1">{errors.terms}</p>
              )}
            </div>

            {errors.submit && (
              <div className="rounded-xl bg-red-50 border border-red-100 px-4 py-3 text-sm text-red-700">
                {errors.submit}
              </div>
            )}

            <button
              type="submit"
              disabled={registerMutation.isPending}
              className="w-full bg-primary text-primary-foreground font-semibold py-3.5 rounded-xl hover:opacity-90 active:scale-95 transition-all shadow-blue flex items-center justify-center gap-2"
            >
              {registerMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating account...
                </>
              ) : (
                <>
                  <UserPlus className="h-4 w-4" />
                  Create Account
                </>
              )}
            </button>
          </form>

          <p className="text-center text-sm text-muted-foreground mt-6">
            Already have an account?{" "}
            <button
              type="button"
              onClick={onNavigateLogin}
              className="text-primary font-semibold hover:underline"
            >
              Sign in
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

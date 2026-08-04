"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Mail, Lock, ArrowRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const supabase = createClient();
    const { error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError) {
      setError(authError.message);
      setIsSubmitting(false);
      return;
    }

    router.push("/map");
  };

  return (
    <div className="flex flex-col justify-between min-h-full">
      <div className="space-y-7">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="font-serif text-3xl font-bold tracking-tight">
            Welcome back
          </h1>
          <p className="text-sm text-muted-foreground">
            Sign in to report and track civic issues in{" "}
            <span className="font-semibold text-foreground">
              Dumaguete City.
            </span>
          </p>
        </div>

        {/* Error Banner */}
        {error && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-400">
            {error}
          </div>
        )}

        {/* Form */}
        <form className="space-y-5" onSubmit={handleSubmit}>
          {/* Email */}
          <div className="space-y-2">
            <Label
              htmlFor="login-email"
              className="text-[11px] font-bold tracking-widest uppercase text-muted-foreground"
            >
              Email address
            </Label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/60" />
              <Input
                id="login-email"
                type="email"
                placeholder="citizen@dumaguete.gov.ph"
                className="h-11 pl-10"
                data-test="login-email-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={isSubmitting}
              />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label
                htmlFor="login-password"
                className="text-[11px] font-bold tracking-widest uppercase text-muted-foreground"
              >
                Password
              </Label>
              <Link
                href="#"
                className="text-xs font-medium text-emerald-700 hover:text-emerald-800 hover:underline dark:text-emerald-400"
                data-test="forgot-password-link"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/60" />
              <Input
                id="login-password"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                className="h-11 pl-10 pr-10"
                data-test="login-password-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={isSubmitting}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                aria-label={showPassword ? "Hide password" : "Show password"}
                data-test="login-toggle-password"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {/* Submit */}
          <Button
            type="submit"
            size="lg"
            className="w-full gap-2 bg-[#0a4a2e] text-white uppercase tracking-wider text-sm font-semibold hover:bg-[#083d26] dark:bg-emerald-600 dark:hover:bg-emerald-700"
            data-test="login-submit-btn"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Signing in...
              </>
            ) : (
              <>
                Sign in
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </Button>
        </form>

        {/* Divider */}
        <div className="relative flex items-center justify-center">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t" />
          </div>
          <span className="relative bg-background px-3 text-xs text-muted-foreground uppercase tracking-wider">
            or
          </span>
        </div>

        {/* Switch to signup */}
        <p className="text-center text-sm text-muted-foreground">
          New to Campanario?{" "}
          <Link
            href="/signup"
            className="font-semibold text-foreground underline underline-offset-2 hover:text-emerald-700"
            data-test="login-to-signup-link"
          >
            Sign up
          </Link>
        </p>
      </div>

      {/* Footer links */}
      <div className="flex items-center justify-center gap-4 pt-8 text-[11px] font-medium tracking-widest uppercase text-muted-foreground">
        <Link href="#" className="hover:text-foreground transition-colors">
          Legal
        </Link>
        <span className="text-muted-foreground/30">·</span>
        <Link href="#" className="hover:text-foreground transition-colors">
          Privacy Policy
        </Link>
        <span className="text-muted-foreground/30">·</span>
        <Link href="#" className="hover:text-foreground transition-colors">
          Help
        </Link>
      </div>
    </div>
  );
}

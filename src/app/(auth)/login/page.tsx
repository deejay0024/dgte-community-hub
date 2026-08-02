"use client";

import { useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, Mail, Lock, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);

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

        {/* Form */}
        <form className="space-y-5" onSubmit={(e) => e.preventDefault()}>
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
          >
            Sign in
            <ArrowRight className="h-4 w-4" />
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

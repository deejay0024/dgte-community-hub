"use client";

import { useState } from "react";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function SignupPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  return (
    <div className="flex flex-col justify-between min-h-full">
      <div className="space-y-7">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="font-serif text-3xl font-bold tracking-tight">
            Create an account
          </h1>
          <p className="text-sm text-muted-foreground">
            Join the community and start reporting.
          </p>
        </div>

        {/* Form */}
        <form className="space-y-5" onSubmit={(e) => e.preventDefault()}>
          {/* Full Name */}
          <div className="space-y-2">
            <Label
              htmlFor="signup-name"
              className="text-[11px] font-bold tracking-widest uppercase text-muted-foreground"
            >
              Full name
            </Label>
            <Input
              id="signup-name"
              type="text"
              placeholder="Juan Dela Cruz"
              className="h-11"
              data-test="signup-name-input"
            />
          </div>

          {/* Email */}
          <div className="space-y-2">
            <Label
              htmlFor="signup-email"
              className="text-[11px] font-bold tracking-widest uppercase text-muted-foreground"
            >
              Email address
            </Label>
            <Input
              id="signup-email"
              type="email"
              placeholder="name@example.com"
              className="h-11"
              data-test="signup-email-input"
            />
          </div>

          {/* Password */}
          <div className="space-y-2">
            <Label
              htmlFor="signup-password"
              className="text-[11px] font-bold tracking-widest uppercase text-muted-foreground"
            >
              Password
            </Label>
            <div className="relative">
              <Input
                id="signup-password"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                className="h-11 pr-10"
                data-test="signup-password-input"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                aria-label={showPassword ? "Hide password" : "Show password"}
                data-test="signup-toggle-password"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {/* Confirm Password */}
          <div className="space-y-2">
            <Label
              htmlFor="signup-confirm"
              className="text-[11px] font-bold tracking-widest uppercase text-muted-foreground"
            >
              Confirm password
            </Label>
            <div className="relative">
              <Input
                id="signup-confirm"
                type={showConfirm ? "text" : "password"}
                placeholder="••••••••"
                className="h-11 pr-10"
                data-test="signup-confirm-input"
              />
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                aria-label={
                  showConfirm ? "Hide password" : "Show password"
                }
                data-test="signup-toggle-confirm"
              >
                {showConfirm ? (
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
            className="w-full bg-[#0a4a2e] text-white uppercase tracking-wider text-sm font-semibold hover:bg-[#083d26] dark:bg-emerald-600 dark:hover:bg-emerald-700"
            data-test="signup-submit-btn"
          >
            Sign up
          </Button>
        </form>

        {/* Switch to login */}
        <p className="text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-foreground underline underline-offset-2 hover:text-emerald-700"
            data-test="signup-to-login-link"
          >
            Sign in
          </Link>
        </p>
      </div>

      {/* Footer links */}
      <div className="flex items-center justify-center gap-6 pt-8 text-[11px] font-medium tracking-widest uppercase text-muted-foreground">
        <Link href="#" className="hover:text-foreground transition-colors">
          Legal
        </Link>
        <Link href="#" className="hover:text-foreground transition-colors">
          Privacy Policy
        </Link>
        <Link href="#" className="hover:text-foreground transition-colors">
          Help
        </Link>
      </div>
    </div>
  );
}

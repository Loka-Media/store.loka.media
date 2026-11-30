"use client";

import { useState, useRef, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import {
  ArrowRight,
  CheckCircle2,
  XCircle,
  Loader2,
  Sparkles,
  ShoppingBag,
  ShieldCheck,
  Zap,
} from "lucide-react";

export default function Home() {
  const { isAuthenticated, user } = useAuth();
  const router = useRouter();

  const [storeName, setStoreName] = useState("");
  const [checking, setChecking] = useState(false);
  const [availability, setAvailability] = useState<{
    checked: boolean;
    available: boolean;
    message?: string;
    error?: string;
    suggestions?: string[];
  }>({
    checked: false,
    available: false,
    suggestions: [],
  });

  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Check store availability via DB endpoint
  const checkAvailability = useCallback(async (name: string) => {
    const clean = name.trim().toLowerCase();
    if (!clean || clean.length < 3) {
      setChecking(false);
      setAvailability({
        checked: false,
        available: false,
        error: clean.length > 0 ? "Store name must be at least 3 characters" : undefined,
        suggestions: [],
      });
      return;
    }

    // Format check (only alphanumeric and underscores/hyphens)
    if (!/^[a-zA-Z0-9_-]+$/.test(clean)) {
      setChecking(false);
      setAvailability({
        checked: true,
        available: false,
        error: "Only letters, numbers, hyphens, and underscores are allowed",
        suggestions: [],
      });
      return;
    }

    setChecking(true);
    try {
      const res = await fetch(`/api/creators/check-store-name?name=${encodeURIComponent(clean)}`);
      const data = await res.json();
      if (res.ok && data.available) {
        setAvailability({
          checked: true,
          available: true,
          message: data.message || `lokacustoms.shop/${clean} is available!`,
          suggestions: [],
        });
      } else {
        setAvailability({
          checked: true,
          available: false,
          error: data.error || `"${clean}" is already taken. Please try another name.`,
          suggestions: data.suggestions || [],
        });
      }
    } catch {
      setAvailability({
        checked: true,
        available: false,
        error: "Unable to check availability. Please try again.",
        suggestions: [],
      });
    } finally {
      setChecking(false);
    }
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Convert to lowercase and sanitize spaces/invalid characters on the fly
    const rawVal = e.target.value.toLowerCase().replace(/\s+/g, "_");
    setStoreName(rawVal);

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    if (!rawVal.trim()) {
      setChecking(false);
      setAvailability({ checked: false, available: false, suggestions: [] });
      return;
    }

    setChecking(true);
    debounceTimerRef.current = setTimeout(() => {
      checkAvailability(rawVal);
    }, 350);
  };

  const selectSuggestion = (sug: string) => {
    setStoreName(sug);
    setChecking(false);
    setAvailability({
      checked: true,
      available: true,
      message: `lokacustoms.shop/${sug} is available! 🎉`,
      suggestions: [],
    });
  };

  const handleClaimStore = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const clean = storeName.trim().toLowerCase();
    if (!clean || !availability.available || checking) return;

    router.push(`/auth/signup/creator?storeName=${encodeURIComponent(clean)}`);
  };

  return (
    <main className="min-h-[calc(100vh-4rem)] flex flex-col justify-between items-center px-4 py-6 sm:py-10 bg-black text-white relative overflow-hidden selection:bg-orange-500/30 selection:text-white">
      {/* Background Decorative Gradients */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute -top-32 right-10 w-[300px] h-[300px] bg-orange-600/10 rounded-full blur-[100px] pointer-events-none" />

      {/* Top Section - Loka Logo with Slogan (with top padding for clean navbar clearance) */}
      <div className="relative z-10 flex flex-col items-center pt-6 sm:pt-8 md:pt-10">
        <Link
          href="/"
          className="transition-transform hover:scale-105 duration-200 inline-block focus:outline-none"
        >
          <Image
            src="/footer-logo.png"
            alt="Loka - Monetization Made Easy"
            width={240}
            height={128}
            className="w-[190px] sm:w-[230px] md:w-[260px] h-auto object-contain drop-shadow-md"
            priority
          />
        </Link>
      </div>

      {/* Center Section - Main Value Proposition & Store Claim Input */}
      <div className="relative z-10 w-full max-w-4xl mx-auto flex flex-col items-center text-center my-auto py-4 sm:py-6">
        {/* Main Heading */}
        <h1
          className="font-extrabold tracking-tight mb-4 sm:mb-6 max-w-3xl leading-[1.12]"
          style={{
            fontSize: "clamp(2rem, 5.2vw, 4.2rem)",
            fontFamily: "Clash Display, system-ui, sans-serif",
            background: "linear-gradient(273deg, var(--primary) 0%, #FFFFFF 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
          }}
        >
          Claim your store & start building your brand
        </h1>

        {/* Subheading */}
        <p className="text-white/75 text-sm sm:text-base md:text-lg max-w-2xl mx-auto mb-8 sm:mb-10 leading-relaxed font-normal">
          Launch your custom merchandise storefront in minutes. Zero upfront costs, high-quality printing, and automated global fulfillment.
        </p>

        {/* Store Name Claim Box */}
        <div className="w-full max-w-2xl">
          <form
            onSubmit={handleClaimStore}
            className={`relative flex flex-col sm:flex-row items-stretch bg-[#111111] p-1.5 sm:p-2 rounded-2xl border transition-all duration-300 shadow-2xl ${
              availability.checked && availability.available
                ? "border-emerald-500/80 shadow-emerald-500/10 ring-2 ring-emerald-500/30"
                : availability.checked && !availability.available
                ? "border-red-500/70 shadow-red-500/10 ring-2 ring-red-500/30"
                : storeName.trim().length > 0
                ? "border-orange-500/60 ring-2 ring-orange-500/20"
                : "border-white/20 hover:border-white/35 focus-within:border-orange-500 focus-within:ring-2 focus-within:ring-orange-500/20"
            }`}
          >
            {/* Domain Prefix Container */}
            <div className="flex items-center px-4 py-3 sm:py-0 bg-white/5 sm:bg-transparent rounded-xl sm:rounded-none border-b sm:border-b-0 sm:border-r border-white/10 select-none">
              <span className="text-xs sm:text-sm md:text-base font-semibold text-white/55 tracking-wide">
                lokacustoms.shop/
              </span>
            </div>

            {/* Input Field */}
            <div className="flex-1 flex items-center relative px-3 py-2 sm:py-1">
              <input
                type="text"
                value={storeName}
                onChange={handleInputChange}
                placeholder="yourstorename"
                maxLength={30}
                spellCheck={false}
                autoCapitalize="none"
                autoCorrect="off"
                className="w-full bg-transparent text-white placeholder-white/30 text-base sm:text-lg font-semibold focus:outline-none py-2 tracking-wide"
              />

              {/* Real-time Status Icon inside input */}
              <div className="flex items-center pr-2">
                {checking && (
                  <Loader2 className="w-5 h-5 text-orange-400 animate-spin" />
                )}
                {!checking && availability.checked && availability.available && (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                )}
                {!checking && availability.checked && !availability.available && (
                  <XCircle className="w-5 h-5 text-red-400" />
                )}
              </div>
            </div>

            {/* Claim Store CTA Button */}
            <button
              type="submit"
              disabled={!availability.available || checking || !storeName.trim()}
              className={`w-full sm:w-auto px-6 sm:px-8 py-3.5 sm:py-4 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all duration-200 cursor-pointer ${
                availability.available && !checking
                  ? "bg-primary hover:bg-primary-hover text-black shadow-lg shadow-orange-500/20 hover:scale-[1.02] active:scale-[0.98]"
                  : "bg-white/10 text-white/40 cursor-not-allowed"
              }`}
            >
              <span>Claim Store</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Availability Feedback Message */}
          <div className="min-h-[28px] mt-2.5 px-3 flex flex-col items-center justify-center text-xs sm:text-sm font-medium transition-all duration-200">
            {checking && (
              <span className="text-orange-400/90 flex items-center gap-1.5 animate-pulse">
                Checking availability in database...
              </span>
            )}
            {!checking && availability.checked && availability.available && (
              <span className="text-emerald-400 flex items-center gap-1.5 font-semibold">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                {availability.message || `lokacustoms.shop/${storeName} is available! 🎉`}
              </span>
            )}
            {!checking && availability.checked && !availability.available && (
              <span className="text-red-400 flex items-center gap-1.5 font-semibold">
                <XCircle className="w-4 h-4 flex-shrink-0" />
                {availability.error}
              </span>
            )}
            {!checking && !availability.checked && !storeName.trim() && (
              <span className="text-white/45 text-[11px] sm:text-xs">
                Type your desired store name (e.g. perrymangat) to check availability
              </span>
            )}

            {/* Smart Available Name Suggestions */}
            {!checking &&
              availability.checked &&
              !availability.available &&
              availability.suggestions &&
              availability.suggestions.length > 0 && (
                <div className="mt-3.5 w-full flex flex-col items-center">
                  <div className="flex items-center gap-1.5 text-xs text-white/70 mb-2 font-medium">
                    <Sparkles className="w-3.5 h-3.5 text-orange-400" />
                    <span>Available suggestions you can claim:</span>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    {availability.suggestions.map((sug) => (
                      <button
                        key={sug}
                        type="button"
                        onClick={() => selectSuggestion(sug)}
                        className="group inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/5 hover:bg-orange-500/15 border border-white/15 hover:border-orange-500/50 rounded-xl text-xs font-semibold text-white/90 hover:text-orange-300 transition-all cursor-pointer shadow-sm hover:scale-[1.02] active:scale-95"
                      >
                        <span className="text-orange-400 font-bold group-hover:scale-110 transition-transform">
                          +
                        </span>
                        <span>{sug}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
          </div>
        </div>

        {/* Existing Creator shortcut or login link */}
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3 text-xs sm:text-sm text-white/60">
          {isAuthenticated && user?.role === "creator" ? (
            <Link
              href="/dashboard/creator"
              className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/15 border border-white/20 rounded-xl text-white font-semibold transition-all hover:border-orange-500/50"
            >
              <Sparkles className="w-4 h-4 text-orange-400" />
              <span>Go to your Creator Hub</span>
              <ArrowRight className="w-3.5 h-3.5 text-orange-400" />
            </Link>
          ) : (
            <p>
              Already have an account?{" "}
              <Link
                href="/auth/login"
                className="text-orange-400 font-bold hover:underline transition-all"
              >
                Log In
              </Link>
            </p>
          )}
        </div>
      </div>

      {/* Bottom Section - Feature Chips & Minimal Copyright */}
      <div className="relative z-10 w-full max-w-4xl mx-auto flex flex-col items-center gap-4 pt-4 pb-2 border-t border-white/10 text-center">
        {/* Value Chips */}
        <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-8 text-xs sm:text-sm text-white/65">
          <div className="flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-orange-400" />
            <span>Instant Store Creation</span>
          </div>
          <div className="flex items-center gap-1.5">
            <ShoppingBag className="w-4 h-4 text-emerald-400" />
            <span>40,000+ Premium Merch Items</span>
          </div>
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-blue-400" />
            <span>Automated Global Fulfillment</span>
          </div>
        </div>

        {/* Legal / Copyright */}
        <p className="text-[11px] sm:text-xs text-white/40">
          © 2026 Loka Customs. All rights reserved.
        </p>
      </div>
    </main>
  );
}

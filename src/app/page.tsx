"use client";

import { useState, useRef, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { LokaIsForEveryoneSection } from "@/components/home/LokaIsForEveryoneSection";
import {
  CheckCircle2,
  XCircle,
  Loader2,
  Sparkles,
} from "lucide-react";

export default function Home() {
  const { isAuthenticated, user } = useAuth();
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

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

  const scrollToClaimInput = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(() => {
      inputRef.current?.focus();
    }, 400);
  };

  return (
    <main className="-mt-16 min-h-screen bg-black text-white relative overflow-x-hidden selection:bg-amber-500/30 selection:text-white">
      {/* Background Subtle Glow */}
      <div className="absolute top-24 left-1/2 -translate-x-1/2 w-[650px] h-[350px] bg-amber-500/5 rounded-full blur-[130px] pointer-events-none" />

      {/* Minimal Top Bar: Centered Logo + Top-Right Sign in */}
      <header className="relative z-20 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-2 flex items-center justify-between">
        <div className="w-20" />
        <a
          href="https://www.loka.media"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block transition-transform hover:scale-105"
        >
          <Image
            src="/footer-logo.png"
            alt="Loka"
            width={160}
            height={86}
            className="w-[120px] sm:w-[145px] h-auto object-contain"
            priority
          />
        </a>
        <div className="w-20 flex justify-end">
          {isAuthenticated && user?.role === "creator" ? (
            <Link
              href="/dashboard/creator"
              className="text-xs sm:text-sm font-semibold text-amber-400 hover:text-amber-300 transition-colors whitespace-nowrap"
            >
              Creator Hub
            </Link>
          ) : (
            <Link
              href="/auth/login"
              className="text-xs sm:text-sm font-medium text-white/60 hover:text-white transition-colors whitespace-nowrap"
            >
              Sign in
            </Link>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 w-full max-w-4xl mx-auto px-4 pt-6 sm:pt-10 pb-12 text-center flex flex-col items-center">
        {/* 3-Line Gold Gradient Heading */}
        <h1
          className="font-extrabold tracking-tight mb-4 sm:mb-5 leading-[1.08]"
          style={{
            fontSize: "clamp(1.85rem, 5.2vw, 4.2rem)",
            fontFamily: "Clash Display, system-ui, sans-serif",
            background: "linear-gradient(90deg, #FFFFFF 0%, #F5D076 60%, #D4A13E 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
          }}
        >
          <span className="block whitespace-nowrap">Claim Your Shop</span>
          <span className="block whitespace-nowrap">Launch Your Brands</span>
          <span className="block whitespace-nowrap">Monetize. Everywhere.</span>
        </h1>

        {/* Subtitle */}
        <p className="text-white/70 text-sm sm:text-base max-w-xl mx-auto mb-7 sm:mb-8 leading-relaxed">
          Create your own custom products and sell them to your followers and fans on every platform.
        </p>

        {/* Domain Label */}
        <div className="text-[11px] sm:text-xs font-semibold tracking-[0.25em] text-white/50 uppercase mb-2.5">
          LOKACUSTOMS.SHOP
        </div>

        {/* Pill-Shaped Store Claim Bar */}
        <div className="w-full max-w-xl mx-auto">
          <form
            onSubmit={handleClaimStore}
            className={`flex items-center bg-[#141414] p-1.5 rounded-full border transition-all duration-300 shadow-2xl ${
              availability.checked && availability.available
                ? "border-emerald-500/80 ring-2 ring-emerald-500/20"
                : availability.checked && !availability.available
                ? "border-red-500/70 ring-2 ring-red-500/20"
                : "border-white/15 focus-within:border-amber-400/70 focus-within:ring-2 focus-within:ring-amber-400/20"
            }`}
          >
            <div className="flex-1 flex items-center pl-4 sm:pl-5 pr-2">
              <input
                ref={inputRef}
                type="text"
                value={storeName}
                onChange={handleInputChange}
                placeholder="What's Your Shop Name?"
                maxLength={30}
                spellCheck={false}
                autoCapitalize="none"
                autoCorrect="off"
                className="w-full bg-transparent text-white placeholder-white/40 text-sm sm:text-base font-medium focus:outline-none py-2"
              />
              <div className="flex items-center pl-2">
                {checking && <Loader2 className="w-4 h-4 text-amber-400 animate-spin" />}
                {!checking && availability.checked && availability.available && (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                )}
                {!checking && availability.checked && !availability.available && (
                  <XCircle className="w-4 h-4 text-red-400" />
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={!availability.available || checking || !storeName.trim()}
              className={`px-5 sm:px-7 py-2.5 sm:py-3 rounded-full font-bold text-xs sm:text-sm transition-all duration-200 whitespace-nowrap cursor-pointer ${
                availability.available && !checking
                  ? "bg-primary hover:bg-primary-hover text-black shadow-lg shadow-amber-500/20 hover:scale-[1.02] active:scale-[0.98]"
                  : "bg-primary/80 text-black/80 hover:bg-primary disabled:opacity-60 disabled:cursor-not-allowed"
              }`}
            >
              Open My Shop
            </button>
          </form>

          {/* Availability Feedback & Smart Suggestions */}
          <div className="min-h-[24px] mt-2.5 px-2 flex flex-col items-center justify-center text-xs font-medium">
            {checking && (
              <span className="text-amber-400/90 animate-pulse">
                Checking availability...
              </span>
            )}
            {!checking && availability.checked && availability.available && (
              <span className="text-emerald-400 flex items-center gap-1.5 font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" />
                {availability.message || `lokacustoms.shop/${storeName} is available!`}
              </span>
            )}
            {!checking && availability.checked && !availability.available && (
              <span className="text-red-400 flex items-center gap-1.5 font-semibold">
                <XCircle className="w-3.5 h-3.5 flex-shrink-0" />
                {availability.error}
              </span>
            )}

            {!checking &&
              availability.checked &&
              !availability.available &&
              availability.suggestions &&
              availability.suggestions.length > 0 && (
                <div className="mt-3 w-full flex flex-col items-center">
                  <div className="flex items-center gap-1.5 text-[11px] text-white/65 mb-2">
                    <Sparkles className="w-3 h-3 text-amber-400" />
                    <span>Available suggestions you can claim:</span>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    {availability.suggestions.map((sug) => (
                      <button
                        key={sug}
                        type="button"
                        onClick={() => selectSuggestion(sug)}
                        className="inline-flex items-center gap-1 px-3 py-1 bg-white/5 hover:bg-amber-500/15 border border-white/15 hover:border-amber-400/50 rounded-full text-xs font-semibold text-white/90 hover:text-amber-300 transition-all cursor-pointer"
                      >
                        <span className="text-amber-400 font-bold">+</span>
                        <span>{sug}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
          </div>
        </div>

        {/* Value Props Strip */}
        <div className="mt-5 grid grid-cols-2 sm:flex sm:flex-nowrap items-center justify-center gap-x-4 gap-y-1.5 text-[11px] sm:text-xs md:text-sm font-semibold text-white/90">
          <span className="whitespace-nowrap">Zero Upfront Cost</span>
          <span className="hidden sm:inline text-white/30">|</span>
          <span className="whitespace-nowrap">No Minimums</span>
          <span className="hidden sm:inline text-white/30">|</span>
          <span className="whitespace-nowrap">Huge Catalog</span>
          <span className="hidden sm:inline text-white/30">|</span>
          <span className="whitespace-nowrap">Global Shipping</span>
        </div>

        {/* Social Platforms Row */}
        <div className="mt-7 flex flex-col items-center">
          <p className="text-xs text-white/50 mb-3">Sell where your audience already is.</p>
          <div className="flex items-center justify-center gap-3.5 sm:gap-5">
            {/* Instagram */}
            <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600 flex items-center justify-center shadow-sm">
              <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
              </svg>
            </div>
            {/* Facebook */}
            <div className="w-7 h-7 rounded-full bg-[#1877F2] flex items-center justify-center shadow-sm">
              <svg className="w-4 h-4 text-white fill-current" viewBox="0 0 24 24">
                <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
              </svg>
            </div>
            {/* TikTok */}
            <div className="w-7 h-7 rounded-lg bg-black border border-white/20 flex items-center justify-center shadow-sm">
              <svg className="w-4 h-4 text-white fill-current" viewBox="0 0 24 24">
                <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.87a8.16 8.16 0 0 0 4.76 1.52v-3.4a4.85 4.85 0 0 1-1-.3z" />
              </svg>
            </div>
            {/* YouTube */}
            <div className="w-7 h-7 rounded-lg bg-[#FF0000] flex items-center justify-center shadow-sm">
              <svg className="w-4 h-4 text-white fill-current" viewBox="0 0 24 24">
                <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
              </svg>
            </div>
            {/* Twitch */}
            <div className="w-7 h-7 rounded-lg bg-[#9146FF] flex items-center justify-center shadow-sm">
              <svg className="w-4 h-4 text-white fill-current" viewBox="0 0 24 24">
                <path d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714Z" />
              </svg>
            </div>
            {/* Spotify */}
            <div className="w-7 h-7 rounded-full bg-[#1DB954] flex items-center justify-center shadow-sm">
              <svg className="w-4 h-4 text-black fill-current" viewBox="0 0 24 24">
                <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" />
              </svg>
            </div>
            {/* Snapchat */}
            <div className="w-7 h-7 rounded-lg bg-[#FFFC00] flex items-center justify-center shadow-sm">
              <svg className="w-4 h-4 text-black fill-current" viewBox="0 0 24 24">
                <path d="M12.206.793c.99 0 4.347.276 5.93 3.821.529 1.193.403 3.219.299 4.847l-.003.06c-.012.18-.022.345-.03.51.075.045.203.09.401.09.3-.016.659-.12 1.033-.301.165-.088.344-.104.464-.104.182 0 .359.029.509.09.45.149.734.479.734.838.015.449-.39.839-1.213 1.168-.089.029-.209.075-.344.119-.45.135-1.139.36-1.333.81-.09.224-.061.524.12.868l.015.015c.06.136 1.526 3.475 4.791 4.014.255.044.435.27.42.509 0 .075-.015.149-.045.225-.24.569-1.273.988-3.146 1.271-.059.091-.12.375-.164.57-.029.179-.074.36-.134.553-.076.271-.27.405-.555.405h-.03c-.135 0-.313-.031-.538-.074-.36-.075-.765-.135-1.273-.135-.3 0-.599.015-.913.074-.6.104-1.123.464-1.723.884-.853.599-1.826 1.288-3.294 1.288-.06 0-.119-.015-.18-.015h-.149c-1.468 0-2.427-.675-3.279-1.288-.599-.42-1.107-.779-1.707-.884-.314-.045-.629-.074-.928-.074-.54 0-.958.089-1.272.149-.211.043-.391.074-.54.074-.374 0-.523-.224-.583-.42-.061-.192-.09-.389-.135-.567-.046-.181-.105-.494-.166-.57-1.918-.222-2.95-.642-3.189-1.226-.031-.063-.052-.15-.055-.225-.015-.243.165-.465.42-.509 3.264-.54 4.73-3.879 4.791-4.02l.016-.029c.18-.345.224-.645.119-.869-.195-.434-.884-.658-1.332-.809-.121-.029-.24-.074-.346-.119-1.107-.435-1.257-.93-1.197-1.273.09-.479.674-.793 1.168-.793.146 0 .27.029.383.074.42.194.789.3 1.104.3.234 0 .384-.06.465-.105l-.046-.569c-.098-1.626-.225-3.651.307-4.837C7.392 1.077 10.739.807 11.727.807l.419-.015h.06z" />
              </svg>
            </div>
          </div>
        </div>

        {/* HOW IT WORKS */}
        <div className="mt-10 w-full max-w-3xl mx-auto">
          <div className="text-[11px] font-bold tracking-[0.25em] text-white/45 uppercase mb-5">
            HOW IT WORKS
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="flex flex-col items-center text-center">
              <div className="w-8 h-8 rounded-full bg-[#E5B84B] text-black font-extrabold text-sm flex items-center justify-center mb-2.5 shadow-md">
                1
              </div>
              <h3 className="text-sm font-bold text-white mb-1">Open Your Shop</h3>
              <p className="text-xs text-white/55">Pick a name your fans will love</p>
            </div>

            <div className="flex flex-col items-center text-center">
              <div className="w-8 h-8 rounded-full bg-[#E5B84B] text-black font-extrabold text-sm flex items-center justify-center mb-2.5 shadow-md">
                2
              </div>
              <h3 className="text-sm font-bold text-white mb-1">Customize Any Product</h3>
              <p className="text-xs text-white/55">Your designs on hundreds of items</p>
            </div>

            <div className="flex flex-col items-center text-center">
              <div className="w-8 h-8 rounded-full bg-[#E5B84B] text-black font-extrabold text-sm flex items-center justify-center mb-2.5 shadow-md">
                3
              </div>
              <h3 className="text-sm font-bold text-white mb-1">Share and Earn</h3>
              <p className="text-xs text-white/55">Post anywhere, earn on every sale</p>
            </div>
          </div>
        </div>
      </section>

      {/* Loka is For Everyone Section */}
      <div className="relative z-10">
        <LokaIsForEveryoneSection />
      </div>

      {/* Bottom Launch My Shop CTA & Minimal Footer */}
      <footer className="relative z-10 w-full max-w-4xl mx-auto px-4 pt-6 pb-10 text-center flex flex-col items-center">
        <button
          type="button"
          onClick={scrollToClaimInput}
          className="px-8 py-3.5 rounded-full bg-primary hover:bg-primary-hover text-black font-extrabold text-sm shadow-lg shadow-amber-500/20 hover:scale-[1.03] active:scale-[0.98] transition-all cursor-pointer mb-4"
        >
          Launch My Shop
        </button>

        <p className="text-xs text-white/45 mb-1.5">
          A <span className="text-primary font-semibold">loka.media</span> Company
        </p>
        <div className="flex items-center justify-center gap-2 text-[11px] text-white/35">
          <Link href="/privacy" className="hover:text-white/70 transition-colors">
            Privacy
          </Link>
          <span>·</span>
          <Link href="/terms" className="hover:text-white/70 transition-colors">
            Terms
          </Link>
        </div>
      </footer>
    </main>
  );
}

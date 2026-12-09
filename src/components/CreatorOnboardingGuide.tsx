'use client';

import { useState, useEffect } from 'react';
import { Sparkles, Palette, Save, CheckCircle2, X, ArrowRight, ArrowLeft, Clock } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

const ONBOARDING_STORAGE_KEY = 'loka_creator_onboarding_done';
let activeGuideInstance = false;

const STEPS = [
  {
    title: '1. Pick a Product to Design',
    description:
      'Browse 40,000+ premium blank products in the Design Catalog. Click any t-shirt, hoodie, mug, or accessory to open it in the Design Studio.',
    icon: Sparkles,
    tip: 'Tip: Use category filters or search to find the exact product you want.',
  },
  {
    title: '2. Customize Your Design',
    description:
      'Upload your artwork, position it on the product canvas, pick colors & sizes, and set your selling price and profit margin.',
    icon: Palette,
    tip: 'Tip: High-resolution PNGs with transparent backgrounds look best!',
  },
  {
    title: '3. Save as Draft & Publish',
    description:
      'Save your customized products as Drafts anytime. While your Creator application is under review, all products are saved as Drafts. Once approved, you can publish them with one click!',
    icon: Save,
    tip: 'Tip: You can manage and publish your saved drafts from My Products.',
  },
];

export default function CreatorOnboardingGuide() {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (activeGuideInstance) return;
    const done = localStorage.getItem(ONBOARDING_STORAGE_KEY);
    if (!done) {
      activeGuideInstance = true;
      const timer = setTimeout(() => setIsOpen(true), 600);
      return () => {
        clearTimeout(timer);
        activeGuideInstance = false;
      };
    }
  }, []);

  const handleClose = () => {
    setIsOpen(false);
    if (typeof window !== 'undefined') {
      localStorage.setItem(ONBOARDING_STORAGE_KEY, 'true');
    }
  };

  const currentStep = STEPS[stepIndex];
  const Icon = currentStep.icon;
  const isPending = user?.creatorStatus === 'pending';

  return (
    <>
      {/* Subtle Pending Approval Banner at top of Creator Hub */}
      {isPending && (
        <div className="bg-amber-500/10 border-b border-amber-500/25 px-4 py-2 text-center text-xs sm:text-sm text-amber-300 flex items-center justify-center gap-2">
          <Clock className="w-4 h-4 text-amber-400 flex-shrink-0" />
          <span>
            <strong>Creator Application Under Review:</strong> You can design products and save them as{' '}
            <strong>Drafts</strong>. Publishing will be enabled once your application is approved.
          </span>
        </div>
      )}

      {/* Interactive Step-by-Step Onboarding Popup */}
      {isOpen && (
        <div className="fixed bottom-5 right-5 z-50 w-[92vw] max-w-sm bg-[#141414] border border-amber-500/40 rounded-2xl shadow-2xl shadow-black/80 p-5 text-white animate-in fade-in slide-in-from-bottom-4 duration-300">
          <div className="flex items-start justify-between gap-3 mb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] uppercase tracking-wider font-bold text-amber-400">
                  Creator Hub Guide ({stepIndex + 1}/{STEPS.length})
                </span>
                <h3 className="text-sm font-bold text-white leading-tight">{currentStep.title}</h3>
              </div>
            </div>
            <button
              type="button"
              onClick={handleClose}
              className="text-white/40 hover:text-white transition-colors p-1 cursor-pointer"
              aria-label="Close guide"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-xs text-white/75 leading-relaxed mb-3">{currentStep.description}</p>

          <div className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-[11px] text-amber-300/90 mb-4">
            {currentStep.tip}
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {STEPS.map((_, idx) => (
                <span
                  key={idx}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === stepIndex ? 'w-5 bg-amber-400' : 'w-1.5 bg-white/20'
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              {stepIndex > 0 && (
                <button
                  type="button"
                  onClick={() => setStepIndex((i) => i - 1)}
                  className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-white flex items-center gap-1 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back
                </button>
              )}
              {stepIndex < STEPS.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setStepIndex((i) => i + 1)}
                  className="px-3.5 py-1.5 rounded-lg bg-primary hover:bg-primary-hover text-black text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  Next
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleClose}
                  className="px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Got it!
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import Image from "next/image";
import { useAuth } from "@/contexts/AuthContext";
import GradientTitle from "@/components/ui/GradientTitle";
import { GradientText } from "@/components/ui/GradientText";
import { Button } from "@/components/ui/button";
import {
  Eye,
  EyeOff,
  User,
  Mail,
  Phone,
  Lock,
  Link as LinkIcon,
  AlertCircle,
  ShoppingBag,
  Sparkles,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import { creatorRegisterSchema, CreatorRegisterFormData } from "@/lib/validators/auth";

function CreatorSignupContent() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const { register: registerUser, user, loading: authLoading } = useAuth();

  const storeNameParam = searchParams.get("storeName") || searchParams.get("username") || "";

  // Redirect if user is already logged in
  useEffect(() => {
    if (!authLoading && user) {
      if (user.role === "creator") {
        router.replace("/dashboard/creator");
      } else {
        router.replace("/products");
      }
    }
  }, [user, authLoading, router]);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<CreatorRegisterFormData>({
    resolver: zodResolver(creatorRegisterSchema),
    mode: "onTouched",
    defaultValues: {
      username: storeNameParam ? storeNameParam.toLowerCase().replace(/\s+/g, "_") : "",
      creatorUrl: "@",
    },
  });

  const watchedUsername = watch("username") || storeNameParam;

  // Pre-fill username from URL query param
  useEffect(() => {
    if (storeNameParam) {
      const sanitized = storeNameParam.toLowerCase().replace(/\s+/g, "_");
      setValue("username", sanitized, { shouldValidate: true });
    }
  }, [storeNameParam, setValue]);

  const onSubmit = async (data: CreatorRegisterFormData) => {
    setLoading(true);
    try {
      // Temporarily store credentials in sessionStorage for seamless auto-login after OTP verification
      if (typeof window !== "undefined") {
        try {
          sessionStorage.setItem("pendingAuthEmail", data.email);
          sessionStorage.setItem("pendingAuthPass", data.password);
        } catch { }
      }

      const success = await registerUser(data);
      if (success) {
        router.push(`/auth/verify-email?email=${encodeURIComponent(data.email)}`);
      }
    } catch (error) {
      console.error("Registration error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-black text-white flex flex-col justify-center items-center px-4 pt-14 pb-8 sm:pt-16 sm:pb-10 relative overflow-hidden">
      {/* Subtle Background Glows */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[350px] bg-primary/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="relative z-10 w-full max-w-2xl mx-auto my-auto">
        {/* Header Branding */}
        <div className="text-center mb-6">
          <GradientTitle
            text="Launch Your Shop"
            size="md"
            className="!text-3xl sm:!text-4xl md:!text-5xl font-extrabold tracking-tight"
          />
          <p className="text-xs sm:text-sm text-white/60 mt-1 max-w-md mx-auto">
            Complete your profile, claim your shop, and start creating customs.
          </p>
        </div>

        {/* Reserved Store Name Banner */}
        {watchedUsername && (
          <div className="mb-5 flex items-center justify-between gap-3 px-4 py-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400 text-xs sm:text-sm">
            <div className="flex items-center gap-2 overflow-hidden">
              <Sparkles className="w-4 h-4 flex-shrink-0 text-emerald-400" />
              <span className="truncate">
                Shop Name:{" "}
                <strong className="text-emerald-300 font-bold">
                  @{watchedUsername}
                </strong>
              </span>
            </div>
            <span className="flex-shrink-0 text-[11px] uppercase tracking-wider font-extrabold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
              RESERVED
            </span>
          </div>
        )}

        {/* Main Form Container */}
        <div className="bg-[#121212]/90 backdrop-blur-md border border-white/15 rounded-2xl p-5 sm:p-8 shadow-2xl relative overflow-hidden">

          <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
            {/* Grid of Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              {/* Full Name Field */}
              <div>
                <label className="block text-xs font-semibold text-white/70 mb-1.5">
                  Full Name <span className="text-orange-400">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <User className="h-4 w-4 text-white/40" />
                  </div>
                  <input
                    {...register("name")}
                    type="text"
                    className="block w-full pl-9 pr-3 py-2.5 bg-white/5 border border-white/15 rounded-xl text-xs sm:text-sm text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all font-medium"
                    placeholder="Enter your full name"
                  />
                </div>
                {errors.name && (
                  <p className="mt-1 text-[11px] text-red-400">{errors.name.message}</p>
                )}
              </div>

              {/* Username / Shop Name Field */}
              <div>
                <label className="block text-xs font-semibold text-white/70 mb-1.5">
                  Shop Name <span className="text-orange-400">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <span className="text-xs text-white/40 font-bold">@</span>
                  </div>
                  <input
                    {...register("username")}
                    type="text"
                    className="block w-full pl-8 pr-3 py-2.5 bg-white/5 border border-white/15 rounded-xl text-xs sm:text-sm text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all font-medium"
                    placeholder="store_handle"
                  />
                </div>
                {errors.username && (
                  <p className="mt-1 text-[11px] text-red-400">{errors.username.message}</p>
                )}
              </div>

              {/* Email Address Field */}
              <div>
                <label className="block text-xs font-semibold text-white/70 mb-1.5">
                  Email Address <span className="text-orange-400">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-4 w-4 text-white/40" />
                  </div>
                  <input
                    {...register("email")}
                    type="email"
                    className="block w-full pl-9 pr-3 py-2.5 bg-white/5 border border-white/15 rounded-xl text-xs sm:text-sm text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all font-medium"
                    placeholder="name@example.com"
                  />
                </div>
                {errors.email && (
                  <p className="mt-1 text-[11px] text-red-400">{errors.email.message}</p>
                )}
              </div>

              {/* Phone Number Field */}
              <div>
                <label className="block text-xs font-semibold text-white/70 mb-1.5">
                  Phone Number <span className="text-orange-400">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Phone className="h-4 w-4 text-white/40" />
                  </div>
                  <input
                    {...register("phone")}
                    type="tel"
                    className="block w-full pl-9 pr-3 py-2.5 bg-white/5 border border-white/15 rounded-xl text-xs sm:text-sm text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all font-medium"
                    placeholder="+1 234 567 8900"
                  />
                </div>
                {errors.phone && (
                  <p className="mt-1 text-[11px] text-red-400">{errors.phone.message}</p>
                )}
              </div>

              {/* Social / Instagram Handle Field (Full Width) */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-white/70 mb-1.5">
                  Instagram Handle: @username <span className="text-orange-400">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <LinkIcon className="h-4 w-4 text-white/40" />
                  </div>
                  <input
                    {...register("creatorUrl", {
                      onChange: (e) => {
                        let val = e.target.value.replace(/\s+/g, "");
                        if (!val.startsWith("@")) {
                          val = "@" + val.replace(/^@+/, "");
                        }
                        e.target.value = val;
                      },
                    })}
                    type="text"
                    className="block w-full pl-9 pr-3 py-2.5 bg-white/5 border border-white/15 rounded-xl text-xs sm:text-sm text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all font-medium"
                    placeholder="@username"
                  />
                </div>
                {(() => {
                  const igVal = (watch("creatorUrl") || "").replace(/^@+/, "").trim();
                  if (!igVal) return null;
                  const isValidFormat = /^[a-zA-Z0-9._]{2,30}$/.test(igVal);
                  return isValidFormat ? (
                    <p className="mt-1 text-[11px] text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Valid Instagram handle: @{igVal}</span>
                    </p>
                  ) : (
                    <p className="mt-1 text-[11px] text-red-400 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      <span>Only letters, numbers, dots (.), and underscores (_) allowed</span>
                    </p>
                  );
                })()}
                {errors.creatorUrl && (
                  <p className="mt-1 text-[11px] text-red-400">{errors.creatorUrl.message}</p>
                )}
              </div>

              {/* Creator Category Dropdown (Full Width, Required, Single Select) */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-white/70 mb-1.5">
                  Creator Category <span className="text-orange-400">*</span>
                </label>
                <select
                  {...register("creatorCategory")}
                  defaultValue=""
                  className="block w-full px-3 py-2.5 bg-[#1a1a1a] border border-white/15 rounded-xl text-xs sm:text-sm text-white focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all font-medium cursor-pointer"
                >
                  <option value="" disabled className="text-white/40 bg-[#1a1a1a]">
                    Select your category
                  </option>
                  {[
                    "Creator",
                    "Influencer",
                    "Streamer",
                    "Comedian",
                    "Musician",
                    "Artist",
                    "Business",
                    "Educator",
                    "Podcaster",
                    "Agency",
                    "Athlete",
                    "Gamer",
                    "Brand",
                  ].map((cat) => (
                    <option key={cat} value={cat} className="bg-[#1a1a1a] text-white">
                      {cat}
                    </option>
                  ))}
                </select>
                {errors.creatorCategory && (
                  <p className="mt-1 text-[11px] text-red-400">{errors.creatorCategory.message}</p>
                )}
              </div>

              {/* Password Field */}
              <div>
                <label className="block text-xs font-semibold text-white/70 mb-1.5">
                  Password <span className="text-orange-400">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-4 w-4 text-white/40" />
                  </div>
                  <input
                    {...register("password")}
                    type={showPassword ? "text" : "password"}
                    className="block w-full pl-9 pr-10 py-2.5 bg-white/5 border border-white/15 rounded-xl text-xs sm:text-sm text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all font-medium"
                    placeholder="Create Password"
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-white/40 hover:text-white transition-colors"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-1 text-[11px] text-red-400">{errors.password.message}</p>
                )}
              </div>

              {/* Confirm Password Field */}
              <div>
                <label className="block text-xs font-semibold text-white/70 mb-1.5">
                  Confirm Password <span className="text-orange-400">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-4 w-4 text-white/40" />
                  </div>
                  <input
                    {...register("confirmPassword")}
                    type={showConfirmPassword ? "text" : "password"}
                    className="block w-full pl-9 pr-10 py-2.5 bg-white/5 border border-white/15 rounded-xl text-xs sm:text-sm text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all font-medium"
                    placeholder="Repeat Password"
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-white/40 hover:text-white transition-colors"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="mt-1 text-[11px] text-red-400">
                    {errors.confirmPassword.message}
                  </p>
                )}
              </div>
            </div>

            {/* Terms Notice */}
            <p className="text-[11px] text-white/50 text-center pt-2">
              By creating your account you agree to our{" "}
              <Link href="/terms" className="text-white hover:underline font-semibold">
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link href="/privacy" className="text-white hover:underline font-semibold">
                Privacy Policy
              </Link>
              .
            </p>

            {/* Submit Button */}
            <div className="pt-2">
              <Button
                type="submit"
                disabled={loading}
                variant="primary"
                className="w-full flex justify-center items-center gap-2 py-3.5 px-4 rounded-xl text-sm font-extrabold shadow-lg shadow-orange-500/20 disabled:opacity-50 cursor-pointer"
              >
                {loading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                    <span>Creating Your Account...</span>
                  </div>
                ) : (
                  <>
                    <span>Complete Signup</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </Button>
            </div>

            {/* Footer Sign in Link */}
            <div className="pt-4 border-t border-white/10 text-center">
              <p className="text-xs text-white/60">
                Already have an account?{" "}
                <Link
                  href="/auth/login"
                  className="text-orange-400 hover:text-orange-300 font-bold transition-colors"
                >
                  Sign in here
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

CreatorSignupContent.displayName = "CreatorSignupContent";

export default function CreatorSignupPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-black flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <CreatorSignupContent />
    </Suspense>
  );
}

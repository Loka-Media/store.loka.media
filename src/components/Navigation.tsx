"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { useGuestCart } from "@/contexts/GuestCartContext";
import { useWishlist } from "@/contexts/WishlistContext";
import {
  ShoppingBag,
  Menu,
  X,
  LogOut,
  Heart,
  MapPin,
  User,
  Share2,
  Copy,
  Check,
  ExternalLink,
  Camera,
  Edit3,
  Plus,
  Shield,
} from "lucide-react";
import Image from "next/image";
import toast from "react-hot-toast";
import { useCurrency, availableCurrencies } from "@/contexts/CurrencyContext";

const StartSellingButton = () => (
  <svg
    width="125"
    height="40"
    viewBox="0 0 125 40"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="w-full h-full"
  >
    <rect width="125" height="40" rx="20" fill="var(--primary)" />
    <path
      d="M21.296 25.16C18.096 25.16 16.464 23.752 16.464 21.496V21.4H18.192V21.656C18.192 22.936 18.944 23.576 21.296 23.576C23.344 23.576 24.064 23.128 24.064 22.12C24.064 21.192 23.52 20.84 22.16 20.584L19.536 20.152C17.728 19.832 16.448 19 16.448 17.24C16.448 15.688 17.728 14.12 21.056 14.12C24.192 14.12 25.616 15.688 25.616 17.784V17.88H23.904V17.672C23.904 16.36 23.12 15.704 20.896 15.704C18.944 15.704 18.176 16.184 18.176 17.144C18.176 18.072 18.72 18.376 19.984 18.648L22.592 19.096C24.736 19.48 25.792 20.456 25.792 22.024C25.792 23.656 24.464 25.16 21.296 25.16ZM32.2348 25H30.4108C28.6988 25 27.6428 24.248 27.6428 22.312V18.488H26.2988V17.048H27.6428V15.304H29.3548V17.048H32.2348V18.488H29.3548V22.216C29.3548 23.192 29.8028 23.448 30.7948 23.448H32.2348V25ZM35.6516 25.16C34.0036 25.16 32.9636 24.392 32.9636 23.08C32.9636 21.848 33.9556 21.208 35.5236 21.032L39.1396 20.648V20.184C39.1396 18.872 38.5636 18.408 37.0436 18.408C35.5716 18.408 34.8516 18.888 34.8516 20.056V20.12H33.1396V20.056C33.1396 18.248 34.6436 16.888 37.1716 16.888C39.6996 16.888 40.8356 18.264 40.8356 20.168V25H39.2516V23.016H39.1396C38.7236 24.36 37.4596 25.16 35.6516 25.16ZM34.6916 22.968C34.6916 23.608 35.1236 23.912 36.1156 23.912C37.9236 23.912 39.1396 23.24 39.1396 21.672L36.0196 22.024C35.1236 22.136 34.6916 22.344 34.6916 22.968ZM44.1061 25H42.3781V17.048H43.9621V19.192H44.0741C44.3141 17.912 45.1781 16.888 46.8101 16.888C48.6181 16.888 49.4021 18.184 49.4021 19.688V20.728H47.6901V20.024C47.6901 18.888 47.2101 18.36 46.0261 18.36C44.6661 18.36 44.1061 19.112 44.1061 20.536V25ZM55.7035 25H53.8795C52.1675 25 51.1115 24.248 51.1115 22.312V18.488H49.7675V17.048H51.1115V15.304H52.8235V17.048H55.7035V18.488H52.8235V22.216C52.8235 23.192 53.2715 23.448 54.2635 23.448H55.7035V25ZM64.0148 25.16C60.8148 25.16 59.1828 23.752 59.1828 21.496V21.4H60.9108V21.656C60.9108 22.936 61.6628 23.576 64.0148 23.576C66.0628 23.576 66.7828 23.128 66.7828 22.12C66.7828 21.192 66.2388 20.84 64.8788 20.584L62.2548 20.152C60.4468 19.832 59.1668 19 59.1668 17.24C59.1668 15.688 60.4468 14.12 63.7748 14.12C66.9108 14.12 68.3348 15.688 68.3348 17.784V17.88H66.6228V17.672C66.6228 16.36 65.8388 15.704 63.6148 15.704C61.6628 15.704 60.8948 16.184 60.8948 17.144C60.8948 18.072 61.4388 18.376 62.7028 18.648L65.3108 19.096C67.4548 19.48 68.5108 20.456 68.5108 22.024C68.5108 23.656 67.1828 25.16 64.0148 25.16ZM73.7375 25.16C71.1295 25.16 69.4175 23.688 69.4175 21.032C69.4175 18.552 71.1135 16.888 73.7055 16.888C76.1695 16.888 77.8495 18.248 77.8495 20.664C77.8495 20.952 77.8335 21.176 77.7855 21.416H71.0335C71.0975 22.952 71.8495 23.768 73.6895 23.768C75.3535 23.768 76.0415 23.224 76.0415 22.28V22.152H77.7695V22.296C77.7695 23.992 76.1055 25.16 73.7375 25.16ZM73.6735 18.248C71.9135 18.248 71.1455 19.032 71.0495 20.456H76.2175V20.424C76.2175 18.952 75.3695 18.248 73.6735 18.248ZM80.8718 25H79.1438V14.28H80.8718V25ZM84.1999 25H82.4719V14.28H84.1999V25ZM87.528 16.12H85.8V14.28H87.528V16.12ZM87.528 25H85.8V17.048H87.528V25ZM90.8561 25H89.1281V17.048H90.7121V19.512H90.8241C91.0641 18.168 92.1201 16.888 94.1361 16.888C96.3441 16.888 97.4321 18.376 97.4321 20.216V25H95.7041V20.68C95.7041 19.192 95.0321 18.44 93.3841 18.44C91.6401 18.44 90.8561 19.336 90.8561 21.064V25ZM102.428 24.28C100.06 24.28 98.6519 22.792 98.6519 20.584C98.6519 18.376 100.124 16.888 102.54 16.888C104.204 16.888 105.452 17.64 105.74 19.032H105.836V17.048H107.42V24.072C107.42 26.744 105.756 27.88 103.148 27.88C100.796 27.88 99.1639 26.776 99.1639 24.856H100.876C100.876 26.008 101.548 26.44 103.244 26.44C105.052 26.44 105.708 25.944 105.708 24.168V22.216H105.596C105.308 23.416 104.236 24.28 102.428 24.28ZM100.396 20.584C100.396 22.216 101.356 22.792 102.988 22.792C104.748 22.792 105.708 22.056 105.708 20.648V20.424C105.708 19.08 104.716 18.392 103.036 18.392C101.372 18.392 100.396 18.952 100.396 20.584Z"
      fill="black"
    />
  </svg>
);

export default function Navigation() {
  const { user, logout, isAuthenticated, refreshUser } = useAuth();
  const [checkingStatus, setCheckingStatus] = useState(false);

  const handleCheckStatus = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setCheckingStatus(true);
    try {
      await refreshUser();
    } finally {
      setCheckingStatus(false);
    }
  };
  const { cartCount } = useGuestCart();
  const { wishlistCount } = useWishlist();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pathname = usePathname();

  // Close mobile menu whenever navigation/route changes
  useEffect(() => {
    setIsMenuOpen(false);
  }, [pathname]);
  const { currency, setCurrency } = useCurrency();
  const [isCurrencyOpen, setIsCurrencyOpen] = useState(false);
  const [copiedStoreLink, setCopiedStoreLink] = useState(false);
  const [isProfileHovered, setIsProfileHovered] = useState(false);
  const hoverTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (isMenuOpen) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [isMenuOpen]);

  // Close mobile menu on resize to desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768 && isMenuOpen) {
        setIsMenuOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [isMenuOpen]);

  // Close mobile menu on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isMenuOpen) {
        setIsMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMenuOpen]);

  const handleProfileMouseEnter = () => {
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    setIsProfileHovered(true);
  };

  const handleProfileMouseLeave = () => {
    hoverTimeoutRef.current = setTimeout(() => {
      setIsProfileHovered(false);
    }, 250);
  };

  const creatorSlug = user?.username || (user?.name ? user.name.toLowerCase().replace(/\s+/g, '') : '');
  const [extraStores, setExtraStores] = useState<Array<{ id: number; shop_slug: string; shop_name: string }>>([]);
  const [activeShopSlug, setActiveShopSlug] = useState<string>('');

  useEffect(() => {
    if (!user?.id) return;
    const saved = typeof window !== 'undefined' ? localStorage.getItem('active_shop_slug') : null;
    setActiveShopSlug(saved || creatorSlug);
    fetch(`/api/creator/stores?creatorId=${user.id}`)
      .then((r) => r.json())
      .then((json) => {
        if (json?.success && Array.isArray(json.stores)) {
          setExtraStores(json.stores);
        }
      })
      .catch(() => {});
  }, [user?.id, creatorSlug]);

  const currentSlug = activeShopSlug || creatorSlug;
  const publicStoreUrl = currentSlug ? `https://lokacustoms.shop/${currentSlug}` : '';

  const getStoreUrl = () => {
    return publicStoreUrl;
  };

  const handleCopyStoreLink = async (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!publicStoreUrl) return;
    try {
      await navigator.clipboard.writeText(publicStoreUrl);
      setCopiedStoreLink(true);
      toast.success("Shop link copied to clipboard!");
      setTimeout(() => setCopiedStoreLink(false), 2000);
    } catch (err) {
      toast.error("Failed to copy link");
    }
  };

  const handleShareStoreLink = async (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!publicStoreUrl) return;
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: `${user?.name || "Creator"}'s Shop`,
          text: `Check out my official store!`,
          url: publicStoreUrl,
        });
      } catch (err) {
        // Share cancelled or failed
      }
    } else {
      handleCopyStoreLink();
    }
  };

  const activeCurrency = availableCurrencies.find(c => c.code === currency) || availableCurrencies[0];

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-50 px-3 sm:px-4 py-2.5 sm:py-4 bg-[#050505]/60 backdrop-blur-md border-b border-white/5 transition-all duration-300">
        <div className="container mx-auto">
          {/* Rounded pill container */}
          <div className="bg-[#1a1a1a]/95 backdrop-blur-lg rounded-full border border-white/10 shadow-2xl">
            <div className="flex items-center justify-between px-4 sm:px-6 md:px-8 h-14 sm:h-16 md:h-[72px]">
              {/* Logo */}
              <div className="flex-shrink-0">
                <a href="https://www.loka.media" target="_blank" rel="noopener noreferrer">
                  <Image
                    src="/Loka-s-color x3 1.png"
                    alt="Loka"
                    width={130}
                    height={44}
                    className="h-8 md:h-10 w-auto object-contain"
                    priority
                  />
                </a>
              </div>

              {/* Desktop Navigation - Clean and minimal */}
              <div className="hidden md:block">
                <div className="flex items-center space-x-8">
                  {/* Main navigation links */}
                  {/* Temporarily hidden: Discover & Creators
                  <Link
                    href="/products"
                    className="text-white px-0 py-2 text-sm font-medium hover:opacity-80 transition-opacity"
                    style={{ color: "var(--nav-text)" }}
                  >
                    Discover
                  </Link>
                  */}
                  <Link
                    href="/trendsetters"
                    className="text-white px-0 py-2 text-sm font-medium hover:opacity-80 transition-opacity"
                    style={{ color: "var(--nav-text)" }}
                  >
                    Trendsetters
                  </Link>

                  {isAuthenticated ? (
                    <>
                      {user?.role !== "admin" && (
                        user?.role === "creator" && user?.creatorStatus === "approved" ? (
                          <Link
                            href="/dashboard/myshop"
                            className="text-white px-0 py-2 text-sm font-medium hover:opacity-80 transition-opacity flex items-center gap-1.5"
                            style={{ color: "var(--nav-text)" }}
                          >
                            <span>My Shop</span>

                          </Link>
                        ) : user?.creatorStatus === "pending" ? (
                          <Link
                            href="/dashboard/myshop"
                            className="text-white px-0 py-2 text-sm font-medium hover:opacity-80 transition-opacity flex items-center gap-1.5"
                            style={{ color: "var(--nav-text)" }}
                            title="My Shop (Pending Approval — Draft Mode)"
                          >
                            <span>My Shop</span>
                            <span className="text-[10px] bg-yellow-500/20 text-yellow-300 border border-yellow-500/30 px-1.5 py-0.5 rounded-full font-extrabold">1/2</span>
                          </Link>
                        ) : user?.creatorStatus === "rejected" ? (
                          <Link
                            href="/dashboard"
                            className="flex items-center gap-2 bg-red-500/10 border border-red-500/30 px-3 py-1.5 rounded-full text-xs font-semibold text-red-300 hover:bg-red-500/20 transition-colors"
                          >
                            <span className="w-2 h-2 rounded-full bg-red-400 flex-shrink-0" />
                            <span>Application Rejected • Re-apply</span>
                          </Link>
                        ) : null
                      )}

                      {user?.role === "admin" && (
                        <Link
                          href="/dashboard/admin"
                          className="text-white px-0 py-2 text-sm font-medium hover:opacity-80 transition-opacity"
                          style={{ color: "var(--nav-text)" }}
                        >
                          Admin
                        </Link>
                      )}

                      <Link
                        href="/wishlist"
                        className="group text-white px-0 py-2 text-sm font-medium hover:opacity-80 transition-opacity flex items-center relative"
                        style={{ color: "var(--nav-text)" }}
                      >
                        <Heart className="w-5 h-5" />
                        {wishlistCount > 0 && (
                          <span
                            className="absolute -top-2 -right-2 min-w-[18px] h-[18px] px-1 text-[10px] leading-none rounded-full border border-black/60 bg-primary text-black flex items-center justify-center font-black shadow-[0_0_0_2px_rgba(12,12,12,0.95)]"
                          >
                            {wishlistCount > 99 ? "99+" : wishlistCount}
                          </span>
                        )}
                        <span className="absolute top-full mt-3 left-1/2 -translate-x-1/2 px-2.5 py-1.5 bg-[#1a1a1a]/95 backdrop-blur-md text-white text-[11px] font-medium rounded-md border border-white/10 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50 shadow-xl">
                          Wishlist
                        </span>
                      </Link>
                      <Link
                        href="/cart"
                        className="group text-white px-0 py-2 text-sm font-medium hover:opacity-80 transition-opacity flex items-center relative"
                        style={{ color: "var(--nav-text)" }}
                      >
                        <ShoppingBag className="w-5 h-5" />
                        {cartCount > 0 && (
                          <span
                            className="absolute -top-2 -right-2 min-w-[18px] h-[18px] px-1 text-[10px] leading-none rounded-full border border-black/60 bg-primary text-black flex items-center justify-center font-black shadow-[0_0_0_2px_rgba(12,12,12,0.95)]"
                          >
                            {cartCount > 99 ? "99+" : cartCount}
                          </span>
                        )}
                        <span className="absolute top-full mt-3 left-1/2 -translate-x-1/2 px-2.5 py-1.5 bg-[#1a1a1a]/95 backdrop-blur-md text-white text-[11px] font-medium rounded-md border border-white/10 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50 shadow-xl">
                          Cart
                        </span>
                      </Link>

                      {user?.role === "user" && (
                        <Link
                          href="/addresses"
                          className="text-white px-0 py-2 text-sm font-medium hover:opacity-80 transition-opacity flex items-center"
                          style={{ color: "var(--nav-text)" }}
                        >
                          <MapPin className="w-5 h-5" />
                        </Link>
                      )}

                      {/* Separator */}
                      <div
                        className="h-8 w-px mx-4"
                        style={{ background: "var(--nav-border-light)" }}
                      ></div>

                      {/* User section with Status Tooltip */}
                      <div
                        className="relative group"
                        onMouseEnter={handleProfileMouseEnter}
                        onMouseLeave={handleProfileMouseLeave}
                      >
                        <Link
                          href="/profile"
                          className="group text-white px-0 py-2 text-sm font-medium hover:opacity-80 transition-opacity flex items-center relative"
                          style={{ color: "var(--nav-text)" }}
                        >
                          <div className="relative">
                            {user?.profileImg ? (
                              <div className="w-6 h-6 rounded-full overflow-hidden border border-white/20">
                                <img src={user.profileImg} alt={user.name || "User"} className="w-full h-full object-cover" />
                              </div>
                            ) : (
                              <User className="w-5 h-5" />
                            )}
                            {user?.creatorStatus === "pending" && (
                              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-yellow-400 animate-pulse border border-black" />
                            )}
                            {(user?.role === "creator" && user?.creatorStatus === "approved") && (
                              <span
                                className={`absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full border border-black ${!user?.profileImg ? "bg-orange-500 animate-pulse" : "bg-green-400"
                                  }`}
                                title={!user?.profileImg ? "Profile photo missing" : "Creator active"}
                              />
                            )}
                          </div>
                        </Link>

                        {/* Detailed Hover Status Dropdown (Zero gap wrapper) */}
                        <div className={`absolute top-full right-0 pt-2.5 w-80 sm:w-88 transition-all duration-200 z-50 ${isProfileHovered
                          ? "opacity-100 pointer-events-auto translate-y-0"
                          : "opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto"
                          }`}>
                          <div className="relative bg-[#1a1a1a]/95 backdrop-blur-md text-white text-xs rounded-xl border border-white/10 shadow-2xl p-3.5 space-y-2.5 before:content-[''] before:absolute before:-top-3 before:left-0 before:right-0 before:h-3">
                            {/* Top User Info with Avatar & Edit Profile */}
                            <div className="flex items-center gap-3">
                              <Link
                                href="/profile/edit"
                                className="relative w-9 h-9 rounded-full overflow-hidden bg-neutral-800 border border-white/20 flex items-center justify-center flex-shrink-0 group/avatar hover:border-orange-500 transition-colors"
                                title={user?.profileImg ? "Change Profile Photo" : "Upload Profile Photo"}
                              >
                                {user?.profileImg ? (
                                  <img src={user.profileImg} alt={user.name || "User"} className="w-full h-full object-cover" />
                                ) : (
                                  <User className="w-4 h-4 text-gray-400" />
                                )}
                                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover/avatar:opacity-100 flex items-center justify-center transition-opacity">
                                  <Camera className="w-3.5 h-3.5 text-white" />
                                </div>
                              </Link>

                              <div className="flex-1 min-w-0">
                                <div className="font-bold text-sm text-white truncate">{user?.name || user?.email}</div>
                                {user?.username && (
                                  <span className="text-[11px] text-gray-400 font-mono">@{currentSlug || user.username}</span>
                                )}
                              </div>

                              <Link
                                href="/profile/edit"
                                className="text-[11px] text-orange-400 hover:text-orange-300 font-semibold flex items-center gap-1 hover:underline flex-shrink-0"
                              >
                                <span>Edit</span>
                                <Edit3 className="w-3 h-3" />
                              </Link>
                            </div>

                            {/* Missing Photo Prompt for Creators */}
                            {user?.role !== "admin" && (user?.role === "creator" && user?.creatorStatus === "approved") && !user?.profileImg && (
                              <Link
                                href="/profile/edit"
                                className="p-2.5 rounded-lg bg-orange-500/15 border border-orange-500/30 text-orange-200 hover:bg-orange-500/25 transition-all flex items-center justify-between group/photo block cursor-pointer"
                              >
                                <div className="flex items-center gap-2">
                                  <div className="w-7 h-7 rounded-full bg-orange-500/20 border border-orange-500/40 flex items-center justify-center text-orange-400 flex-shrink-0">
                                    <Camera className="w-3.5 h-3.5" />
                                  </div>
                                  <div className="text-left">
                                    <div className="text-[11px] font-bold text-orange-300 flex items-center gap-1.5">
                                      <span>Profile Photo Not Set</span>
                                      <span className="w-1.5 h-1.5 rounded-full bg-orange-400 animate-ping" />
                                    </div>
                                    <div className="text-[10px] text-gray-300">Upload a photo for your shop profile</div>
                                  </div>
                                </div>
                                <span className="text-[10px] bg-orange-500 text-black font-extrabold px-2 py-1 rounded-md group-hover/photo:bg-orange-400 transition-colors flex-shrink-0">
                                  Upload →
                                </span>
                              </Link>
                            )}

                            {user?.role !== "admin" && user?.creatorStatus === "pending" && (
                              <div className="p-2 rounded-lg bg-yellow-500/10 border border-yellow-500/30 text-yellow-200 space-y-1">
                                <div className="font-bold text-yellow-300 flex justify-between items-center">
                                  <span>Login as creator</span>
                                  <span className="text-[10px] bg-yellow-400/20 text-yellow-300 px-1.5 py-0.5 rounded font-mono font-bold">1/2</span>
                                </div>
                                <div className="text-[11px] text-yellow-400 font-semibold flex items-center gap-1">
                                  <span className="w-1.5 h-1.5 rounded-full bg-yellow-400 animate-pulse" />
                                  Waiting for approval
                                </div>
                                <div className="text-[10px] text-gray-400">Admin review in progress. My Shop will unlock upon approval.</div>
                                <button
                                  onClick={handleCheckStatus}
                                  disabled={checkingStatus}
                                  className="mt-1 w-full flex items-center justify-center gap-1.5 text-[10px] text-yellow-400 hover:text-yellow-200 disabled:opacity-50 cursor-pointer transition-colors py-1 border border-yellow-500/20 rounded-md hover:bg-yellow-500/10"
                                >
                                  {checkingStatus ? (
                                    <span className="inline-block w-3 h-3 border border-yellow-400 border-t-transparent rounded-full animate-spin" />
                                  ) : (
                                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                                  )}
                                  {checkingStatus ? "Checking..." : "Check Status Now"}
                                </button>
                              </div>
                            )}
                            {user?.role !== "admin" && (user?.role === "creator" && user?.creatorStatus === "approved") && (
                              <div className="space-y-2">
                                <div className="p-2 rounded-lg bg-green-500/10 border border-green-500/30 text-green-200 space-y-1">
                                  <div className="font-bold text-green-300 flex justify-between items-center">
                                    <span>My Shop</span>

                                  </div>
                                  <div className="text-[11px] text-green-400 font-semibold">
                                    ✅ Approved & Active
                                  </div>
                                </div>

                                <Link
                                  href="/?claim=true"
                                  onClick={() => setIsProfileHovered(false)}
                                  className="w-full flex items-center justify-between px-3 py-2 bg-white/10 hover:bg-white/15 border border-white/15 rounded-lg text-white font-bold text-xs transition-colors"
                                >
                                  <span>Create Another Store</span>
                                  <Plus className="w-3.5 h-3.5 text-primary" />
                                </Link>

                                {extraStores.length > 0 && (
                                  <div className="p-2.5 rounded-lg bg-white/5 border border-white/10 space-y-1.5">
                                    <div className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                                      Switch Store
                                    </div>
                                    <div className="space-y-1 max-h-28 overflow-y-auto">
                                      {[{ shop_slug: creatorSlug, shop_name: creatorSlug }, ...extraStores].map((st) => {
                                        const isCurrent = currentSlug === st.shop_slug;
                                        return (
                                          <button
                                            key={st.shop_slug}
                                            type="button"
                                            onClick={() => {
                                              localStorage.setItem('active_shop_slug', st.shop_slug);
                                              setActiveShopSlug(st.shop_slug);
                                              setIsProfileHovered(false);
                                              window.location.href = '/dashboard/myshop';
                                            }}
                                            className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                                              isCurrent
                                                ? 'bg-primary/20 text-primary border border-primary/40'
                                                : 'text-gray-300 hover:bg-white/10'
                                            }`}
                                          >
                                            <span className="truncate">@{st.shop_slug}</span>
                                            {isCurrent && <span className="text-[10px]">Active</span>}
                                          </button>
                                        );
                                      })}
                                    </div>
                                  </div>
                                )}

                                <Link
                                  href="/dashboard/myshop/catalog"
                                  onClick={() => setIsProfileHovered(false)}
                                  className="w-full flex items-center justify-between px-3 py-2 bg-primary hover:bg-primary-hover rounded-lg text-black font-bold text-xs transition-colors shadow-sm"
                                >
                                  <span>Create / Design Product</span>
                                  <Plus className="w-3.5 h-3.5" />
                                </Link>

                                {/* Creator Store Link Section */}
                                {creatorSlug && (
                                  <div className="p-2.5 rounded-lg bg-white/5 border border-white/10 space-y-2">
                                    <div className="flex items-center justify-between text-[11px] font-semibold text-gray-300">
                                      <span>My Shop Link</span>
                                      <Link
                                        href={`/${creatorSlug}`}
                                        className="text-orange-400 hover:text-orange-300 flex items-center gap-1 transition-colors"
                                      >
                                        Visit <ExternalLink className="w-3 h-3" />
                                      </Link>
                                    </div>
                                    <div className="flex items-center gap-1.5 bg-black/70 border border-white/10 rounded-md px-2.5 py-1.5 text-[11px]">
                                      <span className="font-mono text-gray-300 truncate flex-1 select-all" title={publicStoreUrl}>
                                        {publicStoreUrl}
                                      </span>
                                      <button
                                        type="button"
                                        onClick={handleCopyStoreLink}
                                        className="p-1 rounded hover:bg-white/10 text-gray-400 hover:text-white transition-colors cursor-pointer flex-shrink-0"
                                        title="Copy Shop Link"
                                      >
                                        {copiedStoreLink ? (
                                          <Check className="w-3.5 h-3.5 text-green-400" />
                                        ) : (
                                          <Copy className="w-3.5 h-3.5" />
                                        )}
                                      </button>
                                      <button
                                        type="button"
                                        onClick={handleShareStoreLink}
                                        className="p-1 rounded hover:bg-white/10 text-gray-400 hover:text-white transition-colors cursor-pointer flex-shrink-0"
                                        title="Share Shop Link"
                                      >
                                        <Share2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  </div>
                                )}
                              </div>
                            )}
                            {user?.role !== "admin" && user?.creatorStatus === "rejected" && (
                              <Link
                                href="/dashboard"
                                onClick={() => setIsProfileHovered(false)}
                                className="block p-2 rounded-lg bg-red-500/10 border border-red-500/30 text-red-200 space-y-1 hover:bg-red-500/20 transition-colors"
                              >
                                <div className="font-bold text-red-300 flex justify-between items-center">
                                  <span>Creator Application</span>
                                  <span className="text-[10px] bg-red-400/20 text-red-300 px-1.5 py-0.5 rounded font-mono font-bold">Rejected</span>
                                </div>
                                <div className="text-[11px] text-red-400 font-semibold">Click here to re-apply →</div>
                              </Link>
                            )}
                            {user?.role === "admin" && (
                              <Link
                                href="/dashboard/admin"
                                onClick={() => setIsProfileHovered(false)}
                                className="w-full flex items-center justify-between px-3 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:opacity-90 rounded-lg text-white font-bold text-xs transition-opacity shadow-sm"
                              >
                                <span>Admin Dashboard</span>
                                <Shield className="w-3.5 h-3.5" />
                              </Link>
                            )}
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={logout}
                        className="text-white px-0 py-2 text-sm font-medium hover:opacity-80 transition-opacity cursor-pointer"
                        style={{ color: "var(--nav-text)" }}
                      >
                        Logout
                      </button>
                    </>
                  ) : (
                    <>
                      <Link
                        href="/wishlist"
                        className="group text-white px-0 py-2 text-sm font-medium hover:opacity-80 transition-opacity flex items-center relative"
                        style={{ color: "var(--nav-text)" }}
                      >
                        <Heart className="w-5 h-5" />
                        {wishlistCount > 0 && (
                          <span
                            className="absolute -top-2 -right-2 min-w-[18px] h-[18px] px-1 text-[10px] leading-none rounded-full border border-black/60 bg-primary text-black flex items-center justify-center font-black shadow-[0_0_0_2px_rgba(12,12,12,0.95)]"
                          >
                            {wishlistCount > 99 ? "99+" : wishlistCount}
                          </span>
                        )}
                        <span className="absolute top-full mt-3 left-1/2 -translate-x-1/2 px-2.5 py-1.5 bg-[#1a1a1a]/95 backdrop-blur-md text-white text-[11px] font-medium rounded-md border border-white/10 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50 shadow-xl">
                          Wishlist
                        </span>
                      </Link>
                      <Link
                        href="/cart"
                        className="group text-white px-0 py-2 text-sm font-medium hover:opacity-80 transition-opacity flex items-center relative"
                        style={{ color: "var(--nav-text)" }}
                      >
                        <ShoppingBag className="w-5 h-5" />
                        {cartCount > 0 && (
                          <span
                            className="absolute -top-2 -right-2 min-w-[18px] h-[18px] px-1 text-[10px] leading-none rounded-full border border-black/60 bg-primary text-black flex items-center justify-center font-black shadow-[0_0_0_2px_rgba(12,12,12,0.95)]"
                          >
                            {cartCount > 99 ? "99+" : cartCount}
                          </span>
                        )}
                        <span className="absolute top-full mt-3 left-1/2 -translate-x-1/2 px-2.5 py-1.5 bg-[#1a1a1a]/95 backdrop-blur-md text-white text-[11px] font-medium rounded-md border border-white/10 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50 shadow-xl">
                          Cart
                        </span>
                      </Link>

                      {/* Separator */}
                      <div
                        className="h-8 w-px mx-4"
                        style={{ background: "var(--nav-border-light)" }}
                      ></div>

                      {/* Action buttons */}
                      <Link
                        href="/auth/login"
                        className="text-white px-0 py-2 text-sm font-medium hover:opacity-80 transition-opacity"
                        style={{ color: "var(--nav-text)" }}
                      >
                        Log in
                      </Link>
                      <Link
                        href="/auth/signup/customer"
                        className="px-4 py-2 rounded-full text-black text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer"
                        style={{ background: "var(--primary)", fontWeight: 500 }}
                      >
                        Join Now
                      </Link>
                    </>
                  )}

                  {/* Separator */}
                  <div
                    className="h-8 w-px mx-2"
                    style={{ background: "var(--nav-border-light)" }}
                  ></div>

                  {/* Currency Selector Dropdown */}
                  <div className="relative flex items-center">
                    <button
                      onClick={() => setIsCurrencyOpen(!isCurrencyOpen)}
                      className="flex items-center space-x-1 text-white text-sm font-semibold hover:opacity-80 transition-opacity focus:outline-none cursor-pointer"
                      style={{ color: "var(--nav-text)" }}
                      suppressHydrationWarning
                    >
                      <span className="text-[14px] font-bold text-orange-400 leading-none" suppressHydrationWarning>{activeCurrency.symbol}</span>
                      <span className="uppercase text-[13px]" suppressHydrationWarning>{activeCurrency.code}</span>
                      <svg
                        className={`w-3.5 h-3.5 text-gray-400 transition-transform duration-200 ${isCurrencyOpen ? 'rotate-180' : ''}`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                    {isCurrencyOpen && (
                      <>
                        <div className="fixed inset-0 z-40" onClick={() => setIsCurrencyOpen(false)} />
                        <div className="absolute right-0 top-full mt-3 w-48 bg-[#1a1a1a]/95 backdrop-blur-md rounded-xl border border-white/10 shadow-2xl py-1.5 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                          {availableCurrencies.map((item) => (
                            <button
                              key={item.code}
                              onClick={() => {
                                setCurrency(item.code);
                                setIsCurrencyOpen(false);
                              }}
                              className={`w-full flex items-center space-x-3.5 px-4 py-2.5 text-left text-sm font-medium transition-colors hover:bg-white/5 cursor-pointer ${currency === item.code ? 'text-orange-500 bg-white/5' : 'text-white/80 hover:text-white'
                                }`}
                            >
                              <span className="text-[14px] font-bold text-orange-400 w-5 text-center leading-none">{item.symbol}</span>
                              <div className="flex flex-col">
                                <span className="text-[13px] leading-tight font-semibold">{item.code}</span>
                                <span className="text-[10px] text-gray-400">{item.name}</span>
                              </div>
                            </button>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Mobile menu button and Join Now button */}
              <div className="md:hidden flex items-center gap-3">
                <button
                  onClick={() => setIsMenuOpen(!isMenuOpen)}
                  className="inline-flex items-center justify-center p-2 rounded-lg hover:opacity-80 transition-opacity focus:outline-none cursor-pointer"
                  style={{ color: "var(--nav-text)" }}
                >
                  {isMenuOpen ? (
                    <X className="h-6 w-6" />
                  ) : (
                    <Menu className="h-6 w-6" />
                  )}
                </button>
                {!isAuthenticated && (
                  <Link
                    href="/auth/signup/customer"
                    className="px-4 py-2 rounded-full text-black text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer"
                    style={{ background: "var(--primary)", fontWeight: 500 }}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Join Now
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Mobile menu - Glassmorphism design */}
        {isMenuOpen && (
          <div className="container mx-auto">
            <div
              data-lenis-prevent="true"
              className="md:hidden mt-2 rounded-2xl p-4 pb-8 space-y-3 bg-[#1a1a1a]/95 backdrop-blur-xl border border-white/10 shadow-2xl overflow-y-auto max-h-[calc(100dvh-110px)] overscroll-contain"
              style={{
                WebkitOverflowScrolling: "touch",
                scrollbarWidth: "thin",
                touchAction: "pan-y",
              }}
            >
              {/* Temporarily hidden: Mobile Discover & Creators
              <Link
                href="/products"
                className="text-white font-medium block px-4 py-2 rounded-lg hover:opacity-80 transition-opacity"
                style={{ color: "var(--nav-text)" }}
                onClick={() => setIsMenuOpen(false)}
              >
                Discover
              </Link>
              */}
              <Link
                href="/trendsetters"
                className="text-white font-medium block px-4 py-2 rounded-lg hover:opacity-80 transition-opacity"
                style={{ color: "var(--nav-text)" }}
                onClick={() => setIsMenuOpen(false)}
              >
                Trendsetters
              </Link>

              {isAuthenticated ? (
                <>
                  {user?.role !== "admin" && (user?.role === "creator" && user?.creatorStatus === "approved") ? (
                    <>
                      <Link
                        href="/dashboard/myshop"
                        className="text-white font-medium flex items-center justify-between px-4 py-2 rounded-lg hover:opacity-80 transition-opacity bg-green-500/10 border border-green-500/20"
                        style={{ color: "var(--nav-text)" }}
                        onClick={() => setIsMenuOpen(false)}
                      >
                        <span>My Shop</span>
                        <span className="text-[10px] bg-green-500/20 text-green-400 px-2 py-0.5 rounded-full font-bold">
                          2/2 Approved ✓
                        </span>
                      </Link>

                      <Link
                        href="/dashboard/myshop/catalog"
                        className="text-white font-medium flex items-center justify-between px-4 py-2 rounded-lg hover:opacity-80 transition-opacity bg-primary/10 border border-primary/30 text-primary"
                        onClick={() => setIsMenuOpen(false)}
                      >
                        <span>Create / Design Product</span>
                        <Plus className="w-4 h-4" />
                      </Link>

                      {creatorSlug && (
                        <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-2">
                          <div className="flex items-center justify-between text-xs font-semibold text-gray-300">
                            <span>My Shop Link</span>
                            <Link
                              href={`/${creatorSlug}`}
                              className="text-orange-400 hover:text-orange-300 flex items-center gap-1 transition-colors text-xs"
                              onClick={() => setIsMenuOpen(false)}
                            >
                              Visit <ExternalLink className="w-3.5 h-3.5" />
                            </Link>
                          </div>
                          <div className="flex items-center gap-2 bg-black/80 border border-white/10 rounded-lg px-3 py-2 text-xs">
                            <span className="font-mono text-gray-300 truncate flex-1 select-all" title={publicStoreUrl}>
                              {publicStoreUrl}
                            </span>
                            <button
                              type="button"
                              onClick={handleCopyStoreLink}
                              className="p-1 rounded hover:bg-white/10 text-gray-300 hover:text-white transition-colors cursor-pointer flex-shrink-0"
                              title="Copy Shop Link"
                            >
                              {copiedStoreLink ? (
                                <Check className="w-4 h-4 text-green-400" />
                              ) : (
                                <Copy className="w-4 h-4" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={handleShareStoreLink}
                              className="p-1 rounded hover:bg-white/10 text-gray-300 hover:text-white transition-colors cursor-pointer flex-shrink-0"
                              title="Share Shop Link"
                            >
                              <Share2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Missing Photo Alert on Mobile for Creators */}
                      {!user?.profileImg && (
                        <Link
                          href="/profile/edit"
                          className="p-3 rounded-xl bg-orange-500/15 border border-orange-500/30 text-orange-200 hover:bg-orange-500/25 transition-all flex items-center justify-between"
                          onClick={() => setIsMenuOpen(false)}
                        >
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-full bg-orange-500/20 flex items-center justify-center text-orange-400 flex-shrink-0">
                              <Camera className="w-4 h-4" />
                            </div>
                            <div className="text-left">
                              <div className="text-xs font-bold text-orange-300 flex items-center gap-1.5">
                                <span>Profile Photo Not Set</span>
                                <span className="w-1.5 h-1.5 rounded-full bg-orange-400 animate-ping" />
                              </div>
                              <div className="text-[11px] text-gray-300">Upload photo for your shop</div>
                            </div>
                          </div>
                          <span className="text-xs bg-orange-500 text-black font-extrabold px-2.5 py-1 rounded-md">
                            Upload →
                          </span>
                        </Link>
                      )}
                    </>
                  ) : user?.role !== "admin" && user?.creatorStatus === "pending" ? (
                    <div className="px-4 py-2.5 rounded-lg bg-yellow-500/10 border border-yellow-500/20 text-yellow-300 text-xs font-semibold space-y-1">
                      <div className="flex justify-between items-center font-bold">
                        <span>Login as creator</span>
                        <span className="bg-yellow-400/20 text-yellow-300 px-1.5 py-0.5 rounded text-[10px]">1/2</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-yellow-400 text-[11px]">
                        <span className="w-2 h-2 rounded-full bg-yellow-400 animate-pulse" />
                        Waiting for approval
                      </div>
                      <button
                        onClick={handleCheckStatus}
                        disabled={checkingStatus}
                        className="mt-1 w-full flex items-center justify-center gap-1.5 text-[10px] text-yellow-400 hover:text-yellow-200 disabled:opacity-50 cursor-pointer transition-colors py-1 border border-yellow-500/20 rounded-md hover:bg-yellow-500/10"
                      >
                        {checkingStatus ? (
                          <span className="inline-block w-3 h-3 border border-yellow-400 border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                        )}
                        {checkingStatus ? "Checking..." : "Check Status Now"}
                      </button>
                    </div>
                  ) : user?.role !== "admin" && user?.creatorStatus === "rejected" ? (
                    <Link
                      href="/dashboard"
                      onClick={() => setIsMenuOpen(false)}
                      className="px-4 py-2.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-300 text-xs font-semibold flex items-center justify-between hover:bg-red-500/20 transition-colors"
                    >
                      <span>Creator Application: Rejected</span>
                      <span className="text-[10px] text-red-400 font-bold underline">Re-apply →</span>
                    </Link>
                  ) : null}

                  {user?.role === "admin" && (
                    <Link
                      href="/dashboard/admin"
                      className="text-white font-medium block px-4 py-2 rounded-lg hover:opacity-80 transition-opacity"
                      style={{ color: "var(--nav-text)" }}
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Admin Dashboard
                    </Link>
                  )}

                  <Link
                    href="/wishlist"
                    className="text-white font-medium flex items-center px-4 py-2 rounded-lg hover:opacity-80 transition-opacity"
                    style={{ color: "var(--nav-text)" }}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <Heart className="w-5 h-5 mr-3" />
                    Wishlist
                    {wishlistCount > 0 && (
                      <span
                        className="ml-auto text-white text-xs rounded-full h-6 w-6 flex items-center justify-center font-extrabold"
                        style={{ background: "var(--nav-hover-bg)" }}
                      >
                        {wishlistCount > 99 ? "99+" : wishlistCount}
                      </span>
                    )}
                  </Link>

                  <Link
                    href="/cart"
                    className="text-white font-medium flex items-center px-4 py-2 rounded-lg hover:opacity-80 transition-opacity"
                    style={{ color: "var(--nav-text)" }}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <ShoppingBag className="w-5 h-5 mr-3" />
                    Cart
                    {cartCount > 0 && (
                      <span
                        className="ml-auto text-white text-xs rounded-full h-6 w-6 flex items-center justify-center font-extrabold"
                        style={{ background: "var(--nav-hover-bg)" }}
                      >
                        {cartCount > 99 ? "99+" : cartCount}
                      </span>
                    )}
                  </Link>

                  {user?.role === "user" && (
                    <Link
                      href="/addresses"
                      className="text-white font-medium flex items-center px-4 py-2 rounded-lg hover:opacity-80 transition-opacity"
                      style={{ color: "var(--nav-text)" }}
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <MapPin className="w-5 h-5 mr-3" />
                      Addresses
                    </Link>
                  )}

                  <Link
                    href="/profile"
                    className="text-white font-medium flex items-center px-4 py-2 rounded-lg hover:opacity-80 transition-opacity"
                    style={{ color: "var(--nav-text)" }}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <User className="w-5 h-5 mr-3" />
                    Profile
                  </Link>

                  <div
                    className="border-t mt-3 pt-3"
                    style={{ borderColor: "var(--nav-border-light)" }}
                  >
                    <div
                      className="px-4 py-2 mb-2 rounded-lg"
                      style={{ background: "var(--nav-hover-bg)" }}
                    >
                      <span
                        className="text-sm text-white font-medium"
                        style={{ color: "var(--nav-text)" }}
                      >
                        {user?.name || user?.email}
                      </span>
                    </div>
                    <button
                      onClick={() => {
                        logout();
                        setIsMenuOpen(false);
                      }}
                      className="text-white font-medium flex items-center px-4 py-2 rounded-lg hover:opacity-80 transition-opacity w-full cursor-pointer"
                      style={{ color: "var(--nav-text)" }}
                    >
                      <LogOut className="w-5 h-5 mr-3" />
                      Logout
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <Link
                    href="/wishlist"
                    className="text-white font-medium flex items-center px-4 py-2 rounded-lg hover:opacity-80 transition-opacity"
                    style={{ color: "var(--nav-text)" }}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <Heart className="w-5 h-5 mr-3" />
                    Wishlist
                    {wishlistCount > 0 && (
                      <span
                        className="ml-auto text-white text-xs rounded-full h-6 w-6 flex items-center justify-center font-extrabold"
                        style={{ background: "var(--nav-hover-bg)" }}
                      >
                        {wishlistCount > 99 ? "99+" : wishlistCount}
                      </span>
                    )}
                  </Link>
                  <Link
                    href="/cart"
                    className="text-white font-medium flex items-center px-4 py-2 rounded-lg hover:opacity-80 transition-opacity"
                    style={{ color: "var(--nav-text)" }}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <ShoppingBag className="w-5 h-5 mr-3" />
                    Cart
                    {cartCount > 0 && (
                      <span
                        className="ml-auto text-white text-xs rounded-full h-6 w-6 flex items-center justify-center font-extrabold"
                        style={{ background: "var(--nav-hover-bg)" }}
                      >
                        {cartCount > 99 ? "99+" : cartCount}
                      </span>
                    )}
                  </Link>

                  <div
                    className="border-t mt-3 pt-3 space-y-2"
                    style={{ borderColor: "var(--nav-border-light)" }}
                  >
                    <Link
                      href="/auth/login"
                      className="text-white font-medium block px-4 py-2 rounded-lg hover:opacity-80 transition-opacity text-center"
                      style={{ color: "var(--nav-text)" }}
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Log in
                    </Link>
                    <Link
                      href="/auth/signup/customer"
                      className="px-4 py-2 rounded-full text-black text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer text-center block"
                      style={{ background: "var(--primary)", fontWeight: 500 }}
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Join Now
                    </Link>
                  </div>
                </>
              )}

              {/* Mobile Currency Selector */}
              <div className="border-t pt-3 mt-3" style={{ borderColor: "var(--nav-border-light)" }}>
                <span className="text-xs text-gray-400 block mb-2 font-medium px-4">Select Currency</span>
                <div className="grid grid-cols-3 gap-2 px-4">
                  {availableCurrencies.map((item) => (
                    <button
                      key={item.code}
                      onClick={() => setCurrency(item.code)}
                      suppressHydrationWarning
                      className={`flex items-center justify-center space-x-1 py-2 px-3 rounded-lg border text-[11px] font-semibold transition-colors cursor-pointer ${currency === item.code
                        ? 'border-orange-500 text-orange-500 bg-orange-500/10'
                        : 'border-white/10 text-white/70 hover:bg-white/5 hover:text-white'
                        }`}
                    >
                      <span className="text-[12px] font-bold text-orange-400" suppressHydrationWarning>{item.symbol}</span>
                      <span suppressHydrationWarning>{item.code}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Mobile menu backdrop */}
      {isMenuOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden animate-in fade-in duration-200"
          onClick={() => setIsMenuOpen(false)}
        />
      )}
    </>
  );
}

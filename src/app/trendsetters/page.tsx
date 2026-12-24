"use client";

import { useState, useEffect, useCallback } from "react";
import { productAPI } from "@/lib/api";
import Link from "next/link";
import { User, Package, ChevronRight } from "lucide-react";
import GradientTitle from "@/components/ui/GradientTitle";
import CreativeLoader from "@/components/CreativeLoader";

import { useAuth } from "@/contexts/AuthContext";

interface Creator {
  id: number;
  name: string;
  username: string;
  product_count: number;
  followers_count?: number;
  creatorUrl?: string | null;
  creator_url?: string | null;
  profile_img?: string | null;
  profileImg?: string | null;
  profile_image?: string | null;
  profileImage?: string | null;
  avatar_url?: string | null;
  avatarUrl?: string | null;
  avatar?: string | null;
  image?: string | null;
}

export default function CreatorsPage() {
  const { user } = useAuth();
  const [creators, setCreators] = useState<Creator[]>([]);
  const [loading, setLoading] = useState(true);
  const [followersMap, setFollowersMap] = useState<Record<string, { followers: string; count: number }>>({});

  const [searchQuery, setSearchQuery] = useState("");

  const fetchCreators = useCallback(async () => {
    try {
      setLoading(true);
      const [creatorsRes, productsRes] = await Promise.all([
        productAPI.getCreators().catch(() => ({ creators: [] })),
        productAPI.getProducts({ limit: 1000 }).catch(() => ({ products: [] })),
      ]);

      const rawCreators = creatorsRes.creators || [];
      const rawProducts = productsRes.products || [];

      // Unified Creators Map: key -> Creator
      const creatorsMap = new Map<string, Creator>();

      // 1. Add all from getCreators()
      rawCreators.forEach((c: any) => {
        if (c.status === 'deleted' || c.is_active === false || c.deleted === true) return;
        const username = (c.username || '').trim();
        const name = (c.name || username).trim();
        const key = (username || name).toLowerCase().replace(/\s+/g, '');
        if (!key) return;

        const storedUrl =
          c.creatorUrl ||
          c.creator_url ||
          (typeof window !== 'undefined' ? localStorage.getItem(`creatorUrl_${username}`) : null) ||
          null;

        creatorsMap.set(key, {
          id: Number(c.id) || Math.floor(Math.random() * 10000),
          name: name,
          username: username || name.toLowerCase().replace(/\s+/g, ''),
          product_count: 0, // will be counted accurately from active products
          followers_count: Number(c.followers_count ?? c.followers ?? 0),
          creatorUrl: storedUrl,
          profile_img:
            c.profile_img ||
            c.profileImg ||
            c.profile_image ||
            c.profileImage ||
            c.avatar_url ||
            c.avatarUrl ||
            c.avatar ||
            c.image ||
            null,
        });
      });

      // 2. Discover creators from products (e.g. Janvi Keshwani, Vivek, etc.)
      rawProducts.forEach((p: any) => {
        if (p.status === 'deleted' || p.is_active === false || p.deleted === true) return;
        const cObj = p.creator as any;
        const name = (p.creator_name || cObj?.name || '').trim();
        const username = (p.creator_username || cObj?.username || '').trim();
        const key = (username || name).toLowerCase().replace(/\s+/g, '');
        if (!key) return;

        const avatar =
          p.creator_profile_img ||
          cObj?.profile_img ||
          cObj?.profileImg ||
          cObj?.profile_image ||
          cObj?.avatar_url ||
          cObj?.image ||
          null;

        if (creatorsMap.has(key)) {
          const existing = creatorsMap.get(key)!;
          existing.product_count += 1;
          if (!existing.profile_img && avatar) {
            existing.profile_img = avatar;
          }
          if (!existing.name && name) existing.name = name;
          if (!existing.username && username) existing.username = username;
        } else {
          const storedUrl =
            (typeof window !== 'undefined' ? localStorage.getItem(`creatorUrl_${username}`) : null) ||
            null;

          creatorsMap.set(key, {
            id: Number(p.creator_id || cObj?.id) || Math.floor(Math.random() * 10000),
            name: name || username,
            username: username || name.toLowerCase().replace(/\s+/g, ''),
            product_count: 1,
            profile_img: avatar,
            creatorUrl: storedUrl,
          });
        }
      });

      // 3. If currently logged in user is creator, ensure they are in the list too!
      if (user && (user.role === 'creator' || user.creatorStatus === 'approved')) {
        const uName = (user.name || '').trim();
        const uUsername = (user.username || '').trim();
        const userKey = (uUsername || uName).toLowerCase().replace(/\s+/g, '');
        const userUrl =
          user.creatorUrl ||
          user.creator_url ||
          (typeof window !== 'undefined'
            ? localStorage.getItem(`creatorUrl_${user.username}`) ||
              localStorage.getItem(`creatorUrl_${user.email}`) ||
              localStorage.getItem('creatorUrl')
            : null);

        if (userKey) {
          if (creatorsMap.has(userKey)) {
            const existing = creatorsMap.get(userKey)!;
            if (!existing.profile_img && user.profileImg) existing.profile_img = user.profileImg;
            if (userUrl) existing.creatorUrl = userUrl;
          } else {
            creatorsMap.set(userKey, {
              id: user.id || Math.floor(Math.random() * 10000),
              name: uName || uUsername,
              username: uUsername || uName.toLowerCase().replace(/\s+/g, ''),
              product_count: 0,
              profile_img: user.profileImg || null,
              creatorUrl: userUrl || null,
            });
          }
        }
      }

      // Sort creators: creators with products first, then alphabetical
      const updatedCreators = Array.from(creatorsMap.values()).sort((a, b) => {
        if (b.product_count !== a.product_count) {
          return b.product_count - a.product_count;
        }
        return a.name.localeCompare(b.name);
      });

      setCreators(updatedCreators);
    } catch (error) {
      console.error("Failed to fetch creators:", error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchCreators();
  }, [fetchCreators]);

  // Fetch real Instagram followers for creators based on their Instagram URL or handle
  useEffect(() => {
    if (creators.length === 0) return;

    const targetsMap: Record<string, string> = {}; // creatorKey -> url/handle
    creators.forEach((c) => {
      const key = (c.username || c.name).toLowerCase().replace(/\s+/g, '');
      const isUser = user && (user.username?.toLowerCase() === c.username?.toLowerCase() || user.name?.toLowerCase() === c.name?.toLowerCase());
      const explicitUrl =
        (isUser ? (user.creatorUrl || user.creator_url) : null) ||
        c.creatorUrl ||
        c.creator_url ||
        (typeof window !== 'undefined'
          ? localStorage.getItem(`creatorUrl_${c.username}`) ||
            (isUser ? localStorage.getItem('creatorUrl') : null)
          : null);

      const target = explicitUrl || c.username;
      if (target) {
        targetsMap[key] = target;
      }
    });

    // Check cached follower counts in localStorage for instantaneous display
    const cachedData: Record<string, { followers: string; count: number }> = {};
    Object.keys(targetsMap).forEach((key) => {
      if (typeof window !== 'undefined') {
        const cached = localStorage.getItem(`ig_followers_${key}`);
        if (cached) {
          try {
            cachedData[key] = JSON.parse(cached);
          } catch {
            cachedData[key] = { followers: cached, count: 0 };
          }
        }
      }
    });

    if (Object.keys(cachedData).length > 0) {
      setFollowersMap((prev) => ({ ...cachedData, ...prev }));
    }

    const uniqueTargets = Array.from(new Set(Object.values(targetsMap)));
    if (uniqueTargets.length === 0) return;

    fetch('/api/creators/instagram-followers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targets: uniqueTargets }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data?.success && data?.data) {
          const updated: Record<string, { followers: string; count: number }> = {};
          Object.entries(targetsMap).forEach(([creatorKey, target]) => {
            const resObj = data.data[target];
            if (resObj && resObj.followers && resObj.followers !== '0') {
              updated[creatorKey] = {
                followers: resObj.followers,
                count: resObj.count,
              };
              if (typeof window !== 'undefined') {
                localStorage.setItem(`ig_followers_${creatorKey}`, JSON.stringify(updated[creatorKey]));
              }
            }
          });
          setFollowersMap((prev) => ({ ...prev, ...updated }));
        }
      })
      .catch((err) => console.error('Error fetching creator followers:', err));
  }, [creators, user]);

  const filteredCreators = creators.filter((creator) => {
    const query = searchQuery.toLowerCase().trim();
    if (!query) return true;
    return (
      (creator.name && creator.name.toLowerCase().includes(query)) ||
      (creator.username && creator.username.toLowerCase().includes(query))
    );
  });

  return (
    <div className="min-h-screen bg-black text-white pt-28 pb-20 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      
      {/* Premium Floating Glow Blobs */}
      <div className="absolute top-20 left-1/4 w-96 h-96 bg-orange-600/10 rounded-full blur-[130px] pointer-events-none -z-10 animate-pulse duration-[8000ms]"></div>
      <div className="absolute top-80 right-1/4 w-[500px] h-[500px] bg-pink-600/10 rounded-full blur-[160px] pointer-events-none -z-10 animate-pulse duration-[12000ms]"></div>
      <div className="absolute bottom-20 left-10 w-80 h-80 bg-purple-600/10 rounded-full blur-[120px] pointer-events-none -z-10"></div>

      <div className="max-w-7xl mx-auto relative z-10">
        
        {/* Showcase Banner & Intro Header */}
        <div className="text-center mb-16 flex flex-col items-center animate-in fade-in slide-in-from-bottom-4 duration-1000">
          
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 backdrop-blur-md text-[10px] sm:text-xs text-primary font-semibold mb-6 tracking-widest uppercase shadow-lg">
            <span className="w-2 h-2 rounded-full bg-primary animate-ping"></span>
            Loka Trendsetters Directory
          </div>

          <GradientTitle
            text="Trendsetters"
            size="lg"
            className="mb-6 text-4xl sm:text-6xl md:text-7xl font-black tracking-tight uppercase"
          />
          <p className="text-gray-400 text-base sm:text-xl max-w-2xl mx-auto font-medium leading-relaxed">
            Explore artists, creators, micro-businesses, and brands crafting unique custom merch on Loka.
          </p>
        </div>

        {/* Theme-aligned Search Input & Directory Count */}
        <div className="max-w-xl mx-auto mb-16 animate-in fade-in slide-in-from-bottom-4 duration-1000 delay-150">
          <div className="relative flex items-center bg-white/10 rounded-full border border-white/20 hover:border-primary/50 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 transition-all duration-300 shadow-xl overflow-hidden px-5 group">
            <svg className="w-5 h-5 text-gray-400 group-focus-within:text-primary transition-colors duration-300 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Search trendsetters by name or handle..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-3 pr-2 py-4 focus:ring-0 focus:outline-none bg-transparent text-white placeholder-gray-500 text-base"
            />
          </div>
        </div>

        {/* Dynamic Grid Results */}
        {loading ? (
          <div className="flex justify-center mt-20">
            <CreativeLoader variant="product" message="Loading trendsetters..." />
          </div>
        ) : filteredCreators.length === 0 ? (
          <div className="text-center mt-20 p-12 sm:p-16 rounded-[2.5rem] bg-neutral-950/40 border border-white/5 backdrop-blur-xl max-w-2xl mx-auto relative overflow-hidden">
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808005_1px,transparent_1px),linear-gradient(to_bottom,#80808005_1px,transparent_1px)] bg-[size:24px_24px] opacity-20"></div>
            <User className="w-16 h-16 mx-auto text-gray-600 mb-6 relative z-10" />
            <h3 className="text-2xl font-bold text-white mb-3 relative z-10">
              {searchQuery ? "No trendsetters match your search" : "No trendsetters found"}
            </h3>
            <p className="text-gray-400 relative z-10 font-medium">
              {searchQuery ? "Try searching with a different name or username." : "Be the first to join and start selling!"}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6 lg:gap-8">
            {filteredCreators.map((creator, index) => {
              const creatorKey = (creator.username || creator.name).toLowerCase().replace(/\s+/g, '');
              const igData = followersMap[creatorKey];

              // Real follower count: uses Instagram followers fetched from the creator's URL/handle
              const followersDisplay =
                igData?.followers && igData.followers !== '0'
                  ? igData.followers
                  : creator.followers_count && creator.followers_count > 0
                  ? creator.followers_count.toLocaleString()
                  : '0';

              // Check all property aliases and fallback to logged-in user if matching
              const creatorImage =
                creator.profile_img ||
                creator.profileImg ||
                creator.profile_image ||
                creator.profileImage ||
                creator.avatar_url ||
                creator.avatarUrl ||
                creator.avatar ||
                creator.image ||
                (user &&
                 (user.username?.toLowerCase() === creator.username?.toLowerCase() ||
                  user.name?.toLowerCase() === creator.name?.toLowerCase())
                  ? user.profileImg
                  : null);

              return (
                <Link
                  key={creator.id}
                  href={`/${creator.username || creator.name.replace(/\s+/g, '')}`}
                  className="group"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="w-full aspect-[16/10] rounded-xl overflow-hidden relative border border-white/10 hover:border-primary/60 transition-all duration-300 hover:shadow-[0_12px_32px_rgba(229,193,88,0.18)] bg-neutral-950">
                    {/* Full-bleed Photo Cover / Placeholder */}
                    {creatorImage ? (
                      <img
                        src={creatorImage}
                        alt={creator.name}
                        className="absolute inset-0 w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="absolute inset-0 bg-gradient-to-br from-neutral-800 via-neutral-900 to-neutral-950 flex items-center justify-center transition-transform duration-500 group-hover:scale-105">
                        <User className="w-12 h-12 sm:w-16 sm:h-16 text-white/10" />
                      </div>
                    )}

                    {/* Bottom Gradient Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent transition-opacity duration-300 group-hover:from-black/95 group-hover:via-black/60" />

                    {/* Default State: Centered Maker Name at Bottom */}
                    <div className="absolute inset-x-0 bottom-0 p-3 sm:p-4 text-center z-10 transition-all duration-300 group-hover:opacity-0 group-hover:translate-y-2">
                      <span className="text-sm sm:text-base font-extrabold text-white uppercase tracking-wider drop-shadow-md truncate block">
                        {creator.name}
                      </span>
                    </div>

                    {/* Hover State: Full Details + Stats + SHOP -> */}
                    <div className="absolute inset-x-0 bottom-0 p-3 sm:p-4 z-20 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 flex flex-col justify-end text-left">
                      <div className="flex items-center gap-1.5 mb-0.5 min-w-0">
                        <span className="text-sm sm:text-base font-extrabold text-white uppercase tracking-wide truncate">
                          {creator.name}
                        </span>
                        <svg className="w-3.5 h-3.5 text-sky-400 fill-current flex-shrink-0" viewBox="0 0 24 24">
                          <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                        </svg>
                      </div>
                      <p className="text-[10px] sm:text-xs text-white/75 font-medium mb-2.5 truncate">
                        @{creator.username} • Exclusive
                      </p>
                      <div className="flex items-center justify-between pt-2 border-t border-white/15 w-full">
                        <div className="flex items-center gap-3 text-[11px] sm:text-xs text-white font-bold">
                          <span className="flex items-center gap-1" title={`${followersDisplay} followers`}>
                            <User className="w-3.5 h-3.5 text-white/60" />
                            {followersDisplay}
                          </span>
                          <span className="flex items-center gap-1">
                            <Package className="w-3.5 h-3.5 text-primary" />
                            {creator.product_count}
                          </span>
                        </div>
                        <div className="px-3 py-1 rounded-full bg-white text-black font-black text-[10px] sm:text-[11px] uppercase tracking-wider group-hover:bg-primary transition-colors shadow-md shrink-0">
                          Shop →
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

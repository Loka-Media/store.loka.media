/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useEffect, useCallback, useMemo, Suspense, useRef } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { productAPI, ExtendedProduct } from "@/lib/api";
import { TrendingUp, Zap, Heart, ChevronLeft, ChevronRight, X } from "lucide-react";

import { CreatorHero } from "@/components/products/CreatorHero";
import { ProductsGrid } from "@/components/products/ProductsGrid";
import { ProductsPagination } from "@/components/products/ProductsPagination";
import { NoProductsFound } from "@/components/products/NoProductsFound";
import { ProductsLoading } from "@/components/products/ProductsLoading";
import CreativeLoader from "@/components/CreativeLoader";
import type { ViewType } from "@/components/products/ProductViewTabs";

export default function CreatorShopPage() {
  return (
    <div className="min-h-screen bg-black text-white">
      <Suspense
        fallback={
          <div className="min-h-screen bg-black text-white">
            <CreativeLoader variant="product" message="Loading creator shop..." />
          </div>
        }
      >
        <CreatorShopContent />
      </Suspense>
    </div>
  );
}

function CreatorShopContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const creatorSlug = (params.creatorSlug as string) || "";

  // Refs to track initialization and prevent strict mode double-fetching
  const isStaticDataFetched = useRef(false);
  const lastFetchedFiltersRef = useRef<string | null>(null);

  const [creator, setCreator] = useState<any>(null);
  const [products, setProducts] = useState<ExtendedProduct[]>([]);
  const [categories, setCategories] = useState<
    { category: string; product_count: number }[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [activeView, setActiveView] = useState<ViewType | null>(null);
  const categoryScrollRef = useRef<HTMLDivElement>(null);
  const [showScrollArrows, setShowScrollArrows] = useState(false);

  const checkScrollability = useCallback(() => {
    if (categoryScrollRef.current) {
      const { scrollWidth, clientWidth } = categoryScrollRef.current;
      setShowScrollArrows(scrollWidth > clientWidth);
    }
  }, []);

  useEffect(() => {
    checkScrollability();
    const timer = setTimeout(checkScrollability, 150);
    window.addEventListener("resize", checkScrollability);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", checkScrollability);
    };
  }, [categories, checkScrollability]);

  const [shopCustomisation, setShopCustomisation] = useState<{
    bio?: string;
    accent_color?: string;
    banner_url?: string;
    mobile_banner_url?: string;
  } | null>(null);

  useEffect(() => {
    if (!creator?.username) return;
    let cancelled = false;
    fetch(`/api/creator/shop-customisation?username=${encodeURIComponent(creator.username)}`)
      .then((r) => r.json())
      .then((json) => {
        if (!cancelled && json?.success && json.data) {
          setShopCustomisation(json.data);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [creator?.username]);

  const [filters, setFilters] = useState(() => ({
    category: searchParams.get("category") || "",
    search: "",
    sortBy: "created_at",
    sortOrder: "DESC",
    source: (searchParams.get("source") as "printful" | "shopify" | "all") || "all",
    minPrice: searchParams.get("minPrice") ? parseFloat(searchParams.get("minPrice")!) : undefined,
    maxPrice: searchParams.get("maxPrice") ? parseFloat(searchParams.get("maxPrice")!) : undefined,
  }));

  const [pagination, setPagination] = useState({
    total: 0,
    limit: 20,
    offset: 0,
    hasNext: false,
  });

  const fetchProducts = useCallback(
    async (
      customFilters: typeof filters,
      customPagination: { limit: number; offset: number },
      appendMode = false
    ) => {
      const startTime = performance.now();
      try {
        if (appendMode) {
          setLoadingMore(true);
        } else {
          setLoading(true);
        }

        // Clean up filters - retrieve full product pool for precise creator matching
        const cleanFilters: any = {
          limit: 1000,
          offset: 0,
          sortBy: customFilters.sortBy || "created_at",
          sortOrder: customFilters.sortOrder || "DESC",
          isActive: true, // Only show active products on the shop page
        };

        if (customFilters.search) cleanFilters.search = customFilters.search;
        if (customFilters.source && customFilters.source !== "all") cleanFilters.source = customFilters.source;
        if (customFilters.minPrice) cleanFilters.minPrice = customFilters.minPrice;
        if (customFilters.maxPrice) cleanFilters.maxPrice = customFilters.maxPrice;

        const [response, creatorsRes] = await Promise.all([
          productAPI.getProducts(cleanFilters),
          productAPI.getCreators().catch(() => ({ creators: [] }))
        ]);

        const creatorsList = creatorsRes.creators || [];
        const matchingCreator = creatorsList.find(
          (c: any) =>
            (c.username && c.username.toLowerCase() === creatorSlug.toLowerCase()) ||
            (c.name && c.name.replace(/\s+/g, "").toLowerCase() === creatorSlug.toLowerCase()) ||
            (c.id && String(c.id) === creatorSlug)
        );

        if (matchingCreator && !creator) {
          setCreator({
            id: matchingCreator.id,
            name: matchingCreator.name,
            username: matchingCreator.username,
            product_count: matchingCreator.product_count,
            profileImg:
              matchingCreator.profile_img ||
              matchingCreator.profileImg ||
              matchingCreator.profile_image ||
              matchingCreator.profileImage ||
              matchingCreator.avatar_url ||
              matchingCreator.avatarUrl ||
              matchingCreator.avatar ||
              matchingCreator.image,
          });
        }

        const normSlug = creatorSlug.toLowerCase().trim();
        const normSlugNoSpaces = normSlug.replace(/\s+/g, "");
        const mUsername = (matchingCreator?.username || creator?.username || "").toLowerCase().trim();
        const mName = (matchingCreator?.name || creator?.name || "").toLowerCase().trim();
        const mNameNoSpaces = mName.replace(/\s+/g, "");
        const mId = String(matchingCreator?.id || creator?.id || "");

        // Strict client-side filter to ensure only products belonging to this creator are shown
        const rawProducts: ExtendedProduct[] = response.products || [];
        const creatorProducts = rawProducts.filter((product: ExtendedProduct) => {
          // Exclude deleted or inactive products
          if (product.status === 'deleted' || product.is_active === false || (product as any).deleted === true) {
            return false;
          }

          const prodUsername = (product.creator_username || product.creator?.username || "").toLowerCase().trim();
          const prodName = (product.creator_name || product.creator?.name || "").toLowerCase().trim();
          const prodNameNoSpaces = prodName.replace(/\s+/g, "");
          const prodId = String(product.creator_id || (product.creator as any)?.id || "");

          // Match against slug, username, name, or id
          if (prodUsername) {
            if (
              prodUsername === normSlug ||
              prodUsername.replace(/\s+/g, "") === normSlugNoSpaces ||
              (mUsername && prodUsername === mUsername) ||
              (mNameNoSpaces && prodUsername === mNameNoSpaces)
            ) {
              return true;
            }
          }

          if (prodName) {
            if (
              prodName === normSlug ||
              prodNameNoSpaces === normSlugNoSpaces ||
              (mName && prodName === mName) ||
              (mNameNoSpaces && prodNameNoSpaces === mNameNoSpaces) ||
              (mUsername && prodNameNoSpaces === mUsername)
            ) {
              return true;
            }
          }

          if (prodId && prodId !== "0" && prodId !== "undefined" && prodId !== "null") {
            if (prodId === normSlug || (mId && prodId === mId)) {
              return true;
            }
          }

          return false;
        });

        if (appendMode) {
          setProducts((prev) => [...prev, ...creatorProducts]);
        } else {
          setProducts(creatorProducts);
        }

        setPagination((prev) => ({
          ...prev,
          total: creatorProducts.length,
          limit: customPagination.limit,
          offset: customPagination.offset,
        }));

        console.log(`API [Creator Products]: ${(performance.now() - startTime).toFixed(2)}ms`);

      } catch (error) {
        console.error("Failed to fetch creator products:", error);
      } finally {
        if (appendMode) {
          setLoadingMore(false);
        } else {
          setLoading(false);
        }
      }
    },
    [creatorSlug, creator]
  );

  const fetchCategories = useCallback(async () => {
    try {
      const start = performance.now();
      const response = await productAPI.getCategories({ creator: creatorSlug });
      setCategories(response.categories);
      console.log(`API [Categories]: ${(performance.now() - start).toFixed(2)}ms`);
    } catch (error) {
      console.error("Failed to fetch categories:", error);
    }
  }, [creatorSlug]);

  const fetchCreator = useCallback(async () => {
    try {
      const start = performance.now();
      
      const creatorsRes = await productAPI.getCreators();
      const list = creatorsRes.creators || [];
      const matchingCreator = list.find(
        (c: any) =>
          (c.username && c.username.toLowerCase() === creatorSlug.toLowerCase()) ||
          (c.name && c.name.replace(/\s+/g, "").toLowerCase() === creatorSlug.toLowerCase()) ||
          (c.id && String(c.id) === creatorSlug)
      );

      if (matchingCreator) {
        setCreator({
          id: matchingCreator.id,
          name: matchingCreator.name,
          username: matchingCreator.username,
          product_count: matchingCreator.product_count,
          profileImg:
            matchingCreator.profile_img ||
            matchingCreator.profileImg ||
            matchingCreator.profile_image ||
            matchingCreator.profileImage ||
            matchingCreator.avatar_url ||
            matchingCreator.avatarUrl ||
            matchingCreator.avatar ||
            matchingCreator.image,
        });
      } else {
        const response = await productAPI.getProducts({ creator: creatorSlug, limit: 1, offset: 0 });
        if (response.products.length > 0 && response.products[0].creator) {
          const creatorInfo = {
            id: response.products[0].creator.id || response.products[0].creator_id,
            name: response.products[0].creator.name || response.products[0].creator_name,
            username: response.products[0].creator.username || creatorSlug,
          };
          setCreator(creatorInfo);
        } else {
          setCreator({
            name: creatorSlug,
            username: creatorSlug,
          });
        }
      }

      console.log(`API [Creator Info]: ${(performance.now() - start).toFixed(2)}ms`);
    } catch (error) {
      console.error("Failed to fetch creator info:", error);
      setCreator({
        name: creatorSlug,
        username: creatorSlug,
      });
    }
  }, [creatorSlug]);

  // 1. Static Data Fetch - Strictly Once
  useEffect(() => {
    if (isStaticDataFetched.current) return;
    isStaticDataFetched.current = true;

    fetchCategories();
    fetchCreator();

    // Record real storefront view
    fetch('/api/creator/analytics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ creatorSlug }),
    }).catch(() => {});
  }, [creatorSlug, fetchCategories, fetchCreator]);

  // URL Sync for Category Filter
  useEffect(() => {
    const currentCategory = searchParams.get("category") || "";
    const currentSource = (searchParams.get("source") as "printful" | "shopify" | "all") || "all";
    const currentMinPrice = searchParams.get("minPrice") ? parseFloat(searchParams.get("minPrice")!) : undefined;
    const currentMaxPrice = searchParams.get("maxPrice") ? parseFloat(searchParams.get("maxPrice")!) : undefined;

    setFilters(prev => {
      if (
        prev.category === currentCategory &&
        prev.source === currentSource &&
        prev.minPrice === currentMinPrice &&
        prev.maxPrice === currentMaxPrice
      ) {
        return prev;
      }
      return {
        ...prev,
        category: currentCategory,
        source: currentSource,
        minPrice: currentMinPrice,
        maxPrice: currentMaxPrice
      };
    });
  }, [searchParams]);

  // 3. Main Data Fetch - De-duped Strict Mode Guard
  useEffect(() => {
    if (lastFetchedFiltersRef.current === creatorSlug) {
      return;
    }
    lastFetchedFiltersRef.current = creatorSlug;

    setPagination((prev) => ({ ...prev, offset: 0 }));
    fetchProducts(filters, { limit: 20, offset: 0 });
  }, [
    creatorSlug,
    fetchProducts,
    filters
  ]);

  // 4. Pagination Fetch (Load More)
  useEffect(() => {
    if (pagination.offset === 0) return;
    fetchProducts(filters, { limit: pagination.limit, offset: pagination.offset }, true);
  }, [pagination.offset, fetchProducts, filters, pagination.limit]);

  const updateURL = (updatedFilters: typeof filters) => {
    const params = new URLSearchParams();
    if (updatedFilters.category) params.set("category", updatedFilters.category);
    if (updatedFilters.source && updatedFilters.source !== "all")
      params.set("source", updatedFilters.source);
    if (updatedFilters.minPrice) params.set("minPrice", updatedFilters.minPrice.toString());
    if (updatedFilters.maxPrice) params.set("maxPrice", updatedFilters.maxPrice.toString());

    const newUrl = params.toString() ? `/${creatorSlug}?${params.toString()}` : `/${creatorSlug}`;
    window.history.replaceState({}, '', newUrl);
  };

  const handleFilterChange = (key: string, value: string | number | undefined) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    updateURL(newFilters);
  };

  const clearFilters = useCallback(() => {
    const cleared = {
      category: "",
      search: "",
      sortBy: "created_at",
      sortOrder: "DESC",
      source: "all" as const,
      minPrice: undefined,
      maxPrice: undefined,
    };
    setFilters(cleared);
    setActiveView(null);
    updateURL(cleared);
  }, [creatorSlug]);

  const hasActiveFilters = Boolean(
    filters.category ||
    activeView !== null ||
    filters.search ||
    filters.source !== "all" ||
    filters.minPrice !== undefined ||
    filters.maxPrice !== undefined
  );

  const handleViewChange = (view: ViewType) => {
    if (activeView === view) {
      // Toggle off if already selected
      setActiveView(null);
    } else {
      setActiveView(view);
      const sortConfig = {
        trending: { sortBy: "created_at", sortOrder: "DESC" },
        new: { sortBy: "created_at", sortOrder: "DESC" },
        popular: { sortBy: "base_price", sortOrder: "DESC" },
      };
      const newSort = sortConfig[view];
      setFilters((prev) => ({ ...prev, ...newSort }));
    }
  };

  const scrollCategories = (direction: "left" | "right") => {
    if (categoryScrollRef.current) {
      const scrollAmount = 200;
      categoryScrollRef.current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      });
    }
  };

  const getProductTagsList = (product: any): string[] => {
    const raw =
      product.tags ||
      product.productData?.tags ||
      product.details?.tags ||
      product.base_product?.tags;

    let list: string[] = [];
    if (Array.isArray(raw)) {
      list = raw;
    } else if (typeof raw === "string") {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) list = parsed;
        else list = raw.split(",").map((t: string) => t.trim());
      } catch {
        list = raw.split(",").map((t: string) => t.trim());
      }
    }
    return list.map((t) => String(t).toLowerCase().trim()).filter(Boolean);
  };

  const productHasTag = (product: any, targetTag: "trending" | "new" | "popular"): boolean => {
    const tags = getProductTagsList(product);
    const target = targetTag.toLowerCase().trim();
    return tags.some((t) => {
      if (t === target) return true;
      const words = t.split(/[\s,_\-]+/);
      return words.includes(target);
    });
  };

  const cleanCat = (str: string) => str.toLowerCase().trim().replace(/[-_&]/g, ' ');

  // Helper for resilient category matching
  const isCategoryMatch = (product: any, filterValue: string) => {
    if (!filterValue || filterValue === "all" || filterValue === "") return true;
    const target = cleanCat(filterValue);
    const prodCat = cleanCat(product.category || "");
    
    // Direct match
    if (prodCat === target) return true;

    // Specific gender/target rules to prevent cross-contamination (e.g. Men vs Women)
    if (target === "men" || target === "menswear") {
      if (prodCat.includes("women") || prodCat.includes("woman")) return false;
      return prodCat.includes("men") || prodCat.includes("man") || prodCat.startsWith("men") || prodCat.includes("menswear");
    }

    if (target === "women" || target === "womenswear") {
      return prodCat.includes("women") || prodCat.includes("woman") || prodCat.includes("womens") || prodCat.includes("womenswear");
    }

    if (target === "kids" || target === "kids & youth" || target === "youth") {
      return prodCat.includes("kid") || prodCat.includes("child") || prodCat.includes("youth") || prodCat.includes("baby") || prodCat.includes("toddler");
    }

    if (target === "unisex" || target === "everyday fits" || target === "fits") {
      return prodCat.includes("unisex") || prodCat.includes("everyday fits") || prodCat.includes("apparel") || prodCat.includes("fits");
    }

    if (target === "everyday essentials" || target === "accessories") {
      return prodCat.includes("access") || prodCat.includes("essential") || prodCat.includes("bag") || prodCat.includes("case") || prodCat.includes("hat") || prodCat.includes("sticker");
    }

    if (target === "home & studio" || target === "home & living" || target === "home") {
      return prodCat.includes("home") || prodCat.includes("living") || prodCat.includes("studio") || prodCat.includes("decor") || prodCat.includes("poster");
    }

    if (target === "drinkware studio" || target === "mugs & drinkware" || target === "mugs") {
      return prodCat.includes("mug") || prodCat.includes("drink") || prodCat.includes("bottle") || prodCat.includes("tumbler") || prodCat.includes("cup");
    }

    if (target === "footwear & kicks" || target === "shoes & socks" || target === "shoes" || target === "socks") {
      return prodCat.includes("shoe") || prodCat.includes("sock") || prodCat.includes("footwear") || prodCat.includes("kick");
    }

    // Exact or substring match on product category or tags
    if (prodCat.includes(target) || target.includes(prodCat)) return true;

    const rawTags = (product as any).tags;
    const tagsList: string[] = Array.isArray(rawTags)
      ? rawTags
      : typeof rawTags === "string"
      ? (rawTags as string).split(",")
      : [];
    return tagsList.some((t) => cleanCat(String(t)).includes(target));
  };

  // Compute categories dynamically from creator's active products
  const displayCategories = useMemo(() => {
    if (!products || products.length === 0) return categories;

    const counts: Record<string, { category: string; count: number }> = {};
    products.forEach((p) => {
      if (p.status === 'deleted' || p.is_active === false || (p as any).deleted === true) return;
      const cat = p.category?.trim();
      if (!cat) return;
      let displayCatName = cat;
      const lower = cat.toLowerCase();
      if (lower === "men") displayCatName = "Menswear";
      else if (lower === "women") displayCatName = "Womenswear";
      else if (lower === "unisex") displayCatName = "Everyday Fits";
      else if (lower === "kids") displayCatName = "Kids & Youth";
      else if (lower === "accessories") displayCatName = "Everyday Essentials";
      else if (lower === "home & living") displayCatName = "Home & Studio";
      else if (lower === "mugs & drinkware") displayCatName = "Drinkware Studio";
      else if (lower === "shoes & socks") displayCatName = "Footwear & Kicks";

      const key = cleanCat(displayCatName);
      if (!counts[key]) {
        counts[key] = { category: displayCatName, count: 0 };
      }
      counts[key].count += 1;
    });

    const list = Object.values(counts).map((item) => ({
      category: item.category,
      product_count: item.count,
    }));

    if (list.length > 0) {
      return list.sort((a, b) => b.product_count - a.product_count);
    }
    return categories;
  }, [products, categories]);

  const displayProducts = useMemo(() => {
    if (!products || products.length === 0) return [];

    // Step 1: Filter strictly by selected category, source, price
    let pool = products.filter((p) => {
      if (p.status === 'deleted' || p.is_active === false || (p as any).deleted === true) return false;
      if (filters.category && !isCategoryMatch(p, filters.category)) return false;
      if (filters.source && filters.source !== "all" && p.source !== filters.source) return false;
      if (filters.minPrice !== undefined && Number(p.base_price || 0) < filters.minPrice) return false;
      if (filters.maxPrice !== undefined && Number(p.base_price || 0) > filters.maxPrice) return false;
      return true;
    });

    // Step 2: Handle activeView (trending, new, popular)
    if (activeView === "trending" || activeView === "new" || activeView === "popular") {
      pool = pool.filter((p) => productHasTag(p, activeView));
    }

    // Step 3: Handle sorting
    if (filters.sortBy === "base_price" || filters.sortBy === "price") {
      const direction = filters.sortOrder === "DESC" ? -1 : 1;
      pool = [...pool].sort((a, b) => ((Number(a.base_price) || 0) - (Number(b.base_price) || 0)) * direction);
    } else if (filters.sortBy === "created_at") {
      const direction = filters.sortOrder === "DESC" ? -1 : 1;
      pool = [...pool].sort((a, b) => {
        const dateA = new Date(a.created_at || 0).getTime();
        const dateB = new Date(b.created_at || 0).getTime();
        return (dateA - dateB) * direction;
      });
    }

    return pool;
  }, [products, filters.category, filters.source, filters.minPrice, filters.maxPrice, filters.sortBy, filters.sortOrder, activeView]);

  if (!creator && !loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Creator Not Found</h2>
          <p className="text-white/60">The creator you're looking for doesn't exist.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-black text-white min-h-screen pt-1 sm:pt-4">
      <style>{`
        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }
        .filter-section-animate {
          animation: slideDown 0.5s ease-out;
        }
        .products-section-animate {
          animation: fadeIn 0.5s ease-out;
        }
      `}</style>

      {creator && (() => {
        const customBio = shopCustomisation?.bio || '';
        const customBanner = shopCustomisation?.banner_url || '';
        const customMobileBanner = shopCustomisation?.mobile_banner_url || customBanner;
        const parsedColors = (shopCustomisation?.accent_color || '#e5c158')
          .split(',')
          .map((c) => c.trim())
          .filter(Boolean);
        const customColor = parsedColors[0] || '#e5c158';
        const secondaryColor = parsedColors[1] || customColor;
        const tertiaryColor = parsedColors[2] || secondaryColor;
        return (
          <div
            className="w-full"
            style={{
              background: `linear-gradient(180deg, ${customColor}24 0%, ${secondaryColor}12 45%, transparent 100%)`,
            }}
          >
            <div className="max-w-7xl mx-auto px-4 pt-6 pb-4">
              {/* YouTube-style Rounded Banner (Desktop & Mobile) */}
              {(customBanner || customMobileBanner) && (
                <div
                  className="w-full h-40 sm:h-56 md:h-64 rounded-2xl overflow-hidden border-2 mb-6 shadow-xl"
                  style={{ borderColor: customColor }}
                >
                  {customBanner && (
                    <img
                      src={customBanner}
                      alt={`${creator.name} Shop Banner`}
                      className="hidden sm:block w-full h-full object-cover"
                    />
                  )}
                  {customMobileBanner && (
                    <img
                      src={customMobileBanner}
                      alt={`${creator.name} Mobile Shop Banner`}
                      className="block sm:hidden w-full h-full object-cover"
                    />
                  )}
                </div>
              )}

              {/* YouTube-style Channel Header Row */}
              <div
                className="rounded-2xl border p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5 backdrop-blur-md"
                style={{
                  borderColor: `${customColor}66`,
                  background: `linear-gradient(135deg, ${customColor}26 0%, ${secondaryColor}18 55%, ${tertiaryColor}14 100%)`,
                }}
              >
                <div className="flex items-start sm:items-center gap-4 sm:gap-5 min-w-0">
                  <div
                    className="w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden border-[3px] flex-shrink-0 bg-neutral-900 flex items-center justify-center shadow-lg"
                    style={{ borderColor: customColor }}
                  >
                    {creator.profileImg || creator.profile_img ? (
                      <img
                        src={creator.profileImg || creator.profile_img || ''}
                        alt={creator.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-2xl font-bold text-white">
                        {(creator.name || creator.username || 'L').charAt(0).toUpperCase()}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight truncate">
                      {creator.name}
                    </h1>
                    <p className="text-sm font-bold mt-0.5" style={{ color: customColor }}>
                      @{creator.username}
                    </p>
                    <p className="text-xs sm:text-sm text-gray-200 mt-2 max-w-2xl line-clamp-2">
                      {customBio || 'Exclusive drops and curated essentials.'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 flex-shrink-0">
                  <div
                    className="px-3.5 py-2 rounded-xl border text-center"
                    style={{ borderColor: `${customColor}55`, backgroundColor: `${customColor}1a` }}
                  >
                    <div className="text-base font-bold" style={{ color: customColor }}>{products.length}</div>
                    <div className="text-[10px] uppercase tracking-wider text-gray-300">Products</div>
                  </div>
                  <div
                    className="px-3.5 py-2 rounded-xl border text-center"
                    style={{ borderColor: `${secondaryColor}55`, backgroundColor: `${secondaryColor}1a` }}
                  >
                    <div className="text-base font-bold" style={{ color: secondaryColor }}>{displayCategories.length}</div>
                    <div className="text-[10px] uppercase tracking-wider text-gray-300">Categories</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      <div className="bg-black border-b border-white/10 relative z-40 filter-section-animate">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:py-8 overflow-visible">
          {/* Category Chips with Navigation Arrows */}
          <div className="mb-4 sm:mb-6">
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Left Arrow */}
              {showScrollArrows && (
                <button
                  onClick={() => scrollCategories("left")}
                  className="flex-shrink-0 p-2 rounded-lg border border-white/20 bg-white/5 text-white hover:bg-white/10 hover:border-white/40 transition-colors"
                  title="Scroll left"
                >
                  <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
              )}

              {/* Category Chips Container */}
              <div
                ref={categoryScrollRef}
                className="flex gap-2 items-center overflow-x-auto overflow-y-visible scrollbar-hide pb-2 xs:pb-0 flex-1"
              >
                <button
                  onClick={() => handleFilterChange("category", "")}
                  className={`px-3 sm:px-4 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-semibold border transition-all flex-shrink-0 whitespace-nowrap cursor-pointer ${
                    filters.category === ""
                      ? "bg-white text-black border-white"
                      : "border-white/30 text-white/80 hover:border-white/60"
                  }`}
                >
                  All
                </button>
                {displayCategories.map((cat) => {
                  const isSelected = cleanCat(filters.category) === cleanCat(cat.category);
                  return (
                    <button
                      key={cat.category}
                      onClick={() => handleFilterChange("category", isSelected ? "" : cat.category)}
                      className={`px-3 sm:px-4 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-semibold border transition-all flex-shrink-0 whitespace-nowrap cursor-pointer ${
                        isSelected
                          ? "bg-orange-500 text-white border-orange-500 shadow-md"
                          : "border-white/30 text-white/80 hover:border-white/60"
                      }`}
                    >
                      {cat.category} ({cat.product_count})
                    </button>
                  );
                })}
              </div>

              {/* Right Arrow */}
              {showScrollArrows && (
                <button
                  onClick={() => scrollCategories("right")}
                  className="flex-shrink-0 p-2 rounded-lg border border-white/20 bg-white/5 text-white hover:bg-white/10 hover:border-white/40 transition-colors"
                  title="Scroll right"
                >
                  <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
              )}
            </div>
          </div>

          {/* View Type Buttons */}
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 items-stretch sm:items-center sm:justify-end mb-4">
            <div className="flex gap-2 sm:gap-3 items-center overflow-x-auto overflow-y-visible scrollbar-hide pb-2 xs:pb-0 -mx-4 xs:mx-0 px-4 xs:px-0">
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl text-xs sm:text-sm font-semibold border transition-all flex items-center gap-1.5 flex-shrink-0 bg-red-500/10 border-red-500/30 text-red-400 hover:bg-red-500/20 hover:border-red-400 hover:text-red-300 cursor-pointer shadow-sm"
                  title="Clear all filters"
                >
                  <X className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  <span>Clear Filter</span>
                </button>
              )}
              <button
                onClick={() => handleViewChange("trending")}
                className={`px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl text-xs sm:text-sm font-semibold border transition-all flex items-center gap-2 flex-shrink-0 ${
                  activeView === "trending"
                    ? "bg-gray-800 text-white border-purple-500 shadow-[0_8px_20px_rgba(147,51,234,0.3)]"
                    : "bg-gray-800 text-white border-white/20 hover:border-purple-400/50 hover:bg-gray-700"
                }`}
                title="View trending products"
              >
                <TrendingUp
                  className={`w-4 h-4 sm:w-4 sm:h-4 ${
                    activeView === "trending" ? "text-purple-500" : "text-white/60"
                  }`}
                />
                <span className="font-normal">Trending</span>
              </button>
              <button
                onClick={() => handleViewChange("new")}
                className={`px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl text-xs sm:text-sm font-semibold border transition-all flex items-center gap-2 flex-shrink-0 ${
                  activeView === "new"
                    ? "bg-gray-800 text-white border-blue-500 shadow-[0_8px_20px_rgba(59,130,246,0.3)]"
                    : "bg-gray-800 text-white border-white/20 hover:border-blue-400/50 hover:bg-gray-700"
                }`}
                title="View new arrivals"
              >
                <Zap
                  className={`w-4 h-4 sm:w-4 sm:h-4 ${
                    activeView === "new" ? "text-blue-500" : "text-white/60"
                  }`}
                />
                <span className="font-normal">New</span>
              </button>
              <button
                onClick={() => handleViewChange("popular")}
                className={`px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl text-xs sm:text-sm font-semibold border transition-all flex items-center gap-2 flex-shrink-0 ${
                  activeView === "popular"
                    ? "bg-gray-800 text-white border-red-500 shadow-[0_8px_20px_rgba(220,38,38,0.3)]"
                    : "bg-gray-800 text-white border-white/20 hover:border-red-400/50 hover:bg-gray-700"
                }`}
                title="View popular products"
              >
                <Heart
                  className={`w-4 h-4 sm:w-4 sm:h-4 ${
                    activeView === "popular" ? "text-red-500" : "text-white/60"
                  }`}
                />
                <span className="font-normal">Popular</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6 sm:py-8 products-section-animate">
        {loading ? (
          <ProductsLoading message="Discovering creator's products..." />
        ) : displayProducts.length === 0 ? (
          <NoProductsFound clearFilters={clearFilters} />
        ) : (
          <>
            <ProductsGrid products={displayProducts} />

            <ProductsPagination
              hasNext={pagination.hasNext}
              loading={loadingMore}
              onLoadMore={() => {
                setPagination((prev) => ({
                  ...prev,
                  offset: prev.offset + prev.limit,
                }));
              }}
            />
          </>
        )}
      </div>
    </div>
  );
}

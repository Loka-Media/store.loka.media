"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface TrendingProductsSliderProps {
  categories?: any[];
  onCreateProduct?: (product: any) => void;
}

const FALLBACK_TRENDING_PRODUCTS = [
  {
    id: 6,
    title: "Signature Classic Heavyweight Cotton T-Shirt",
    brand: "Loka Signature",
    category: "T-SHIRTS & TOPS",
    images: ["https://images.printify.com/66d81786ae1f0775ec0aef82"],
  },
  {
    id: 12582,
    title: "Signature EVA Foam Rubber Shoes - All-Over Print",
    brand: "Loka Signature",
    category: "FOOTWEAR & KICKS",
    images: ["https://images.printify.com/6aa809e11772e9d041084bc0"],
  },
  {
    id: 441,
    title: "Signature Ceramic Mug (EU)",
    brand: "Loka Signature",
    category: "DRINKWARE",
    images: ["https://images.printify.com/66cc6fc9942f636fe20fcd26"],
  },
  {
    id: 66,
    title: "Signature Classic Full-Zip Fleece Hoodie",
    brand: "Loka Signature",
    category: "HOODIES & SWEATSHIRTS",
    images: ["https://images.printify.com/66fcec9188b304773601e0b2"],
  },
  {
    id: 2394,
    title: "Signature Classic Mainstreet Heavyweight Hooded Sweatshirt",
    brand: "Loka Signature",
    category: "HOODIES & SWEATSHIRTS",
    images: ["https://images.printify.com/69f0979ccd5b0030310edf47"],
  },
  {
    id: 68,
    title: "Signature Ceramic Mug 11oz",
    brand: "Loka Signature",
    category: "DRINKWARE",
    images: ["https://images.printify.com/66c42e5361b2691da8085442"],
  },
  {
    id: 530,
    title: "Signature Pewter Snowflake Ornament",
    brand: "Loka Signature",
    category: "EVERYDAY ESSENTIALS",
    images: ["https://images.printify.com/66f4fb317a0f7a1aac0a3382"],
  },
  {
    id: 277,
    title: "Signature Wall Clock",
    brand: "Loka Signature",
    category: "HOME & STUDIO",
    images: ["https://images.printify.com/66e81e63ea1b40da7a0be554"],
  },
];

export default function TrendingProductsSlider({
  categories = [],
  onCreateProduct,
}: TrendingProductsSliderProps) {
  const router = useRouter();
  const [products, setProducts] = useState<any[]>(FALLBACK_TRENDING_PRODUCTS);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let mounted = true;
    Promise.all([
      fetch("/api/printify/catalog/categories/1/products?limit=15").then((r) => (r.ok ? r.json() : null)).catch(() => null),
      fetch("/api/printify/catalog/categories/2/products?limit=15").then((r) => (r.ok ? r.json() : null)).catch(() => null),
    ]).then(([res1, res2]) => {
      if (!mounted) return;
      const list1 = Array.isArray(res1?.products) ? res1.products : Array.isArray(res1?.data) ? res1.data : Array.isArray(res1) ? res1 : [];
      const list2 = Array.isArray(res2?.products) ? res2.products : Array.isArray(res2?.data) ? res2.data : Array.isArray(res2) ? res2 : [];
      const combined = [...list1, ...list2].filter((p) => p && p.id);
      if (combined.length > 0) {
        // Sort by lowest price first
        combined.sort((a, b) => {
          const pa = Number(a.min_price ?? a.base_price ?? a.price ?? 999999);
          const pb = Number(b.min_price ?? b.base_price ?? b.price ?? 999999);
          return pa - pb;
        });
        setProducts(combined.slice(0, 10));
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  if (!loading && products.length === 0) return null;

  const handleCardClick = (prod: any) => {
    if (prod?.id) {
      router.push(`/dashboard/creator/canvas?blueprintId=${prod.id}`);
    } else if (onCreateProduct) {
      onCreateProduct(prod);
    }
  };

  return (
    <div className="mb-10 sm:mb-12">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-base sm:text-xl font-bold text-white flex flex-wrap items-center gap-2">
            <span>🔥 Trending Products</span>
          </h2>
          <p className="text-xs text-white/55 mt-0.5">
            Most popular, widely available &amp; affordable products to launch your brand fast
          </p>
        </div>
      </div>

      {loading ? (
        <div className="flex gap-3.5 sm:gap-4 overflow-x-auto scrollbar-hide pb-3">
          {[1, 2, 3, 4, 5].map((n) => (
            <div
              key={n}
              className="w-[180px] sm:w-[220px] md:w-[245px] flex-shrink-0 rounded-xl sm:rounded-2xl bg-white/5 border border-white/10 animate-pulse overflow-hidden"
            >
              <div className="aspect-square bg-white/10" />
              <div className="p-3.5 space-y-2">
                <div className="h-3 bg-white/10 rounded w-1/2" />
                <div className="h-4 bg-white/10 rounded w-3/4" />
                <div className="h-3 bg-white/10 rounded w-2/3" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex gap-3.5 sm:gap-4 overflow-x-auto scrollbar-hide pb-3 snap-x snap-mandatory">
          {products.map((prod: any, idx: number) => {
            const title = prod.title || prod.name || "Product";
            const catImg = categories[idx % Math.max(categories.length, 1)]?.image_url || categories[idx % Math.max(categories.length, 1)]?.image;
            const rawImg = Array.isArray(prod.images) ? prod.images[0] : null;
            const apiImg = typeof rawImg === "string" ? rawImg : rawImg?.src || rawImg?.url;
            const img =
              apiImg ||
              prod.image_url ||
              prod.image ||
              catImg ||
              "/placeholder-product.png";
            const brand = prod.brand || "Loka Signature";
            const categoryLabel = (prod.category || prod.model || "APPAREL").toUpperCase();

            return (
              <button
                key={prod.id || title}
                type="button"
                onClick={() => handleCardClick(prod)}
                className="w-[180px] sm:w-[220px] md:w-[245px] flex-shrink-0 snap-start text-left bg-black border border-white/15 hover:border-primary/60 rounded-xl sm:rounded-2xl overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_15px_35px_rgba(var(--primary-rgb),0.25)] cursor-pointer group flex flex-col"
              >
                <div className="aspect-square w-full relative overflow-hidden bg-neutral-900">
                  <img
                    src={img}
                    alt={title}
                    onError={(e) => {
                      const target = e.currentTarget as HTMLImageElement;
                      if (catImg && target.src !== catImg) {
                        target.src = catImg;
                      } else {
                        target.src = "/placeholder-product.png";
                      }
                    }}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <span className="absolute top-2.5 right-2.5 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-black/80 text-primary border border-primary/40 backdrop-blur-sm shadow-sm">
                    {["Best Seller", "Top Margin", "Quick Launch", "Trending", "Creator Pick", "Fan Favorite", "Hot Drop"][idx % 7]}
                  </span>
                </div>
                <div className="p-3.5 flex-1 flex flex-col justify-between w-full">
                  <div>
                    <p className="text-[10px] font-semibold tracking-wider text-white/50 uppercase mb-1 line-clamp-1">
                      {categoryLabel}
                    </p>
                    <h3 className="!text-[18px] font-bold text-white group-hover:text-primary transition-colors line-clamp-2 leading-snug">
                      {title}
                    </h3>
                  </div>
                  <div className="mt-3 pt-2 border-t border-white/10 flex items-center justify-between text-[11px]">
                    <span className="text-white/50">Click to design</span>
                    <span className="font-bold text-primary">Design →</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

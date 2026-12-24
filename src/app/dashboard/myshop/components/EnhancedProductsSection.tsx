"use client";

import { Package, Plus, Loader2, ArrowRight } from "lucide-react";
import Link from "next/link";
import GradientTitle from "@/components/ui/GradientTitle";
import { useAuth } from "@/contexts/AuthContext";
import EnhancedProductCard from "./EnhancedProductCard";
import CreativeLoader from "@/components/CreativeLoader";

interface CreatorProduct {
  id: number;
  is_active?: boolean;
  thumbnail_url: string;
  name: string;
  min_price: number;
  max_price: number;
  variant_count: number;
}

interface ProductsSectionProps {
  products: CreatorProduct[];
  loading: boolean;
  onDelete: (productId: number) => void;
}

export function EnhancedProductsSection({ products, loading, onDelete }: ProductsSectionProps) {
  const { user } = useAuth();
  const activeSlug =
    typeof window !== "undefined" ? localStorage.getItem("active_shop_slug") : null;
  const isSecondaryStore =
    Boolean(activeSlug && user?.username && activeSlug.toLowerCase() !== user.username.toLowerCase());
  const displayedProducts = isSecondaryStore
    ? products.filter((p: any) => (p.shop_slug || "").toLowerCase() === activeSlug!.toLowerCase())
    : products;

  return (
    <div className="border-t border-white/10 pt-12">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <GradientTitle
          text="Your Products"
          size="sm"
          className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl"
        />

        {displayedProducts.length > 0 && (
          <Link
            href="/dashboard/myshop/products"
            className="w-full sm:w-auto inline-flex items-center justify-center
                 px-5 sm:px-8
                 py-3 sm:py-4
                 bg-primary
                 text-black
                 font-medium
                 rounded-full
                 hover:bg-primary-hover
                 transition-all
                 duration-300
                 text-sm sm:text-base lg:text-lg
                 whitespace-nowrap"
          >
            View All {products.length} Products
          </Link>
        )}
      </div>

      {loading ? (
        <CreativeLoader variant="product" message="Loading your products..." />
      ) : displayedProducts.length === 0 ? (
        <div className="gradient-border-white-bottom p-8 sm:p-12 flex flex-col items-center justify-center text-center">
          <div className="text-orange-400 mb-6">
            <Package className="mx-auto h-16 w-16 sm:h-20 sm:w-20" />
          </div>
          <h3 className="text-2xl sm:text-3xl font-bold text-white mb-3">
            No products created yet
          </h3>
          <p className="text-sm sm:text-base text-gray-400 max-w-md mb-8">
            Get started by creating your first product and bring your ideas to life!
          </p>
          <Link
            href="/dashboard/myshop/catalog"
            className="inline-flex items-center px-6 sm:px-8 py-3 sm:py-4 bg-primary hover:bg-primary-hover text-black rounded-lg font-bold hover:shadow-[0_10px_30px_rgba(var(--primary-rgb),0.3)] transition-all text-sm sm:text-base"
          >
            <Plus className="w-5 h-5 sm:w-6 sm:h-6 mr-2" />
            Create Your First Product
          </Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
            {displayedProducts.slice(0, 8).map((product) => (
              <EnhancedProductCard key={product.id} product={product} onDelete={onDelete} />
            ))}
          </div>

          {!loading && products.length > 8 && (
            <div className="mt-10 text-center">
              <Link
                href="/dashboard/myshop/products"
                className="inline-flex items-center px-6 sm:px-8 py-3 sm:py-4 bg-white/10 border border-white/20 text-white font-bold rounded-lg hover:bg-white/20 transition-all text-sm sm:text-base"
              >
                View All {displayedProducts.length} Products
                <ArrowRight className="w-5 h-5 ml-2" />
              </Link>
            </div>
          )}
        </>
      )}
    </div>
  );
}

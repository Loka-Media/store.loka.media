'use client';

import {
  Edit,
  Trash2,
  ExternalLink
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ConfirmationDialog } from '@/components/ui/ConfirmationDialog';
import { productAPI, cartAPI } from '@/lib/api';
import { createProductSlug, getValidImageUrl } from '@/lib/utils';
import { sanitizeProductTitle } from '@/lib/productSanitizer';
import { useGlobalMarkup } from '@/contexts/GlobalMarkupContext';
import { useCurrency } from '@/contexts/CurrencyContext';

interface CreatorProduct {
  id: number;
  status?: string;
  is_active?: boolean;
  thumbnail_url: string;
  name: string;
  min_price: number;
  max_price: number;
  variant_count: number;
  creator_name?: string;
  creator_username?: string;
  base_price?: number | string;
  markup_percentage?: number;
  category?: string;
}

export default function EnhancedProductCard({ product, onDelete }: { product: CreatorProduct, onDelete: (productId: number) => void }) {
  const router = useRouter();
  const [buyingSample, setBuyingSample] = useState(false);

  useEffect(() => {
    router.prefetch('/cart');
  }, [router]);
  const { getProductPriceRange } = useGlobalMarkup();
  const { formatPrice } = useCurrency();
  
  const { minPrice: minSellingPrice, maxPrice: maxSellingPrice } = getProductPriceRange(product, product.category);

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [showStatusConfirmDialog, setShowStatusConfirmDialog] = useState(false);
  const [newStatus, setNewStatus] = useState<boolean | null>(null);
  const [localStatus, setLocalStatus] = useState(product.status === "active" || product.is_active);
  const [imgError, setImgError] = useState(false);
  const productHref = `/products/${createProductSlug(product.name, product.id)}`;

  const imageUrl = getValidImageUrl(product);

  const handleDelete = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    onDelete(product.id);
    setIsDeleteDialogOpen(false);
  };

  const handleStatusChange = (status: boolean) => {
    setNewStatus(status);
    setShowStatusConfirmDialog(true);
  };

  const confirmStatusChange = async () => {
    if (newStatus !== null) {
      try {
        await productAPI.updateProductStatus(product.id, newStatus);
        setLocalStatus(newStatus);
      } catch (error) {
        console.error('Error updating product status:', error);
      } finally {
        setShowStatusConfirmDialog(false);
        setNewStatus(null);
      }
    }
  };

  const productTags = (() => {
    let raw: any =
      (product as any).tags ||
      (product as any).tag ||
      (product as any).tags_list ||
      (product as any).product_data?.tags ||
      (product as any).productData?.tags ||
      (product as any).details?.tags ||
      (product as any).base_product?.tags;

    let list: string[] = [];
    if (Array.isArray(raw)) {
      list = raw;
    } else if (typeof raw === 'string') {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) list = parsed;
        else list = raw.split(',').map((t: string) => t.trim());
      } catch (e) {
        list = raw.split(',').map((t: string) => t.trim());
      }
    }
    return list.filter(Boolean);
  })();

  const getTagBadgeConfig = (tag: string) => {
    const normalized = tag.toLowerCase().trim();
    if (normalized.includes('trending')) {
      return { label: 'Trending', icon: '📈', className: 'bg-purple-600/90 text-white border-purple-400/50 shadow-purple-500/30' };
    }
    if (normalized.includes('new')) {
      return { label: 'New', icon: '✨', className: 'bg-blue-600/90 text-white border-blue-400/50 shadow-blue-500/30' };
    }
    if (normalized.includes('popular')) {
      return { label: 'Popular', icon: '🔥', className: 'bg-red-600/90 text-white border-red-400/50 shadow-red-500/30' };
    }
    return { label: tag, icon: '🏷️', className: 'bg-gray-800/90 text-white border-gray-600/50' };
  };

  return (
    <>
      <div
        role="link"
        tabIndex={0}
        onClick={() => router.push(productHref)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            router.push(productHref);
          }
        }}
        className="gradient-border-white-bottom overflow-hidden group cursor-pointer flex flex-col h-full hover:shadow-[0_20px_60px_rgba(var(--primary-rgb),0.3)] transition-all duration-300"
      >
        {/* Image Container */}
        <div className="w-full relative overflow-hidden bg-gradient-to-br from-gray-800 to-black" style={{ aspectRatio: '1/1' }}>
          {/* Tag Badges */}
          {productTags.length > 0 && (
            <div className="absolute bottom-2 sm:bottom-3 left-2 sm:left-3 z-10 flex flex-wrap gap-1 max-w-[70%]">
              {productTags.slice(0, 2).map((tag, idx) => {
                const config = getTagBadgeConfig(tag);
                return (
                  <span
                    key={idx}
                    className={`inline-flex items-center px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-bold border backdrop-blur-md shadow-md ${config.className}`}
                  >
                    <span className="mr-1 text-[11px]">{config.icon}</span>
                    <span>{config.label}</span>
                  </span>
                );
              })}
            </div>
          )}
          {imgError ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-gray-900 to-black">
              <div className="w-16 h-16 rounded-2xl bg-gray-800 flex items-center justify-center mb-2">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <span className="text-xs text-gray-500">Image unavailable</span>
            </div>
          ) : (
            <Image
              src={imageUrl}
              alt={product.name}
              fill
              unoptimized
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              onError={() => setImgError(true)}
            />
          )}

          {/* Status badge (clickable toggle) */}
          <div className="absolute top-2 sm:top-3 right-2 sm:right-3 z-10">
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handleStatusChange(!localStatus);
              }}
              title={`Click to ${localStatus ? 'deactivate' : 'activate'}`}
              className={`inline-flex items-center px-2 sm:px-3 py-1 sm:py-1.5 rounded-xl text-xs font-semibold shadow-sm cursor-pointer hover:opacity-90 transition-opacity ${localStatus
                ? 'bg-primary border border-primary/50 text-black'
                : 'bg-red-500 border border-red-600 text-white'
              }`}
            >
              <span className="sm:hidden">{localStatus ? '✓' : '✕'}</span>
              <span className="hidden sm:inline">{localStatus ? 'Active' : 'Inactive'}</span>
            </button>
          </div>
          <div className="absolute bottom-2 sm:bottom-3 right-2 sm:right-3 z-10">
            <span className="text-xs font-medium bg-black text-white px-2.5 py-1 rounded-xl">
              {product.variant_count} variants
            </span>
          </div>
          {/* Action buttons overlay */}
          <div className="absolute top-2 sm:top-3 left-2 sm:left-3 flex gap-1 sm:space-x-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-300 z-10">
            <Link
              href={productHref}
              target="_blank"
              className="p-1.5 sm:p-2.5 bg-black/60 hover:bg-primary hover:text-black border border-white/20 text-white rounded-lg transition-all duration-300"
              title="View Product"
              onClick={(e) => e.stopPropagation()}
            >
              <ExternalLink className="w-3 sm:w-4 h-3 sm:h-4" />
            </Link>
            <Link
              href={`/dashboard/creator/canvas?productId=${product.id}`}
              className="p-1.5 sm:p-2.5 bg-black/60 hover:bg-blue-500 border border-white/20 text-white rounded-lg transition-all duration-300"
              title="Edit Product"
              onClick={(e) => e.stopPropagation()}
            >
              <Edit className="w-3 sm:w-4 h-3 sm:h-4" />
            </Link>
            <button
              onClick={handleDelete}
              className="p-1.5 sm:p-2.5 bg-black/60 hover:bg-red-500 border border-white/20 text-white rounded-lg transition-all duration-300"
              title="Delete Product"
            >
              <Trash2 className="w-3 sm:w-4 h-3 sm:h-4" />
            </button>
          </div>
        </div>

        {/* Content Section */}
        <div className="p-4 sm:p-6 flex flex-col flex-1 bg-black">
          {product.creator_name && (
            <span className="text-[10px] text-gray-500 font-medium uppercase text-center mb-1 tracking-wider block">
              by {product.creator_name}
            </span>
          )}
          <h3 className="font-extrabold text-center text-sm text-white truncate mb-2 group-hover:text-primary transition-colors line-clamp-2 tracking-tight">
            {sanitizeProductTitle(product.name)}
          </h3>
          <div className="flex items-center justify-center mb-3 flex-wrap gap-2">
            <span className="text-sm sm:text-base font-bold text-cyan-400">
              {formatPrice(minSellingPrice)}
              {maxSellingPrice > minSellingPrice && (
                <span className="text-xs text-gray-400 font-normal ml-1">- {formatPrice(maxSellingPrice)}</span>
              )}
            </span>

          </div>
          <div className="mt-auto pt-3 sm:pt-4">
            <button
              type="button"
              disabled={buyingSample}
              onClick={async (e) => {
                e.stopPropagation();
                if (buyingSample) return;
                setBuyingSample(true);
                try {
                  let variantId = (product as any).variants?.[0]?.id || (product as any).default_variant_id;
                  if (!variantId) {
                    const res: any = await productAPI.getProduct(String(product.id));
                    const detail = res?.data || res?.product || res;
                    variantId = detail?.variants?.[0]?.id;
                  }
                  if (!variantId) {
                    router.push(`/products/${createProductSlug(product.name, product.id)}`);
                    return;
                  }
                  await cartAPI.addToCart(Number(variantId), 1);
                  window.location.href = '/cart';
                } catch {
                  router.push(`/products/${createProductSlug(product.name, product.id)}`);
                } finally {
                  setBuyingSample(false);
                }
              }}
              className="w-full border border-primary hover:bg-primary/10 rounded-full
                  py-2
                  sm:py-2.5
                  md:py-3
                  lg:py-3
                  xl:py-3
                  text-center transition-colors disabled:opacity-50"
            >
              <span className="text-primary
                     text-[11px]
                     sm:text-xs
                     md:text-sm
                     lg:text-sm
                     xl:text-base
                     font-semibold">
                {buyingSample ? 'Adding...' : 'Buy a Sample'}
              </span>
            </button>
          </div>
        </div>
      </div>

      <ConfirmationDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={confirmDelete}
        title="Are you sure?"
        description={`This will permanently delete the product "${product.name}". This action cannot be undone.`}
      />
      <ConfirmationDialog
        isOpen={showStatusConfirmDialog}
        onClose={() => setShowStatusConfirmDialog(false)}
        onConfirm={confirmStatusChange}
        title={`Confirm ${newStatus ? "Activation" : "Deactivation"}`}
        description={`Are you sure you want to ${newStatus ? "activate" : "deactivate"
          } this product?`}
      />
    </>
  );
}

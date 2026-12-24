"use client";

import { useCreatorDashboard } from "./hooks/useCreatorDashboard";
import { EnhancedDashboardHeader } from "./components/EnhancedDashboardHeader";
import { EnhancedStatsCards } from "./components/EnhancedStatsCards";
import { EnhancedQuickActions } from "./components/EnhancedQuickActions";
import { EnhancedAnalyticsSection } from "./components/EnhancedAnalyticsSection";
import { ShopCustomisationSection } from "./components/ShopCustomisationSection";
import { EnhancedProductsSection } from "./components/EnhancedProductsSection";
import Navigation from "@/components/Navigation";
import CreatorProtectedRoute from "@/components/CreatorProtectedRoute";

export default function CreatorDashboard() {
  const { 
    user, 
    connection, 
    products, 
    loading, 
    stats, 
    creators,
    selectedCreatorId,
    setSelectedCreatorId,
    handleConnectPrintful, 
    deleteProduct 
  } = useCreatorDashboard();

  return (
    <CreatorProtectedRoute>
      <div className="min-h-screen bg-black text-white">
        <Navigation />

        <div className="max-w-7xl mx-auto pb-12 px-3 sm:px-4 md:px-6 lg:px-8 py-6 sm:py-8">
          <EnhancedDashboardHeader
            connection={connection}
            onConnectPrintful={handleConnectPrintful}
            creatorUsername={user?.username || user?.name || ""}
          />

          <div className="mt-8 sm:mt-12">
            {(() => {
              const activeSlug =
                typeof window !== "undefined" ? localStorage.getItem("active_shop_slug") : null;
              const isSecondaryStore = Boolean(
                activeSlug && user?.username && activeSlug.toLowerCase() !== user.username.toLowerCase()
              );
              const displayedProducts = isSecondaryStore
                ? products.filter((p: any) => (p.shop_slug || "").toLowerCase() === activeSlug!.toLowerCase())
                : products;
              const displayedStats = isSecondaryStore
                ? {
                    ...stats,
                    totalProducts: displayedProducts.length,
                    activeProducts: displayedProducts.filter((p: any) => p.is_active || p.status === "active").length,
                    totalSales: 0,
                    totalRevenue: 0,
                  }
                : stats;

              return (
                <>
                  <EnhancedStatsCards stats={displayedStats} />
                  <EnhancedQuickActions />
                  <EnhancedAnalyticsSection selectedCreatorId={selectedCreatorId} stats={displayedStats} />
                  <ShopCustomisationSection />
                  <EnhancedProductsSection products={displayedProducts} loading={loading} onDelete={deleteProduct} />
                </>
              );
            })()}
          </div>
        </div>
      </div>
    </CreatorProtectedRoute>
  );
}

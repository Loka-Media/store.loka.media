"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";

function CustomerSignupContent() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  // Temporarily redirect all customer signup visits to creator signup
  useEffect(() => {
    router.replace('/auth/signup/creator');
  }, [router]);

  // Redirect if user is already logged in
  useEffect(() => {
    if (!authLoading && user) {
      if (user.role === 'creator') {
        router.replace('/dashboard/creator');
      } else {
        router.replace('/products');
      }
    }
  }, [user, authLoading, router]);

  // Temporarily hidden: Customer signup form (redirecting to Creator signup)
  return (
    <div className="min-h-[calc(100vh-4rem)] bg-black flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

CustomerSignupContent.displayName = "CustomerSignupContent";

export default function CustomerSignupPage() {
  return <CustomerSignupContent />;
}

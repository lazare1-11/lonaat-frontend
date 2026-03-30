/**
 * Auth Guard Hook - Protects routes from unauthorized access
 * DEPRECATED: Use AuthContext loading guard pattern instead
 */

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";

export const useAuthGuard = () => {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [loading, user, router]);
  
  return { loading };
};

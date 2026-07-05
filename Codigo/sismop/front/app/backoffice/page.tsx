"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import ProtectedRoute from "@/components/Common/ProtectedRoute";

export default function BackofficeHome() {
  const router = useRouter();

  useEffect(() => {
    // Redireciona automaticamente para a página de usuários
    router.replace("/backoffice/users");
  }, [router]);

  return (
    <ProtectedRoute requiredRole="BACKOFFICE">
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-300">Redirecionando...</p>
        </div>
      </div>
    </ProtectedRoute>
  );
}



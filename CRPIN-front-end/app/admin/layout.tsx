"use client";
import type React from "react";
import { AdminHeader } from "@/components/admin/admin-header";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import {  QueryClientProvider} from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import toast, { Toaster } from "react-hot-toast";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Loader2 } from "lucide-react";
import { authHooks } from "@/react-query/useAuth";
import { queryClient } from "@/lib/queryClient";



export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const authHook=authHooks();
  const router = useRouter();
  const { data: existingToken, isLoading } = authHook.useTokenDecodeAuto();

  useEffect(() => {
    if (!isLoading && !existingToken) {
      router.push("/login");
    }
  }, [isLoading, existingToken, router]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }
  if (!existingToken) {
    return ;
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Toaster position="top-center" reverseOrder={false} />
      <AdminHeader />
      <div className="flex flex-1">
        <AdminSidebar />
        <main className="flex-1 p-6 md:p-8">
          <QueryClientProvider client={queryClient}>
            {children}
            <ReactQueryDevtools initialIsOpen={false} />
          </QueryClientProvider>
        </main>
      </div>
    </div>
  );
}

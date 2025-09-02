// app/resetpassword/page.tsx
import { Suspense } from "react"
import ResetPasswordClient from "@/components/ui/ResetPasswordClient"
import { Skeleton } from "@/components/ui/skeleton"

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12 dark:bg-gray-900">
          <div className="w-full max-w-md space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-10 w-1/2" />
          </div>
        </div>
      }
    >
      <ResetPasswordClient />
    </Suspense>
  )
}
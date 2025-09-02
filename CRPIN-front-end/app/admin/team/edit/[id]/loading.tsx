import { Skeleton } from "@/components/ui/skeleton"

export default function EditTeamMemberLoading() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-10 w-32" />
      </div>

      <div className="rounded-lg border shadow-sm">
        <div className="p-6">
          <Skeleton className="mb-4 h-8 w-64" />
          <Skeleton className="mb-8 h-4 w-full max-w-md" />

          <div className="space-y-8">
            {/* Basic Information */}
            <div>
              <Skeleton className="mb-4 h-6 w-40" />
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="space-y-2">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-10 w-full" />
                  </div>
                ))}
              </div>
            </div>

            {/* Bio */}
            <div>
              <Skeleton className="mb-4 h-6 w-32" />
              <div className="space-y-6">
                <div className="space-y-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-20 w-full" />
                </div>
                <div className="space-y-2">
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-32 w-full" />
                </div>
              </div>
            </div>

            {/* Lists */}
            {[...Array(3)].map((_, i) => (
              <div key={i} className="space-y-4">
                <Skeleton className="mb-2 h-6 w-36" />
                <div className="space-y-2">
                  {[...Array(2)].map((_, j) => (
                    <Skeleton key={j} className="h-16 w-full" />
                  ))}
                </div>
                <Skeleton className="h-40 w-full" />
              </div>
            ))}

            <div className="flex justify-end gap-3">
              <Skeleton className="h-10 w-24" />
              <Skeleton className="h-10 w-40" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

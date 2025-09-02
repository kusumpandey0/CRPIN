import { Skeleton } from "@/components/ui/skeleton"

export default function LoadingDownloadsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Skeleton className="h-8 w-[250px]" />
          <Skeleton className="h-4 w-[350px] mt-2" />
        </div>
        <Skeleton className="h-10 w-[150px]" />
      </div>

      <div className="mb-8 grid gap-6 md:grid-cols-3">
        <div className="md:col-span-2">
          <Skeleton className="h-10 w-full" />
        </div>
        <div>
          <Skeleton className="h-10 w-full" />
        </div>
      </div>

      <div className="flex justify-center">
        <Skeleton className="h-10 w-[200px] mb-8" />
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {Array(6)
          .fill(null)
          .map((_, i) => (
            <div key={i} className="border rounded-lg p-6 space-y-4">
              <div className="flex items-center justify-between">
                <Skeleton className="h-10 w-10 rounded-full" />
                <div className="flex gap-2">
                  <Skeleton className="h-8 w-8" />
                  <Skeleton className="h-8 w-8" />
                </div>
              </div>
              <div className="flex items-center justify-between">
                <Skeleton className="h-6 w-[100px] rounded-full" />
                <Skeleton className="h-4 w-[80px]" />
              </div>
              <Skeleton className="h-6 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-[80%]" />
              <div className="flex items-center justify-between pt-4">
                <Skeleton className="h-4 w-[100px]" />
                <Skeleton className="h-9 w-[100px]" />
              </div>
            </div>
          ))}
      </div>
    </div>
  )
}

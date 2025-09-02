import { Skeleton } from "@/components/ui/skeleton"

export default function VolunteerLoading() {
  return (
    <div className="flex min-h-screen flex-col">
      {/* Hero Section Skeleton */}
      <section className="bg-gradient-to-r from-blue-50 to-indigo-50 py-16 md:py-24">
        <div className="container">
          <div className="mx-auto max-w-3xl text-center">
            <Skeleton className="mx-auto h-12 w-3/4 rounded-lg" />
            <Skeleton className="mx-auto mt-6 h-20 w-full rounded-lg" />
          </div>
        </div>
      </section>

      {/* Opportunities Section Skeleton */}
      <section className="py-16">
        <div className="container">
          <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <Skeleton className="h-10 w-full md:max-w-md" />
            <div className="flex gap-2">
              <Skeleton className="h-10 w-40" />
              <Skeleton className="h-10 w-40" />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
            {/* Filters Sidebar Skeleton */}
            <div className="hidden md:block">
              <Skeleton className="h-[400px] w-full rounded-lg" />
            </div>

            {/* Opportunities List Skeleton */}
            <div className="md:col-span-3">
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {Array(6)
                  .fill(0)
                  .map((_, i) => (
                    <Skeleton key={i} className="h-[400px] w-full rounded-lg" />
                  ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

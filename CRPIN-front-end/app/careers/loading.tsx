import { Skeleton } from "@/components/ui/skeleton"

export default function Loading() {
  return (
    <div className="container mx-auto px-4 py-12">
      {/* Hero Section Skeleton */}
      <section className="mb-16">
        <div className="mx-auto max-w-3xl">
          <Skeleton className="h-12 w-3/4 rounded-lg" />
          <Skeleton className="mt-6 h-20 w-full rounded-lg" />
          <div className="mt-8 flex justify-center">
            <Skeleton className="h-10 w-40 rounded-md" />
          </div>
        </div>
      </section>

      {/* Jobs Section Skeleton */}
      <section className="py-8">
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <Skeleton className="h-10 w-full md:w-80 rounded-md" />
          <div className="flex gap-2">
            <Skeleton className="h-10 w-40 rounded-md" />
            <Skeleton className="h-10 w-40 rounded-md" />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          {/* Filters Sidebar Skeleton */}
          <div className="hidden md:block">
            <Skeleton className="h-[400px] w-full rounded-lg" />
          </div>

          {/* Jobs List Skeleton */}
          <div className="md:col-span-3">
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array(6)
                .fill(0)
                .map((_, index) => (
                  <Skeleton key={index} className="h-[400px] w-full rounded-lg" />
                ))}
            </div>
          </div>
        </div>
      </section>

      {/* Why Work With Us Section Skeleton */}
      <section className="py-16">
        <div className="mx-auto max-w-3xl text-center">
          <Skeleton className="mx-auto h-10 w-1/2 rounded-lg" />
          <Skeleton className="mx-auto mt-4 h-16 w-3/4 rounded-lg" />
        </div>

        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {Array(3)
            .fill(0)
            .map((_, index) => (
              <Skeleton key={index} className="h-[250px] w-full rounded-lg" />
            ))}
        </div>
      </section>

      {/* Employee Testimonials Skeleton */}
      <section className="py-16">
        <div className="mx-auto max-w-3xl text-center">
          <Skeleton className="mx-auto h-10 w-1/2 rounded-lg" />
          <Skeleton className="mx-auto mt-4 h-16 w-3/4 rounded-lg" />
        </div>

        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {Array(3)
            .fill(0)
            .map((_, index) => (
              <Skeleton key={index} className="h-[300px] w-full rounded-lg" />
            ))}
        </div>
      </section>
    </div>
  )
}

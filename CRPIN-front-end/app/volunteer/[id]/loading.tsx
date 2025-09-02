import { Skeleton } from "@/components/ui/skeleton"
import { Card, CardContent, CardHeader } from "@/components/ui/card"

export default function VolunteerDetailsLoading() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Skeleton */}
      <div className="bg-white shadow">
        <div className="container py-8">
          <Skeleton className="h-4 w-24" />
          <div className="mt-4 flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <div className="flex gap-2">
                <Skeleton className="h-5 w-20" />
              </div>
              <Skeleton className="mt-2 h-10 w-3/4" />
              <div className="mt-4 flex flex-wrap gap-4">
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-5 w-32" />
              </div>
            </div>
            <div className="mt-6 md:mt-0">
              <Skeleton className="h-10 w-32" />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Skeleton */}
      <div className="container py-12">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <div className="overflow-hidden rounded-xl bg-white shadow">
              <Skeleton className="h-64 w-full md:h-80" />

              <div className="p-6">
                <div className="mb-6 flex gap-4">
                  <Skeleton className="h-10 w-1/3" />
                  <Skeleton className="h-10 w-1/3" />
                  <Skeleton className="h-10 w-1/3" />
                </div>

                <div className="space-y-6">
                  <div>
                    <Skeleton className="h-8 w-1/3" />
                    <Skeleton className="mt-4 h-4 w-full" />
                    <Skeleton className="mt-2 h-4 w-full" />
                    <Skeleton className="mt-2 h-4 w-3/4" />
                  </div>

                  <div>
                    <Skeleton className="h-6 w-1/4" />
                    <div className="mt-4 space-y-2">
                      <div className="flex items-start">
                        <Skeleton className="mr-2 h-4 w-4" />
                        <Skeleton className="h-4 w-full" />
                      </div>
                      <div className="flex items-start">
                        <Skeleton className="mr-2 h-4 w-4" />
                        <Skeleton className="h-4 w-full" />
                      </div>
                      <div className="flex items-start">
                        <Skeleton className="mr-2 h-4 w-4" />
                        <Skeleton className="h-4 w-full" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/*  Application Form Skeleton */}
            <div className="mt-8 rounded-xl bg-white p-6 shadow">
              <Skeleton className="h-8 w-1/2" />
              <Skeleton className="mt-2 h-4 w-3/4" />

              <div className="mt-6 space-y-6">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-10 w-full" />
                  </div>
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-10 w-full" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-10 w-full" />
                </div>

                <div className="space-y-2">
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-10 w-full" />
                </div>

                <div className="space-y-2">
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-32 w-full" />
                </div>

                <Skeleton className="h-10 w-full" />
              </div>
            </div>
          </div>

          {/* Sidebar Skeleton */}
          <div className="space-y-6">
            {/* Opportunity Info Card Skeleton */}
            <Card>
              <CardHeader>
                <Skeleton className="h-6 w-1/2" />
              </CardHeader>
              <CardContent className="space-y-4">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i}>
                    <Skeleton className="h-4 w-1/3" />
                    <Skeleton className="mt-1 h-4 w-1/2" />
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Related Opportunities Skeleton */}
            <Card>
              <CardHeader>
                <Skeleton className="h-6 w-1/2" />
                <Skeleton className="h-4 w-3/4" />
              </CardHeader>
              <CardContent className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="rounded-lg border p-3">
                    <Skeleton className="h-5 w-3/4" />
                    <div className="mt-2 flex flex-wrap gap-2">
                      <Skeleton className="h-4 w-1/3" />
                      <Skeleton className="h-4 w-1/3" />
                    </div>
                  </div>
                ))}
                <Skeleton className="h-10 w-full" />
              </CardContent>
            </Card>

            {/* Contact Card Skeleton */}
            <Card>
              <CardHeader>
                <Skeleton className="h-6 w-1/3" />
                <Skeleton className="h-4 w-1/2" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-4 w-full" />
                <Skeleton className="mt-1 h-4 w-full" />
                <Skeleton className="mt-4 h-10 w-full" />
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

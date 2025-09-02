import { Skeleton } from "@/components/ui/skeleton"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function AllVolunteerApplicationsLoading() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-64" />
        </div>
        <div className="flex items-center gap-2">
          <Skeleton className="h-10 w-36" />
          <Skeleton className="h-10 w-36" />
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>
            <Skeleton className="h-6 w-48" />
          </CardTitle>
          <Skeleton className="h-4 w-64" />
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-5">
            {Array(5)
              .fill(0)
              .map((_, i) => (
                <Card key={i}>
                  <CardHeader className="p-4">
                    <CardTitle>
                      <Skeleton className="h-4 w-24" />
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-4 pt-0">
                    <Skeleton className="h-8 w-12" />
                  </CardContent>
                </Card>
              ))}
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <div className="flex justify-between">
          <div className="flex gap-2">
            {Array(5)
              .fill(0)
              .map((_, i) => (
                <Skeleton key={i} className="h-10 w-32" />
              ))}
          </div>
          <Skeleton className="h-10 w-64" />
        </div>

        <div className="flex gap-2">
          <Skeleton className="h-10 w-44" />
          <Skeleton className="h-10 w-44" />
          <Skeleton className="h-10 w-32" />
        </div>

        <Card>
          <CardHeader>
            <CardTitle>
              <Skeleton className="h-6 w-48" />
            </CardTitle>
            <Skeleton className="h-4 w-64" />
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b pb-2">
                <div className="flex-1">
                  <Skeleton className="h-4 w-24" />
                </div>
                <div className="flex-1">
                  <Skeleton className="h-4 w-32" />
                </div>
                <div className="flex-1">
                  <Skeleton className="h-4 w-32" />
                </div>
                <div className="flex-1">
                  <Skeleton className="h-4 w-24" />
                </div>
                <div className="flex-1">
                  <Skeleton className="h-4 w-20" />
                </div>
                <div className="flex-1 text-right">
                  <Skeleton className="ml-auto h-4 w-24" />
                </div>
              </div>

              {Array(5)
                .fill(0)
                .map((_, i) => (
                  <div key={i} className="flex items-center justify-between border-b pb-2">
                    <div className="flex-1">
                      <Skeleton className="h-4 w-32" />
                    </div>
                    <div className="flex-1">
                      <Skeleton className="h-4 w-40" />
                    </div>
                    <div className="flex-1">
                      <Skeleton className="h-4 w-40" />
                    </div>
                    <div className="flex-1">
                      <Skeleton className="h-4 w-32" />
                    </div>
                    <div className="flex-1">
                      <Skeleton className="h-4 w-24" />
                    </div>
                    <div className="flex-1 text-right">
                      <Skeleton className="ml-auto h-8 w-28" />
                    </div>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

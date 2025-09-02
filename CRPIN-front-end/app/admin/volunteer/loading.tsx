import { Skeleton } from "@/components/ui/skeleton"
import { Card, CardContent, CardHeader } from "@/components/ui/card"

export default function VolunteerLoading() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <Skeleton className="h-8 w-[250px]" />
          <Skeleton className="mt-2 h-4 w-[350px]" />
        </div>
        <Skeleton className="h-10 w-[180px]" />
      </div>

      <div className="space-y-2">
        <div className="flex gap-2">
          <Skeleton className="h-10 w-[150px] rounded-full" />
          <Skeleton className="h-10 w-[150px] rounded-full" />
          <Skeleton className="h-10 w-[150px] rounded-full" />
        </div>

        <div className="flex flex-wrap gap-2">
          <Skeleton className="h-10 w-[180px] rounded-full" />
          <Skeleton className="h-10 w-[180px] rounded-full" />
          <Skeleton className="h-10 w-[180px] rounded-full" />
          <Skeleton className="h-10 w-[120px] rounded-full" />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Card key={i} className="overflow-hidden">
            <Skeleton className="h-40 w-full" />
            <CardHeader className="pb-2">
              <Skeleton className="h-6 w-full" />
              <Skeleton className="mt-2 h-4 w-20" />
            </CardHeader>
            <CardContent>
              <div className="mb-4 space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
              </div>
              <div className="flex items-center justify-between">
                <Skeleton className="h-4 w-[120px]" />
                <Skeleton className="h-8 w-[80px] rounded-full" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

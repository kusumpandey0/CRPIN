import { CardFooter } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Mail, Trash2 } from "lucide-react"

export default function RegistrationDetailsLoading() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="flex items-center gap-2" disabled>
            <ArrowLeft className="h-4 w-4" />
            Back to Registrations
          </Button>
          <Skeleton className="h-9 w-64" />
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="flex items-center gap-2" disabled>
            <Mail className="h-4 w-4" />
            Email Attendee
          </Button>
          <Button variant="destructive" className="flex items-center gap-2" disabled>
            <Trash2 className="h-4 w-4" />
            Delete Registration
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Attendee Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {Array.from({ length: 7 }).map((_, index) => (
              <div key={index}>
                <Skeleton className="h-4 w-32 mb-1" />
                <Skeleton className="h-6 w-48" />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Event Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index}>
                <Skeleton className="h-4 w-32 mb-1" />
                <Skeleton className="h-6 w-48" />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Special Requirements</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {Array.from({ length: 2 }).map((_, index) => (
              <div key={index}>
                <Skeleton className="h-4 w-32 mb-1" />
                <Skeleton className="h-6 w-full" />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Admin Notes</CardTitle>
            <Skeleton className="h-4 w-64 mt-1" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-[100px] w-full" />
          </CardContent>
          <CardFooter>
            <Skeleton className="h-10 w-24" />
          </CardFooter>
        </Card>
      </div>
    </div>
  )
}

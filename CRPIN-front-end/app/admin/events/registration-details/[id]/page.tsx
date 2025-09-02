"use client"

import { useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { ArrowLeft, Mail, Trash2 } from "lucide-react"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { useToast } from "@/hooks/use-toast"

// Mock registrations data
const mockRegistrations = [
  {
    id: 1,
    eventId: 1,
    eventTitle: "Annual Policy Conference",
    eventDate: "June 15, 2023",
    eventLocation: "Grand Conference Center, Washington DC",
    name: "John Smith",
    email: "john.smith@example.com",
    phone: "+1 (555) 123-4567",
    organization: "University of Washington",
    jobTitle: "Professor",
    dietaryRestrictions: "Vegetarian",
    specialRequirements: "Wheelchair accessibility",
    heardFrom: "website",
    newsletter: true,
    registrationDate: "2023-05-10T14:32:00Z",
    status: "confirmed",
    notes: "VIP attendee, has presented at previous conferences",
  },
  {
    id: 2,
    eventId: 1,
    eventTitle: "Annual Policy Conference",
    eventDate: "June 15, 2023",
    eventLocation: "Grand Conference Center, Washington DC",
    name: "Sarah Johnson",
    email: "sarah.j@research.org",
    phone: "+1 (555) 987-6543",
    organization: "Research Institute of America",
    jobTitle: "Senior Researcher",
    dietaryRestrictions: "Gluten-free",
    specialRequirements: "",
    heardFrom: "colleague",
    newsletter: true,
    registrationDate: "2023-05-11T09:15:00Z",
    status: "confirmed",
    notes: "",
  },
]

export default function RegistrationDetailsPage() {
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()
  const registrationId = Number(params.id)

  // Find the registration by ID
  const registration = mockRegistrations.find((r) => r.id === registrationId)

  const [status, setStatus] = useState(registration?.status || "")
  const [notes, setNotes] = useState(registration?.notes || "")
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)

  // Handle registration status change
  const handleStatusChange = (newStatus: string) => {
    setStatus(newStatus)

    toast({
      title: "Status Updated",
      description: `Registration status has been updated to ${newStatus}.`,
    })
  }

  // Handle registration deletion
  const handleDeleteRegistration = () => {
    setIsDeleteDialogOpen(false)

    toast({
      title: "Registration Removed",
      description: "The registration has been removed successfully.",
    })

    router.push("/admin/events/all-registrations")
  }

  // If registration not found
  if (!registration) {
    return (
      <div className="container py-16 text-center">
        <h1 className="text-2xl font-bold mb-4">Registration Not Found</h1>
        <p className="mb-8">The registration you're looking for doesn't exist or has been removed.</p>
        <Button asChild>
          <Link href="/admin/events/all-registrations">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Registrations
          </Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.push("/admin/events/all-registrations")}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Registrations
          </Button>
          <h1 className="text-3xl font-bold">Registration Details</h1>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="flex items-center gap-2">
            <Mail className="h-4 w-4" />
            Email Attendee
          </Button>
          <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="destructive" className="flex items-center gap-2">
                <Trash2 className="h-4 w-4" />
                Delete Registration
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Delete Registration</DialogTitle>
                <DialogDescription>
                  Are you sure you want to delete this registration? This action cannot be undone.
                </DialogDescription>
              </DialogHeader>
              <div className="py-4">
                <p>
                  You are about to delete the registration for <strong>{registration.name}</strong> for the event{" "}
                  <strong>{registration.eventTitle}</strong>.
                </p>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
                  Cancel
                </Button>
                <Button variant="destructive" onClick={handleDeleteRegistration}>
                  Delete
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Attendee Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h3 className="text-sm font-medium text-muted-foreground">Name</h3>
              <p className="text-base">{registration.name}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-muted-foreground">Email</h3>
              <p className="text-base">{registration.email}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-muted-foreground">Phone</h3>
              <p className="text-base">{registration.phone}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-muted-foreground">Organization</h3>
              <p className="text-base">{registration.organization}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-muted-foreground">Job Title</h3>
              <p className="text-base">{registration.jobTitle}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-muted-foreground">How they heard about the event</h3>
              <p className="text-base capitalize">{registration.heardFrom}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-muted-foreground">Newsletter Subscription</h3>
              <p className="text-base">{registration.newsletter ? "Yes" : "No"}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Event Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h3 className="text-sm font-medium text-muted-foreground">Event</h3>
              <p className="text-base">{registration.eventTitle}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-muted-foreground">Date</h3>
              <p className="text-base">{registration.eventDate}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-muted-foreground">Location</h3>
              <p className="text-base">{registration.eventLocation}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-muted-foreground">Registration Date</h3>
              <p className="text-base">{new Date(registration.registrationDate).toLocaleString()}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-muted-foreground">Status</h3>
              <div className="flex items-center gap-2 mt-1">
                <Badge
                  className={
                    status === "confirmed" ? "bg-green-500" : status === "pending" ? "bg-yellow-500" : "bg-red-500"
                  }
                >
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </Badge>
                <div className="flex gap-1">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleStatusChange("confirmed")}
                    className={status === "confirmed" ? "bg-green-100" : ""}
                  >
                    Confirm
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleStatusChange("pending")}
                    className={status === "pending" ? "bg-yellow-100" : ""}
                  >
                    Pending
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleStatusChange("cancelled")}
                    className={status === "cancelled" ? "bg-red-100" : ""}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Special Requirements</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h3 className="text-sm font-medium text-muted-foreground">Dietary Restrictions</h3>
              <p className="text-base">{registration.dietaryRestrictions || "None"}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-muted-foreground">Accessibility Requirements</h3>
              <p className="text-base">{registration.specialRequirements || "None"}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Admin Notes</CardTitle>
            <CardDescription>Internal notes about this registration (not visible to attendee)</CardDescription>
          </CardHeader>
          <CardContent>
            <textarea
              className="w-full min-h-[100px] p-2 border rounded-md"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add notes about this registration..."
            />
          </CardContent>
          <CardFooter>
            <Button
              onClick={() => {
                toast({
                  title: "Notes Saved",
                  description: "Your notes have been saved successfully.",
                })
              }}
            >
              Save Notes
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  )
}

"use client"

import { useState } from "react"
import { Calendar, Download, Mail, Search, Trash2, UserCheck } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

// Mock registrations data
const mockRegistrations = [
  {
    id: 1,
    eventId: 1,
    eventTitle: "Annual Policy Conference",
    eventDate: "June 15, 2023",
    name: "John Smith",
    email: "john.smith@example.com",
    phone: "+1 (555) 123-4567",
    organization: "University of Washington",
    heardFrom: "website",
    specialRequirements: "Vegetarian meal option",
    newsletter: true,
    registrationDate: "2023-05-10T14:32:00Z",
    status: "confirmed",
  },
  {
    id: 2,
    eventId: 1,
    eventTitle: "Annual Policy Conference",
    eventDate: "June 15, 2023",
    name: "Sarah Johnson",
    email: "sarah.j@research.org",
    phone: "+1 (555) 987-6543",
    organization: "Research Institute of America",
    heardFrom: "colleague",
    specialRequirements: "",
    newsletter: true,
    registrationDate: "2023-05-11T09:15:00Z",
    status: "confirmed",
  },
  {
    id: 3,
    eventId: 1,
    eventTitle: "Annual Policy Conference",
    eventDate: "June 15, 2023",
    name: "Michael Chen",
    email: "mchen@healthpolicy.org",
    phone: "+1 (555) 456-7890",
    organization: "Health Policy Institute",
    heardFrom: "email",
    specialRequirements: "Wheelchair accessibility",
    newsletter: false,
    registrationDate: "2023-05-12T16:45:00Z",
    status: "confirmed",
  },
  {
    id: 4,
    eventId: 2,
    eventTitle: "Research Methodology Workshop",
    eventDate: "July 8, 2023",
    name: "Emily Rodriguez",
    email: "emily.r@university.edu",
    phone: "+1 (555) 234-5678",
    organization: "State University",
    heardFrom: "social",
    specialRequirements: "Gluten-free meal option",
    newsletter: true,
    registrationDate: "2023-05-13T11:20:00Z",
    status: "pending",
  },
  {
    id: 5,
    eventId: 2,
    eventTitle: "Research Methodology Workshop",
    eventDate: "July 8, 2023",
    name: "David Wilson",
    email: "dwilson@govagency.gov",
    phone: "+1 (555) 876-5432",
    organization: "Department of Health",
    heardFrom: "colleague",
    specialRequirements: "",
    newsletter: true,
    registrationDate: "2023-05-14T13:10:00Z",
    status: "confirmed",
  },
  {
    id: 6,
    eventId: 3,
    eventTitle: "Sustainable Development Seminar",
    eventDate: "August 22, 2023",
    name: "Lisa Thompson",
    email: "lisa.t@ngo.org",
    phone: "+1 (555) 345-6789",
    organization: "Global Health Initiative",
    heardFrom: "website",
    specialRequirements: "",
    newsletter: false,
    registrationDate: "2023-05-15T10:05:00Z",
    status: "cancelled",
  },
  {
    id: 7,
    eventId: 3,
    eventTitle: "Sustainable Development Seminar",
    eventDate: "August 22, 2023",
    name: "Robert Garcia",
    email: "rgarcia@consultant.com",
    phone: "+1 (555) 654-3210",
    organization: "Policy Consulting Group",
    heardFrom: "email",
    specialRequirements: "Requires sign language interpreter",
    newsletter: true,
    registrationDate: "2023-05-16T14:30:00Z",
    status: "confirmed",
  },
]

export default function RegistrationsPage() {
  const { toast } = useToast()
  const [registrations, setRegistrations] = useState(mockRegistrations)
  const [searchTerm, setSearchTerm] = useState("")
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [currentRegistration, setCurrentRegistration] = useState<any>(null)
  const [activeTab, setActiveTab] = useState("all")

  // Get unique events from registrations
  const events = Array.from(new Set(registrations.map((reg) => reg.eventId))).map((eventId) => {
    const reg = registrations.find((r) => r.eventId === eventId)
    return {
      id: eventId,
      title: reg?.eventTitle || "",
      date: reg?.eventDate || "",
    }
  })

  // Filter registrations based on search term and active tab
  const filteredRegistrations = registrations.filter((reg) => {
    const matchesSearch =
      reg.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      reg.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      reg.organization.toLowerCase().includes(searchTerm.toLowerCase()) ||
      reg.eventTitle.toLowerCase().includes(searchTerm.toLowerCase())

    if (activeTab === "all") return matchesSearch
    if (activeTab === "confirmed") return matchesSearch && reg.status === "confirmed"
    if (activeTab === "pending") return matchesSearch && reg.status === "pending"
    if (activeTab === "cancelled") return matchesSearch && reg.status === "cancelled"

    // Filter by event ID if the tab is a number
    const eventId = Number.parseInt(activeTab)
    if (!isNaN(eventId)) return matchesSearch && reg.eventId === eventId

    return matchesSearch
  })

  // Handle registration status change
  const handleStatusChange = (id: number, newStatus: string) => {
    setRegistrations(registrations.map((reg) => (reg.id === id ? { ...reg, status: newStatus } : reg)))

    toast({
      title: "Status Updated",
      description: `Registration status has been updated to ${newStatus}.`,
    })
  }

  // Handle registration deletion
  const handleDeleteRegistration = () => {
    setRegistrations(registrations.filter((reg) => reg.id !== currentRegistration.id))
    setIsDeleteDialogOpen(false)

    toast({
      title: "Registration Removed",
      description: "The registration has been removed successfully.",
    })
  }

  // Handle export to CSV
  const handleExportCSV = () => {
    // In a real application, this would generate and download a CSV file
    toast({
      title: "Export Started",
      description: "Registrations are being exported to CSV.",
    })
  }

  // Handle sending email to all registrants
  const handleSendEmail = () => {
    toast({
      title: "Email Preparation",
      description: "Email preparation tool opened. You can now compose your message to all registrants.",
    })
  }

  // Get counts for each status
  const confirmedCount = registrations.filter((r) => r.status === "confirmed").length
  const pendingCount = registrations.filter((r) => r.status === "pending").length
  const cancelledCount = registrations.filter((r) => r.status === "cancelled").length

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Event Registrations</h1>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleExportCSV} className="flex items-center gap-2">
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
          <Button onClick={handleSendEmail} className="flex items-center gap-2">
            <Mail className="h-4 w-4" />
            Email All
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Registrations</CardTitle>
              <CardDescription>Manage event registrations and attendees.</CardDescription>
            </div>
            <div className="relative w-64">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search registrations..."
                className="pl-8"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="all" className="mb-6" onValueChange={setActiveTab}>
            <TabsList className="mb-4">
              <TabsTrigger value="all" className="relative">
                All
                <Badge className="ml-2 bg-gray-500">{registrations.length}</Badge>
              </TabsTrigger>
              <TabsTrigger value="confirmed" className="relative">
                Confirmed
                <Badge className="ml-2 bg-green-500">{confirmedCount}</Badge>
              </TabsTrigger>
              <TabsTrigger value="pending" className="relative">
                Pending
                <Badge className="ml-2 bg-yellow-500">{pendingCount}</Badge>
              </TabsTrigger>
              <TabsTrigger value="cancelled" className="relative">
                Cancelled
                <Badge className="ml-2 bg-red-500">{cancelledCount}</Badge>
              </TabsTrigger>

              {events.map((event) => (
                <TabsTrigger key={event.id} value={event.id.toString()} className="relative">
                  {event.title.length > 15 ? `${event.title.substring(0, 15)}...` : event.title}
                  <Badge className="ml-2 bg-blue-500">
                    {registrations.filter((r) => r.eventId === event.id).length}
                  </Badge>
                </TabsTrigger>
              ))}
            </TabsList>

            <TabsContent value={activeTab}>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Event</TableHead>
                    <TableHead>Registration Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Special Requirements</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRegistrations.length > 0 ? (
                    filteredRegistrations.map((registration) => (
                      <TableRow key={registration.id}>
                        <TableCell className="font-medium">{registration.name}</TableCell>
                        <TableCell>{registration.email}</TableCell>
                        <TableCell>
                          <div className="flex flex-col">
                            <span>{registration.eventTitle}</span>
                            <span className="text-xs text-muted-foreground flex items-center">
                              <Calendar className="h-3 w-3 mr-1" />
                              {registration.eventDate}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>{new Date(registration.registrationDate).toLocaleDateString()}</TableCell>
                        <TableCell>
                          <Badge
                            className={
                              registration.status === "confirmed"
                                ? "bg-green-500 hover:bg-green-600 cursor-pointer"
                                : registration.status === "pending"
                                  ? "bg-yellow-500 hover:bg-yellow-600 cursor-pointer"
                                  : "bg-red-500 hover:bg-red-600 cursor-pointer"
                            }
                            onClick={() => {
                              const newStatus =
                                registration.status === "confirmed"
                                  ? "pending"
                                  : registration.status === "pending"
                                    ? "cancelled"
                                    : "confirmed"
                              handleStatusChange(registration.id, newStatus)
                            }}
                          >
                            {registration.status.charAt(0).toUpperCase() + registration.status.slice(1)}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {registration.specialRequirements ? registration.specialRequirements : "None"}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleStatusChange(registration.id, "confirmed")}
                            >
                              <UserCheck className="h-4 w-4" />
                              <span className="sr-only">Confirm</span>
                            </Button>

                            <Dialog
                              open={isDeleteDialogOpen && currentRegistration?.id === registration.id}
                              onOpenChange={setIsDeleteDialogOpen}
                            >
                              <DialogTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="text-red-500 hover:text-red-600"
                                  onClick={() => setCurrentRegistration(registration)}
                                >
                                  <Trash2 className="h-4 w-4" />
                                  <span className="sr-only">Delete</span>
                                </Button>
                              </DialogTrigger>
                              <DialogContent>
                                <DialogHeader>
                                  <DialogTitle>Delete Registration</DialogTitle>
                                  <DialogDescription>
                                    Are you sure you want to delete this registration? This action cannot be undone.
                                  </DialogDescription>
                                </DialogHeader>
                                {currentRegistration && (
                                  <div className="py-4">
                                    <p>
                                      You are about to delete the registration for{" "}
                                      <strong>{currentRegistration.name}</strong>.
                                    </p>
                                  </div>
                                )}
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
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                        No registrations found. {searchTerm && "Try a different search term."}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}

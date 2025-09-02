"use client"

import { useState } from "react"
import Link from "next/link"
import { Download, Eye, Mail, Search, Trash2 } from "lucide-react"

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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useEventRegistrationHooks } from "@/react-query/useEventRegistration"
import { useEventHooks } from "@/react-query/useEvent"
import toast from "react-hot-toast"
import { TableSkeleton } from "@/components/ui/TableSkeleton"

export default function AllEventRegistrationsPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedEvent, setSelectedEvent] = useState("all")
  const [selectedStatus, setSelectedStatus] = useState("all")
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [currentRegistration, setCurrentRegistration] = useState<any>(null)
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false) // New state for view modal
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)

  // For fetching all registrations
  const { data: registrations, isFetching } = useEventRegistrationHooks().useFetchEventRegistrations(page, limit)
  console.log(registrations)

  // For fetching events
  const { data: events } = useEventHooks().useFetchEvents(1, 20)

  // For updating event registration status
  const { mutate: updateRegistrationStatus } = useEventRegistrationHooks().useUpdateEventRegistration()

  // For deleting event registration
  const { mutate: deleteRegistration } = useEventRegistrationHooks().useDeleteEventRegistration()

  // Filter registrations based on search term, event, and status
  const filteredRegistrations = registrations?.data?.filter((reg: any) => {
    const matchesSearch =
      reg.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      reg.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      reg.organizationName.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesEvent = selectedEvent === "all" || reg.event._id.toString() === selectedEvent
    const matchesStatus = selectedStatus === "all" || reg.status === selectedStatus

    return matchesSearch && matchesEvent && matchesStatus
  })

  // Handle registration status change
  const handleStatusChange = (id: number, newStatus: string) => {
    updateRegistrationStatus(
      { id, status: newStatus },
      {
        onSuccess: (data) => {
          toast.success(data.message)
        },
      }
    )
  }

  // Handle registration deletion
  const handleDeleteRegistration = () => {
    deleteRegistration(currentRegistration._id, {
      onSuccess: (data) => {
        toast.success(data.message)
      },
      onSettled: () => {
        setIsDeleteDialogOpen(false)
        setCurrentRegistration(null)
      },
    })
  }



  // Handle sending email to all registrants
 
  // Calculate statistics
  const totalRegistrations = registrations?.data?.length
  const confirmedRegistrations = registrations?.data?.filter((r: any) => r.status === "approved").length
  const pendingRegistrations = registrations?.data?.filter((r: any) => r.status === "pending").length
  const cancelledRegistrations = registrations?.data?.filter((r: any) => r.status === "rejected").length

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Event Registrations</h1>
          <p className="text-muted-foreground">Manage all event registrations across all events</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline"  className="flex items-center gap-2">
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
          <Button onClick={()=>toast.success("Comming Soon")} className="flex items-center gap-2">
            <Mail className="h-4 w-4" />
            Email All
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Registrations</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalRegistrations}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Approved</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{confirmedRegistrations}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{pendingRegistrations}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Rejected</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{cancelledRegistrations}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>All Registrations</CardTitle>
              <CardDescription>View and manage registrations across all events</CardDescription>
            </div>
            <div className="flex flex-col gap-4 sm:flex-row">
              <Select value={selectedEvent} onValueChange={setSelectedEvent}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Select Event" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Events</SelectItem>
                  {events?.data?.map((event: any) => (
                    <SelectItem key={event._id} value={event?._id.toString()}>
                      {event.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Select Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>

              <div className="relative w-full sm:w-64">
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
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Event</TableHead>
                <TableHead>Organization</TableHead>
                <TableHead>Registration Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isFetching ? (
                <TableSkeleton />
              ) : filteredRegistrations?.length > 0 ? (
                filteredRegistrations?.map((registration: any) => (
                  <TableRow key={registration._id}>
                    <TableCell className="font-medium">{registration.fullName}</TableCell>
                    <TableCell>{registration.email}</TableCell>
                    <TableCell>{registration?.event?.title}</TableCell>
                    <TableCell>{registration.organizationName}</TableCell>
                    <TableCell>{new Date(registration.createdAt).toLocaleDateString()}</TableCell>
                    <TableCell>
                      <Badge
                        className={
                          registration.status === "approved"
                            ? "bg-green-500 hover:bg-green-600 cursor-pointer"
                            : registration.status === "pending"
                            ? "bg-yellow-500 hover:bg-yellow-600 cursor-pointer"
                            : "bg-red-500 hover:bg-red-600 cursor-pointer"
                        }
                        onClick={() => {
                          const newStatus =
                            registration.status === "approved"
                              ? "pending"
                              : registration.status === "pending"
                              ? "rejected"
                              : "approved"
                          console.log(newStatus)
                          handleStatusChange(registration._id, newStatus)
                        }}
                      >
                        {registration.status.charAt(0).toUpperCase() + registration.status.slice(1)}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Dialog
                          open={isViewDialogOpen && currentRegistration?._id === registration._id}
                          onOpenChange={(open) => {
                            setIsViewDialogOpen(open)
                            if (!open) setCurrentRegistration(null)
                          }}
                        >
                          <DialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => setCurrentRegistration(registration)}
                            >
                              <Eye className="h-4 w-4" />
                              <span className="sr-only">View Details</span>
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="sm:max-w-[600px]">
                            <DialogHeader>
                              <DialogTitle>Registration Details</DialogTitle>
                              <DialogDescription>
                                View all information for {registration.fullName}'s registration.
                              </DialogDescription>
                            </DialogHeader>
                            {currentRegistration && (
                              <div className="grid gap-4 py-4">
                                <div className="grid grid-cols-4 items-center gap-4">
                                  <span className="col-span-1 font-medium">Full Name:</span>
                                  <span className="col-span-3">{currentRegistration.fullName}</span>
                                </div>
                                <div className="grid grid-cols-4 items-center gap-4">
                                  <span className="col-span-1 font-medium">Email:</span>
                                  <span className="col-span-3">{currentRegistration.email}</span>
                                </div>
                                <div className="grid grid-cols-4 items-center gap-4">
                                  <span className="col-span-1 font-medium">Phone Number:</span>
                                  <span className="col-span-3">
                                    {currentRegistration.phoneNumber || "N/A"}
                                  </span>
                                </div>
                                <div className="grid grid-cols-4 items-center gap-4">
                                  <span className="col-span-1 font-medium">Organization:</span>
                                  <span className="col-span-3">
                                    {currentRegistration.organizationName || "N/A"}
                                  </span>
                                </div>
                                <div className="grid grid-cols-4 items-center gap-4">
                                  <span className="col-span-1 font-medium">Event:</span>
                                  <span className="col-span-3">{currentRegistration.event.title}</span>
                                </div>
                                <div className="grid grid-cols-4 items-center gap-4">
                                  <span className="col-span-1 font-medium">Discovery Source:</span>
                                  <span className="col-span-3">
                                    {currentRegistration.eventDiscoverySource || "N/A"}
                                  </span>
                                </div>
                                <div className="grid grid-cols-4 items-center gap-4">
                                  <span className="col-span-1 font-medium">Notes:</span>
                                  <span className="col-span-3">{currentRegistration.notes || "N/A"}</span>
                                </div>
                                <div className="grid grid-cols-4 items-center gap-4">
                                  <span className="col-span-1 font-medium">Subscribed:</span>
                                  <span className="col-span-3">
                                    {currentRegistration.isSubscribed ? "Yes" : "No"}
                                  </span>
                                </div>
                                <div className="grid grid-cols-4 items-center gap-4">
                                  <span className="col-span-1 font-medium">Status:</span>
                                  <span className="col-span-3">
                                    {currentRegistration.status.charAt(0).toUpperCase() +
                                      currentRegistration.status.slice(1)}
                                  </span>
                                </div>
                                <div className="grid grid-cols-4 items-center gap-4">
                                  <span className="col-span-1 font-medium">Registered On:</span>
                                  <span className="col-span-3">
                                    {new Date(currentRegistration.createdAt).toLocaleString("en-NP", {
                                      timeZone: "Asia/Kathmandu",
                                    })}
                                  </span>
                                </div>
                                <div className="grid grid-cols-4 items-center gap-4">
                                  <span className="col-span-1 font-medium">Last Updated:</span>
                                  <span className="col-span-3">
                                    {new Date(currentRegistration.updatedAt).toLocaleString("en-NP", {
                                      timeZone: "Asia/Kathmandu",
                                    })}
                                  </span>
                                </div>
                              </div>
                            )}
                            <DialogFooter>
                              <Button variant="outline" onClick={() => setIsViewDialogOpen(false)}>
                                Close
                              </Button>
                            </DialogFooter>
                          </DialogContent>
                        </Dialog>

                        <Dialog
                          open={isDeleteDialogOpen && currentRegistration?._id === registration._id}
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
                                  <strong>{currentRegistration.fullName}</strong> for the event{" "}
                                  <strong>{currentRegistration.event.title}</strong>.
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
        </CardContent>
      </Card>
    </div>
  )
}
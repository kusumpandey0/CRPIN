"use client"

import { useState } from "react"
import { Edit, Eye, Plus, Search, Trash2, Users, UserCheck, Calendar } from "lucide-react"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { useEventHooks } from "@/react-query/useEvent"
import { TableSkeleton } from "@/components/ui/TableSkeleton"


export default function EventsManagementPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [currentEvent, setCurrentEvent] = useState<any>(null)
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  //fetching events using useQuery hooks
  const {data:events,isFetching,isError,error}=useEventHooks().useFetchEvents(page,limit);
  console.log(events);

  const filteredEvents = events?.data?.filter(
    (event:any) =>
      event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      event.shortDescription.toLowerCase().includes(searchTerm.toLowerCase()) ||
      event.eventLocation.toLowerCase().includes(searchTerm.toLowerCase()) ||
      event.categories.some((cat:any)=>cat.name.toLowerCase().includes(searchTerm.toLowerCase())),
  )

  // const handleEditEvent = () => {
  //   setEvents(
  //     events.map((event) =>
  //       event.id === currentEvent.id
  //         ? {
  //             ...event,
  //             title: currentEvent.title,
  //             date: currentEvent.date,
  //             location: currentEvent.location,
  //             description: currentEvent.description,
  //             image: currentEvent.image,
  //             category: currentEvent.category,
  //             registrationOpen: currentEvent.registrationOpen,
  //             status: currentEvent.status,
  //           }
  //         : event,
  //     ),
  //   )
  //   setIsEditDialogOpen(false)
  // }

  const handleDeleteEvent = () => {
    // setEvents(events.filter((event) => event.id !== currentEvent.id))
    // setIsDeleteDialogOpen(false)
  }

  const handleNextPage = () => {
    if (events?.pagination?.hasNext) {
      setPage(page + 1)
    }
  }

  const handlePrevious = () => {
    if (events?.pagination?.hasPrevious) {
      setPage(page - 1)
    }
  }

if(isError){
  return(
    <div>{error.message}</div>
  )
}
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Events Management</h1>
        <Button className="flex items-center gap-2" asChild>
          <Link href="/admin/events/add">
            <Plus className="h-4 w-4" />
            Add Event
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Events</CardTitle>
              <CardDescription>Manage your organization's events.</CardDescription>
            </div>
            <div className="relative w-64">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search events..."
                className="pl-8"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Attendees</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
          {isFetching ? (
          <TableSkeleton />
       ) : filteredEvents?.length > 0 ? (
        filteredEvents.map((event: any) => (
      <TableRow key={event._id}>
        <TableCell className="font-medium">{event.title}</TableCell>
        <TableCell>{`${new Date(event.eventDate.start).toLocaleDateString()} - ${new Date(event.eventDate.end).toLocaleDateString()}`}</TableCell>
        <TableCell>{event.eventLocation}</TableCell>
        <TableCell>{event?.categories?.map((event: any) => event.name)}</TableCell>
        <TableCell>
          <Badge
            className={
              event.status.toLowerCase() === "active"
                ? "bg-green-500 hover:bg-green-600"
                : event.status.toLowerCase() === "published" || "closed" || "cancelled" || "pending"
                ? "bg-yellow-500 hover:bg-yellow-600"
                : "bg-gray-500 hover:bg-gray-600"
            }
          >
            {event.status}
          </Badge>
        </TableCell>
        <TableCell>
          <Link href={`/admin/registrations`} className="hover:underline">
            <div className="flex items-center gap-1">
              <Users className="h-4 w-4 text-muted-foreground" />
              <span>
                {event.eventRegistrations.length}/{event.capacity}
              </span>
            </div>
          </Link>
        </TableCell>
        <TableCell className="text-right">
          <div className="flex justify-end gap-2">
            <Button variant="ghost" size="icon" asChild>
              <Link href={`/events/${event._id}`} target="_blank">
                <Eye className="h-4 w-4" />
                <span className="sr-only">View</span>
              </Link>
            </Button>
            <Button variant="ghost" size="icon" asChild>
              <Link href={`/admin/events/registrations/${event._id}`}>
                <UserCheck className="h-4 w-4" />
                <span className="sr-only">Registrations</span>
              </Link>
            </Button>
            <Button variant="ghost" size="icon" asChild>
              <Link href={`/admin/events/edit/${event._id}`}>
                <Edit className="h-4 w-4" />
                <span className="sr-only">Edit</span>
              </Link>
            </Button>
            <Dialog
              open={isDeleteDialogOpen && currentEvent?.id === event.id}
              onOpenChange={setIsDeleteDialogOpen}
            >
              <DialogTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-red-500 hover:text-red-600"
                  onClick={() => setCurrentEvent(event)}
                >
                  <Trash2 className="h-4 w-4" />
                  <span className="sr-only">Delete</span>
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Delete Event</DialogTitle>
                  <DialogDescription>
                    Are you sure you want to delete this event? This action cannot be undone.
                  </DialogDescription>
                </DialogHeader>
                {currentEvent && (
                  <div className="py-4">
                    <p>
                      You are about to delete <strong>{currentEvent.title}</strong>.
                    </p>
                  </div>
                )}
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button variant="destructive" onClick={handleDeleteEvent}>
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
      <TableCell colSpan={7} className="text-center py-8">
        <div className="flex flex-col items-center justify-center gap-4">
          <Calendar className="h-12 w-12 text-muted-foreground" />
          <p className="text-lg font-medium text-gray-600">No events to show</p>
          <p className="text-sm text-gray-500 max-w-md">
            It looks like there are no events matching your search. Try adjusting your search term or add a new event.
          </p>
          <Button asChild className="bg-primary text-primary-foreground hover:bg-primary/90">
            <Link href="/admin/events/add">
              <Plus className="h-4 w-4 mr-2" />
              Add New Event
            </Link>
          </Button>
        </div>
      </TableCell>
    </TableRow>
  )}
</TableBody>
          </Table>
        </CardContent>
        {events?.pagination?.totalPages>1 &&
         <CardFooter className="border-t bg-gray-50/50 p-4">
          <div className="flex w-full items-center justify-between">
            <p className="text-sm text-gray-500">
              Viewing {events?.pagination?.currentPage||0} of {events?.pagination?.totalPages||0} pages
            </p>
            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm" disabled={!events?.pagination?.hasPrevious} onClick={handlePrevious}>
                Previous
              </Button>
              <Button variant="outline" size="sm" disabled={!events?.pagination?.hasNext} onClick={handleNextPage}>
                Next
              </Button>
            </div>
          </div>
        </CardFooter>}
      </Card>
    </div>
  )
}

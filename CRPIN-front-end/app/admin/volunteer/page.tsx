"use client"

import { useState } from "react"
import Link from "next/link"
import { Calendar, Clock, Download, Edit, MapPin, MoreHorizontal, Plus, Search, Trash2, Users } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useVolunteerOppHooks } from "@/react-query/useVolunteer"
import Image from "next/image"
import { CardSkeleton } from "@/components/ui/CardSkeleton"
import toast from "react-hot-toast"

// Categories for filtering
const categories = [
  { id: "all", name: "All Categories" },
  { id: "research", name: "Research" },
  { id: "events", name: "Events" },
  { id: "communications", name: "Communications" },
  { id: "outreach", name: "Outreach" },
  { id: "development", name: "Development" },
]

// Locations for filtering
const locations = [
  { id: "all", name: "All Locations" },
  { id: "remote", name: "Remote" },
  { id: "washington-dc", name: "Washington DC" },
  { id: "hybrid", name: "Hybrid" },
]

// Statuses for filtering
const statuses = [
  { id: "all", name: "All Statuses" },
  { id: "open", name: "Open" },
  { id: "closed", name: "Closed" },
  { id: "draft", name: "Draft" },
]

export default function AdminVolunteerPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [locationFilter, setLocationFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")
  const [showFeaturedOnly, setShowFeaturedOnly] = useState(false)
  const [showUrgentOnly, setShowUrgentOnly] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [opportunityToDelete, setOpportunityToDelete] = useState<any | null>(null)
  const [activeTab, setActiveTab] = useState("all");
  const volunteerOppHook=useVolunteerOppHooks()
  const [page,setPage]=useState(1);
  const [limit,setLimit]=useState(10);
  const {data:volunteerOpportunities,isFetching}=volunteerOppHook.useFetchVolunteerOpp(page,limit);
  console.log("volunteerOpportunities",volunteerOpportunities)
  
const {mutate:deleteVolunteer}=volunteerOppHook.useDeleteVolunteerOpp();
  // Filter opportunities based on search and filters
  const filteredOpportunities = volunteerOpportunities?.data?.filter((opportunity:any) => {
    const matchesSearch =
      opportunity?.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      opportunity?.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      opportunity?.categories?.some((category:any) => category?.name?.toLowerCase().includes(searchTerm.toLowerCase()))

    const matchesCategory =
      categoryFilter === "all" || opportunity?.category.toLowerCase() === categoryFilter.toLowerCase()

    const matchesLocation =
      locationFilter === "all" ||
      opportunity?.location
        .toLowerCase()
        .includes(locationFilter === "washington-dc" ? "washington" : locationFilter.toLowerCase())

    const matchesStatus = statusFilter === "all" || opportunity.status.toLowerCase() === statusFilter.toLowerCase()

    const matchesFeatured = !showFeaturedOnly || opportunity.featured
    const matchesUrgent = !showUrgentOnly || opportunity.urgent

    // Filter based on active tab
    if (activeTab === "urgent" && !opportunity.urgent) return false

    return matchesSearch && matchesCategory && matchesLocation && matchesStatus && matchesFeatured && matchesUrgent
  })

  const handleDeleteClick = (id: number) => {
    setOpportunityToDelete(id)
    setDeleteDialogOpen(true)
  }


  const handleDeleteConfirm = () => {
    // In a real application, you would make an API call to delete the opportunity
    console.log(opportunityToDelete)
    deleteVolunteer(opportunityToDelete,{

      onSuccess:(data)=>{
        toast.success(data?.message);
         setDeleteDialogOpen(false)
    setOpportunityToDelete(null)
      },
      onError:(error)=>{
toast.error(error.message);
      }
    }
    )
   
    // Then refetch the data or update the state
  }

  const resetFilters = () => {
    setSearchTerm("")
    setCategoryFilter("all")
    setLocationFilter("all")
    setStatusFilter("all")
    setShowFeaturedOnly(false)
    setShowUrgentOnly(false)
  }
//for pagination
const handleNextPage=()=>{
  if (volunteerOpportunities?.pagination.hasNext) {
    setPage(page + 1);
    window.scrollTo(0, 0);
  }
}

const handlePrevious=()=>{
  if (volunteerOpportunities?.pagination.hasPrevious) {
    setPage(page - 1);
    window.scrollTo(0, 0);
  }
}

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Volunteer Opportunities</h2>
          <p className="text-muted-foreground">Manage volunteer opportunities and view applications</p>
        </div>
        <Link href="/admin/volunteer/add">
          <Button className="bg-green-600 hover:bg-green-700 rounded-full">
            <Plus className="mr-2 h-4 w-4" /> Add Opportunity
          </Button>
        </Link>
      </div>

      <Tabs defaultValue="all" className="w-full" onValueChange={setActiveTab}>
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <TabsList className="w-full md:w-auto">
            <TabsTrigger value="all" className="rounded-full">
              All Opportunities
            </TabsTrigger>
            <TabsTrigger value="featured" className="rounded-full">
              Featured
            </TabsTrigger>
            <TabsTrigger value="urgent" className="rounded-full">
              Urgent
            </TabsTrigger>
          </TabsList>

          <div className="flex flex-col gap-2 md:flex-row">
            <div className="relative w-full md:w-[300px]">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search opportunities..."
                className="pl-8 rounded-full"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-[180px] rounded-full">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((category) => (
                <SelectItem key={category.id} value={category.id}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={locationFilter} onValueChange={setLocationFilter}>
            <SelectTrigger className="w-[180px] rounded-full">
              <SelectValue placeholder="All Locations" />
            </SelectTrigger>
            <SelectContent>
              {locations.map((location) => (
                <SelectItem key={location.id} value={location.id}>
                  {location.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[180px] rounded-full">
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent>
              {statuses.map((status) => (
                <SelectItem key={status.id} value={status.id}>
                  {status.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button variant="outline" onClick={resetFilters} className="rounded-full">
            Reset Filters
          </Button>
        </div>

        <TabsContent value="all" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>All Volunteer Opportunities</CardTitle>
              <CardDescription>
                Showing {filteredOpportunities?.length} of {volunteerOpportunities?.pagination?.totalData} opportunities
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {isFetching?[...Array(6)].map((_,index)=>(<CardSkeleton key={index}/>)) :filteredOpportunities?.length > 0 ? (
                  filteredOpportunities?.map((opportunity:any) => (
           
                    <Card key={opportunity._id} className="overflow-hidden">
                      <div className="relative h-40 bg-gray-100 border-2">
                        <Image src={opportunity?.imageUrl||"/placeholder.svg"} alt={opportunity?.title} fill className="object-cover"/>
                        <div className="absolute left-3 top-3 flex flex-wrap gap-1 ">
                          {opportunity?.categories.map((category:any) => (
                            <Badge key={category._id} variant="secondary" className="bg-white/90 text-xs font-medium text-gray-800">
                            {category.name}
                          </Badge>
                          ))}
                          
                         
                          {opportunity.isUrgent && (
                            <Badge className="bg-red-500 text-xs font-medium text-white">Urgent</Badge>
                          )}
                        </div>
                        <div className="absolute right-3 top-3">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8 bg-white/90">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem asChild>
                                <Link href={`/admin/volunteer/edit/${opportunity._id}`}>
                                  <Edit className="mr-2 h-4 w-4" /> Edit
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuItem asChild>
                                <Link href={`/admin/volunteer/applications/${opportunity._id}`}>
                                  <Users className="mr-2 h-4 w-4" /> View Applications
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuItem asChild>
                                <Link href={`/admin/volunteer/export/${opportunity._id}`}>
                                  <Download className="mr-2 h-4 w-4" /> Export Data
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="text-red-600"
                                onClick={() => handleDeleteClick(opportunity._id)}
                              >
                                <Trash2 className="mr-2 h-4 w-4" /> Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>
                      <CardHeader className="pb-2 ">
                        <CardTitle className="line-clamp-2 text-lg">{opportunity.title}</CardTitle>
                        <CardDescription>
                          <Badge variant={opportunity.status.toLowerCase() === "open" ? "default" : "secondary"}>
                            {opportunity.status}
                          </Badge>
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="mb-4 space-y-1 text-sm text-gray-500">
                          <div className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            <span>{opportunity.timeCommitment}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            <span>{opportunity.duration}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <MapPin className="h-4 w-4" />
                            <span>{opportunity.address}</span>
                             
                          </div>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1">
                            <Users className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm text-muted-foreground">
                              {opportunity?.volunteerApplication?.length} applications
                            </span>
                          </div>
                          <Link href={`/admin/volunteer/edit/${opportunity.id}`}>
                            <Button variant="outline" size="sm" className="rounded-full">
                              Manage
                            </Button>
                          </Link>
                        </div>
                      </CardContent>
                      
                    </Card>
                  ))
                ) : (
                  <div className="col-span-full rounded-lg border border-dashed p-8 text-center">
                    <h3 className="text-lg font-medium">No opportunities found</h3>
                    <p className="mt-2 text-muted-foreground">Try adjusting your filters or search term</p>
                    <Button variant="outline" onClick={resetFilters} className="mt-4 rounded-full">
                      Reset Filters
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
             <CardFooter className="border-t bg-gray-50/50 p-4">
                <div className="flex w-full items-center justify-between">
                  <p className="text-sm text-gray-500">
                    Viewing {volunteerOpportunities?.pagination?.currentPage || 1} of {volunteerOpportunities?.pagination?.totalPages || 1} pages
                
                  </p>
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={!volunteerOpportunities?.pagination?.hasPrevious || isFetching}
                      onClick={handlePrevious}
                    >
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={!volunteerOpportunities?.pagination?.hasNext || isFetching}
                      onClick={handleNextPage}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              </CardFooter>
          </Card>
        </TabsContent>

        {/* <TabsContent value="featured" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Featured Volunteer Opportunities</CardTitle>
              <CardDescription>Opportunities that are highlighted on the volunteer page</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {filteredOpportunities?.length > 0 ? (
                  filteredOpportunities.map((opportunity:any) => (
                    <Card key={opportunity.id} className="overflow-hidden">
                      <div className="relative h-40 bg-gray-100">
                        <div className="absolute left-3 top-3 flex flex-wrap gap-1">
                          <Badge variant="secondary" className="bg-white/90 text-xs font-medium text-gray-800">
                            {opportunity.category}
                          </Badge>
                          {opportunity.featured && (
                            <Badge className="bg-blue-500 text-xs font-medium text-white">Featured</Badge>
                          )}
                          {opportunity.isUrgent && (
                            <Badge className="bg-red-500 text-xs font-medium text-white">Urgent</Badge>
                          )}
                        </div>
                        <div className="absolute right-3 top-3">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8 bg-white/90">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem asChild>
                                <Link href={`/admin/volunteer/edit/${opportunity._id}`}>
                                  <Edit className="mr-2 h-4 w-4" /> Edit
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuItem asChild>
                                <Link href={`/admin/volunteer/applications/${opportunity._id}`}>
                                  <Users className="mr-2 h-4 w-4" /> View Applications
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuItem asChild>
                                <Link href={`/admin/volunteer/export/${opportunity._id}`}>
                                  <Download className="mr-2 h-4 w-4" /> Export Data
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="text-red-600"
                                onClick={() => handleDeleteClick(opportunity._id)}
                              >
                                <Trash2 className="mr-2 h-4 w-4" /> Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>
                      <CardHeader className="pb-2">
                        <CardTitle className="line-clamp-2 text-lg">{opportunity.title}</CardTitle>
                        <CardDescription>
                          <Badge variant={opportunity.status.toLowerCase() === "open" ? "default" : "secondary"}>
                            {opportunity.status}
                          </Badge>
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="mb-4 space-y-1 text-sm text-gray-500">
                          <div className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            <span>{opportunity.commitment}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            <span>{opportunity.duration}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <MapPin className="h-4 w-4" />
                            <span>{opportunity.location}</span>
                          </div>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1">
                            <Users className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm text-muted-foreground">
                              {opportunity.applications} applications
                            </span>
                          </div>
                          <Link href={`/admin/volunteer/edit/${opportunity.id}`}>
                            <Button variant="outline" size="sm" className="rounded-full">
                              Manage
                            </Button>
                          </Link>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                ) : (
                  <div className="col-span-full rounded-lg border border-dashed p-8 text-center">
                    <h3 className="text-lg font-medium">No featured opportunities found</h3>
                    <p className="mt-2 text-muted-foreground">Try adjusting your filters or search term</p>
                    <Button variant="outline" onClick={resetFilters} className="mt-4 rounded-full">
                      Reset Filters
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent> */}

        <TabsContent value="urgent" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Urgent Volunteer Opportunities</CardTitle>
              <CardDescription>Opportunities that need immediate attention</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {filteredOpportunities?.length > 0 ? (
                  filteredOpportunities?.map((opportunity:any) => (
                    <Card key={opportunity._id} className="overflow-hidden">
                      <div className="relative h-40 bg-gray-100">
                        <div className="absolute left-3 top-3 flex flex-wrap gap-1">
                          {opportunity?.categories?.map((category:any)=>
                          <Badge variant="secondary" className="bg-white/90 text-xs font-medium text-gray-800">
                            {category.name}
                          </Badge>)}
                          
                          {opportunity.isUrgent && (
                            <Badge className="bg-red-500 text-xs font-medium text-white">Urgent</Badge>
                          )}
                        </div>
                        <div className="absolute right-3 top-3">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8 bg-white/90">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem asChild>
                                <Link href={`/admin/volunteer/edit/${opportunity.id}`}>
                                  <Edit className="mr-2 h-4 w-4" /> Edit
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuItem asChild>
                                <Link href={`/admin/volunteer/applications/${opportunity.id}`}>
                                  <Users className="mr-2 h-4 w-4" /> View Applications
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuItem asChild>
                                <Link href={`/admin/volunteer/export/${opportunity.id}`}>
                                  <Download className="mr-2 h-4 w-4" /> Export Data
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="text-red-600"
                                onClick={() => handleDeleteClick(opportunity.id)}
                              >
                                <Trash2 className="mr-2 h-4 w-4" /> Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>
                      <CardHeader className="pb-2">
                        <CardTitle className="line-clamp-2 text-lg">{opportunity.title}</CardTitle>
                        <CardDescription>
                          <Badge variant={opportunity.status.toLowerCase() === "open" ? "default" : "secondary"}>
                            {opportunity.status}
                          </Badge>
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="mb-4 space-y-1 text-sm text-gray-500">
                          <div className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            <span>{opportunity.timeCommitment}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            <span>{opportunity.duration}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <MapPin className="h-4 w-4" />
                            <span>{opportunity.address}</span>
                          </div>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1">
                            <Users className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm text-muted-foreground">
                              {opportunity?.volunteerApplication?.length} applications
                            </span>
                          </div>
                          <Link href={`/admin/volunteer/edit/${opportunity._id}`}>
                            <Button variant="outline" size="sm" className="rounded-full">
                              Manage
                            </Button>
                          </Link>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                ) : (
                  <div className="col-span-full rounded-lg border border-dashed p-8 text-center">
                    <h3 className="text-lg font-medium">No urgent opportunities found</h3>
                    <p className="mt-2 text-muted-foreground">Try adjusting your filters or search term</p>
                    <Button variant="outline" onClick={resetFilters} className="mt-4 rounded-full">
                      Reset Filters
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Deletion</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this volunteer opportunity? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)} className="rounded-full">
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteConfirm}
              className="bg-red-600 hover:bg-red-700 rounded-full"
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowLeft, Download, Mail, Phone, Search, User } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useJobApplicationHooks } from "@/react-query/useJobApplication"
import { set } from "date-fns"
import toast from "react-hot-toast"
import { downloadFile } from "@/lib/downloadFile"



export default function JobApplicationsPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [positionFilter, setPositionFilter] = useState("all")
  const [selectedApplication, setSelectedApplication] = useState<(typeof jobApplications.data)[0] | null>(null)
  const [status, setStatus] = useState(selectedApplication?.status || "")
  const [viewDialogOpen, setViewDialogOpen] = useState(false)
    const [isDownloading, setIsDownloading] = useState(false);

  const [activeTab, setActiveTab] = useState("all")
  const jobApplicationHook = useJobApplicationHooks()
  const [page, setPage] = useState(1)
  const { data: jobApplications, isFetching } = jobApplicationHook.useFetchJobApplications()
  const { mutate: updateJobApplication, isPending } = jobApplicationHook.useUpdateJobApplications()
  console.log(jobApplications)

  // Filter applications based on search term, status filter, and position filter
  const filteredApplications = jobApplications?.data?.filter((application: any) => {
    const matchesSearch =
      application.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      application.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      application.jobId.title.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesStatus = statusFilter === "all" || application.status === statusFilter
    const matchesPosition = positionFilter === "all" || application.jobId.toString() === positionFilter

    // Filter based on active tab
    if (activeTab === "new" && application.status !== "new") return false
    if (activeTab === "reviewed" && application.status !== "reviewed") return false
    if (activeTab === "interviewing" && application.status !== "interviewing") return false
    if (activeTab === "hired" && application.status !== "hired") return false
    if (activeTab === "rejected" && application.status !== "rejected") return false

    return matchesSearch && matchesStatus && matchesPosition
  })

  const handleViewApplication = (application: (typeof jobApplications.data)[0]) => {
    setSelectedApplication(application)
    setViewDialogOpen(true)
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "new":
        return <Badge variant="outline">New</Badge>
      case "reviewed":
        return <Badge variant="secondary">Reviewed</Badge>
      case "interviewing":
        return <Badge className="bg-blue-500 text-white">Interviewing</Badge>
      case "hired":
        return <Badge className="bg-green-500 text-white">Hired</Badge>
      case "rejected":
        return <Badge variant="destructive">Rejected</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  // Get unique job positions for the filter
  const uniquePositions = Array.from(new Set(jobApplications?.data?.map((app: any) => app?.jobId?._id)))

  //for pagination
  const handleNextPage = () => {
    if (jobApplications?.data?.pagination?.hasNext) {
      setPage(page + 1)
    }
  }

  const handlePrevious = () => {
    if (jobApplications?.data?.pagination?.hasPrevious) {
      setPage(page - 1)
    }
  }


  const handleSave = () => {
    console.log(selectedApplication._id, status)
    updateJobApplication(
      { id: selectedApplication._id, data: status },
      {
        onSuccess: (data) => {
          toast.success(data.message)
          setViewDialogOpen(false)
        },
        onError: (error) => {
          toast.error(error.message)
          console.log(error)
        },
      }
    )
    setViewDialogOpen(false)
  }

  

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold tracking-tight">Job Applications</h2>
          <p className="text-muted-foreground">Manage and track all job applications</p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/admin/careers">
            <Button variant="outline" className="rounded-full">
              <ArrowLeft className="mr-2 h-4 w-4" /> Back to Careers
            </Button>
          </Link>
          <Button className="bg-blue-600 hover:bg-blue-700 rounded-full">
            <Download className="mr-2 h-4 w-4" /> Export All
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Application Statistics</CardTitle>
          <CardDescription>Overview of all job applications</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-5">
            <Card>
              <CardHeader className="p-4">
                <CardTitle className="text-sm font-medium">Total Applications</CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <div className="text-2xl font-bold">{jobApplications?.data?.length}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="p-4">
                <CardTitle className="text-sm font-medium">New</CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <div className="text-2xl font-bold">{jobApplications?.data?.filter((app: any) => app.status === "new").length}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="p-4">
                <CardTitle className="text-sm font-medium">Reviewed</CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <div className="text-2xl font-bold">
                  {jobApplications?.data?.filter((app: any) => app.status === "reviewed").length}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="p-4">
                <CardTitle className="text-sm font-medium">Interviewing</CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <div className="text-2xl font-bold">
                  {jobApplications?.data?.filter((app: any) => app.status === "interviewing").length}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="p-4">
                <CardTitle className="text-sm font-medium">Hired</CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <div className="text-2xl font-bold">{jobApplications?.data?.filter((app: any) => app.status === "hired").length}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="p-4">
                <CardTitle className="text-sm font-medium">Rejected</CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <div className="text-2xl font-bold">{jobApplications?.data?.filter((app: any) => app.status === "rejected").length}</div>
              </CardContent>
            </Card>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="all" className="w-full" onValueChange={setActiveTab}>
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <TabsList className="w-full md:w-auto">
            <TabsTrigger value="all" className="rounded-full">
              All Applications
            </TabsTrigger>
            <TabsTrigger value="new" className="rounded-full">
              New
            </TabsTrigger>
            <TabsTrigger value="reviewed" className="rounded-full">
              Reviewed
            </TabsTrigger>
            <TabsTrigger value="interviewing" className="rounded-full">
              Interviewing
            </TabsTrigger>
            <TabsTrigger value="hired" className="rounded-full">
              Hired
            </TabsTrigger>
            <TabsTrigger value="rejected" className="rounded-full">
              Rejected
            </TabsTrigger>
          </TabsList>

          <div className="flex flex-col gap-2 md:flex-row">
            <div className="relative w-full md:w-[300px]">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search applications..."
                className="pl-8 rounded-full"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <Select value={positionFilter} onValueChange={setPositionFilter}>
            <SelectTrigger className="w-[180px] rounded-full">
              <SelectValue placeholder="All Positions" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Positions</SelectItem>
              {/* {uniquePositions.map((positionId: any) => {
                console.log(uniquePositions)
                const position = jobApplications?.data?.find((app: any) => app.jobId?._id === positionId)
                return (
                  <SelectItem key={positionId} value={positionId.toString()}>
                    {position?.jobTitle}
                  </SelectItem>
                )
              })} */}
            </SelectContent>
          </Select>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[180px] rounded-full">
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="new">New</SelectItem>
              <SelectItem value="reviewed">Reviewed</SelectItem>
              <SelectItem value="interviewing">Interviewing</SelectItem>
              <SelectItem value="hired">Hired</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>

          <Button
            variant="outline"
            onClick={() => {
              setSearchTerm("")
              setStatusFilter("all")
              setPositionFilter("all")
            }}
            className="rounded-full"
          >
            Reset Filters
          </Button>
        </div>

        <TabsContent value="all" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>All Applications</CardTitle>
              <CardDescription>Showing {filteredApplications?.length} applications</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Position</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Applied</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredApplications?.length > 0 ? (
                    filteredApplications?.map((application: any) => (
                      <TableRow key={application._id}>
                        <TableCell className="font-medium">{application.fullName}</TableCell>
                        <TableCell>{application?.jobId?.title}</TableCell>
                        <TableCell>{application.email}</TableCell>
                        <TableCell>{formatDate(new Date(application.createdAt).toLocaleDateString())}</TableCell>
                        <TableCell>{getStatusBadge(application.status)}</TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleViewApplication(application)}
                            className="rounded-full"
                          >
                            View Details
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                        No applications found. Try adjusting your search or filters.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
            {jobApplications?.pagination &&
              <CardFooter className="border-t bg-gray-50/50 p-4">
                <div className="flex w-full items-center justify-between">
                  <p className="text-sm text-gray-500">
                    Viewing {jobApplications?.pagination?.currentPage} of {jobApplications?.pagination?.totalPages} pages
                  </p>
                  <div className="flex items-center space-x-2">
                    <Button variant="outline" size="sm" disabled={!jobApplications?.pagination?.hasPrevious} onClick={handlePrevious}>
                      Previous
                    </Button>
                    <Button variant="outline" size="sm" disabled={!jobApplications?.pagination?.hasNext} onClick={handleNextPage}>
                      Next
                    </Button>
                  </div>
                </div>
              </CardFooter>}
          </Card>
        </TabsContent>

        {["new", "reviewed", "interviewing", "hired", "rejected"].map((tabValue) => (
          <TabsContent key={tabValue} value={tabValue} className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="capitalize">{tabValue} Applications</CardTitle>
                <CardDescription>
                  Applications with status: <span className="capitalize">{tabValue}</span>
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Position</TableHead>
                      <TableHead>Contact</TableHead>
                      <TableHead>Applied</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredApplications?.length > 0 ? (
                      filteredApplications?.map((application: any) => (
                        <TableRow key={application._id}>
                          <TableCell className="font-medium">{application.fullName}</TableCell>
                          <TableCell>{application.jobTitle}</TableCell>
                          <TableCell>{application.email}</TableCell>
                          <TableCell>{formatDate(application.appliedDate)}</TableCell>
                          <TableCell>{getStatusBadge(application.status)}</TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleViewApplication(application)}
                              className="rounded-full"
                            >
                              View Details
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                          No {tabValue} applications found.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
              {jobApplications?.pagination &&
              <CardFooter className="border-t bg-gray-50/50 p-4">
                <div className="flex w-full items-center justify-between">
                  <p className="text-sm text-gray-500">
                    Viewing {jobApplications?.pagination?.currentPage} of {jobApplications?.pagination?.totalPages} pages
                  </p>
                  <div className="flex items-center space-x-2">
                    <Button variant="outline" size="sm" disabled={!jobApplications?.pagination?.hasPrevious} onClick={handlePrevious}>
                      Previous
                    </Button>
                    <Button variant="outline" size="sm" disabled={!jobApplications?.pagination?.hasNext} onClick={handleNextPage}>
                      Next
                    </Button>
                  </div>
                </div>
              </CardFooter>}
            </Card>
          </TabsContent>
        ))}
      </Tabs>

      {/* Application Details Dialog */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Application Details</DialogTitle>
            <DialogDescription>
              Submitted on {selectedApplication && formatDate(selectedApplication.createdAt)}
            </DialogDescription>
          </DialogHeader>

          {selectedApplication && (
            <div className="space-y-6">
              <div className="flex justify-between">
                <div>
                  <h3 className="text-lg font-medium">{selectedApplication.fullName}</h3>
                  <p className="text-sm text-muted-foreground">Applied for: {selectedApplication.jobId.title}</p>
                  <div className="mt-1">{getStatusBadge(selectedApplication.status)}</div>
                </div>
                <div className="flex flex-col items-end gap-1 text-sm">
                  <div className="flex items-center">
                    <Mail className="mr-2 h-4 w-4 text-muted-foreground" />
                    <a href={`mailto:${selectedApplication.email}`} className="text-blue-600 hover:underline">
                      {selectedApplication.email}
                    </a>
                  </div>
                  <div className="flex items-center">
                    <Phone className="mr-2 h-4 w-4 text-muted-foreground" />
                    <a href={`tel:${selectedApplication.phoneNumber}`} className="text-blue-600 hover:underline">
                      {selectedApplication.phoneNumber}
                    </a>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <h4 className="font-medium text-muted-foreground">Application Documents</h4>
                  <div className="mt-2 flex gap-2">
                    <Button variant="outline" size="sm" className="rounded-full" disabled={!selectedApplication.resumeURL||isDownloading} onClick={()=>downloadFile(selectedApplication.resumeURL,`${selectedApplication.fullName}_resume.pdf`)}>
                      <Download className="mr-2 h-4 w-4" /> Resume
                    </Button>
                    <Button variant="outline" size="sm" className="rounded-full" disabled={!selectedApplication.coverLetterURL||isDownloading} onClick={()=>downloadFile(selectedApplication.coverLetterURL,`${selectedApplication.fullName}_cover_letter.pdf`)}>
                      <Download className="mr-2 h-4 w-4" /> Cover Letter
                    </Button>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-muted-foreground">Application Notes</h4>
                  <p className="mt-1 text-sm">{selectedApplication.experience}</p>
                </div>
              </div>

              <div className="flex justify-between">
                <Select defaultValue={selectedApplication.status} onValueChange={(value) => setStatus(value)}>
                  <SelectTrigger className="w-[180px] rounded-full">
                    <SelectValue placeholder="Update Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="new">New</SelectItem>
                    <SelectItem value="reviewed">Reviewed</SelectItem>
                    <SelectItem value="interviewing">Interviewing</SelectItem>
                    <SelectItem value="hired">Hired</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                  </SelectContent>
                </Select>
                <div className="space-x-2">
                  <Button variant="outline" className="rounded-full">
                    <Mail className="mr-2 h-4 w-4" /> Contact
                  </Button>
                  <Button className="bg-blue-600 hover:bg-blue-700 rounded-full" onClick={handleSave}>
                    <User className="mr-2 h-4 w-4" /> Save Changes
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
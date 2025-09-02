"use client"

import React, { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowLeft, Download, Mail, Phone, User } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

import { useVolunteerOppHooks } from "@/react-query/useVolunteer"
import { useVolunteerAppHooks } from "@/react-query/useVolunteerApplication"
import toast from "react-hot-toast"



export default function ApplicationsPage({ params }: { params:Promise< { id: string }> }) {
  const [selectedApplication, setSelectedApplication] = useState<(typeof applications)[0] | null>(null)
  const [activeTab, setActiveTab] = useState("all")
  const [viewDialogOpen, setViewDialogOpen] = useState(false)
  const [status,setStatus]=useState("");

  const {id:opportunityId}=React.use(params);
  //for fetching application for a particular opportunity
  const {useFetchVolunteerAppByOppId}=useVolunteerOppHooks();
  const {data:applications}=useFetchVolunteerAppByOppId(opportunityId);

  //for fetching opportunity details
  const {useFetchVolunteerOppById}=useVolunteerOppHooks();
  const {data:opportunity}=useFetchVolunteerOppById(opportunityId);

   // Mutation for updating status
    const { useUpdateVolunteerApp } = useVolunteerAppHooks();
    const {mutate:updateVolunteerApp,isPending} = useUpdateVolunteerApp();

  useEffect(()=>{
    setStatus(selectedApplication?.status)
  },[selectedApplication])

  // Filter applications based on active tab
  const filteredApplications = applications?.data?.filter((application:any) => {
    if (activeTab === "all") return true
    return application.status === activeTab
  })

  const handleViewApplication = (application: (typeof applications)[0]) => {
    setSelectedApplication(application)
    setViewDialogOpen(true)
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge variant="outline">Pending</Badge>
      case "reviewing":
        return <Badge variant="secondary">Reviewing</Badge>
      case "approved":
        return <Badge className="bg-green-500 text-white">Approved</Badge>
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

  //for updating status of the applications
   const handleUpdateStatus = () => {
    if (selectedApplication && status) {
      updateVolunteerApp(
        { id: selectedApplication._id, status },
        {
          onSuccess: (data:any) => {
            toast.success(data.message)
            setViewDialogOpen(false);
          },
          onError: (error: any) => {
            toast.error(error.message||"Failed to update status");
          },
        }
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold tracking-tight">Applications</h2>
          <p className="text-muted-foreground">Manage applications for {opportunity?.title}</p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/admin/volunteer">
            <Button variant="outline" className="rounded-full">
              <ArrowLeft className="mr-2 h-4 w-4" /> Back to Opportunities
            </Button>
          </Link>
          <Button className="bg-blue-600 hover:bg-blue-700 rounded-full">
            <Download className="mr-2 h-4 w-4" /> Export All
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{opportunity?.data?.title}</CardTitle>
          <CardDescription>
            {opportunity?.category} • {opportunity?.data?.timeCommitment} • {opportunity?.data?.address}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">{opportunity?.data?.description}</p>
        </CardContent>
      </Card>

      <Tabs defaultValue="all" className="w-full" onValueChange={setActiveTab}>
        <TabsList className="w-full md:w-auto">
          <TabsTrigger value="all" className="rounded-full">
            All Applications
          </TabsTrigger>
          <TabsTrigger value="pending" className="rounded-full">
            Pending
          </TabsTrigger>
          <TabsTrigger value="reviewing" className="rounded-full">
            Reviewing
          </TabsTrigger>
          <TabsTrigger value="approved" className="rounded-full">
            Approved
          </TabsTrigger>
          <TabsTrigger value="rejected" className="rounded-full">
            Rejected
          </TabsTrigger>
        </TabsList>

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
                    <TableHead>Contact</TableHead>
                    <TableHead>Submitted</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredApplications?.map((application:any) => (
                    <TableRow key={application._id}>
                      <TableCell className="font-medium">{application.fullName}</TableCell>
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
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pending" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Pending Applications</CardTitle>
              <CardDescription>Applications awaiting initial review</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Submitted</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredApplications?.map((application:any) => (
                    <TableRow key={application._id}>
                      <TableCell className="font-medium">{application.fullName}</TableCell>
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
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reviewing" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Applications Under Review</CardTitle>
              <CardDescription>Applications currently being reviewed</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Submitted</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredApplications?.map((application:any) => (
                    <TableRow key={application.id}>
                      <TableCell className="font-medium">{application.fullName}</TableCell>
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
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="approved" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Approved Applications</CardTitle>
              <CardDescription>Applications that have been approved</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Submitted</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredApplications?.map((application:any) => (
                    <TableRow key={application.id}>
                      <TableCell className="font-medium">{application.fullName}</TableCell>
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
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="rejected" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Rejected Applications</CardTitle>
              <CardDescription>Applications that have been rejected</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Submitted</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredApplications?.map((application:any) => (
                    <TableRow key={application.id}>
                      <TableCell className="font-medium">{application.fullName}</TableCell>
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
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Application Details Dialog */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Application Details</DialogTitle>
            <DialogDescription>
              Submitted on {selectedApplication && formatDate(new Date(selectedApplication.createdAt).toLocaleDateString())}
            </DialogDescription>
          </DialogHeader>

          {selectedApplication && (
            <div className="space-y-6">
              <div className="flex justify-between">
                <div>
                  <h3 className="text-lg font-medium">{selectedApplication.fullName}</h3>
                  <p className="text-sm text-muted-foreground">Applied for: {selectedApplication?.volunteerOppId?.title}</p>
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
                  <h4 className="font-medium text-muted-foreground">Relevant Experience</h4>
                  <p className="mt-1">{selectedApplication.experience}</p>
                </div>
                <div>
                  <h4 className="font-medium text-muted-foreground">Motivation</h4>
                  <p className="mt-1">{selectedApplication.motivation}</p>
                </div>
                <div>
                  <h4 className="font-medium text-muted-foreground">Availability</h4>
                  <p className="mt-1">{selectedApplication.availability}</p>
                </div>
                <div>
                  <h4 className="font-medium text-muted-foreground">How They Heard About Us</h4>
                  <p className="mt-1 capitalize">{selectedApplication?.heardAboutUs?.replace("-", " ")}</p>
                </div>
                <Select value={status} onValueChange={setStatus}>
                  <SelectTrigger className="w-[180px] rounded-full">
                    <SelectValue placeholder="Update Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="reviewing">Reviewing</SelectItem>
                    <SelectItem value="approved">Approved</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex justify-between">
                <Button variant="outline" className="rounded-full">
                  <Download className="mr-2 h-4 w-4" /> Download Resume
                </Button>
                <div className="space-x-2">
                  <Button variant="outline" className="rounded-full">
                    <Mail className="mr-2 h-4 w-4" /> Contact
                  </Button>
                  <Button
                    className="bg-blue-600 hover:bg-blue-700 rounded-full"
                    onClick={handleUpdateStatus}
                    disabled={isPending}
                  >
                    <User className="mr-2 h-4 w-4" /> Update Status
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

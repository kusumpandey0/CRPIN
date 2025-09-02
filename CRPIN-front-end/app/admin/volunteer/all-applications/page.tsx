"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Download, Mail, Phone, Search, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import ApplicationsLoading from "../applications/[id]/loading";
import { useVolunteerAppHooks } from "@/react-query/useVolunteerApplication";
import { dataTagErrorSymbol } from "@tanstack/react-query";
import toast from "react-hot-toast";
import AllVolunteerApplicationsLoading from "./loading";

// Volunteer Application Interface
interface VolunteerApplication {
  _id: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  volunteerOppId: { _id: string; title: string };
  status: "pending" | "reviewing" | "approved" | "rejected";
  experience: string;
  motivation: string;
  availability: string;
  heardAboutUs: string;
  createdAt: string;
}

interface Pagination {
  totalData: number;
  totalPages: number;
  currentPage: number;
  limit: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

interface ApiResponse {
  success: boolean;
  message: string;
  data: VolunteerApplication[];
  pagination: Pagination;
}

export default function AllVolunteerApplicationsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [opportunityFilter, setOpportunityFilter] = useState("all");
  const [selectedApplication, setSelectedApplication] = useState<VolunteerApplication | null>(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("all");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  // Fetch applications with pagination
  const { data: applications, isFetching } = useVolunteerAppHooks().useFetchVolunteerApp(Number(page), Number(limit));

  // Mutation for updating status
  const { useUpdateVolunteerApp } = useVolunteerAppHooks();
  const {mutate:updateVolunteerApp,isPending} = useUpdateVolunteerApp();

  // Sync status state when selectedApplication changes
  useEffect(() => {
    if (selectedApplication) {
      setStatus(selectedApplication.status || "");
    } else {
      setStatus("");
    }
  }, [selectedApplication]);

  // Filter applications based on search term, status filter, and opportunity filter
  const filteredApplications = applications?.data?.filter((application: VolunteerApplication) => {
    const matchesSearch =
      application.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      application.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      application.volunteerOppId?.title.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === "all" || application.status === statusFilter;
    const matchesOpportunity = opportunityFilter === "all" || application?.volunteerOppId?._id.toString() === opportunityFilter;

    if (activeTab === "pending" && application.status !== "pending") return false;
    if (activeTab === "reviewing" && application.status !== "reviewing") return false;
    if (activeTab === "approved" && application.status !== "approved") return false;
    if (activeTab === "rejected" && application.status !== "rejected") return false;

    return matchesSearch && matchesStatus && matchesOpportunity;
  }) || [];

  const handleViewApplication = (application: VolunteerApplication) => {
    setSelectedApplication(application);
    setViewDialogOpen(true);
  };

  // Pagination handlers
  const handleNextPage = () => {
    if (applications?.pagination?.hasNext) {
      setPage((prev) => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (applications?.pagination?.hasPrevious) {
      setPage((prev) => prev - 1);
    }
  };

  const handleItemsPerPageChange = (value: string) => {
    setLimit(Number(value));
    setPage(1);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge variant="outline">Pending</Badge>;
      case "reviewing":
        return <Badge variant="secondary">Reviewing</Badge>;
      case "approved":
        return <Badge className="bg-green-500 text-white">Approved</Badge>;
      case "rejected":
        return <Badge variant="destructive">Rejected</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Handle status update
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

  // Get unique opportunities for the filter
  const uniqueOpportunities = Array.from(new Set(applications?.data?.map((app: VolunteerApplication) => app?.volunteerOppId?._id)));

  if(isFetching){
    return <AllVolunteerApplicationsLoading/>
  }
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold tracking-tight">Volunteer Applications</h2>
          <p className="text-muted-foreground">Manage and track all volunteer applications</p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/admin/volunteer">
            <Button variant="outline" className="rounded-full">
              <ArrowLeft className="mr-2 hdbe-4 w-4" /> Back to Opportunities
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
          <CardDescription>Overview of all volunteer applications</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-5">
            <Card>
              <CardHeader className="p-4">
                <CardTitle className="text-sm font-medium">Total Applications</CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <div className="text-2xl font-bold">{applications?.pagination?.totalData || 0}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="p-4">
                <CardTitle className="text-sm font-medium">Pending</CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <div className="text-2xl font-bold">
                  {applications?.data?.filter((app: VolunteerApplication) => app.status === "pending").length || 0}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="p-4">
                <CardTitle className="text-sm font-medium">Reviewing</CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <div className="text-2xl font-bold">
                  {applications?.data?.filter((app: VolunteerApplication) => app.status === "reviewing").length || 0}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="p-4">
                <CardTitle className="text-sm font-medium">Approved</CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <div className="text-2xl font-bold">
                  {applications?.data?.filter((app: VolunteerApplication) => app.status === "approved").length || 0}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="p-4">
                <CardTitle className="text-sm font-medium">Rejected</CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <div className="text-2xl font-bold">
                  {applications?.data?.filter((app: VolunteerApplication) => app.status === "rejected").length || 0}
                </div>
              </CardContent>
            </Card>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="all" className="w-full" onValueChange={setActiveTab}>
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <TabsList className="w-full md:w-auto">
            <TabsTrigger value="all" className="rounded-full">All Applications</TabsTrigger>
            <TabsTrigger value="pending" className="rounded-full">Pending</TabsTrigger>
            <TabsTrigger value="reviewing" className="rounded-full">Reviewing</TabsTrigger>
            <TabsTrigger value="approved" className="rounded-full">Approved</TabsTrigger>
            <TabsTrigger value="rejected" className="rounded-full">Rejected</TabsTrigger>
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
          <Select value={opportunityFilter} onValueChange={setOpportunityFilter}>
            <SelectTrigger className="w-[220px] rounded-full">
              <SelectValue placeholder="All Opportunities" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Opportunities</SelectItem>
              {uniqueOpportunities?.map((opportunityId: any, index) => {
                const opportunity = applications?.data?.find((app: VolunteerApplication) => app?.volunteerOppId?._id === opportunityId);
                return (
                  <SelectItem key={opportunity?.volunteerOppId?._id || index} value={opportunity?.volunteerOppId?._id?.toString()}>
                    {opportunity?.volunteerOppId?.title}
                  </SelectItem>
                );
              })}
            </SelectContent>
          </Select>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[180px] rounded-full">
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="reviewing">Reviewing</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>

          <Select value={limit.toString()} onValueChange={handleItemsPerPageChange}>
            <SelectTrigger className="w-[140px] rounded-full">
              <SelectValue placeholder="Items per page" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="5">View 5</SelectItem>
              <SelectItem value="10">View 10</SelectItem>
              <SelectItem value="20">View 20</SelectItem>
            </SelectContent>
          </Select>

          <Button
            variant="outline"
            onClick={() => {
              setSearchTerm("");
              setStatusFilter("all");
              setOpportunityFilter("all");
              setPage(1);
            }}
            className="rounded-full"
          >
            Reset Filters
          </Button>
        </div>

        {["all", "pending", "reviewing", "approved", "rejected"].map((tabValue) => (
          <TabsContent key={tabValue} value={tabValue} className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="capitalize">{tabValue} Applications</CardTitle>
                <CardDescription>Showing {filteredApplications?.length || 0} applications</CardDescription>
              </CardHeader>
              <CardContent>
                {isFetching ? (
                  <ApplicationsLoading />
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Opportunity</TableHead>
                        <TableHead>Contact</TableHead>
                        <TableHead>Applied</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredApplications?.length > 0 ? (
                        filteredApplications.map((application: VolunteerApplication) => (
                          <TableRow key={application._id}>
                            <TableCell className="font-medium">{application.fullName}</TableCell>
                            <TableCell>{application?.volunteerOppId?.title}</TableCell>
                            <TableCell>{application.email}</TableCell>
                            <TableCell>{formatDate(application.createdAt)}</TableCell>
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
                          <TableCell colSpan={6} className="text-center">No applications found</TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
              <CardFooter className="border-t bg-gray-50/50 p-4">
                <div className="flex w-full items-center justify-between">
                  <p className="text-sm text-gray-500">
                    Viewing {applications?.pagination?.currentPage || 1} of {applications?.pagination?.totalPages || 1} pages
                    ({applications?.pagination?.totalData || 0} total applications)
                  </p>
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={!applications?.pagination?.hasPrevious || isFetching}
                      onClick={handlePrevious}
                    >
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={!applications?.pagination?.hasNext || isFetching}
                      onClick={handleNextPage}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              </CardFooter>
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
  );
}
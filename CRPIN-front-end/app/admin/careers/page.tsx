"use client"

import { use, useEffect, useState } from "react"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Edit, Plus, Trash2 } from "lucide-react"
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
import { Search } from "lucide-react"
import Link from "next/link"
import toast from "react-hot-toast"
import { jobHooks } from "@/react-query/useJob"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export default function CareersManagementPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [currentJob, setCurrentJob] = useState<any>(null)
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const jobHook = jobHooks();

  const { data: jobs, isFetching } = jobHook.useFetchJobs(page, limit); // Updated to use dynamic limit
  const { mutate: deleteJob, isPending } = jobHook.useDeleteJob();
  console.log(jobs);

  const filteredJobs = jobs?.data?.filter(
    (job: any) =>
      job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.location.toLowerCase().includes(searchTerm.toLowerCase()),
  )


  const handleDeleteJob = () => {
    deleteJob(currentJob._id, {
      onSuccess: (data) => {
        toast.success(data.message)
      },
      onError: (error) => {
        toast.error(error.message)
      },
    })
    setIsDeleteDialogOpen(false)
  }

  const handleNextPage = () => {
    if (jobs?.pagination?.hasNext) {
      setPage(page + 1)
    }
  }

  const handlePrevious = () => {
    if (jobs?.pagination?.hasPrevious) {
      setPage(page - 1)
    }
  }

  const handleLimitChange = (value: string) => {
    setLimit(parseInt(value))
    setPage(1) // Reset to first page when limit changes
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Careers Management</h1>
        <Button className="flex items-center gap-2" asChild>
          <Link href="/admin/careers/add">
            <Plus className="h-4 w-4" />
            Add Job Posting
          </Link>
        </Button>
      </div>

      <div className="flex items-center gap-4">
        <Select onValueChange={handleLimitChange} defaultValue="10">
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Items per page" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="10">View 10</SelectItem>
            <SelectItem value="20">View 20</SelectItem>
            <SelectItem value="30">View 30</SelectItem>
            <SelectItem value="40">View 40</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Job Postings</CardTitle>
            </div>
            <div className="relative w-64">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search jobs..."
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
                <TableHead>Department</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Deadline</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Urgent</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredJobs?.length>0 ? filteredJobs?.map((job: any) => (
                <TableRow key={job._id}>
                  <TableCell className="font-medium">{job.title}</TableCell>
                  <TableCell>{job.department}</TableCell>
                  <TableCell>{job.location}</TableCell>
                  <TableCell>{job.jobType}</TableCell>
                  <TableCell>{new Date(job.deadline).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <Badge
                      className={
                        job.status === "Open"
                          ? "bg-green-500 hover:bg-green-600"
                          : job.status === "Closed"
                            ? "bg-red-500 hover:bg-red-600"
                            : "bg-yellow-500 hover:bg-yellow-600"
                      }
                    >
                      {job.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{job.isUrgent ? "Yes" : "No"}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="icon" asChild>
                        <Link href={`/admin/careers/edit/${job._id}`}>
                          <Edit className="h-4 w-4" />
                          <span className="sr-only">Edit</span>
                        </Link>
                      </Button>

                      <Dialog
                        open={isDeleteDialogOpen && currentJob?._id === job._id}
                        onOpenChange={setIsDeleteDialogOpen}
                      >
                        <DialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-red-500 hover:text-red-600"
                            onClick={() => setCurrentJob(job)}
                          >
                            <Trash2 className="h-4 w-4" />
                            <span className="sr-only">Delete</span>
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Delete Job Posting</DialogTitle>
                            <DialogDescription>
                              Are you sure you want to delete this job posting? This action cannot be undone.
                            </DialogDescription>
                          </DialogHeader>
                          {currentJob && (
                            <div className="py-4">
                              <p>
                                You are about to delete <strong>{currentJob.title}</strong> ({currentJob.department}).
                              </p>
                            </div>
                          )}
                          <DialogFooter>
                            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
                              Cancel
                            </Button>
                            <Button variant="destructive" onClick={handleDeleteJob}>
                              Delete
                            </Button>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </TableCell>
                </TableRow>
              )):(
                <TableRow>
                  <TableCell colSpan={8} className="h-24 text-center">
                    <p className="gray-500">No results</p>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
        <CardFooter className="border-t bg-gray-50/50 p-4">
          <div className="flex w-full items-center justify-between">
            <p className="text-sm text-gray-500">
              Viewing {jobs?.pagination?.currentPage||0} of {jobs?.pagination?.totalPages||0} pages
            </p>
            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm" disabled={!jobs?.pagination?.hasPrevious} onClick={handlePrevious}>
                Previous
              </Button>
              <Button variant="outline" size="sm" disabled={!jobs?.pagination?.hasNext} onClick={handleNextPage}>
                Next
              </Button>
            </div>
          </div>
        </CardFooter>
      </Card>
    </div>
  )
}
"use client"

import { useEffect, useState } from "react"
import { Edit, Eye, Plus, Search, Trash2 } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle,CardFooter } from "@/components/ui/card"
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
import { projectHooks } from "@/react-query/useProject"
import toast from "react-hot-toast"
import { TableSkeleton } from "@/components/ui/TableSkeleton"

export default function ProjectsManagementPage() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const projectHook=projectHooks();
  const {data,isFetching:isFetchingAllProjects}=projectHook.useFetchAllProjects(page,limit);

  const {mutate:deleteProject}=projectHook.useDeleteProject();
const projectsData=data?.data;
const [projects, setProjects] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("")
  // const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [currentProject, setCurrentProject] = useState<any>(null)

  useEffect(() => {
    setProjects(projectsData || []);
  }, [projectsData]);
 const filteredProjects = projects?.filter(
  (project: any) =>
    project?.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    project?.shortDescription?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (project?.categories?.some((category: { _id: string; name: string }) =>
      category.name.toLowerCase().includes(searchTerm.toLowerCase())
    ) ?? false)
)
  const handleDeleteProject = (slug:any) => {
deleteProject(slug,{
 onSuccess: (data: any) => {
        toast.success(data?.message || "Project deleted successfully");

      },
       onError: (error: any) => {
        toast.error(error.message || "Failed to delete project");
      },
      onSettled: () => {
       setIsDeleteDialogOpen(false);
      },
})
   
  }
    const handleNextPage=()=>{
    if (data?.pagination.hasNext) {
      setPage(page + 1);
      window.scrollTo(0, 0);
    }
  }

  const handlePrevious=()=>{
    if (data?.pagination?.hasPrevious) {
      setPage(page - 1);
      window.scrollTo(0, 0);

    }
  }

  return (
 
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Projects Management</h1>
        <Button className="flex items-center gap-2" asChild>
          <Link href="/admin/projects/add">
            <Plus className="h-4 w-4" />
            Add Project
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Projects</CardTitle>
              <CardDescription>Manage your organization's projects.</CardDescription>
            </div>
            <div className="relative w-64">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search projects..."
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
                <TableHead>Category</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Timeline</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
              
            <TableBody>
                {isFetchingAllProjects?<TableSkeleton/>:!filteredProjects.length?<TableRow><TableCell  colSpan={8} className="h-24 text-center text-xl text-gray-500">No Projects To Show.</TableCell></TableRow>:filteredProjects?.map((project:any) => (
                <TableRow key={project?.slug}>
                  <TableCell className="font-medium">{project?.title}</TableCell>
                  <TableCell>{project?.categories?.map((category:any)=>category.name) || "Uncategorized"}</TableCell>
                  <TableCell>
                    <Badge
                      className={
                        project?.status === "Active"
                          ? "bg-green-500 hover:bg-green-600"
                          : project?.status === "Completed"
                            ? "bg-blue-500 hover:bg-blue-600"
                            : project?.status === "Planning"
                              ? "bg-yellow-500 hover:bg-yellow-600"
                              : "bg-gray-500 hover:bg-gray-600"
                      }
                    >
                      {project?.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{project?.timeline}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="icon" asChild>
                        <a href={`/projects/${project?.slug}`} target="_blank" rel="noopener noreferrer">
                          <Eye className="h-4 w-4" />
                          <span className="sr-only">View</span>
                        </a>
                      </Button>

                      <Button variant="ghost" size="icon" asChild>
                        <Link href={`/admin/projects/edit/${project?.slug}`}>
                          <Edit className="h-4 w-4" />
                          <span className="sr-only">Edit</span>
                        </Link>
                      </Button>

                      <Dialog
                        open={isDeleteDialogOpen && currentProject?.slug === project?.slug}
                        onOpenChange={setIsDeleteDialogOpen}
                      >
                        <DialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-red-500 hover:text-red-600"
                            onClick={() => setCurrentProject(project)}
                          >
                            <Trash2 className="h-4 w-4" />
                            <span className="sr-only">Delete</span>
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Delete Project</DialogTitle>
                            <DialogDescription>
                              Are you sure you want to delete this project? This action cannot be undone.
                            </DialogDescription>
                          </DialogHeader>
                          {currentProject && (
                            <div className="py-4">
                              <p>
                                You are about to delete <strong>{currentProject?.title}</strong>.
                              </p>
                            </div>
                          )}
                          <DialogFooter>
                            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
                              Cancel
                            </Button>
                            <Button variant="destructive" onClick={()=>handleDeleteProject(currentProject?.slug)}>
                              Delete
                            </Button>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          
          </Table>
        </CardContent>
       {data?.pagination?.totalPages && 
         <CardFooter className="border-t bg-gray-50/50 p-4">
          <div className="flex w-full items-center justify-between">
            <p className="text-sm text-gray-500">
           Showing {page} of {data?.pagination?.totalPages} pages
            </p>
            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm" disabled={!data?.pagination?.hasPrevious} onClick={handlePrevious}>
                Previous
              </Button>
              <Button variant="outline" size="sm" disabled={!data?.pagination?.hasNext} onClick={handleNextPage}>
                Next
              </Button>
            </div>
          </div>
        </CardFooter>}
      </Card>
    </div>
  )
}

"use client";

import { useState } from "react";
import { Edit, Plus, Search, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
 

DialogTrigger,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useRouter } from "next/navigation";
import { teamMemberHooks } from "@/react-query/useTeamMember"; // Adjust import path
import toast from "react-hot-toast";
import { TableSkeleton } from "@/components/ui/TableSkeleton";

export default function TeamManagementPage() {
  const router = useRouter();
  const [page,setPage]=useState(1);
  const [limit,setLimit]=useState(10);
  const teamMemberHook=teamMemberHooks();
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [currentMember, setCurrentMember] = useState<any>(null);
  const { data: teamMembers, isLoading, isError, error } = teamMemberHook.useFetchTeamMember(page,limit,categoryFilter);
  const {mutate,isPending}=teamMemberHook.useDeleteTeamMember(currentMember?._id);
  
  // Filter team members based on search and category
  const filteredMembers = teamMembers?.data?.filter((member: any) => {
    const matchesSearch =
      member?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member?.role?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member?.bio?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory = categoryFilter === "all" || member.categories.some((category: any) => category.name === categoryFilter) ;

    return matchesSearch && matchesCategory;
  });

  // Handle delete (placeholder for now, will enhance later)
  const handleDeleteMember = () => {
    // TODO: Implement delete mutation
    mutate(currentMember._id,{
      onSuccess:()=>{
        toast.success("Team member deleted successfully");

      },
      onError:(error)=>{
        toast.error(error.message);
      }
    });
    setIsDeleteDialogOpen(false);
  };

  // Function to determine error message
  const getErrorMessage = (error: any) => {
    console.log(error);
    if (error instanceof Error) {
      // Check for network-related errors
      if (error.message.includes("Network Error") || error.message.includes("Failed to fetch")) {
        return "Network Error: Unable to connect to the server. Please check if the server is running.";
      }
      return error.message || "Failed to load team members";
    }
    return "An unexpected error occurred";
  };
  const handleNextPage=()=>{
    if (teamMembers?.pagination?.hasNext) {
      setPage(page + 1);
      window.scrollTo(0, 0);
    }
  }

  const handlePrevious=()=>{
    if (teamMembers?.pagination?.hasPrevious) {
      setPage(page - 1);
      window.scrollTo(0, 0);

    }
  }
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Team Management</h1>
        <Button className="flex items-center gap-2 rounded-full" asChild>
          <Link href="/admin/team/add">
            <Plus className="h-4 w-4" />
            Add Team Member
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Team Members</CardTitle>
              <CardDescription>Manage your organization's team members.</CardDescription>
            </div>
            <div className="flex gap-2">
              <div className="relative w-64">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search members..."
                  className="pl-8 rounded-full"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-[180px] rounded-full">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="leadership">Leadership</SelectItem>
                  <SelectItem value="researchers">Researchers</SelectItem>
                  <SelectItem value="staff">Staff</SelectItem>
                  <SelectItem value="advisors">Advisors</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading && <TableSkeleton/>}
          {isError && <p className="text-red-500">Error: {getErrorMessage(error)}</p>}
          {!isLoading && !isError && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredMembers?.length ? filteredMembers?.map((member: any) => (
                  <TableRow key={member._id}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-3 ">
                        <div className="h-10 w-10 overflow-hidden rounded-full ">
                          <Image
                            src={member?.photoUrl || "/placeholder.svg"}
                            alt={member.name}
                            width={40}
                            height={40}
                            className="object-cover"
                          />
                        </div>
                        {member.name}
                      </div>
                    </TableCell>
                    <TableCell>{member.role}</TableCell>
                    <TableCell>
                      <Badge
                        className={
                          member.category === "leadership"
                            ? "bg-blue-500 hover:bg-blue-600 rounded-full"
                            : member.category === "researchers"
                            ? "bg-green-500 hover:bg-green-600 rounded-full"
                            : member.category === "staff"
                            ? "bg-purple-500 hover:bg-purple-600 rounded-full"
                            : "bg-orange-500 hover:bg-orange-600 rounded-full"
                        }
                      >
                        {member.categories.map((category: any) =>
                          category?.name?.charAt(0).toUpperCase() + category?.name?.slice(1)
                        )}
                      </Badge>
                    </TableCell>
                    <TableCell>{member.email}</TableCell>
                    <TableCell>{member.contactNumber}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          onClick={() => router.push(`/admin/team/edit/${member._id}`)}
                          variant="ghost"
                          size="icon"
                          className="rounded-full"
                        >
                          <Edit className="h-4 w-4" />
                          <span className="sr-only">Edit</span>
                        </Button>
                        <Dialog
                          open={isDeleteDialogOpen && currentMember?.id === member.id}
                          onOpenChange={setIsDeleteDialogOpen}
                        >
                          <DialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-red-500 hover:text-red-600 rounded-full"
                              onClick={() => setCurrentMember(member)}
                            >
                              <Trash2 className="h-4 w-4" />
                              <span className="sr-only">Delete</span>
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Delete Team Member</DialogTitle>
                              <DialogDescription>
                                Are you sure you want to delete this team member? This action cannot be undone.
                              </DialogDescription>
                            </DialogHeader>
                            {currentMember && (
                              <div className="py-4">
                                <p>
                                  You are about to delete <strong>{currentMember.name}</strong> (
                                  {currentMember.role}).
                                </p>
                              </div>
                            )}
                            <DialogFooter>
                              <Button
                                variant="outline"
                                onClick={() => setIsDeleteDialogOpen(false)}
                                className="rounded-full"
                              >
                                Cancel
                              </Button>
                              <Button
                                variant="destructive"
                                onClick={handleDeleteMember}
                                className="rounded-full"
                              >
                                Delete
                              </Button>
                            </DialogFooter>
                          </DialogContent>
                        </Dialog>
                      </div>
                    </TableCell>
                  </TableRow>
                )):<TableRow><TableCell colSpan={8} ><p className="text-center font-bold text-xl text-gray-500
                ">No team members to show</p></TableCell></TableRow>}
              </TableBody>
            </Table>
          )}
        </CardContent>
        {teamMembers?.pagination?.totalPages ?
          <CardFooter className="border-t bg-gray-50/50 p-4">
          <div className="flex w-full items-center justify-between">
            <p className="text-sm text-gray-500">
          Showing {page} of {teamMembers?.pagination?.totalPages} pages
            </p>
            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm" disabled={!teamMembers?.pagination?.hasPrevious} onClick={handlePrevious}>
                Previous
              </Button>
              <Button variant="outline" size="sm" disabled={!teamMembers?.pagination?.hasNext} onClick={handleNextPage}>
                Next
              </Button>
            </div>
          </div>
        </CardFooter>:null}
      </Card>
    </div>
  );
}
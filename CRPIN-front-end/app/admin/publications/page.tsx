"use client"

import { use, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Edit, Plus, Search, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useToast } from "@/hooks/use-toast"
import { usePublicationHooks } from "@/react-query/usePublication"
import { TableSkeleton } from "@/components/ui/TableSkeleton"
import { CardFooter } from "@/components/ui/card"
import toast from "react-hot-toast"

interface Publication {
  _id: string;
  title: string;
  types: string;
  category: string;
  authors: string;
  abstract: string;
  introduction: string;
  methodology: string;
  findings: string;
  discussion: string;
  conclusion: string;
  pdfUrl: string;
  doi: string;
  journal: string;
  volume: string;
  issue: string;
  pages: string;
  publisher: string;
  keywords: string;
}

export default function PublicationsPage() {
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState("")
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [publicationToDelete, setPublicationToDelete] = useState<Publication | null>(null)
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)

  //for fetching publications
  const { data: publications, isFetching } = usePublicationHooks().useFetchPublications(page, limit);

  //for deleting Publication
  const { mutate: deletePublication, isPending } = usePublicationHooks().useDeletePublication();

  const filteredPublications = publications?.data?.filter(
    (publication: any) =>
      publication.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      publication.authors.join(",").toLowerCase().includes(searchQuery.toLowerCase()) ||
      publication.categories.some((category: any) => category.name.toLowerCase().includes(searchQuery.toLowerCase())),
  )

  const handleSearch = (e: any) => {
    setSearchQuery(e.target.value)
  }

  const handleDelete = (publication: any) => {
    setPublicationToDelete(publication)
    setDeleteDialogOpen(true)
  }

  const confirmDelete = () => {
    if (publicationToDelete) {
      deletePublication(publicationToDelete?._id, {
        onSuccess: (data) => {
          toast.success(data.message)
          setDeleteDialogOpen(false)
          setPublicationToDelete(null)
        },
        onError: (error) => {
          toast.error(error.message)
        }
      });
    }
  }

  const handleNextPage = () => {
    if (publications?.pagination?.hasNext) {
      setPage(page + 1)
    }
  }

  const handlePrevious = () => {
    if (publications?.pagination?.hasPrevious) {
      setPage(page - 1)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Research & Publications</h1>
        <Button onClick={() => router.push("/admin/publications/add")} className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Add Publication
        </Button>
      </div>

      <div className="flex items-center space-x-2">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search publications..."
            className="pl-8"
            value={searchQuery}
            onChange={handleSearch}
          />
        </div>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Authors</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isFetching ? (
              <TableSkeleton />
            ) : filteredPublications?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-64 text-center">
                  <div className="flex flex-col items-center justify-center space-y-4">
                    <p className="text-lg text-muted-foreground">No publications found.</p>
                    <Button
                      onClick={() => router.push("/admin/publications/add")}
                      className="flex items-center gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
                    >
                      <Plus className="h-4 w-4" />
                      Add Your First Publication
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              filteredPublications.map((publication: any) => (
                <TableRow key={publication._id}>
                  <TableCell className="font-medium">{publication.title}</TableCell>
                  <TableCell>{publication.types}</TableCell>
                  <TableCell>{publication?.categories.map((category: any) => category.name).join(',')}</TableCell>
                  <TableCell>{publication.authors.join(',')}</TableCell>
                  <TableCell>{new Date(publication.createdAt).toLocaleDateString()}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="icon" asChild>
                        <Link href={`/admin/publications/edit/${publication._id}`}>
                          <Edit className="h-4 w-4" />
                          <span className="sr-only">Edit</span>
                        </Link>
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(publication)}
                        className="text-red-500 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                        <span className="sr-only">Delete</span>
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Deletion</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this publication? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {publications?.pagination && (
        <CardFooter className="border-t bg-gray-50/50 p-4">
          <div className="flex w-full items-center justify-between">
            <p className="text-sm text-gray-500">
              Viewing {publications?.pagination?.currentPage || 0} of {publications?.pagination?.totalPages || 0} pages
            </p>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                disabled={!publications?.pagination?.hasPrevious}
                onClick={handlePrevious}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={!publications?.pagination?.hasNext}
                onClick={handleNextPage}
              >
                Next
              </Button>
            </div>
          </div>
        </CardFooter>
      )}
    </div>
  )
}
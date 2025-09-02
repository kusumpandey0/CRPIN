"use client"

import React, { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowLeft, Mail, CheckCircle, Clock, User, Calendar, Send } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useParams, useRouter } from "next/navigation"
import { contactHooks } from "@/react-query/useContact"
import toast from "react-hot-toast"



export default function ContactDetailPage({ params }: { params:Promise< { id: string }> }) {
  const contactHook=contactHooks();
  const {id}=React.use(params);
  const [status, setStatus] = useState("")
  // const [replyText, setReplyText] = useState("")
  // const [note, setNote] = useState("")
  // const [isSending, setIsSending] = useState(false)
  // const [history, setHistory] = useState("contactSubmission.history")
  const router=useRouter();
const {mutate:deleteContact}=contactHook.useDeleteContactById(id);
const {mutate:updateContact}=contactHook.useContactUpdate(id);
   const { data, isLoading, isError } = contactHook.useFetchContactById(id);
   const contactSubmission=data?.data
   useEffect(() => {
    if (contactSubmission && contactSubmission.status) {
      setStatus(contactSubmission.status);
    }
  }, [contactSubmission]);
    if (isLoading) {
      return <div>Loading...</div>;
    }
  
    if (isError) {
      return <div>Error loading contact submissions</div>;
    }
   
  // Get status badge
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "new":
        return <Badge>New</Badge>
      case "pending":
        return (
          <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">
            Pending
          </Badge>
        )
      case "replied":
        return (
          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
            Replied
          </Badge>
        )
      case "resolved":
        return (
          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
            Resolved
          </Badge>
        )
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  const handleDelete=()=>{
 deleteContact(id, {
      onSuccess: (data) => {
        toast.success(data?.message)
        router.push("/admin/contacts"); // Redirect to contacts list
      },
      onError: (error) => {
       toast.error(error?.message);
      },
  })}

  // Handle status change
  const handleStatusChange = (newStatus: string) => {
    setStatus(newStatus)

    // Add to history
    // const newHistoryItem = {
    //   date: new Date().toISOString(),
    //   action: `Status changed to ${newStatus}`,
    //   note: note || "Status updated by admin",
    // }

    // setHistory([...history, newHistoryItem])
    // setNote("")
  }
  const handleUpdateStatus=()=>{
updateContact({id,status},{

  onSuccess:(data:any)=>{
    toast.success(data?.message);
     router.push("/admin/contacts");
  },
  onError:(error:any)=>{
toast.error(error?.message)
  }
})
  }

  // Handle reply
  // const handleSendReply = () => {
  //   if (!replyText.trim()) return

  //   setIsSending(true)

  //   // Simulate sending
  //   setTimeout(() => {
  //     // Add to history
  //     // const newHistoryItem = {
  //     //   date: new Date().toISOString(),
  //     //   action: "Reply sent",
  //     //   note: replyText,
  //     // }

  //     // setHistory([...history, newHistoryItem])
  //     // setReplyText("")
  //     setStatus("replied")
  //     setIsSending(false)
  //   }, 1000)
  // }

  return (
    <div className="flex-1 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link href="/admin/contacts">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Contacts
            </Link>
          </Button>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Mail className="mr-2 h-4 w-4" />
            Forward
          </Button>
          <Button variant="outline" size="sm" className="text-red-500 hover:bg-red-50" onClick={handleDelete}>
            Delete
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="md:col-span-2 space-y-4">
          {/* Message Card */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>{contactSubmission.subject}</CardTitle>
                  <CardDescription>From {contactSubmission.name}</CardDescription>
                </div>
                {getStatusBadge(status)}
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="rounded-lg bg-gray-50 p-4">
                  <pre className="whitespace-pre-wrap font-sans text-sm">{contactSubmission.message}</pre>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Reply Card */}
          {/* <Card>
            <CardHeader>
              <CardTitle>Reply</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder="Type your reply here..."
                className="min-h-[200px]"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
              />
            </CardContent>
            <CardFooter className="flex justify-between">
              <Button variant="outline">Save Draft</Button>
              <Button onClick={handleSendReply} disabled={!replyText.trim() || isSending}>
                {isSending ? "Sending..." : "Send Reply"}
                <Send className="ml-2 h-4 w-4" />
              </Button>
            </CardFooter>
          </Card> */}
        </div>

        <div className="space-y-4">
          {/* Contact Info Card */}
          <Card>
            <CardHeader>
              <CardTitle>Contact Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <User className="mt-1 h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="font-medium">Name</p>
                    <p>{contactSubmission.name}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="mt-1 h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="font-medium">Email</p>
                    <p>{contactSubmission.email}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Calendar className="mt-1 h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="font-medium">Received</p>
                    <p>{contactSubmission.createdAt.split("T")[0]}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Status Card */}
          <Card>
            <CardHeader>
              <CardTitle>Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <p className="mb-2 font-medium">Current Status</p>
                  <Select value={status} onValueChange={handleStatusChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="new">New</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="replied">Replied</SelectItem>
                      <SelectItem value="resolved">Resolved</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {/* <div>
                  <p className="mb-2 font-medium">Add Note</p>
                  <Textarea
                    placeholder="Add a note about this contact..."
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                  />
                </div> */}
              </div>
            </CardContent>
            <CardFooter>
              <Button onClick={handleUpdateStatus}>Update Status</Button>
            </CardFooter>
          </Card>

          {/* History Card */}
          {/* <Card>
            <CardHeader>
              <CardTitle>History</CardTitle>
            </CardHeader>
            <CardContent>
              {/* <div className="space-y-4">
                {history.map((item:any, index:any) => (
                  <div key={index} className="flex items-start gap-3">
                    <div className="mt-1 rounded-full bg-primary/10 p-1">
                      {item.action.includes("Status") ? (
                        <Clock className="h-4 w-4 text-primary" />
                      ) : item.action === "Reply sent" ? (
                        <Mail className="h-4 w-4 text-primary" />
                      ) : (
                        <CheckCircle className="h-4 w-4 text-primary" />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <p className="font-medium">{item.action}</p>
                        <p className="text-xs text-muted-foreground">{formatDate(item.date)}</p>
                      </div>
                      {item.note && <p className="text-sm text-muted-foreground">{item.note}</p>}
                    </div>
                  </div>
                ))}
              </div> 
            </CardContent>
          </Card> */}
        </div>
      </div>
    </div>
  )
}

"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { AlertCircle, Eye, EyeOff, Loader2, Lock } from "lucide-react"
import { authHooks} from "@/react-query/useAuth"
import toast from "react-hot-toast"

export default function LoginPage() {
  const router = useRouter()
  const authHook=authHooks();
const forgotPassword=authHook.useForgotPassword();
  const [email, setEmail] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true);
    forgotPassword.mutate(email,{
        onSuccess:(data)=>{
            toast.success(data.message)
           router.push("/");
          },
        onError:(error:any)=>{
          setError(error);
            toast.error(`Failed to send Forgot link: ${error.message}`);
        },
        onSettled:()=>{
          setLoading(false);
        }
    })

    
  }

 
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12 dark:bg-gray-900">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
        <Lock />
          <CardTitle className="text-2xl font-bold">Forgot Password?</CardTitle>
          <CardDescription>Enter your email below to recieve your password Forgot link.</CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            {error && (
              <div className="flex items-center gap-2 rounded-lg border border-red-600/20 bg-red-600/10 p-3 text-sm text-red-600">
                <AlertCircle className="h-4 w-4" />
                <p>{error}</p>
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </CardContent>
          <CardFooter className="flex flex-row space-x-4 left">
          <Button type="button" variant="outline" className="w-50"  onClick={()=>
    router.push('/')
          }>
                Cancel
            </Button>
            <Button type="submit" onSubmit={handleSubmit} className="w-50"  disabled={loading}>
           Send Reset Link
            </Button>
            
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}

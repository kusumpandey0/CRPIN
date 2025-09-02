// components/ResetPasswordClient.tsx
"use client"

import { useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { AlertCircle, CheckCircle2, Eye, EyeOff, Loader2 } from "lucide-react"
import toast from "react-hot-toast"
import { authHooks } from "@/react-query/useAuth"

export default function ResetPasswordClient() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const token = searchParams.get("token") || ""
  const email = searchParams.get("email") || ""

  const { useResetPassword } = authHooks()
  const { mutate: resetPassword } = useResetPassword()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    if (!token || !email) {
      setError("Invalid or missing token/email. Please check the reset link.")
      setLoading(false)
      return
    }

    resetPassword(
      { token, email, newPassword, confirmPassword },
      {
        onSuccess: (data) => {
          toast.success(data.message)
          router.push("/login")
        },
        onError: (error: any) => {
          setError(error.message || "Failed to reset password")
          toast.error(error.message || "Failed to reset password")
        },
        onSettled: () => {
          setLoading(false)
        },
      }
    )
  }

  const passwordsMatch = newPassword && confirmPassword && newPassword === confirmPassword

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12 dark:bg-gray-900">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold">Reset Password</CardTitle>
          <CardDescription>Enter your new password to reset your account</CardDescription>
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
              <Label htmlFor="newpassword">New Password</Label>
              <div className="relative">
                <Input
                  id="newpassword"
                  type={showNewPassword ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  className="pr-10"
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                >
                  {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <div className="relative">
                <Input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  className="pr-10"
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex flex-col space-y-4">
            {passwordsMatch ? (
              <div className="flex items-center gap-2 text-sm text-green-600">
                <CheckCircle2 className="h-4 w-4" />
                <p>Passwords match</p>
              </div>
            ) : newPassword && confirmPassword ? (
              <div className="flex items-center gap-2 text-sm text-red-600">
                <AlertCircle className="h-4 w-4" />
                <p>Passwords do not match</p>
              </div>
            ) : null}
            <div className="flex w-full flex-row justify-between gap-4">
              <Button
                type="button"
                variant="outline"
                className="w-[30%]"
                onClick={() => router.push("/login")}
                disabled={loading}
              >
                Cancel
              </Button>
              <Button type="submit" className="w-[35%]" disabled={loading || !passwordsMatch}>
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Reset Password"}
              </Button>
            </div>
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}
"use client"

// Simplified version for demo purposes
import { useState } from "react"

type ToastProps = {
  title: string
  description: string
  variant?: "default" | "destructive"
}

export function useToast() {
  const [toasts, setToasts] = useState<ToastProps[]>([])

  const toast = (props: ToastProps) => {
    setToasts((prev) => [...prev, props])
    // In a real implementation, this would show a toast notification
    console.log("Toast:", props.title, props.description)
  }

  return { toast, toasts }
}

import { redirect } from "next/navigation"

export default function EditorPage() {
  redirect("/editor/dashboard")
  return null
}

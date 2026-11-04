import { redirect } from "next/navigation"

// Unknown paths on the main site resolve back to the landing.
export default function SiteCatchAll() {
  redirect("/")
}

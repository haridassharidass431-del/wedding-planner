import { redirect } from "next/navigation";

export default function ProfileRedirectPage() {
  redirect("/customer/settings");
}

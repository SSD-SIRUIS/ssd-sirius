import { redirect } from "next/navigation";

// L'ancienne liste « Prospects » est remplacée par les deux listes du CRM simplifié.
export default function ProspectsIndex() {
  redirect("/admin/crm");
}

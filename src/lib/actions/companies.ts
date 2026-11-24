"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function createCompany(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const name = String(formData.get("name") ?? "").trim();
  if (!name) throw new Error("Company name is required");

  const { error } = await supabase.from("companies").insert({
    name,
    website: emptyToNull(formData.get("website")),
    industry: emptyToNull(formData.get("industry")),
    notes: emptyToNull(formData.get("notes")),
    created_by: user?.id ?? null,
  });
  if (error) throw new Error(error.message);

  revalidatePath("/companies");
}

export async function updateCompany(id: string, formData: FormData) {
  const supabase = await createClient();
  const name = String(formData.get("name") ?? "").trim();
  if (!name) throw new Error("Company name is required");

  const { error } = await supabase
    .from("companies")
    .update({
      name,
      website: emptyToNull(formData.get("website")),
      industry: emptyToNull(formData.get("industry")),
      notes: emptyToNull(formData.get("notes")),
    })
    .eq("id", id);
  if (error) throw new Error(error.message);

  revalidatePath("/companies");
  revalidatePath(`/companies/${id}`);
}

export async function deleteCompany(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("companies").delete().eq("id", id);
  if (error) throw new Error(error.message);

  revalidatePath("/companies");
}

function emptyToNull(value: FormDataEntryValue | null) {
  const str = String(value ?? "").trim();
  return str.length ? str : null;
}

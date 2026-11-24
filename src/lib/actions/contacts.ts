"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function createContact(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const firstName = String(formData.get("first_name") ?? "").trim();
  const lastName = String(formData.get("last_name") ?? "").trim();
  if (!firstName || !lastName) {
    throw new Error("First and last name are required");
  }

  const { error } = await supabase.from("contacts").insert({
    first_name: firstName,
    last_name: lastName,
    email: emptyToNull(formData.get("email")),
    phone: emptyToNull(formData.get("phone")),
    title: emptyToNull(formData.get("title")),
    company_id: emptyToNull(formData.get("company_id")),
    notes: emptyToNull(formData.get("notes")),
    created_by: user?.id ?? null,
  });
  if (error) throw new Error(error.message);

  revalidatePath("/contacts");
}

export async function updateContact(id: string, formData: FormData) {
  const supabase = await createClient();
  const firstName = String(formData.get("first_name") ?? "").trim();
  const lastName = String(formData.get("last_name") ?? "").trim();
  if (!firstName || !lastName) {
    throw new Error("First and last name are required");
  }

  const { error } = await supabase
    .from("contacts")
    .update({
      first_name: firstName,
      last_name: lastName,
      email: emptyToNull(formData.get("email")),
      phone: emptyToNull(formData.get("phone")),
      title: emptyToNull(formData.get("title")),
      company_id: emptyToNull(formData.get("company_id")),
      notes: emptyToNull(formData.get("notes")),
    })
    .eq("id", id);
  if (error) throw new Error(error.message);

  revalidatePath("/contacts");
  revalidatePath(`/contacts/${id}`);
}

export async function deleteContact(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("contacts").delete().eq("id", id);
  if (error) throw new Error(error.message);

  revalidatePath("/contacts");
}

export async function addContactActivity(id: string, formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const body = String(formData.get("body") ?? "").trim();
  if (!body) return;

  const { error } = await supabase.from("activities").insert({
    body,
    contact_id: id,
    created_by: user?.id ?? null,
  });
  if (error) throw new Error(error.message);

  revalidatePath(`/contacts/${id}`);
}

function emptyToNull(value: FormDataEntryValue | null) {
  const str = String(value ?? "").trim();
  return str.length ? str : null;
}
